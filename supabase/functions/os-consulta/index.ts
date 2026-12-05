import { createClient } from "npm:@supabase/supabase-js@2";
import type { OsSecurityDatabase } from "../_shared/osSecurityDatabase.ts";
import type { OsLookupResponse, OsPublicOrder } from "../../../src/lib/os/publicOsContract.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { normalizePhone, sha256, signOsToken, verifyOsTokenClaims } from "../_shared/osToken.ts";

/**
 * Consulta pública de Ordens de Serviço pelo celular do cliente.
 *
 * Segurança:
 *  - só aceita celular brasileiro válido (11 dígitos, 9 na frente);
 *  - limite de tentativas por IP (12 / 10 min) e por telefone (8 / 10 min);
 *  - resposta genérica quando nada é encontrado (não confirma cadastro);
 *  - sintomas e fotos só saem com sessão confirmada por código (os-codigo);
 *  - fotos sempre como URL assinada de curta duração;
 *  - toda consulta é auditada com rota, desfecho e latência.
 */

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const WINDOW_MIN = 10;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const iniciado = Date.now();

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("invalid_json");
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const telefone = normalizePhone(payload.telefone);
  if (!telefone) {
    return json(
      { error: "invalid_phone", message: "Informe o celular com DDD, no formato (41) 99999-9999." },
      400,
    );
  }

  // Sessão confirmada por código libera sintomas e fotos.
  const session = await verifyOsTokenClaims(payload.sessionToken, "session");
  let verificado = false;

  const supabase = createClient<OsSecurityDatabase>(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    "desconhecido";
  const ipHash = await sha256(`ip:${ip}`);
  const telHash = await sha256(`tel:${telefone}`);
  const { data: reservation, error: reserveError } = await supabase.rpc("reserve_os_lookup_r4", {
    p_ip_hash: ipHash, p_telefone_hash: telHash,
  });
  const attempt = Array.isArray(reservation) ? reservation[0] : null;
  if (reserveError || typeof attempt?.attempt_id !== "string" || typeof attempt.allowed !== "boolean") {
    return json({ error: "lookup_failed" }, 503);
  }
  const auditar = (outcome: string, found: boolean) =>
    supabase.from("os_lookup_attempts").update({
      found, outcome, latency_ms: Date.now() - iniciado,
    }).eq("id", attempt.attempt_id).select("id").single();

  if (!attempt.allowed) {
    await auditar("rate_limited", false);
    return json(
      {
        error: "rate_limited",
        message: `Muitas consultas seguidas. Tente novamente em ${WINDOW_MIN} minutos ou fale com o atendimento.`,
      },
      429,
    );
  }

  if (session?.tel === telefone) {
    const { data: active, error: sessionError } = await supabase.from("os_public_sessions")
      .select("id").eq("id", session.sid).is("revoked_at", null)
      .gt("expires_at", new Date().toISOString()).maybeSingle();
    if (sessionError) return json({ error: "lookup_failed" }, 503);
    verificado = Boolean(active);
  }

  // Identical response for known and unknown phones until ownership is confirmed.
  if (!verificado) {
    const { error } = await auditar("ok_restrito", false);
    if (error) return json({ error: "lookup_failed" }, 503);
    return json({ ordens: [], verificado: false, consultadoEm: new Date().toISOString(), streamToken: null } satisfies OsLookupResponse);
  }
  const { data, error } = await supabase
    .from("ordens_servico")
    .select(
      "protocolo, equipamento, marca_modelo, sintomas, fotos, modalidade, status, etapas, previsao_conclusao, observacoes_publicas, created_at, updated_at",
    )
    .eq("telefone", telefone)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("os-consulta falhou:");
    await auditar("lookup_failed", false);
    return json({ error: "lookup_failed", message: "Não foi possível consultar agora." }, 500);
  }

  const ordens: OsPublicOrder[] = await Promise.all(
    (data ?? []).map(async (os) => {
      const paths = Array.isArray(os.fotos) ? (os.fotos as unknown[]).filter((p) => typeof p === "string") : [];
      let fotos: string[] = [];
      if (verificado && paths.length) {
        const { data: signed } = await supabase.storage
          .from("os-midias")
          .createSignedUrls(paths as string[], 600);
        fotos = (signed ?? []).map((s) => s.signedUrl).filter((u): u is string => Boolean(u));
      }
      return {
        ...os,
        // Dados sensíveis da triagem ficam ocultos até a confirmação por código.
        sintomas: verificado ? os.sintomas : null,
        fotos,
        fotos_count: paths.length,
        tem_sintomas: Boolean((os.sintomas ?? "").trim()),
      };
    }),
  );

  const remainingSeconds = Math.floor(((session?.exp ?? 0) - Date.now()) / 1000);
  if (!session || remainingSeconds <= 0) return json({ ordens: [], verificado: false, consultadoEm: new Date().toISOString(), streamToken: null } satisfies OsLookupResponse);
  // Recheck after asynchronous storage work before disclosing any private payload.
  const { data: stillActive, error: recheckError } = await supabase.from("os_public_sessions")
    .select("id").eq("id", session.sid).is("revoked_at", null)
    .gt("expires_at", new Date().toISOString()).maybeSingle();
  if (recheckError) return json({ error: "lookup_failed" }, 503);
  if (!stillActive) {
    const { error: auditError } = await auditar("ok_restrito", false);
    if (auditError) return json({ error: "lookup_failed" }, 503);
    return json({ ordens: [], verificado: false, consultadoEm: new Date().toISOString(), streamToken: null } satisfies OsLookupResponse);
  }
  const { error: auditError } = await auditar("ok_verificado", (data?.length ?? 0) > 0);
  if (auditError) return json({ error: "lookup_failed" }, 503);
  return json({
    ordens,
    verificado: true,
    consultadoEm: new Date().toISOString(),
    // Token curto só para autenticar o stream SSE (EventSource não envia cabeçalhos).
    streamToken: await signOsToken(telefone, "stream", Math.min(15 * 60, remainingSeconds), session.sid),
  } satisfies OsLookupResponse);
});
