import { useEffect, useRef, useState } from "react";
import { resolvePublicSupabaseConfig } from "@/integrations/supabase/publicConfig";
import { readOsStream } from "./osStreamTransport";

/**
 * Atualização em tempo quase real do status da OS via SSE, com fallback
 * automático para polling.
 *
 * Regras de robustez:
 *  • sem evento algum em 30s (nem heartbeat) → considera o stream morto;
 *  • erro de conexão, token inválido ou fim de stream → cai para polling;
 *  • aba oculta não dispara atualização (economia de requisições).
 */

const HEARTBEAT_TIMEOUT_MS = 30_000;
const POLL_MS = 45_000;

export type OsLiveMode = "conectando" | "sse" | "polling";

interface Options {
  streamToken: string | null;
  ativo: boolean;
  onUpdate: () => void;
}

export function useOsLiveUpdates({ streamToken, ativo, onUpdate }: Options) {
  const [modo, setModo] = useState<OsLiveMode>("conectando");
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!ativo) return;

    let config: ReturnType<typeof resolvePublicSupabaseConfig>;
    try {
      config = resolvePublicSupabaseConfig(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      );
    } catch {
      config = undefined;
    }
    let fallbackTimer: number | undefined;
    let watchdog: number | undefined;
    let pollTimer: number | undefined;
    let controller: AbortController | undefined;
    let encerrado = false;

    const dispararSeVisivel = () => {
      if (document.visibilityState === "visible") onUpdateRef.current();
    };

    const iniciarPolling = () => {
      if (encerrado || pollTimer) return;
      setModo("polling");
      pollTimer = window.setInterval(dispararSeVisivel, POLL_MS);
    };

    const derrubarStream = () => {
      controller?.abort();
      controller = undefined;
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(watchdog);
      iniciarPolling();
    };

    const armarWatchdog = () => {
      window.clearTimeout(watchdog);
      watchdog = window.setTimeout(() => {
        console.warn("[os-stream] sem heartbeat, alternando para polling");
        derrubarStream();
      }, HEARTBEAT_TIMEOUT_MS);
    };

    if (!streamToken || !config) {
      iniciarPolling();
    } else {
      controller = new AbortController();
      // Sem evento ready em 8s, o polling assume sem perder atendimento.
      fallbackTimer = window.setTimeout(derrubarStream, 8000);
      void readOsStream(config.url, streamToken, controller.signal, (event) => {
        if (encerrado || !controller) return;
        if (event === "ready") {
          window.clearTimeout(fallbackTimer);
          setModo("sse");
          armarWatchdog();
        } else if (event === "ping") {
          armarWatchdog();
        } else if (event === "update") {
          armarWatchdog();
          dispararSeVisivel();
        } else {
          derrubarStream();
        }
      }).then(derrubarStream, derrubarStream);
    }

    return () => {
      encerrado = true;
      controller?.abort();
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(watchdog);
      window.clearInterval(pollTimer);
    };
  }, [streamToken, ativo]);

  return modo;
}
