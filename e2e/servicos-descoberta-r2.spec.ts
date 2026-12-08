import { expect, test, type APIRequestContext } from "@playwright/test";
import { SITE_URL } from "./site-env";
import { DISCOVERY_R2 } from "./fixtures/servicos-descoberta-r2";
import commercialConfig from "../config/commercial-policy.mjs";

const markup = (html: string) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ");

const text = (html: string) =>
  markup(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

function mainMarkup(html: string) {
  const body = markup(html).match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0] ?? "";
  expect(body, "conteúdo principal SSR").not.toBe("");
  return body;
}

function mainLinks(html: string) {
  return [...mainMarkup(html).matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map(
    (m) => m[1],
  );
}

type Offer = {
  price: string;
  priceCurrency: string;
  priceSpecification?: { minPrice: string };
};

type Node = {
  "@type"?: string;
  "@graph"?: Node[];
  "@id"?: string;
  url?: string;
  name?: string;
  offers?: Offer;
  itemListElement?: { position: number; name: string; item?: string }[];
  mainEntity?: { name: string; acceptedAnswer: { text: string } }[];
};

const nodes = (html: string): Node[] => {
  const flatten = (node: Node | Node[]): Node[] =>
    Array.isArray(node)
      ? node.flatMap(flatten)
      : [node, ...(node["@graph"] ?? []).flatMap(flatten)];
  return [
    ...html.matchAll(
      /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].flatMap((m) => flatten(JSON.parse(m[1])));
};

// Compare the actual JSON-LD price with visible SSR, not a price-label prefix
// or serialized hydration data; an integer label must include the cents.
function assertVisibleOffer(html: string, offer: Offer, path: string) {
  const price = Number(offer.price);
  expect(Number.isFinite(price) && price > 0, path).toBe(true);
  expect(offer.priceCurrency, path).toBe("BRL");
  const amount = price.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const label = `R$ ${amount}`;
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  expect(text(mainMarkup(html)), path).toMatch(
    new RegExp(`${escaped}(?![\\d,])`),
  );
  return label;
}

async function indexed(request: APIRequestContext, path: string) {
  const response = await request.get(path, { maxRedirects: 0 });
  expect(response.status(), path).toBe(200);
  const html = await response.text();
  // No streaming, metadata hoistable pode chegar após o head inicial.
  // Inspeciona toda a resposta HTTP, sem contar scripts serializados.
  const raw = markup(html);
  expect(
    [...raw.matchAll(/<link\s+rel="canonical"[^>]*href="([^"]+)"/gi)].map(
      (m) => m[1],
    ),
    path,
  ).toEqual([`${SITE_URL}${path}`]);
  const robots = [
    ...raw.matchAll(/<meta\s+name="robots"\s+content="([^"]+)"/gi),
  ].map((m) => m[1]);
  expect(robots, path).toHaveLength(1);
  expect(robots[0]).toMatch(/\bindex\b/i);
  expect(robots[0]).not.toMatch(/\bnoindex\b/i);
  expect(response.headers()["x-robots-tag"] ?? "").not.toMatch(/\bnoindex\b/i);
  return html;
}

for (const item of DISCOVERY_R2) {
  test(`R2: ${item.slug} — conteúdo, schema e reciprocidade HTTP`, async ({
    request,
  }) => {
    const path = `/servicos/${item.slug}`;
    const html = await indexed(request, path);
    const raw = markup(html);
    const headings = [...raw.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    expect(headings, path).toHaveLength(1);
    expect(text(headings[0][1])).not.toBe("");
    const titles = [...raw.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
    expect(titles, path).toHaveLength(1);
    expect(text(titles[0][1])).not.toBe("");
    const descriptions = [
      ...raw.matchAll(/<meta\s+name="description"\s+content="([^"]+)"/gi),
    ];
    expect(descriptions, path).toHaveLength(1);
    expect(descriptions[0][1].length).toBeGreaterThan(40);

    const content = text(raw);
    expect(content).toContain(item.title);
    expect(content).toContain(item.snippet);
    expect(content).toContain("consultamos a operação própria");
    expect(content).toContain(
      "disponibilidade de parceiros; não há confirmação automática de visita",
    );

    const schema = nodes(html);
    const services = schema.filter((n) => n["@type"] === "Service");
    expect(services).toHaveLength(1);
    expect(services[0].url).toBe(`${SITE_URL}${path}`);
    expect(content).toContain(services[0].name!);
    const expectedPrice =
      item.slug === "montagem-de-pc"
        ? commercialConfig.assembly.conventional.priceValue
        : commercialConfig.diagnosis.priceValue;
    expect(services[0].offers?.priceCurrency).toBe("BRL");
    expect(Number(services[0].offers?.price)).toBe(expectedPrice);
    expect(Number(services[0].offers?.priceSpecification?.minPrice)).toBe(
      expectedPrice,
    );
    const visiblePrice = assertVisibleOffer(html, services[0].offers!, path);
    if (item.slug === "montagem-de-pc") {
      expect(text(mainMarkup(html))).toContain(
        `Montagem convencional a partir de ${visiblePrice} (mão de obra) • Escopo sujeito à avaliação`,
      );
      expect(content).toContain(commercialConfig.assembly.gamer.priceLabel);
      expect(content).toContain("mão de obra");
    }

    const breadcrumbs = schema.filter((n) => n["@type"] === "BreadcrumbList");
    expect(breadcrumbs).toHaveLength(1);
    const items = breadcrumbs[0].itemListElement ?? [];
    expect(items.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(items[1].item).toBe(`${SITE_URL}/servicos`);
    expect(items[2].item).toBe(`${SITE_URL}${path}`);
    expect(content).toContain(items[2].name);

    const faq = schema.filter((n) => n["@type"] === "FAQPage");
    expect(faq).toHaveLength(1);
    const questions = faq[0].mainEntity ?? [];
    const visibleFAQ =
      raw.match(/<section\b[^>]*id="faq"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? "";
    expect(questions.length).toBeGreaterThan(0);
    expect([...visibleFAQ.matchAll(/<h3\b[^>]*>/gi)]).toHaveLength(
      questions.length,
    );
    for (const q of questions) {
      expect(q.acceptedAnswer.text.length).toBeGreaterThan(10);
      expect(text(visibleFAQ)).toContain(text(q.name));
      expect(text(visibleFAQ)).toContain(text(q.acceptedAnswer.text));
    }

    const outbound = mainLinks(html);
    for (const destination of [item.problem, item.guide, ...item.regional]) {
      expect(outbound, `${path} -> ${destination}`).toContain(destination);
      const target = await indexed(request, destination);
      expect(mainLinks(target), `${destination} -> ${path}`).toContain(path);
      if (item.regional.includes(destination)) {
        for (const node of nodes(target)) {
          if (node.offers?.price != null) {
            assertVisibleOffer(target, node.offers, destination);
          }
        }
      }
    }
  });
}

test("R2: sitemap e robots preservam as 44 URLs únicas da matriz", async ({
  request,
}) => {
  const target = [
    ...new Set(
      DISCOVERY_R2.flatMap((item) => [
        `/servicos/${item.slug}`,
        item.problem,
        item.guide,
        ...item.regional,
      ]),
    ),
  ];
  expect(target).toHaveLength(44);
  const index = await request.get("/sitemap-index.xml");
  expect(index.status()).toBe(200);
  const indexXml = await index.text();
  const allLocations: string[] = [];
  for (const file of [
    "sitemap-main.xml",
    "sitemap-servicos.xml",
    "sitemap-problemas.xml",
  ]) {
    expect(indexXml).toContain(`${SITE_URL}/${file}`);
    const response = await request.get(`/${file}`);
    expect(response.status()).toBe(200);
    allLocations.push(
      ...[...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
        (m) => m[1],
      ),
    );
  }
  for (const path of target) {
    expect(
      allLocations.filter((url) => url === `${SITE_URL}${path}`),
      path,
    ).toHaveLength(1);
  }
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const rules = await robots.text();
  expect(rules).toContain(`Sitemap: ${SITE_URL}/sitemap-index.xml`);
  expect(rules).not.toMatch(/^Disallow:\s*\/\s*$/m);
});
