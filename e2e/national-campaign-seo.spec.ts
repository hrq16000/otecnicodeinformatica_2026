import { test, expect } from "@playwright/test";
import { SITE_URL } from "./site-env";
import { nationalSupportCampaign as campaign } from "../config/national-support-campaign.mjs";

const clean = (html: string) =>
  html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

function metaValues(head: string, key: string) {
  return [...head.matchAll(/<meta\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .filter((tag) =>
      new RegExp(`\\b(?:name|property)=["']${key}["']`, "i").test(tag),
    )
    .map((tag) => tag.match(/\bcontent=["']([^"']*)["']/i)?.[1] ?? "");
}

test("campanha Brasil: head SSR exclusivo, FAQ e imagem social real", async ({
  request,
}) => {
  const response = await request.get(
    `${campaign.path}?utm_source=qa&utm_medium=whatsapp`,
  );
  expect(response.status()).toBe(200);
  const html = await response.text();
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
  expect(head).not.toBe("");
  const image = `${SITE_URL}${campaign.socialImage.image}`;
  const canonical = `${SITE_URL}${campaign.path}`;
  expect(
    [...head.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)].map(
      ([tag]) => tag.match(/href=["']([^"']*)["']/)?.[1],
    ),
  ).toEqual([canonical]);
  expect(
    [...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map(([, value]) =>
      clean(value),
    ),
  ).toEqual([campaign.title]);
  expect(metaValues(head, "description")).toEqual([campaign.description]);
  expect(metaValues(head, "og:url")).toEqual([canonical]);
  expect(metaValues(head, "og:title")).toEqual([campaign.title]);
  expect(metaValues(head, "og:description")).toEqual([campaign.description]);
  for (const key of ["og:image", "og:image:secure_url", "twitter:image"]) {
    expect(metaValues(head, key)).toEqual([image]);
  }
  expect(metaValues(head, "og:image:width")).toEqual(["1200"]);
  expect(metaValues(head, "og:image:height")).toEqual(["630"]);
  expect(metaValues(head, "og:image:type")).toEqual(["image/jpeg"]);
  expect(metaValues(head, "og:image:alt")).toEqual([campaign.socialImage.alt]);
  expect(metaValues(head, "twitter:card")).toEqual(["summary_large_image"]);
  expect(metaValues(head, "robots")).toEqual(["index, follow"]);
  expect(metaValues(head, "geo.placename")).toEqual([]);
  expect(metaValues(head, "geo.region")).toEqual([]);

  const body = clean(html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "");
  const faqNodes = [
    ...html.matchAll(
      /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ]
    .flatMap(([, json]) => {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : (parsed["@graph"] ?? [parsed]);
    })
    .filter((node) => node["@type"] === "FAQPage");
  expect(faqNodes).toHaveLength(1);
  expect(faqNodes[0].mainEntity).toEqual(
    campaign.faq.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  );
  for (const { question, answer } of campaign.faq) {
    expect(body).toContain(clean(question));
    expect(body).toContain(clean(answer));
  }

  const media = await request.get(campaign.socialImage.image);
  expect(media.status()).toBe(200);
  expect(media.headers()["content-type"]).toMatch(/^image\/jpeg/);
  const regional = await request.get("/oferta-suporte-curitiba");
  expect(regional.status()).toBe(200);
  const regionalHead =
    (await regional.text()).match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ??
    "";
  expect(metaValues(regionalHead, "og:url")).toEqual([
    `${SITE_URL}/oferta-suporte-curitiba`,
  ]);
  expect(metaValues(regionalHead, "og:image")).not.toContain(image);
});

for (const path of [
  "/servicos",
  "/atendimento-remoto",
  "/problemas/computador-lento",
  "/problemas/notebook-nao-liga",
]) {
  test(`link contextual SSR para campanha nacional: ${path}`, async ({
    request,
  }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    const html = await res.text();
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
    expect(main).toMatch(/<a\b[^>]*href=["']\/oferta-suporte-brasil["']/);
  });
}
