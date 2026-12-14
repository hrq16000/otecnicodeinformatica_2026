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


/** Presentation routing only: the existing commercial engine still owns
 * service eligibility, facts, modalities and the final reviewed handoff. */
export function knowledgeIntent(text: string): "information" | "price" | "safety" | undefined {
  const q = normalizeEntryText(text).replace(/[.!?]+$/g, "").trim();
  if (/\b(?:molhou|molhad[oa]|bateria (?:inchada|danificada|perfurada)|cheiro de queimado|fumaca|alta tensao|microsolda|disco (?:degradado|com ruido|fazendo barulho)|hd (?:com ruido|fazendo barulho)|falha fisica|dados criticos|criptografia|choque eletrico|curto circuito|falha eletrica)\b/.test(q)) return "safety";
  if (/\b(?:nao quero (?:chamar|contratar|solicitar|pedir)|sem (?:chamar|contratar) (?:um )?tecnico|so quero (?:aprender|entender)|quero entender antes de contratar)\b/.test(q)) return "information";
  if (/\b(?:preciso de atendimento|quero (?:agendar|contratar|atendimento|suporte)|chamar (?:um )?tecnico|solicitar (?:uma )?visita|emergencia|atendimento urgente)\b/.test(q)) return;
  if (/^(?:quanto custa|qual (?:o )?preco|qual (?:o )?valor|quero saber (?:o )?valor)\b/.test(q)) return "price";
  if (/^(?:quero (?:aprender|entender|comparar|resolver sozinho|investigar)|o que (?:e|significa)|como (?:funciona|arrumar|resolver|verificar|identificar|testar|saber|fazer)|por que|qual a diferenca|ja fiz os testes e nao resolveu)\b/.test(q)) return "information";
  if (/^(?:meu )?(?:computador|pc|notebook) (?:esta |ta )?(?:muito )?(?:lento|travando)$/.test(q)) return "information";
  if (/\b(?:por que|como|qual a causa|quero entender)\b/.test(q) && /\b(?:lento|lentidao|travando)\b/.test(q)) return "information";
}

/** Read approved portal sources on demand, never a second knowledge store.
 * Only existing internal paths are returned; no visitor text goes in links. */
export async function knowledgeReply(text: string, route?: string) {
  const intent = knowledgeIntent(text);
  if (!intent) return;
  const q = normalizeEntryText(text);
  const general = { href: "/glossario", label: "Glossário técnico", summary: "Podemos continuar pelo conhecimento técnico sem abrir atendimento. Informe a tecnologia ou a dúvida específica; não há diagnóstico confirmado." };
  if (intent === "safety") {
    const liquid = /\b(?:molhou|molhad[oa])\b/.test(q);
    return { ...general, summary: liquid
      ? technicalOrientation(undefined, "molhou")!
      : "Interrompa tentativas invasivas. Não abra fontes, baterias ou placas, nem altere discos, criptografia ou configurações empresariais sem avaliação e autorização. Preserve os dados; não há diagnóstico confirmado. A assistência é opcional." };
  }
  if (intent === "price") {
    const { commercialConfig } = await import("../config/commercial");
    const { presentialVisit, attendanceRates } = commercialConfig;
    return { href: "/precos-e-politicas", label: "Preços e condições oficiais", summary: /\bvisita\b/.test(q)
      ? "Visita técnica: a partir de " + presentialVisit.startingPriceLabel + " por até " + presentialVisit.startingTimeLabel + ", no horário normal (" + attendanceRates.normal.windowLabel + "). Deslocamento, escopo e disponibilidade dependem de confirmação. Não é orçamento aprovado."
      : "Os valores dependem da modalidade, horário e escopo. Consulte as referências oficiais antes de decidir se deseja atendimento." };
  }
  const { termoPorSlug } = await import("../glossarioTecnico");
  // A symptom with a mentioned component is not a request for its definition.
  // The existing glossary relationships supply checks and links, not diagnosis.
  const slowdown = /\b(?:lento|lentidao|travando)\b/.test(q) || route === "/problemas/computador-lento";
  const definition = /^(?:o que (?:e|significa)|como funciona)\b/.test(q);
  const slugs = [/\bssd\b/.test(q) ? "ssd" : "", /\b(?:ram|memoria ram)\b/.test(q) ? "memoria-ram" : ""].filter(Boolean);
  if (slugs.length && (!slowdown || definition)) {
    const terms = slugs.map(termoPorSlug).filter(t => t !== undefined);
    if (terms.length) return { href: "/glossario/" + terms[0].slug, label: terms[0].termo,
      summary: terms.map(t => t.resumo + " " + t.riscoNota).join("\n\n"),
      related: [...new Map(terms.flatMap(t => t.links).filter(link => /^\/(?:ferramentas|problemas|glossario)\//.test(link.to)).map(link => [link.to, { href: link.to, label: link.rotulo }])).values()].slice(0, 3) };
  }
  if (/\b(?:wi[ -]?fi|roteador)\b/.test(q) || route === "/problemas/wifi-instavel") {
    const { blocoConversacional } = await import("../intencaoConversacional");
    const block = blocoConversacional("/problemas/wifi-instavel");
    const answer = block?.perguntas.find(p => p.tipo === "como");
    if (block && answer) return { href: block.path, label: block.titulo,
      summary: answer.resposta + " " + (answer.detalhes?.itens[0] ?? "") + " Não altere configurações de rede empresarial sem autorização. Isso não confirma a causa." };
  }
  if (slowdown) {
    const ram = termoPorSlug("memoria-ram"), ssd = termoPorSlug("ssd"), thermal = termoPorSlug("thermal-throttling");
    if (ram && ssd && thermal) return { href: "/problemas/computador-lento", label: "Investigar a lentidão",
      summary: "A capacidade instalada de RAM, por si só, não confirma nem exclui um gargalo. Compare o uso durante a tarefa em que a lentidão aparece. " + ram.verificacoesSeguras[0] + " " + ssd.verificacoesSeguras[0] + " Observe também quais processos consomem recursos. " + thermal.verificacoesSeguras[0] + " Não compre componentes só pelo sintoma; se houver sinais de falha física ou risco aos arquivos, interrompa os testes.",
      related: [...new Map([...ram.links, ...thermal.links].filter(link => /^(?:\/ferramentas\/|\/problemas\/computador-esquentando$)/.test(link.to)).map(link => [link.to, { href: link.to, label: link.rotulo }])).values()] };
  }
  if (/^ja fiz os testes e nao resolveu/.test(q)) return { ...general, summary: "O resultado ainda não confirma uma causa. Se quiser, descreva quais verificações realmente fez e o que observou. Você pode consultar o conteúdo ou solicitar avaliação, sem repetir testes arriscados." };
  return general;
}
