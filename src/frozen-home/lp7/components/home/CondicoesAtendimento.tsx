import { commercialConfig } from "@/lib/config/commercial";
import { siteConfig } from "@/lib/siteConfig";

/**
 * Transparência de condições na Home.
 *
 * Todo o texto de política vem de `src/lib/config/commercial.ts` — nada é
 * redigitado aqui. Sem prazo prometido, sem garantia genérica, sem número
 * de telefone visível.
 */
const ITENS: { titulo: string; texto: string }[] = [
  {
    titulo: "Aprovação antes da execução",
    texto: commercialConfig.policies.preAprovacao,
  },
  { titulo: "Prazos", texto: commercialConfig.policies.prazos },
  { titulo: "Garantia", texto: commercialConfig.policies.garantia },
  {
    titulo: "Formas de pagamento",
    texto: commercialConfig.policies.pagamentos,
  },
];

export const CondicoesAtendimento = () => (
  <section
    className="border-b border-border bg-secondary/40 py-12 md:py-16"
    aria-labelledby="condicoes-h2"
  >
    <div className="container mx-auto">
      <header className="max-w-2xl">
        <h2
          id="condicoes-h2"
          className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl"
        >
          Condições combinadas antes, não depois
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Atendimento em {siteConfig.primaryCity} e São José dos Pinhais; demais
          municípios da Região Metropolitana conforme a modalidade. Diagnóstico
          a partir de {siteConfig.minPriceLabel}.
        </p>
      </header>

      <div
        className="mt-8 grid gap-4 lg:grid-cols-3"
        aria-label="Modalidades de atendimento"
      >
        <article className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-heading font-bold">
            Atendimento remoto · a partir de{" "}
            {commercialConfig.remoteSupport.priceLabel}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Até {commercialConfig.remoteSupport.maxResolutionMinutes} minutos
            para problema compatível.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {commercialConfig.remoteSupport.billingRule}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {commercialConfig.remoteSupport.scopeLabel}
          </p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-heading font-bold">
            Atendimento presencial · a partir de{" "}
            {commercialConfig.presentialVisit.startingPriceLabel}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Até {commercialConfig.presentialVisit.startingTimeLabel} no
            endereço.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {commercialConfig.policies.visita}
          </p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-heading font-bold">
            Coleta e entrega · mínimo {commercialConfig.collection.minimumLabel}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {commercialConfig.policies.coleta}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {commercialConfig.collection.cancellationRule}
          </p>
        </article>
      </div>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ITENS.map((item) => (
          <div
            key={item.titulo}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <dt className="font-heading text-sm font-bold text-foreground">
              {item.titulo}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {item.texto}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        {commercialConfig.pricingDisclaimer}{" "}
        <a
          href="/precos-e-politicas"
          className="font-semibold text-accent underline underline-offset-2"
        >
          Ver preços e políticas
        </a>
        .
      </p>
    </div>
  </section>
);

export default CondicoesAtendimento;
