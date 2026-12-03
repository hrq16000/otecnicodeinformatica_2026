import { useEffect, useRef, useState, type ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { DiagnosticoIa as Resultado } from "@/lib/diagnosticoLocal";

import { envStr } from "@/lib/config/env";
import type { HomeChatTriagem } from "./HomeChatTriagem";
import type { TriagemChatInput } from "@/lib/triagemChat.functions";

const MODALIDADE: Record<Resultado["modalidade"], string> = {
  remoto: "Atendimento remoto",
  domicilio: "Visita técnica",
  coleta: "Coleta para bancada",
};

export function DiagnosticoIa() {
  const [descricao, setDescricao] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [res, setRes] = useState<Resultado | null>(null);
  const [descricaoAnalisada, setDescricaoAnalisada] = useState("");

  const interacted = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);
  const fallbackInput = useRef<HTMLTextAreaElement>(null);
  const [Chat, setChat] = useState<ComponentType<
    React.ComponentProps<typeof HomeChatTriagem>
  > | null>(null);
  const [fallbackOnly, setFallbackOnly] = useState(false);
  const [analisar, setAnalisar] = useState<
    React.ComponentProps<typeof HomeChatTriagem>["analisar"] | null
  >(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (
      fallbackOnly ||
      envStr("VITE_HOME_CHAT_ENABLED")?.toLowerCase() === "false"
    )
      return;
    const node = sectionRef.current;
    if (!node) return;
    let active = true;
    let requested = false;
    async function load() {
      if (requested) return;
      requested = true;
      try {
        const server = await import("@/lib/triagemChat.functions");
        if (
          (await server.triagemChatDisponivel({ data: {} })) !== true ||
          !active ||
          interacted.current
        )
          return;
        const { HomeChatTriagem } = await import("./HomeChatTriagem");
        if (active && !interacted.current) {
          setAnalisar(
            () => (data: TriagemChatInput) => server.triagemChat({ data }),
          );
          setChat(() => HomeChatTriagem);
        }
      } catch {
        /* offline/capability/chunk failure: retain single-shot */
      }
    }
    if (typeof IntersectionObserver === "undefined") void load();
    else {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            void load();
          }
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(node);
      return () => {
        active = false;
        observer.disconnect();
      };
    }
    return () => {
      active = false;
    };
  }, [fallbackOnly]);

  useEffect(() => {
    if (fallbackOnly && restoreFocus.current) {
      restoreFocus.current = false;
      fallbackInput.current?.focus({ preventScroll: true });
    }
  }, [fallbackOnly]);

  function voltarFormulario(text: string) {
    interacted.current = true;
    restoreFocus.current = true;
    setDescricao(text);
    setFallbackOnly(true);
    setChat(null);
    setRes(null);
  }

  useEffect(() => {
    let disposed = false;
    let loading = false;
    let initialEvent: Event | undefined;
    let cleanup: (() => void) | undefined;
    // Do not fetch the triage catalog on the first paint of a new visit.
    // Bootstrap only for a saved session or an actual completed-chat event.
    const loadBridge = (event?: Event) => {
      if (event) initialEvent = event;
      if (loading) return;
      loading = true;
      void import("@/lib/funnel/ai-funnel-bridge.js")
        .then(({ installAiFunnelBridge }) => {
          if (disposed) return;
          window.removeEventListener("chat:triage-completed", loadBridge);
          cleanup = installAiFunnelBridge((saved, restored) => {
            if ((restored && interacted.current) || !saved.diagnostic) return;
            if (restored) {
              interacted.current = true;
              setFallbackOnly(true);
            }
            setDescricao(saved.description);
            setDescricaoAnalisada(saved.description);
            setRes(saved.diagnostic);
          }, initialEvent);
          initialEvent = undefined;
        })
        .catch(() => {
          loading = false;
        });
    };
    window.addEventListener("chat:triage-completed", loadBridge);
    try {
      if (window.sessionStorage.getItem("triage_data")) loadBridge();
    } catch {
      /* current chat remains usable if storage is blocked */
    }
    return () => {
      disposed = true;
      window.removeEventListener("chat:triage-completed", loadBridge);
      cleanup?.();
    };
  }, []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (descricao.trim().length < 10 || carregando) return;
    interacted.current = true;
    setFallbackOnly(true);
    setCarregando(true);
    setErro(null);
    setRes(null);
    try {
      const textoAnalisado = descricao.trim();
      const [{ fetchAIDiagnosis }, { diagnosticoLocal, fromHybridDiagnosis }] = await Promise.all([
        import("@/lib/fetchAIDiagnosis.js"), import("@/lib/diagnosticoLocal"),
      ]);
      const resolved = await fetchAIDiagnosis(textoAnalisado, (text, reason) => {
        if (reason === "rate_limit") setErro("Muitas consultas agora. Tente novamente em instantes.");
        return diagnosticoLocal(text);
      });
      const hybrid = resolved && "serviceName" in resolved ? resolved : null;
      const r = hybrid ? fromHybridDiagnosis(hybrid) : resolved as Resultado | null;
      if (!r) {
        setErro((previous) => previous ?? "Não foi possível identificar o serviço. Continue pela triagem manual.");
        return;
      }
      const source = hybrid ? "ia" : "local";
      // Persist before displaying Continue; this does not open the modal.
      await Promise.all([
        import("@/lib/funnel/chatBridge"),
        import("@/lib/funnel/ai-funnel-bridge.js"),
      ])
        .then(([{ extractDiagnosticChat }, { publishCompletedTriage }]) => {
          publishCompletedTriage(
            extractDiagnosticChat(r, textoAnalisado),
            textoAnalisado,
            r,
            source,
          );
        })
        .catch(() => {});
      setDescricaoAnalisada(textoAnalisado);
      setRes(r);
    } catch (err) {
      setErro(
        "Não foi possível analisar agora.",
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="diag-ia-titulo"
      className="py-16"
    >
      <div className="container mx-auto max-w-3xl px-4">
        <h2
          id="diag-ia-titulo"
          className="text-2xl font-semibold text-foreground md:text-3xl"
        >
          Conte o que o computador está fazendo
        </h2>
        <p className="mt-2 text-muted-foreground">
          Descreva o sintoma com suas palavras. A análise automática indica o
          serviço mais provável — a confirmação vem no diagnóstico.
        </p>
        {Chat && analisar && !fallbackOnly ? (
          <Chat analisar={analisar} onFallback={voltarFormulario} />
        ) : (
          <>
            <form onSubmit={enviar} className="mt-6 space-y-3">
              <Textarea
                ref={fallbackInput}
                onFocus={() => {
                  interacted.current = true;
                  setFallbackOnly(true);
                }}
                value={descricao}
                onChange={(e) => {
                  interacted.current = true;
                  setDescricao(e.target.value);
                  if (res) {
                    setRes(null);
                    void import("@/lib/funnel/chatBridge")
                      .then(({ clearChatResult }) => clearChatResult())
                      .catch(() => {});
                  }
                }}
                disabled={carregando}
                maxLength={1200}
                rows={4}
                placeholder="Ex.: meu notebook liga, mas a tela fica preta e a ventoinha faz barulho alto."
                aria-label="Descreva o problema"
              />
              <Button
                type="submit"
                disabled={carregando || descricao.trim().length < 10}
              >
                {carregando ? "Analisando…" : "Indicar serviço"}
              </Button>
            </form>
            <p className="mt-3 text-sm text-muted-foreground"><Link to="/diagnostico-60s" className="underline focus-visible:ring-2 focus-visible:ring-ring">Veja a triagem guiada</Link></p>
            {erro && (
              <p role="alert" className="mt-4 text-destructive">
                {erro}
              </p>
            )}
            {res && (
              <div
                className="mt-6 rounded-lg border border-border bg-card p-5"
                aria-live="polite"
              >
                <p className="text-sm text-muted-foreground">
                  Serviço mais adequado
                </p>
                <p className="text-xl font-semibold text-foreground">
                  {res.nome}
                </p>
                <p className="mt-2 text-foreground">{res.motivo}</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  <strong className="text-foreground">
                    Antes de tudo, verifique:
                  </strong>{" "}
                  {res.verificacaoSegura}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Modalidade sugerida: {MODALIDADE[res.modalidade]}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Prioridade estimada:{" "}
                  {
                    {
                      baixa: "baixa",
                      media: "média",
                      alta: "alta — evite usar o equipamento até a avaliação",
                    }[res.urgencia]
                  }
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    data-cta-location="home_diagnostico_ia"
                    data-wa-funnel="required"
                    data-wa-source="whatsapp_cta"
                    data-wa-message="Continuar com o diagnóstico preliminar da Home."
                    onClick={async () => {
                      try {
                        const [{ extractDiagnosticChat }, { continueTriage }] =
                          await Promise.all([
                            import("@/lib/funnel/chatBridge"),
                            import("@/lib/funnel/ai-funnel-bridge.js"),
                          ]);
                        if (
                          !continueTriage(
                            extractDiagnosticChat(res, descricaoAnalisada),
                            descricaoAnalisada,
                          )
                        ) {
                          setErro(
                            "Não foi possível recuperar a triagem. Tente novamente.",
                          );
                        }
                      } catch {
                        setErro(
                          "Não foi possível abrir a triagem. Tente continuar novamente.",
                        );
                      }
                    }}
                  >
                    Continuar para agendamento
                  </Button>
                  <Button asChild variant="outline">
                    <Link to={res.href as "/"}>Ver o serviço</Link>
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
