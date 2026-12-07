/** Contrato do único renderer de guias publicados: sem HTML bruto ou URLs ativas inseguras. */
export function guideIsComplete(guide: { titulo: unknown; meta_description: unknown; conteudo: unknown }) {
  return [guide.titulo, guide.meta_description, guide.conteudo].every(
    (field) => typeof field === "string" && field.trim().length > 0,
  );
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

/** FAQ somente de uma seção Markdown inequívoca, visível e em texto simples.
 * Sintaxe ambígua fica no corpo do guia, mas não é convertida em schema.
 */
export function extractGuideFaq(markdown: string): Array<{ pergunta: string; resposta: string }> {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const questions: Array<{ pergunta: string; resposta: string }> = [];
  const faqHeading = /^ {0,3}##[ \t]+perguntas frequentes(?:[ \t]+#+)?[ \t]*$/i;
  let fence = "";
  let inFaq = false;
  let found = false;
  let question = "";
  let answer: string[] = [];
  const plain = (text: string) =>
    !/[<>`*_\[\]~\\#]/.test(text) &&
    !/&(?:[a-z][a-z\d]*|#\d+|#x[\da-f]+);/i.test(text);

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

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      // Uma linha como ```js dentro de um bloco não fecha a cerca.
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = "";
      continue;
    }
    if (marker) {
      if (inFaq) return [];
      fence = marker[1];
      continue;
    }
    // ReactMarkdown com skipHtml descarta blocos HTML, inclusive seus
    // aparentes headings Markdown. Não gerar schema a partir desse texto.
    if (/<[a-z!?/]/i.test(line)) return [];
    if (faqHeading.test(line)) {
      if (found || !/^## +perguntas frequentes *$/i.test(line)) return [];
      found = true;
      inFaq = true;
      continue;
    }
    // Setext também cria headings; não aceitar uma segunda seção ambígua.
    if (/^ {0,3}perguntas frequentes *$/i.test(line) &&
        /^ {0,3}(?:=+|-+)\s*$/.test(lines[index + 1] ?? "")) return [];
    if (/^ {0,3}#{1,2}(?:[ \t]|$)/.test(line)) {
      if (inFaq && !flush()) return [];
      inFaq = false;
      continue;
    }
    if (!inFaq) continue;
    const heading = line.match(/^### +(.+)$/);
    if (heading) {
      if (!flush()) return [];
      question = heading[1].trim();
      if (!question || !plain(question)) return [];
    } else if (line.trim()) {
      // Listas, separadores, Setext, recuos e outros blocos não são
      // parágrafos simples; não declarar equivalência com o HTML visível.
      if (!question || /^\s|[#>`]/.test(line[0]) ||
          /^(?:[-+](?:\s|$)|\d+[.)](?:\s|$)|[-=][-= \t]*$)/.test(line) ||
          !plain(line)) return [];
      answer.push(line.trim());
    }
  }
  return found && (!inFaq || flush()) ? questions : [];
}
