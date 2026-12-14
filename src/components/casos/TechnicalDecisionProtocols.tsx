import { Link } from "@/lib/router-compat";
import { TECHNICAL_DECISION_PROTOCOLS } from "@/lib/technicalDecisionProtocols";

/** Orientações editoriais: sem resultados, fotos ou alegações de atendimentos. */
export function TechnicalDecisionProtocols() {
  return (
    <section aria-labelledby="protocolos-tecnicos" className="mb-12">
      <h2
        id="protocolos-tecnicos"
        className="scroll-mt-24 font-heading text-2xl font-bold text-foreground"
      >
        Como avaliar uma proposta técnica: protocolos de decisão
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Estes roteiros orientam o diagnóstico e a contratação. São critérios
        técnicos condicionais, não relatos de clientes, medições de atendimentos
        ou promessa de que todos os procedimentos sejam adequados a qualquer
        equipamento. A avaliação define a modalidade e o escopo.
      </p>
      {TECHNICAL_DECISION_PROTOCOLS.map((p) => (
        <article
          key={p.id}
          id={`protocolo-${p.id}`}
          className="mt-6 scroll-mt-24 rounded-xl border border-border bg-card p-5 sm:p-6"
        >
          <h3 className="font-heading text-xl font-bold text-foreground">
            {p.title}
          </h3>
          <dl className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
            <div>
              <dt className="font-semibold text-foreground">
                Sintomas observáveis
              </dt>
              <dd>{p.symptoms}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Hipóteses a diferenciar
              </dt>
              <dd>{p.hypotheses}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Investigação e ferramentas
              </dt>
              <dd>
                <ol className="mt-1 list-decimal space-y-2 pl-5">
                  {p.investigation.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Riscos e quando parar
              </dt>
              <dd>{p.stop}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Reparar, configurar ou substituir?
              </dt>
              <dd>{p.decision}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Critérios de conclusão
              </dt>
              <dd>{p.acceptance}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Qual modalidade faz sentido?
              </dt>
              <dd>{p.modality}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Segurança dos dados
              </dt>
              <dd>{p.privacy}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Escopo e orçamento
              </dt>
              <dd>{p.budget}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                O que informar para avaliar o orçamento
              </dt>
              <dd>
                <ul className="mt-1 list-disc space-y-2 pl-5">
                  {p.preparation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Quando autorizar ou pedir nova avaliação
              </dt>
              <dd>{p.authorization}</dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Evidências que você pode conferir na conclusão
              </dt>
              <dd>{p.evidence}</dd>
            </div>
          </dl>
          {p.sources && (
            <div className="mt-4 text-sm">
              <h4 className="font-semibold text-foreground">
                Referências técnicas específicas
              </h4>
              <ul className="mt-2 space-y-2">
                {p.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-accent underline"
                    >
                      {source.titulo}
                    </a>
                    {" — "}
                    {source.nota}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <li>
              <a
                href={`#cluster-${p.clusterId}`}
                className="font-semibold text-accent underline"
              >
                Fundamento e fontes primárias
              </a>
            </li>
            {p.links.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="font-semibold text-accent underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </article>
      ))}
      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Consulte os{" "}
        <Link
          to="/problemas-reais-e-casos"
          className="font-semibold text-accent underline"
        >
          cenários educativos de falha
        </Link>{" "}
        e a{" "}
        <Link
          to="/seguranca-dos-dados"
          className="font-semibold text-accent underline"
        >
          política de segurança dos dados
        </Link>
        . A operação própria atende Curitiba e região metropolitana, mediante
        confirmação de modalidade e disponibilidade. Consulte o{" "}
        <Link
          to="/tecnico-informatica-curitiba"
          className="font-semibold text-accent underline"
        >
          atendimento em Curitiba
        </Link>{" "}
        ou{" "}
        <Link
          to="/tecnico-informatica-sao-jose-pinhais"
          className="font-semibold text-accent underline"
        >
          São José dos Pinhais
        </Link>
        . Fora da área própria, a possibilidade de atendimento por parceiro
        depende de confirmação; atendimento{" "}
        <Link
          to="/atendimento-remoto"
          className="font-semibold text-accent underline"
        >
          remoto
        </Link>{" "}
        não substitui exame físico. Confira a{" "}
        <Link
          to="/precos-e-politicas"
          className="font-semibold text-accent underline"
        >
          política comercial
        </Link>
        .
      </p>
    </section>
  );
}
