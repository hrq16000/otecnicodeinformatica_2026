import { AITriageEngine } from "./ai-triage-engine.js";

const engine = new AITriageEngine();

/** Compatibilidade com o consumidor existente; todas as regras vivem em
 * ai-triage-engine.js. Não confundir IDs locais e slugs comerciais. */
export function triage(description) {
  const result = engine.analyze(description);
  const generic = result.serviceId === "avaliacao_tecnica";
  return {
    serviceId: generic ? null : result.serviceId,
    serviceName: result.serviceName,
    estimatedCategory: generic
      ? "Indefinida"
      : result.category === "software"
        ? "Software"
        : "Hardware",
    urgency: result.urgency,
    aiResponseText: result.aiFeedbackText,
    confidence: result.confidenceScore,
  };
}

export default triage;
