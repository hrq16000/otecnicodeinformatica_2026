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

/** Presentation only: use the catalog classification, not a speculative diagnosis.
 * No prices, provider calls, free-text analysis or additional triage rules. */
export function technicalOrientation(
  equipment?: string | null,
  symptom?: string | null,
  power?: string,
): string | undefined {
  if (symptom === "molhou")
    return "Não tente ligar ou recarregar o aparelho. A avaliação deve ocorrer antes de novos testes.";
  if (equipment === "pc") {
    if (symptom === "recuperar-arquivos")
      return "Evite novas gravações no disco com os arquivos perdidos. Não formate nem reinstale o sistema antes de avaliar a recuperação.";
    if (power === "nao-liga" || symptom === "nao-liga-placa")
      return "Não abra a fonte nem force novas tentativas de ligar. O relato ainda não confirma defeito de placa ou de fonte.";
    if (power === "liga-nao-inicia")
      return "Se aparecer uma mensagem de erro, anote-a. Evite reinstalar ou formatar antes de avaliar os arquivos que precisam ser preservados.";
    if (symptom === "virus-lentidao")
      return "Observe quando a lentidão aparece e se afeta todos os programas. Evite ferramentas desconhecidas que prometem acelerar o computador.";
    if (symptom === "impressora-periferico")
      return "Anote a mensagem de erro e se o periférico é reconhecido pelo computador. Não é necessário remover drivers antes da avaliação.";
    if (symptom === "tela-teclado-bateria")
      return "Observe se há imagem, luzes ou sons ao ligar, sem desmontar o equipamento. Se houver bateria inchada, pare de usar e carregar.";
    if (symptom === "instalar-configurar")
      return "Separe o nome e a versão do programa que precisa configurar. Não compartilhe senhas ou licenças nesta conversa.";
  }
  if (power === "nao-liga" || symptom === "nao-liga")
    return "Evite desmontar o aparelho ou insistir em ligar. Se houver cheiro de queimado, não volte a energizá-lo.";
  if (
    equipment === "tv" &&
    (symptom === "tela-escura-som" || symptom === "sem-som")
  )
    return "Observe se o sintoma ocorre em todas as entradas. Não abra a TV; a causa precisa de avaliação.";
  return undefined;
}
