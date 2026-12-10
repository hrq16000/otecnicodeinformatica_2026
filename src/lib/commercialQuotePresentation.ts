/** Read-only projection shared with F2. Monetary references remain non-additive. */
import {
  technicalBudgetSchema,
  type TechnicalBudget,
  type PriceReference,
} from "./commercialQuoteContract";
export type TechnicalQuotePricing =
  | {
      readonly kind: "initial" | "estimate";
      readonly amountLabel: string;
      readonly basis: string;
      readonly reference: PriceReference;
    }
  | { readonly kind: "assessment_required"; readonly reason: string };
export type TechnicalQuoteItem = {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly pricing:
    | {
        readonly kind: "estimated";
        readonly amountLabel: string;
        readonly reference: PriceReference;
      }
    | {
        readonly kind:
          | "included"
          | "assessment_required"
          | "not_applicable"
          | "customer_supplied";
      };
};
export interface TechnicalQuoteView {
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
const brl = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    cents / 100,
  );
export function formatQuoteReference(reference: PriceReference): string {
  if (reference.kind === "hourly-range")
    return (
      brl(reference.minAmountCents) +
      " – " +
      brl(reference.maxAmountCents) +
      " / " +
      (reference.unitMinutes === 60 ? "hora" : reference.unitMinutes + " min")
    );
  const amount = brl(reference.amountCents);
  switch (reference.kind) {
    case "starting":
      return "A partir de " + amount;
    case "minimum":
      return "Mínimo de " + amount;
    case "diagnosis":
      return amount + " (diagnóstico)";
    case "travel":
      return amount + " (deslocamento)";
    case "initial-window":
      return amount + " / até " + reference.unitMinutes + " min";
    case "hourly":
      return (
        amount +
        " / " +
        (reference.unitMinutes === 60 ? "hora" : reference.unitMinutes + " min")
      );
  }
}
export function projectTechnicalQuote(
  value: TechnicalBudget,
  revision: string,
): TechnicalQuoteView {
  if (!revision.trim()) throw new Error("Revisão de orçamento obrigatória");
  const quote = technicalBudgetSchema.parse(value);
  const labor = quote.items.find((i) => i.kind === "labor");
  return {
    revision,
    service: quote.serviceSlug,
    modality: quote.modality,
    complexity: quote.complexity,
    pricing:
      quote.status === "reference" && quote.reference
        ? {
            kind:
              quote.reference.kind === "initial-window"
                ? "initial"
                : "estimate",
            amountLabel: formatQuoteReference(quote.reference),
            basis: labor?.condition ?? "Referência não aditiva.",
            reference: quote.reference,
          }
        : {
            kind: "assessment_required",
            reason:
              "O valor do serviço completo depende de avaliação e aprovação prévia.",
          },
    items: quote.items.map((i) => ({
      id: i.kind,
      label: i.label,
      detail: i.condition,
      pricing: i.reference
        ? {
            kind: "estimated",
            amountLabel: formatQuoteReference(i.reference),
            reference: i.reference,
          }
        : {
            kind:
              i.status === "included"
                ? "included"
                : i.status === "not-applicable"
                  ? "not_applicable"
                  : i.status === "customer-supplied"
                    ? "customer_supplied"
                    : "assessment_required",
          },
    })),
    conditions: quote.conditions,
    pendingInformation: quote.manualReasons.map((r) => ({
      id: r.code,
      label: r.message,
    })),
  };
}
