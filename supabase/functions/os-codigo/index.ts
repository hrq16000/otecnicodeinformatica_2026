import { createClient } from "npm:@supabase/supabase-js@2";
import type { OsSecurityDatabase } from "../_shared/osSecurityDatabase.ts";
import type { OsCodeIssued, OsCodeRequested, OsCodeRevoked, OsCodeVerified } from "../../../src/lib/os/publicOsContract.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { normalizePhone, sha256, signOsToken, verifyOsTokenClaims } from "../_shared/osToken.ts";
import { generateOsCode, confirmOsCode } from "../_shared/osVerification.ts";

/**
 * Confirmação por código para liberar fotos da triagem e descrição dos sintomas.
 *
 * action=request  -> registra o pedido (sem código ainda), válido por 180 minutos.
 * action=issue    -> exclusivo de administradores autenticados: gera o código de
 *                    6 dígitos, guarda somente o hash e devolve o valor uma única
 *                    vez para o técnico repassar no WhatsApp.
 * action=verify   -> valida o código e devolve uma sessão assinada de 30 minutos.
 *
 * O código em texto puro nunca é persistido no banco.
 */

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

const CODE_TTL_MIN = 10;
const MAX_ATTEMPTS = 5;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

const mask = (tel: string) => `(${tel.slice(0, 2)}) *****-${tel.slice(-4)}`;

/** O hash usa o id da linha como sal, não o telefone. */
const hashCode = (id: string, codigo: string) => sha256(`code:${id}:${codigo}`);

/** Devolve o admin autenticado (id/e-mail) ou null. */
async function requireAdmin(req: Request): Promise<{ id: string; email: string | null } | null> {
  const authorization = req.headers.get("Authorization") ?? "";
  if (!authorization.toLowerCase().startsWith("bearer ")) return null;
  const client = createClient<OsSecurityDatabase>(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userData, error } = await client.auth.getUser();
  if (error || !userData?.user) return null;
  const { data: isAdmin } = await client.rpc("has_role", {
    _user_id: userData.user.id,
    _role: "admin",
  });
  if (isAdmin !== true) return null;
  return { id: userData.user.id, email: userData.user.email ?? null };
}



Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("invalid_json");
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  if (payload.action !== undefined && !["request", "issue", "verify", "revoke"].includes(String(payload.action))) return json({ error: "invalid_action" }, 400);
  const action =
    payload.action === "revoke" ? "revoke" : payload.action === "verify" ? "verify" : payload.action === "issue" ? "issue" : "request";
  const supabase = createClient<OsSecurityDatabase>(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });

  // The bearer session can revoke only its own cryptographically bound registry row.
  if (action === "revoke") {
    const session = await verifyOsTokenClaims(payload.sessionToken, "session");
    if (!session) return json({ error: "invalid_token" }, 401);
    const { error } = await supabase.from("os_public_sessions")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", session.sid).is("revoked_at", null);
    if (error) return json({ error: "revoke_failed" }, 503);
    return json({ ok: true } satisfies OsCodeRevoked);
  }

  // Emissão do código: só administradores autenticados, e o valor é devolvido
  // apenas nesta resposta (nunca gravado em texto puro).
  if (action === "issue") {
    const admin = await requireAdmin(req);
    if (!admin) return json({ error: "unauthorized" }, 401);
    const id = typeof payload.id === "string" ? payload.id : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return json({ error: "invalid_id" }, 400);

    const { data: current, error: readError } = await supabase.from("os_verification_codes")
      .select("id, code_hash, attempts, expires_at").eq("id", id).is("consumed_at", null).maybeSingle();
    if (readError) return json({ error: "issue_failed" }, 503);
    if (!current) return json({ error: "code_not_found" }, 404);
    const codigo = generateOsCode();
    const { data: issued, error } = await supabase.rpc("issue_os_code_r5", {
      p_id: id,
      p_actor_id: admin.id,
      p_actor_email: admin.email,
      p_actor_hash: await sha256(`actor:${admin.id}`),
      p_code_hash: await hashCode(id, codigo),
      p_expected_hash: current.code_hash,
      p_expected_attempts: current.attempts,
      p_expected_expiry: current.expires_at,
    });
    const data = Array.isArray(issued) ? issued[0] : null;
    if (error || !data) return json({ error: "issue_failed" }, 503);
    if (data.status === "unauthorized") return json({ error: "unauthorized" }, 401);
    if (data.status === "not_found") return json({ error: "code_not_found" }, 404);
    if (data.status === "rate_limited") return json({ error: "rate_limited", message: "Limite de emissões atingido. Aguarde antes de tentar novamente." }, 429);
    if (data.status === "changed") return json({ error: "code_changed", message: "O pedido mudou. Atualize a lista antes de emitir." }, 409);
    if (data.status !== "issued" || typeof data.expires_at !== "string" || typeof data.issued_at !== "string") {
      return json({ error: "issue_failed" }, 503);
    }

    return json({
      ok: true,
      codigo,
      telefoneMascarado: data.telefone_masked,
      expiraEm: data.expires_at,
      registradoEm: data.issued_at,
    } satisfies OsCodeIssued);
  }


  const telefone = normalizePhone(payload.telefone);
  if (!telefone) return json({ error: "invalid_phone" }, 400);


  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    "desconhecido";
  const ipHash = await sha256(`ip:${ip}`);
  const telHash = await sha256(`tel:${telefone}`);

  if (action === "request") {
    const { data: accepted, error } = await supabase.rpc("request_os_code_r5", {
      p_ip_hash: ipHash, p_telefone_hash: telHash, p_telefone_masked: mask(telefone),
    });
    if (error || typeof accepted !== "boolean") return json({ error: "request_failed" }, 503);
    if (!accepted) {
      return json({
        error: "rate_limited",
        message: "Você já pediu vários códigos na última hora. Fale com o atendimento no WhatsApp.",
      }, 429);
    }

    return json({
      ok: true,
      expiraEmMinutos: CODE_TTL_MIN,
      telefoneMascarado: mask(telefone),
      entrega: "whatsapp_manual",
    } satisfies OsCodeRequested);
  }


  // action === "verify"
  const codigo = typeof payload.codigo === "string" ? payload.codigo.replace(/\D/g, "") : "";
  if (codigo.length !== 6) return json({ error: "invalid_code_format" }, 400);

  const { data: verifyAllowed, error: reserveError } = await supabase.rpc("reserve_os_code_attempt_r5", {
    p_action: "verify", p_principal_hash: ipHash, p_telefone_hash: telHash,
  });
  if (reserveError || typeof verifyAllowed !== "boolean") return json({ error: "verify_failed" }, 503);
  if (!verifyAllowed) return json({ error: "rate_limited", message: "Muitas tentativas. Aguarde ou fale com o atendimento." }, 429);
  const invalidCode = () => json({ error: "code_mismatch", message: "Código inválido ou indisponível. Confira o código ou solicite outro pelo atendimento." }, 400);

  const { data: abertos, error: readError } = await supabase
    .from("os_verification_codes")
    .select("id, code_hash, expires_at, attempts, consumed_at")
    .eq("telefone_hash", telHash)
    .is("consumed_at", null)
    .order("created_at", { ascending: false })
    .limit(5);

  if (readError) {
    console.error("os-codigo verify falhou:");
    return json({ error: "verify_failed" }, 500);
  }

  // Um código já emitido tem prioridade sobre um pedido posterior sem hash.
  const registro = (abertos ?? []).find((r) => r.code_hash) ?? (abertos ?? [])[0];

  // The same response for missing, pending, expired, exhausted and incorrect
  // codes avoids disclosing whether the phone has a verification record.
  if (!registro?.code_hash || !Number.isFinite(Date.parse(registro.expires_at))
      || Date.parse(registro.expires_at) <= Date.now() || (registro.attempts ?? 0) >= MAX_ATTEMPTS) {
    return invalidCode();
  }

  const expectedHash = registro.code_hash;
  const esperado = await hashCode(registro.id, codigo);
  const sid = crypto.randomUUID();
  // Fail before consumption if the token cannot be signed.
  const matching = esperado === expectedHash;
  const sessionToken = matching ? await signOsToken(telefone, "session", 30 * 60, sid) : null;
  const result = await confirmOsCode(matching, registro.attempts ?? 0, MAX_ATTEMPTS, async (accepted, nextAttempts) => {
    if (accepted) {
      const { data: consumed, error } = await supabase.rpc("consume_os_code_r5", {
        p_id: registro.id, p_expected_hash: expectedHash,
        p_expected_attempts: registro.attempts, p_expected_expiry: registro.expires_at, p_sid: sid,
      });
      if (error || typeof consumed !== "boolean") throw new Error("verification_write_failed");
      return consumed;
    }
    const patch = { attempts: nextAttempts };
    let query = supabase.from("os_verification_codes").update(patch)
      .eq("id", registro.id)
      .eq("code_hash", expectedHash)
      .eq("expires_at", registro.expires_at)
      .gt("expires_at", new Date().toISOString())
      .is("consumed_at", null);
    query = registro.attempts === null ? query.is("attempts", null) : query.eq("attempts", registro.attempts);
    const { data: updated, error } = await query.select("id").maybeSingle();
    if (error) throw new Error("verification_write_failed");
    return Boolean(updated);
  });
  if (result === "unavailable") return json({ error: "verify_failed" }, 503);
  if (result === "conflict" || result === "limited" || result === "mismatch") return invalidCode();

  if (!sessionToken) return json({ error: "verify_failed" }, 503);
  return json({
    ok: true,
    sessionToken,
    expiraEmMinutos: 30,
  } satisfies OsCodeVerified);
});
