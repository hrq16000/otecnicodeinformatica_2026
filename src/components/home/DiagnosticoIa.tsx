import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sugerirServico, type DiagnosticoIa as Resultado } from "@/lib/diagnosticoIa.functions";

const MODALIDADE: Record<Resultado["modalidade"], string> = {
  remoto: "Atendimento remoto",
  domicilio: "Visita técnica",
  coleta: "Coleta para bancada",
};

export function DiagnosticoIa() {
  const sugerir = useServerFn(sugerirServico);
  const [descricao, setDescricao] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [res, setRes] = useState<Resultado | null>(null);
  const [descricaoAnalisada, setDescricaoAnalisada] = useState("");

  const interacted = useRef(false);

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
      void import("@/lib/funnel/ai-funnel-bridge.js").then(({ installAiFunnelBridge }) => {
        if (disposed) return;
        window.removeEventListener("chat:triage-completed", loadBridge);
        cleanup = installAiFunnelBridge((saved, restored) => {
          if ((restored && interacted.current) || !saved.diagnostic) return;
          setDescricao(saved.description);
          setDescricaoAnalisada(saved.description);
          setRes(saved.diagnostic);
        }, initialEvent);
        initialEvent = undefined;
      }).catch(() => { loading = false; });
    };
    window.addEventListener("chat:triage-completed", loadBridge);
    try {
      if (window.sessionStorage.getItem("triage_data")) loadBridge();
    } catch { /* current chat remains usable if storage is blocked */ }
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
    setCarregando(true);
    setErro(null);
    setRes(null);
    try {
      const textoAnalisado = descricao.trim();
      const r = await sugerir({ data: { descricao: textoAnalisado } });
      // Persist before displaying Continue; this does not open the modal.
      await Promise.all([
        import("@/lib/funnel/chatBridge"),
        import("@/lib/funnel/ai-funnel-bridge.js"),
      ]).then(([{ extractDiagnosticChat }, { publishCompletedTriage }]) => {
        publishCompletedTriage(extractDiagnosticChat(r, textoAnalisado), textoAnalisado, r);
      }).catch(() => {});
      setDescricaoAnalisada(textoAnalisado);
      setRes(r);
      // Grava a descrição em /admin/funnel (best-effort, sem bloquear a tela).
      import("@/lib/funnelSubmission").then(({ recordSubmission, getSessionId }) =>
        recordSubmission({
          sessionId: getSessionId(),
          equipamento: "descricao_ia",
          sintoma: r.nome,
          ctaLocation: "home_diagnostico_ia",
          waMessage: `[Descrição do visitante]\n${descricao.trim().slice(0, 1200)}\n\n[Sugestão] ${r.nome} (${r.href})\n[Urgência] ${r.urgencia}`,
        }),
      ).catch(() => {});
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível analisar agora.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section aria-labelledby="diag-ia-titulo" className="py-16">
      <div className="container mx-auto max-w-3xl px-4">
        <h2 id="diag-ia-titulo" className="text-2xl font-semibold text-foreground md:text-3xl">
          Conte o que o computador está fazendo
        </h2>
        <p className="mt-2 text-muted-foreground">
          Descreva o sintoma com suas palavras. A análise automática indica o serviço mais provável — a confirmação vem no diagnóstico.
        </p>
        <form onSubmit={enviar} className="mt-6 space-y-3">
          <Textarea
            value={descricao}
            onChange={(e) => {
              interacted.current = true;
              setDescricao(e.target.value);
              if (res) {
                setRes(null);
                void import("@/lib/funnel/chatBridge").then(({ clearChatResult }) => clearChatResult()).catch(() => {});
              }
            }}
            disabled={carregando}
            maxLength={1200}
            rows={4}
            placeholder="Ex.: meu notebook liga, mas a tela fica preta e a ventoinha faz barulho alto."
            aria-label="Descreva o problema"
          />
          <Button type="submit" disabled={carregando || descricao.trim().length < 10}>
            {carregando ? "Analisando…" : "Indicar serviço"}
          </Button>
        </form>
        {erro && <p role="alert" className="mt-4 text-destructive">{erro}</p>}
        {res && (
          <div className="mt-6 rounded-lg border border-border bg-card p-5" aria-live="polite">
            <p className="text-sm text-muted-foreground">Serviço mais adequado</p>
            <p className="text-xl font-semibold text-foreground">{res.nome}</p>
            <p className="mt-2 text-foreground">{res.motivo}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              <strong className="text-foreground">Antes de tudo, verifique:</strong> {res.verificacaoSegura}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Modalidade sugerida: {MODALIDADE[res.modalidade]}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Prioridade estimada: {{ baixa: "baixa", media: "média", alta: "alta — evite usar o equipamento até a avaliação" }[res.urgencia]}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                data-cta-location="home_diagnostico_ia"
                onClick={async () => {
                  try {
                    const [{ extractDiagnosticChat }, { continueTriage }] = await Promise.all([
                      import("@/lib/funnel/chatBridge"),
                      import("@/lib/funnel/ai-funnel-bridge.js"),
                    ]);
                    if (!continueTriage(extractDiagnosticChat(res, descricaoAnalisada), descricaoAnalisada)) {
                      setErro("Não foi possível recuperar a triagem. Tente novamente.");
                    }
                  } catch {
                    setErro("Não foi possível abrir a triagem. Tente continuar novamente.");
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
      </div>
    </section>
  );
}
