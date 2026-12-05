import { createClient } from "npm:@supabase/supabase-js@2";
import type { OsSecurityDatabase } from "../_shared/osSecurityDatabase.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { verifyOsTokenClaims } from "../_shared/osToken.ts";

/**
 * Stream SSE em tempo quase real do status da OS.
 *
 * O EventSource não envia cabeçalhos, então a autenticação vem por um token
 * assinado de 15 minutos emitido pelo os-consulta. O stream envia heartbeat a
 * cada 15s e um evento "update" quando a assinatura do estado muda; o cliente
 * cai automaticamente para polling se o stream falhar ou expirar.
 */

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const POLL_MS = 10_000;
const HEARTBEAT_MS = 15_000;
const MAX_DURATION_MS = 5 * 60_000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (req.method !== "GET") return new Response(null, { status: 405, headers: { ...corsHeaders, "Cache-Control": "no-store" } });
  const url = new URL(req.url);
  const token = url.searchParams.get("t");
  const claims = await verifyOsTokenClaims(token, "stream");
  if (!claims) {
    return new Response(JSON.stringify({ error: "invalid_token" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  const supabase = createClient<OsSecurityDatabase>(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });
  const telefone = claims.tel;
  const encoder = new TextEncoder();
  const sessionActive = async () => {
    const { data, error } = await supabase.from("os_public_sessions")
      .select("id").eq("id", claims.sid).is("revoked_at", null)
      .gt("expires_at", new Date().toISOString()).maybeSingle();
    if (error) throw new Error("os_session_lookup_failed");
    return Boolean(data);
  };
  try {
    if (!await sessionActive()) return new Response(null, { status: 401, headers: { ...corsHeaders, "Cache-Control": "no-store" } });
  } catch {
    return new Response(null, { status: 503, headers: { ...corsHeaders, "Cache-Control": "no-store" } });
  }

  const assinatura = async () => {
    const current = await verifyOsTokenClaims(token, "stream");
    if (current?.sid !== claims.sid || !await sessionActive()) throw new Error("token_expired_or_revoked");
    const { data, error } = await supabase
      .from("ordens_servico")
      .select("protocolo, status, updated_at")
      .eq("telefone", telefone)
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) throw new Error("os_stream_lookup_failed");
    return (data ?? []).map((o) => `${o.protocolo}:${o.status}:${o.updated_at}`).join("|");
  };

  let timerPoll: ReturnType<typeof setInterval> | undefined;
  let timerBeat: ReturnType<typeof setInterval> | undefined;
  let timerFim: ReturnType<typeof setTimeout> | undefined;

  let fechado = false;
  let polling = false;
  const cleanup = () => {
    clearInterval(timerPoll);
    clearInterval(timerBeat);
    clearTimeout(timerFim);
  };
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        if (fechado) return;
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          fechado = true;
          cleanup();
        }
      };
      const encerrar = (motivo: string) => {
        if (fechado) return;
        send("bye", { motivo });
        fechado = true;
        cleanup();
        try {
          controller.close();
        } catch {
          /* já fechado */
        }
      };

      req.signal?.addEventListener("abort", () => encerrar("cliente_desconectou"), { once: true });
      if (req.signal?.aborted) { encerrar("cliente_desconectou"); return; }
      let ultima = "";
      try {
        ultima = await assinatura();
      } catch {
        console.error("os-stream leitura inicial falhou");
        encerrar("erro_consulta");
        return;
      }
      if (fechado) return;
      send("ready", { ok: true, intervaloMs: POLL_MS });
      if (fechado) return;

      timerBeat = setInterval(() => send("ping", { t: Date.now() }), HEARTBEAT_MS);

      timerPoll = setInterval(async () => {
        if (fechado || polling) return;
        polling = true;
        try {
          const atual = await assinatura();
          if (atual !== ultima) {
            ultima = atual;
            send("update", { t: Date.now() });
          }
        } catch {
          console.error("os-stream poll falhou");
          encerrar("erro_consulta");
        } finally { polling = false; }
      }, POLL_MS);

      // Conexões longas em edge são encerradas de forma limpa; o cliente reconecta.
      timerFim = setTimeout(() => encerrar("tempo_maximo"), MAX_DURATION_MS);

    },
    cancel() {
      fechado = true;
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      ...corsHeaders,
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
});
