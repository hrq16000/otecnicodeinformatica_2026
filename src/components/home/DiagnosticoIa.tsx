import { useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type {
  ConfirmedPcContext,
  FunnelIntent,
} from "@/components/WhatsAppFunnelOnDemand";
import type { DiagnosticoIa as Resultado } from "@/lib/diagnosticoLocal";

const MODALIDADE: Record<Resultado["modalidade"], string> = {
  remoto: "Atendimento remoto",
  domicilio: "Visita técnica",
  coleta: "Coleta para bancada",
};

// Somente equivalências exatas do catálogo. A seleção explícita do visitante
// confirma o equipamento; modalidade, preço e urgência seguem o motor canônico.
const SINTOMAS: Partial<Record<Resultado["servico"], string>> = {
  "computador-lento": "virus-lentidao",
  "computador-nao-liga": "nao-liga-placa",
  "remocao-de-virus": "virus-lentidao",
  formatacao: "windows-sistema",
  "recuperacao-de-dados": "recuperar-arquivos",
  "upgrade-ssd-ram": "trocar-componente",
  "conserto-placa": "nao-liga-placa",
};
const LOCAL = "home_diagnostico_ia";
const CONTEXTO =
  "Contexto: atendimento solicitado após a triagem inicial da Home.";

export function DiagnosticoIa() {
  const [descricao, setDescricao] = useState("");
  const [relato, setRelato] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [res, setRes] = useState<Resultado | null>(null);
  const [tipo, setTipo] = useState<ConfirmedPcContext["kind"] | "">("");
  const inFlight = useRef(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const texto = descricao.trim();
    if (texto.length < 10 || inFlight.current) return;
    inFlight.current = true;
    setRelato(texto);
    setCarregando(true);
    setErro(null);
    setRes(null);
    try {
      // A descrição é transmitida somente ao servidor de análise por POST.
      // Não registrar lead, transcript ou resposta automática neste estágio.
      const [{ fetchAIDiagnosis }, { diagnosticoLocal, fromHybridDiagnosis }] =
        await Promise.all([
          import("@/lib/fetchAIDiagnosis.js"),
          import("@/lib/diagnosticoLocal"),
        ]);
      const result = await fetchAIDiagnosis(texto, (symptom, reason) => {
        const fallback = diagnosticoLocal(symptom);
        if (reason === "rate_limit") {
          setErro("Muitas consultas agora. Tente novamente em instantes.");
        } else if (!fallback) {
          setErro(
            reason === "unconfigured"
              ? "Serviço de IA não configurado."
              : "A análise automática está indisponível no momento.",
          );
        }
        return fallback;
      });
      setRes(
        result && "serviceName" in result
          ? fromHybridDiagnosis(result)
          : result,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      // Mensagens conhecidas e estáticas: nunca mostrar payload/stack do gateway.
      setErro(
        message === "Muitas consultas agora. Tente novamente em instantes." ||
          message === "A análise automática está indisponível no momento." ||
          message === "Serviço de IA não configurado."
          ? message
          : "Não foi possível analisar agora.",
      );
    } finally {
      inFlight.current = false;
      setCarregando(false);
    }
  }

  function continuar(e: MouseEvent<HTMLButtonElement>) {
    const confirmedPc: ConfirmedPcContext | undefined =
      res && tipo ? { kind: tipo, symptom: SINTOMAS[res.servico] } : undefined;
    // Nenhum texto livre, transcript, motivo ou extração da IA no evento:
    // apenas contexto estático e IDs do catálogo explicitamente confirmados.
    const detail: FunnelIntent = {
      location: LOCAL,
      message: CONTEXTO,
      trigger: e.currentTarget,
      ...(confirmedPc ? { confirmedPc } : {}),
    };
    window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail }));
  }

  return (
    <section aria-labelledby="diag-ia-titulo" className="py-16">
      <div className="container mx-auto max-w-3xl px-4">
        <h2
          id="diag-ia-titulo"
          className="text-2xl font-semibold text-foreground md:text-3xl"
        >
          Conte o que o computador está fazendo
        </h2>
        <p className="mt-2 text-muted-foreground">
          A análise automática sugere um serviço. A confirmação vem no
          diagnóstico técnico.
        </p>
        <div className="mt-6 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div
            role="log"
            aria-label="Conversa de triagem"
            aria-live="polite"
            aria-relevant="additions text"
            className="space-y-3"
          >
            <p className="max-w-[95%] rounded-lg bg-muted p-3 text-sm leading-relaxed text-foreground">
              Olá! Descreva o que está acontecendo com seu computador ou
              notebook.
            </p>
            {relato && (
              <p className="ml-auto max-w-[90%] whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 text-sm text-foreground">
                <span className="sr-only">Você: </span>
                {relato}
              </p>
            )}
            {carregando && (
              <p role="status" className="text-sm text-muted-foreground">
                Analisando…
              </p>
            )}
            {erro && (
              <p role="alert" className="text-sm text-destructive">
                {erro}
              </p>
            )}
            {res && (
              <div className="rounded-lg border border-border bg-background p-4">
                <p className="text-sm text-muted-foreground">
                  Diagnóstico preliminar
                </p>
                <p className="text-xl font-semibold text-foreground">
                  {res.nome}
                </p>
                <p className="mt-2 break-words text-foreground">{res.motivo}</p>
                <p className="mt-3 break-words text-sm text-muted-foreground">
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
                <Button asChild variant="outline" className="mt-4">
                  <a href={res.href}>Ver o serviço</a>
                </Button>
              </div>
            )}
          </div>
          {res && (
            <div className="space-y-2">
              <label
                htmlFor="diag-ia-equipamento"
                className="block text-sm font-medium text-foreground"
              >
                Confirme o equipamento (opcional)
              </label>
              <select
                id="diag-ia-equipamento"
                value={tipo}
                onChange={(e) =>
                  setTipo(
                    e.target.value === "desktop" ||
                      e.target.value === "notebook"
                      ? e.target.value
                      : "",
                  )
                }
                className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Confirmar no atendimento</option>
                <option value="desktop">Computador desktop</option>
                <option value="notebook">Notebook</option>
              </select>
              <p className="text-sm text-muted-foreground">
                Modalidade e valor serão confirmados pelo funil de atendimento,
                conforme suas respostas.
              </p>
            </div>
          )}
          {(res || erro) && (
            <Button
              type="button"
              onClick={continuar}
              data-wa-funnel="required"
              data-wa-message={CONTEXTO}
              data-cta-location={LOCAL}
              className="min-h-11 w-full whitespace-normal sm:w-auto"
            >
              {res
                ? "Continuar com este diagnóstico"
                : "Continuar com a triagem manual"}
            </Button>
          )}
          <form onSubmit={enviar} className="space-y-3">
            <label
              htmlFor="diag-ia-descricao"
              className="block text-sm font-medium text-foreground"
            >
              Descreva o problema
            </label>
            <Textarea
              id="diag-ia-descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              maxLength={1200}
              rows={4}
              placeholder="Ex.: meu notebook liga, mas a tela fica preta e a ventoinha faz barulho alto."
              aria-describedby="diag-ia-privacidade"
            />
            <p
              id="diag-ia-privacidade"
              className="text-sm text-muted-foreground"
            >
              A descrição pode ser enviada ao provedor de IA para análise. Não
              informe senhas nem dados pessoais. Nesta etapa, não é registrada
              uma solicitação de atendimento.{" "}
              <a href="/politica-de-privacidade" className="underline">
                Política de privacidade
              </a>
              .
            </p>
            <Button
              type="submit"
              disabled={carregando || descricao.trim().length < 10}
              className="min-h-11"
            >
              {carregando ? "Analisando…" : "Indicar serviço"}
            </Button>
          </form>
          <noscript>
            <p className="text-sm text-foreground">
              A análise automática requer JavaScript.{" "}
              <a className="underline" href="/diagnostico-60s">
                Veja a triagem guiada
              </a>
              .
            </p>
          </noscript>
        </div>
      </div>
    </section>
  );
}
