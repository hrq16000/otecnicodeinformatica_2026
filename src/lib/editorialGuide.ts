/** Contrato do único renderer de guias publicados: sem HTML bruto ou URLs ativas inseguras. */
export function guideIsComplete(guide: { titulo: string; meta_description: string; conteudo: string }) {
  return Boolean(guide.titulo?.trim() && guide.meta_description?.trim() && guide.conteudo?.trim());
}

export function safeGuideUrl(raw: string): string {
  if (/[\u0000-\u0020\u007f\\]/.test(raw)) return "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  if (raw.startsWith("#")) return raw;
  try {
    const url = new URL(raw);
    return /^(https?:)$/.test(url.protocol) && !url.username && !url.password ? raw : "";
  } catch {
    return "";
  }
}

/** FAQ somente de seção explicitamente visível com perguntas H3 e respostas em texto.
 * Sintaxe ambígua (código, HTML, listas, links, formatação) não gera schema:
 * o Markdown continua disponível para leitura, mas não presumimos paridade.
 */
export function extractGuideFaq(markdown: string): Array<{ pergunta: string; resposta: string }> {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const questions: Array<{ pergunta: string; resposta: string }> = [];
  let fence = "";
  let inFaq = false;
  let question = "";
  let answer: string[] = [];
  const plain = (text: string) => !/[<>`*_\[\]~\\]/.test(text);
  function flush() {
    if (!question) return true;
    const response = answer.join(" ").replace(/\s+/g, " ").trim();
    if (!response || !plain(question) || !plain(response)) return false;
    if (questions.some((entry) => entry.pergunta.toLocaleLowerCase("pt-BR") === question.toLocaleLowerCase("pt-BR"))) return false;
    questions.push({ pergunta: question, resposta: response });
    question = "";
    answer = [];
    return true;
  }
  for (const line of lines) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (marker) {
      if (inFaq) return [];
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = "";
      continue;
    }
    if (fence) continue;
    if (/^#{1,2}\s/.test(line)) {
      if (inFaq) return flush() ? questions : [];
      inFaq = /^##\s+perguntas frequentes\s*$/i.test(line);
      continue;
    }
    if (!inFaq) continue;
    const heading = line.match(/^###\s+(.+)$/);
    if (heading) {
      if (!flush()) return [];
      question = heading[1].trim();
    } else if (line.trim()) {
      if (!question || /^(?:\t| {4})/.test(line) || /^\s*(?:#|[-+]\s|\d+[.)]\s|>)/.test(line)) return [];
      answer.push(line.trim());
    }
  }
  return inFaq && flush() ? questions : [];
}
