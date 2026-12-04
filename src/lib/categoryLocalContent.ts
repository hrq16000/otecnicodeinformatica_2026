import { commercialConfig } from "@/lib/config/commercial";
/**
 * Conteúdo localizado (meta, FAQ e Offer) das rotas categoria × local.
 * Espelho em runtime de scripts/lib/category-local.mjs — a paridade entre os
 * dois é validada no CI por scripts/check-faq-parity.mjs.
 */
import { CATEGORIES, type CategoryData, type CategoryId } from "@/pages/hubs/categories";
import { LOCAIS, type LocalData } from "@/pages/hubs/locais";
import { SITE_BASE_URL } from "@/lib/siteConfig";

// Alias legado: a referência é o mínimo pré-aprovado da coleta, não o preço fechado do reparo.
export const PRECO_MINIMO_REPARO = commercialConfig.collection.minimumValue;
export const PRECO_DIAGNOSTICO = commercialConfig.diagnosis.priceValue;
export const GARANTIA_DIAS = 90;

export interface Faixa {
  nome: string;
  raio: string;
  taxa: string;
  janelas: string;
  prazoColetaDias: number;
}

export const FAIXAS: Record<string, Faixa> = {
  f1: { nome: "Faixa 1", raio: "até 8 km", taxa: "sem custo adicional de deslocamento", janelas: "segunda a sexta, sob agendamento", prazoColetaDias: 1 },
  f2: { nome: "Faixa 2", raio: "de 8 a 15 km", taxa: "taxa reduzida informada no aceite", janelas: "terças e quintas", prazoColetaDias: 2 },
  f3: { nome: "Faixa 3", raio: "de 15 a 30 km", taxa: "taxa por distância informada no aceite", janelas: "quartas, em janela única consolidada", prazoColetaDias: 3 },
};

/** faixa + referência de roteiro por local (mesma tabela do prerender). */
export const LOCAL_LOGISTICA: Record<string, { faixa: keyof typeof FAIXAS; referencia: string }> = {
  "curitiba": { faixa: "f1", referencia: "Centro, Batel e Água Verde" },
  "sao-jose-dos-pinhais": { faixa: "f3", referencia: "Centro, Afonso Pena e Costeira" },
  "araucaria": { faixa: "f3", referencia: "Centro, Fazenda Velha e Costeira" },
  "pinhais": { faixa: "f2", referencia: "Centro, Weissópolis e Emiliano Perneta" },
  "colombo": { faixa: "f3", referencia: "Centro, Guaraituba e Maracanã" },
  "campo-largo": { faixa: "f3", referencia: "Centro, Jardim Itália e Ferraria" },
  "almirante-tamandare": { faixa: "f3", referencia: "Centro, Tanguá e Cachoeira" },
  "fazenda-rio-grande": { faixa: "f3", referencia: "Centro, Eucaliptos e Nações" },
  "piraquara": { faixa: "f3", referencia: "Centro, Guarituba e Vila Macedo" },
  "quatro-barras": { faixa: "f3", referencia: "Centro, Jardim Menino Deus e Borda do Campo" },
  "campo-magro": { faixa: "f3", referencia: "Centro e Jardim Cecília" },
  "batel": { faixa: "f1", referencia: "Praça do Japão e Avenida do Batel" },
  "centro": { faixa: "f1", referencia: "Praça Osório e Rua XV de Novembro" },
  "cic": { faixa: "f2", referencia: "Cidade Industrial e Avenida Juscelino Kubitschek" },
  "portao": { faixa: "f1", referencia: "Avenida República Argentina e Parque do Portão" },
  "santa-felicidade": { faixa: "f2", referencia: "Avenida Manoel Ribas e Bosque do Papa" },
  "boqueirao": { faixa: "f2", referencia: "Avenida Marechal Floriano e Terminal do Boqueirão" },
  "cajuru": { faixa: "f2", referencia: "Avenida Prefeito Maurício Fruet e Terminal do Cajuru" },
  "agua-verde": { faixa: "f1", referencia: "Avenida República Argentina e Parque da Barigui" },
};

/** Sintomas curtos por categoria — usados na FAQ localizada (mesma ordem do prerender). */
export const SINTOMAS_FAQ: Record<CategoryId, string[]> = {
  tv: ["TV não liga", "sem imagem (só som)", "linhas e manchas na tela", "backlight apagando", "Smart TV travando", "não reconhece HDMI"],
  som: ["caixa Bluetooth não liga", "soundbar sem som", "home theater chiando", "receiver travando", "bateria de caixa portátil viciada", "Bluetooth não pareia"],
  videogame: ["console não liga", "HDMI sem imagem", "superaquecimento", "não lê disco", "controle com drift", "desliga sozinho"],
  celular: ["tela trincada", "não carrega", "oxidação após queda d'água", "bateria acabando rápido", "sem som no alto-falante", "não liga (placa)"],
};

export const BANCADA: Record<CategoryId, string> = {
  tv: "fonte, placa principal, T-CON e backlight",
  som: "amplificador, fonte, alto-falante e placas de áudio",
  videogame: "microsoldagem de HDMI, troca de pasta térmica e reparo de placa",
  celular: "display, conector de carga, bateria e microsoldagem de placa",
};

export const TITULO_CURTO: Record<CategoryId, string> = {
  tv: "Conserto de TV",
  som: "Conserto de Som",
  videogame: "Conserto de Videogame",
  celular: "Conserto de Celular",
};

/** Corta em fronteira de palavra (espelha scripts/lib/seo-meta.mjs). */
export function clamp(text: string, max = 165): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const at = cut.lastIndexOf(" ");
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,;:·|—-]+$/, "")}…`;
}

export const cityLabel = (l: LocalData) =>
  l.kind === "bairro" ? `${l.nome}, ${l.cidadeMae}` : l.nome;

export const shortLabel = (l: LocalData) =>
  l.kind === "bairro" ? `${l.nome} (Curitiba)` : l.nome;

export const faixaDe = (l: LocalData): Faixa =>
  FAIXAS[LOCAL_LOGISTICA[l.slug]?.faixa ?? "f3"];

export const referenciaDe = (l: LocalData) =>
  LOCAL_LOGISTICA[l.slug]?.referencia ?? "Centro";

export function sintomasDoLocal(cat: CategoryData, local: LocalData): [string, string] {
  const lista = SINTOMAS_FAQ[cat.id];
  const i = Math.max(0, LOCAIS.findIndex((l) => l.slug === local.slug));
  return [lista[i % lista.length], lista[(i + 2) % lista.length]];
}

export const TITLE_MAX = 70;

function titleFor(cat: CategoryData, local: LocalData) {
  const base = `${TITULO_CURTO[cat.id]} em ${shortLabel(local)}`;
  const long = `${base} | Coleta e Bancada`;
  return long.length <= TITLE_MAX ? long : `${base} | Coleta`;
}

export function categoryLocalMeta(cat: CategoryData, local: LocalData) {
  const faixa = faixaDe(local);
  const [s1] = sintomasDoLocal(cat, local);
  return {
    path: `/${cat.slug}/${local.slug}`,
    title: titleFor(cat, local),
    description: clamp(
      `${cat.titlePrefix} em ${cityLabel(local)}/PR: coleta ${faixa.raio}, diagnóstico em bancada de ` +
        `${s1} e coleta com mínimo pré-aprovado de ${commercialConfig.collection.minimumLabel}.`,
    ),
  };
}

export function localizedFaqs(cat: CategoryData, local: LocalData) {
  const label = cityLabel(local);
  const faixa = faixaDe(local);
  const [s1, s2] = sintomasDoLocal(cat, local);
  return [
    {
      q: `Vocês fazem ${cat.titlePrefix.toLowerCase()} em ${label}?`,
      a: `A coleta em ${label} depende da confirmação de cobertura, agenda e deslocamento (${faixa.raio}, ${faixa.nome}). Após aceite, o equipamento é avaliado em bancada e a devolução é combinada.`,
    },
    {
      q: `Como funciona a coleta em ${label}?`,
      a: `A coleta em ${label} é agendada conforme cobertura, distância e disponibilidade. A região de referência para o roteiro é ${referenciaDe(local)}; o horário e os custos são confirmados antes do aceite.`,
    },
    {
      q: `Quanto custa o ${cat.titlePrefix.toLowerCase()} em ${label}?`,
      a: `${commercialConfig.policies.coleta} ${commercialConfig.collection.cancellationRule} O reparo depende de avaliação e aprovação por escrito.`,
    },
    {
      q: `Qual o prazo do serviço para quem é de ${label}?`,
      a: `Para ${cat.nome.toLowerCase()}, o prazo é informado após avaliação, conforme a peça e a complexidade. Qualquer mudança é comunicada antes da execução.`,
    },
    {
      q: `Atendem ${s1} e ${s2} em ${label}?`,
      a: `Avaliamos casos de ${s1} e ${s2} em ${label} conforme compatibilidade e disponibilidade. A avaliação envolve ${BANCADA[cat.id]}, e o laudo informa se o reparo compensa antes de qualquer gasto com peça.`,
    },
  ];
}

export function offerFor(cat: CategoryData, local: LocalData, site = SITE_BASE_URL) {
  const url = `${site}/${cat.slug}/${local.slug}`;
  return {
    "@type": "Offer",
    name: `${cat.titlePrefix} em ${cityLabel(local)}`,
    description: commercialConfig.policies.coleta,
    priceCurrency: "BRL",
    url,
    areaServed: { "@type": local.kind === "bairro" ? "Place" : "City", name: cityLabel(local) },
    priceSpecification: {
      "@type": "PriceSpecification",
      name: "Mínimo pré-aprovado da modalidade de coleta e entrega",
      priceCurrency: commercialConfig.currency,
      minPrice: String(commercialConfig.collection.minimumValue),
    },
  };
}

export const findCategoryById = (id: CategoryId) => CATEGORIES[id];
