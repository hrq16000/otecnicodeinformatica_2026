import { useId } from "react";
import { ClipboardList, Info, PencilLine } from "lucide-react";
import { commercialConfig } from "@/lib/config/commercial";

/**
 * Projeção de leitura do resultado da F1, não um contrato de cálculo.
 * O adaptador no consumidor entrega rótulos monetários já formatados e
 * a base/condições da classificação feita pelo motor. Nenhum preço default.
 */
export type TechnicalQuotePricing =
  | {
      readonly kind: "initial";
      readonly amountLabel: string;
      readonly basis: string;
    }
  | {
      readonly kind: "estimate";
      readonly amountLabel: string;
      readonly basis: string;
    }
  | { readonly kind: "assessment_required"; readonly reason: string };

export type TechnicalQuoteItem = {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
  readonly pricing:
    | { readonly kind: "estimated"; readonly amountLabel: string }
    | { readonly kind: "included" }
    | { readonly kind: "assessment_required" };
};

export interface TechnicalQuoteView {
  /** Identificador opaco e não pessoal, novo a cada revisão do resultado/contexto. */
  readonly revision: string;
  readonly service: string | null;
  readonly modality: string | null;
  readonly complexity: string | null;
  readonly pricing: TechnicalQuotePricing;
  readonly items: readonly TechnicalQuoteItem[];
  readonly conditions: readonly string[];
  readonly pendingInformation: readonly {
    id: string;
    label: string;
    detail?: string;
  }[];
}

export interface TechnicalQuoteSummaryProps {
  readonly quote: TechnicalQuoteView;
  /** Mantido pelo funil existente; nunca reaproveitar a revisão de outra versão. */
  readonly reviewedRevision: string | null;
  /** Confere o resumo apresentado, sem aprovar execução ou autorizar envio. */
  readonly onReviewedRevisionChange: (revision: string | null) => void;
  /** Volta à triagem canônica mantendo as respostas que já foram informadas. */
  readonly onEdit: () => void;
}

function QuotePrice({ pricing }: { pricing: TechnicalQuotePricing }) {
  const initial = pricing.kind === "initial";
  const assessment = pricing.kind === "assessment_required";

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="min-w-0 rounded-2xl bg-slate-950 p-4 text-white sm:p-5"
    >
      <p className="text-sm font-semibold text-emerald-300">
        {assessment
          ? "Orçamento sujeito à avaliação"
          : initial
            ? "Valor inicial"
            : "Estimativa"}
      </p>
      <p className="mt-2 font-heading text-3xl font-bold leading-tight tracking-tight tabular-nums sm:text-4xl">
        {assessment
          ? "A definir"
          : pricing.amountLabel.trim() || "Valor não informado"}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-200">
        {assessment ? pricing.reason : pricing.basis}
      </p>
      <p className="mt-3 border-t border-slate-700 pt-3 text-sm leading-relaxed text-slate-200">
        {assessment
          ? "O preço ainda não foi definido para o serviço completo."
          : initial
            ? "Este valor refere-se ao escopo inicial informado, não ao preço total do serviço."
            : "Valor orientativo, não uma proposta fechada. Pode mudar após a avaliação técnica."}
      </p>
    </div>
  );
}

function ItemPrice({ pricing }: { pricing: TechnicalQuoteItem["pricing"] }) {
  switch (pricing.kind) {
    case "estimated":
      return (
        <div>
          <span className="block text-xs text-muted-foreground">
            Estimativa do item
          </span>
          <span className="font-semibold tabular-nums text-foreground">
            {pricing.amountLabel.trim() || "Valor não informado"}
          </span>
        </div>
      );
    case "included":
      return (
        <span className="font-medium text-foreground">
          Incluso no escopo informado
        </span>
      );
    case "assessment_required":
      return (
        <span className="font-medium text-muted-foreground">A avaliar</span>
      );
  }
}

/**
 * Apresentação independente: sem formulários de triagem, cálculos, efeitos,
 * persistência, telemetria, agendamento ou links de contato. O consumidor é
 * responsável por adaptar a F1, emitir uma nova revisão quando os dados
 * mudarem e aplicar os gates de continuidade/autorização já existentes.
 */
export function TechnicalQuoteSummary({
  quote,
  reviewedRevision,
  onReviewedRevisionChange,
  onEdit,
}: TechnicalQuoteSummaryProps) {
  const id = useId();
  const reviewed =
    Boolean(quote.revision) && reviewedRevision === quote.revision;

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="@container mx-auto w-full max-w-4xl min-w-0 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm [overflow-wrap:anywhere] sm:p-6"
    >
      <header className="mb-5 flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ClipboardList className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Resumo da triagem
          </p>
          <h2
            id={`${id}-title`}
            className="font-heading text-xl font-bold leading-tight sm:text-2xl"
          >
            Revisão do orçamento técnico
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Confira as informações já identificadas antes de continuar o
            atendimento.
          </p>
        </div>
      </header>

      <div
        data-quote-overview
        className="grid min-w-0 gap-3 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      >
        <dl className="grid min-w-0 content-start gap-3 rounded-2xl border border-border bg-background p-4 sm:p-5">
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              Serviço identificado
            </dt>
            <dd className="mt-1 font-heading text-lg font-semibold leading-snug text-foreground">
              {quote.service?.trim() || "Ainda não identificado"}
            </dd>
          </div>
          <div className="border-t border-border pt-3">
            <dt className="text-xs font-semibold text-muted-foreground">
              Modalidade
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {quote.modality?.trim() || "A confirmar"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              Complexidade
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {quote.complexity?.trim() || "A confirmar"}
            </dd>
          </div>
        </dl>
        <QuotePrice pricing={quote.pricing} />
      </div>

      <div className="mt-5 grid min-w-0 gap-4 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby={`${id}-items`} className="min-w-0">
          <h3
            id={`${id}-items`}
            className="font-heading text-base font-semibold"
          >
            Itens do atendimento
          </h3>
          {quote.items.length ? (
            <ul
              role="list"
              className="mt-2 divide-y divide-border rounded-xl border border-border bg-background"
            >
              {quote.items.map((item) => (
                <li key={item.id} className="grid min-w-0 gap-2 p-3 text-sm">
                  <div>
                    <p className="font-medium text-foreground">{item.label}</p>
                    {item.detail && (
                      <p className="mt-1 leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    )}
                  </div>
                  <ItemPrice pricing={item.pricing} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Nenhum item discriminado até o momento.
            </p>
          )}
        </section>

        <div className="min-w-0 space-y-4">
          <section aria-labelledby={`${id}-conditions`}>
            <h3
              id={`${id}-conditions`}
              className="font-heading text-base font-semibold"
            >
              Condições
            </h3>
            {quote.conditions.length ? (
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                {quote.conditions.map((condition, index) => (
                  <li key={`${index}-${condition}`}>{condition}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Condições específicas a confirmar.
              </p>
            )}
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              O orçamento final depende do equipamento, da complexidade e da
              condição real constatada. {commercialConfig.pricingDisclaimer}
            </p>
          </section>

          <section
            aria-labelledby={`${id}-pending`}
            className="min-w-0 rounded-xl border border-border bg-muted/40 p-3"
          >
            <h3
              id={`${id}-pending`}
              className="flex items-center gap-2 font-heading text-base font-semibold"
            >
              <Info
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              Informações pendentes
            </h3>
            {quote.pendingInformation.length ? (
              <>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                  {quote.pendingInformation.map((pending) => (
                    <li key={pending.id}>
                      <span className="font-medium">{pending.label}</span>
                      {pending.detail && (
                        <span className="block text-muted-foreground">
                          {pending.detail}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Essas informações poderão ser esclarecidas na continuidade da
                  triagem.
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Nenhuma pendência indicada neste resumo.
              </p>
            )}
          </section>
        </div>
      </div>

      <fieldset className="mt-5 min-w-0 rounded-xl border border-border bg-background p-3 sm:p-4">
        <legend className="px-1 font-heading text-base font-semibold">
          Sua revisão
        </legend>
        <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg px-1 py-2">
          <input
            type="checkbox"
            checked={reviewed}
            disabled={!quote.revision}
            aria-describedby={`${id}-review-help`}
            onChange={(event) =>
              onReviewedRevisionChange(
                event.currentTarget.checked ? quote.revision : null,
              )
            }
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          />
          <span className="text-sm font-medium leading-relaxed">
            Conferi os dados e entendi as condições apresentadas.
          </span>
        </label>
        <p
          id={`${id}-review-help`}
          className="mt-1 text-sm leading-relaxed text-muted-foreground"
        >
          Esta revisão não autoriza serviços, confirma agendamento ou envia
          informações. {commercialConfig.policies.preAprovacao} Se os dados
          mudarem, revise o novo resumo.
        </p>
        <button
          type="button"
          onClick={onEdit}
          className="motion-surface mt-3 inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-center text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none sm:w-auto"
        >
          <PencilLine className="size-4 shrink-0" aria-hidden="true" />
          Ajustar dados da triagem
        </button>
      </fieldset>
    </section>
  );
}
