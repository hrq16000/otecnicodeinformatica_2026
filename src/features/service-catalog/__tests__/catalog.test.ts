import { describe, expect, it } from "vitest";
import { createCatalogModel, matchesCatalogFaq, renderCatalogMarkup } from "../js/catalog-renderer.js";
import { buildCatalogFaqSchema, serializeCatalogJsonLd } from "../js/schema-ldjson.js";

describe("catálogo semântico", () => {
  const model = createCatalogModel();
  it("usa seis rotas únicas e não promete média sem medição", () => {
    expect(model.services).toHaveLength(6);
    expect(new Set(model.services.map((service) => service.path)).size).toBe(6);
    expect(model.faq).toHaveLength(10);
    expect(model.services.every((service) => service.averageDurationMinutes === null && service.warranty && service.duration)).toBe(true);
  });
  it("busca sem sensibilidade a acentos, hífen ou caixa", () => {
    const wifi = model.faq.find((item) => item.id === "wifi")!;
    expect(matchesCatalogFaq(wifi, "WI FI")).toBe(true);
    expect(matchesCatalogFaq(wifi, "sinal FRACO")).toBe(true);
    expect(matchesCatalogFaq(wifi, "ransomware")).toBe(false);
    expect(matchesCatalogFaq(wifi, "")).toBe(true);
  });
  it("FAQPage usa as mesmas perguntas e respostas e mantém escaping em SSR", () => {
    const schema = buildCatalogFaqSchema(model.faq, { canonicalUrl: "https://example.test/servicos" });
    expect(schema.mainEntity).toEqual(model.faq.map((item) => ({
      "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer },
    })));
    expect(serializeCatalogJsonLd({ test: "</script>" })).not.toContain("</script>");
    expect(renderCatalogMarkup(model, { accordion: "single" })).toContain('name="oti-catalog-accordion"');
  });
});
