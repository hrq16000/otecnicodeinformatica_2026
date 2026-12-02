import { useEffect, useRef, useState, type ComponentType } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sugerirServico, type DiagnosticoIa as Resultado } from "@/lib/diagnosticoIa.functions";
import { envFlag } from "@/lib/config/env";
import type { HomeChatTriagem } from "./HomeChatTriagem";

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
  const [Chat, setChat] = useState<ComponentType<React.ComponentProps<typeof HomeChatTriagem>> | null>(null);
  const [fallbackOnly, setFallbackOnly] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const fallbackInput = useRef<HTMLTextAreaElement>(null);
  const restoreFocus = useRef(false);

  // Flag pública de capacidade, não é nem expõe a chave da IA. Habilitar
  // somente quando o backend estiver configurado. SSR e primeira hidratação
  // continuam idênticos; sem flag, o chunk do chat nem é solicitado.
  useEffect(() => {
    if (fallbackOnly || !envFlag("VITE_HOME_CHAT_ENABLED")) return;
    const node = sectionRef.current;
    if (!node) return;
    let active = true;
    let requested = false;
    function load() {
      if (requested) return;
      requested = true;
      void import("./HomeChatTriagem").then(({ HomeChatTriagem }) => {
        if (active) setChat(() => HomeChatTriagem);
      }).catch(() => { /* Falha de chunk: mantém formulário original. */ });
    }
    if (typeof IntersectionObserver === "undefined") load();
    else {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      }, { rootMargin: "120px 0px" });
      observer.observe(node);
      return () => { active = false; observer.disconnect(); };
    }
    return () => { active = false; };
  }, [fallbackOnly]);

  useEffect(() => {
    if (fallbackOnly && restoreFocus.current) {
      restoreFocus.current = false;
      fallbackInput.current?.focus({ preventScroll: true });
    }
  }, [fallbackOnly]);

  function voltarFormulario(text: string) {
    restoreFocus.current = true;
    setDescricao(text);
    setFallbackOnly(true);
    setChat(null);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (descricao.trim().length < 10 || carregando) return;
    setFallbackOnly(true);
    setCarregando(true);
    setErro(null);
    setRes(null);
    try {
      const r = await sugerir({ data: { descricao } });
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
    <section ref={sectionRef} aria-labelledby="diag-ia-titulo" className="py-16">
      <div className="container mx-auto max-w-3xl px-4">
        <h2 id="diag-ia-titulo" className="text-2xl font-semibold text-foreground md:text-3xl">
          Conte o que o computador está fazendo
        </h2>
        <p className="mt-2 text-muted-foreground">
          Descreva o sintoma com suas palavras. A análise automática indica o serviço mais provável — a confirmação vem no diagnóstico.
        </p>
        {Chat && !fallbackOnly ? (
          <Chat analisar={(descricao) => sugerir({ data: { descricao } })} onFallback={voltarFormulario} />
        ) : (
          <>
          <form onSubmit={enviar} className="mt-6 space-y-3">
            <Textarea
              ref={fallbackInput}
              value={descricao}
              onFocus={() => setFallbackOnly(true)}
              onChange={(e) => { setFallbackOnly(true); setDescricao(e.target.value); }}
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
              <Button asChild variant="outline" className="mt-4">
                <Link to={res.href as "/"}>Ver o serviço</Link>
              </Button>
            </div>
          )}
          </>
        )}
      </div>
    </section>
  );
}
