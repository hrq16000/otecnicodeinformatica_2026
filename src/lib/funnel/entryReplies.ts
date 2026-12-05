import { normalizeEntryText, technicalPrompt } from "./entryPrivacy";
import { extractExplicitTechnical } from "./entryExtraction";

/** Interpret a short reply only in the context of the actual power question.
 * A bare 'no' to normal startup does not establish lack of power. */
export function powerReply(reply: string, normalStartupQuestion: boolean): string | undefined {
  const text = normalizeEntryText(reply).replace(/[.!?]+$/g, "").trim();
  if (/^(?:s|sim|sim liga|liga|ligado|liga normalmente|sim liga normalmente)$/.test(text))
    return "liga-normal";
  if (!normalStartupQuestion && /^(?:n|nn|nao)$/.test(text)) return "nao-liga";
  if (/^(?:nao liga|nao nao liga|n liga|nn liga)$/.test(text)) return "nao-liga";
  if (/^(?:as vezes|intermitente)$/.test(text)) return "as-vezes";
  const projected = technicalPrompt(reply);
  // "Sim, mas..." answers the power question before describing the exception.
  const evidence = /^sim mas /.test(projected) ? `liga ${projected.slice(4)}` : projected;
  return extractExplicitTechnical(evidence, "pc").liga;
}
