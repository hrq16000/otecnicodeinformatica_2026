import { expect, test, type APIRequestContext } from "@playwright/test";
import { SITE_URL } from "./site-env";

// Prova da intervenção nos serviços-pai: HTML HTTP, sem hidratação,
// com conteúdo, FAQPage e caminhos canônicos reais (inclusive os destinos).
const cases = [
  {
    path: "/servicos/upgrade-ssd-ram",
    regional: "upgrade-ssd",
    snippets: [
      "padrão e limite de memória",
      "peça, instalação, backup e migração",
    ],
    support: ["/decisoes/ssd-ou-memoria-ram"],
  },
  {
    path: "/servicos/recuperacao-de-dados",
    regional: "backup-recuperacao",
    snippets: [
      "sem enviar arquivos particulares nem senhas",
      "mídia de destino separada",
    ],
    support: ["/problemas/arquivos-apagados", "/problemas/hd-fazendo-barulho"],
  },
  {
    path: "/servicos/redes-e-wifi",
    regional: "redes-wifi",
    snippets: [
      "instalação de infraestrutura nova são escopos diferentes",
      "pontos de teste e os critérios de validação",
    ],
    support: ["/problemas/wifi-instavel", "/problemas/impressora-nao-imprime"],
  },
];

const visible = (html: string) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

type Schema = {
  "@type"?: string;
  "@graph"?: Schema[];
  url?: string;
  mainEntity?: { name: string; acceptedAnswer: { text: string } }[];
};

function schemas(html: string): Schema[] {
  const flatten = (node: Schema | Schema[]): Schema[] =>
    Array.isArray(node)
      ? node.flatMap(flatten)
      : [node, ...(node["@graph"] ?? []).flatMap(flatten)];
  return [
    ...html.matchAll(
      /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].flatMap((match) => flatten(JSON.parse(match[1])));
}

async function indexedHtml(request: APIRequestContext, path: string) {
  const response = await request.get(path, { maxRedirects: 0 });
  expect(response.status(), path).toBe(200);
  const html = await response.text();
  // O SSR em streaming pode emitir metadata hoistable depois do head inicial.
  // Inspecionar a resposta completa, incluindo eventuais duplicatas.
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const canonical = [
    ...markup.matchAll(/<link\s+rel="canonical"[^>]*href="([^"]+)"/gi),
  ].map((m) => m[1]);
  expect(canonical, path).toEqual([`${SITE_URL}${path}`]);
  const robots = [
    ...markup.matchAll(/<meta\s+name="robots"\s+content="([^"]+)"/gi),
  ].map((m) => m[1]);
  expect(robots, path).toHaveLength(1);
  expect(robots[0]).toMatch(/\bindex\b/i);
  expect(robots[0]).not.toMatch(/\bnoindex\b/i);
  expect(response.headers()["x-robots-tag"] ?? "").not.toMatch(/\bnoindex\b/i);
  return html;
}

function links(html: string) {
  return [
    ...html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi),
  ].map((m) => m[1]);
}

for (const { path, regional, snippets, support } of cases) {
  test(`${path}: descoberta comercial no SSR sem drift de SEO`, async ({
    request,
  }) => {
    const html = await indexedHtml(request, path);
    const text = visible(html);
    for (const snippet of snippets) expect(text).toContain(snippet);

    const nodes = schemas(html);
    const service = nodes.filter((node) => node["@type"] === "Service");
    expect(service).toHaveLength(1);
    expect(service[0].url).toBe(`${SITE_URL}${path}`);
    const faq = nodes.filter((node) => node["@type"] === "FAQPage");
    expect(faq).toHaveLength(1);
    const questions = faq[0].mainEntity ?? [];
    expect(questions.length).toBeGreaterThan(0);
    const section =
      html.match(/<section\b[^>]*id="faq"[^>]*>[\s\S]*?<\/section>/i)?.[0] ??
      "";
    for (const question of questions) {
      expect(question.acceptedAnswer.text.length).toBeGreaterThan(10);
      expect(visible(section)).toContain(visible(question.name));
      expect(visible(section)).toContain(visible(question.acceptedAnswer.text));
    }

    const outgoing = links(html);
    for (const city of ["curitiba", "sao-jose-dos-pinhais"]) {
      const destination = `/servicos/${regional}/${city}`;
      expect(outgoing).toContain(destination);
      const local = await indexedHtml(request, destination);
      expect(links(local)).toContain(path);
    }
    for (const destination of support) {
      expect(outgoing).toContain(destination);
      await indexedHtml(request, destination);
    }
  });
}
