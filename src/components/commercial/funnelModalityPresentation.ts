import type { BudgetModality, TechnicalBudget } from "@/lib/commercialQuoteContract";
import type { TechnicalQuoteView } from "@/lib/commercialQuotePresentation";
import { getEquipment, ROUTE_LABEL, type TriageAnswers } from "@/lib/funnel/triageConfig";
import { determineServiceRoute } from "@/lib/funnel/triageMachine";

const BUDGET_LABEL = {
  remoto: ROUTE_LABEL.remoto,
  visita: ROUTE_LABEL.visita,
  coleta: ROUTE_LABEL.coleta,
  bancada: "Avaliação em bancada",
} as const;

/** Options are constrained by the canonical route; preference never overrides it.
 * An alternative requiring a different technical route remains a manual evaluation,
 * not a confirmed budget fact. */
export function commercialModalityOptions(answers: TriageAnswers): readonly { value: BudgetModality; label: string }[] {
  const route = determineServiceRoute(answers);
  const label = (value: BudgetModality, suffix: string) => ({ value, label: `${BUDGET_LABEL[value]} — ${suffix}` });
  switch (route) {
    case "remoto": return [label("remoto", "recomendada")];
    case "visita": return [label("visita", "recomendada")];
    case "coleta": return [label("coleta", "indicada; logística a confirmar"), label("bancada", "alternativa sujeita à avaliação")];
    default:
      if (answers.symptom === "montagem-de-pc") return [label("bancada", "a avaliar"), label("visita", "a avaliar")];
      return [];
  }
}

/** UI-only extension: never passes inferred facts back to the commercial motor. */
export type FunnelQuoteView = TechnicalQuoteView & {
  readonly modalityStatus?: {
    readonly commercial: string;
    readonly availability: string;
  };
};

/**
 * The operational triage route and the priced scope are independent. In
 * particular, a null engine modality (insufficient confirmed evidence) is not
 * permission to erase a known technical route or to imply a booked visit.
 */
export function projectFunnelModality(
  answers: TriageAnswers,
  result: Pick<TechnicalBudget, "modality" | "facts">,
  knownLocality: boolean,
): Pick<FunnelQuoteView, "modality" | "modalityStatus"> {
  const route = determineServiceRoute(answers);
  const eq = getEquipment(answers.equipment);
  const technicalKnown = answers.customerType === "business"
    ? route !== "orientacao"
    : answers.customerType === "residential" && !!eq &&
      (!!eq.forcedRoute || (eq.id === "pc" && !!answers.symptom &&
        ["liga-normal", "nao-liga", "liga-nao-inicia", "liga-desliga"].includes(answers.fields.liga)));
  const technical = technicalKnown ? ROUTE_LABEL[route]
    : answers.customerType === "business" ? ROUTE_LABEL.orientacao : null;

  const commercial = result.modality && BUDGET_LABEL[result.modality];
  const compatible = !!commercial && (!technicalKnown || result.modality === route ||
    (route === "coleta" && result.modality === "bancada"));
  const modality = route === "orientacao" && answers.symptom === "montagem-de-pc"
    ? (commercial || "Orientação — bancada ou visita a confirmar")
    : technical ?? (compatible ? commercial : null);
  const commercialStatus = compatible
    ? `${commercial} — considerada na avaliação; contratação a confirmar.`
    : "A confirmar após avaliação comercial.";

  let availability = "Disponibilidade e condições de atendimento a confirmar.";
  if (technicalKnown && route === "coleta") {
    availability = knownLocality
      ? "Coleta e entrega necessárias para esta triagem; logística, janela e retirada a confirmar."
      : "Coleta e entrega indicadas para avaliação em bancada; cobertura e logística a confirmar. Nenhuma retirada agendada.";
  } else if (technicalKnown && route === "visita") {
    availability = knownLocality
      ? "Endereço, deslocamento e disponibilidade da visita a confirmar."
      : "Cobertura, prestador, deslocamento e disponibilidade da visita a confirmar.";
  } else if (technicalKnown && route === "remoto") {
    availability = "Conexão, compatibilidade e disponibilidade da sessão remota a confirmar.";
  }
  return { modality, modalityStatus: { commercial: commercialStatus, availability } };
}
