// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { commercialConfig } from "./config/commercial";
import { SERVICOS_LOCAL } from "./servicosLocal";

const source = (path: string) => readFileSync(path, "utf8");

describe("R6 — apresentação comercial residual", () => {
  it("deriva o diagnóstico das FAQs locais sem convertê-lo em preço de reparo", () => {
    for (const slug of ["formatacao", "manutencao-de-notebook", "manutencao-de-computador"]) {
      const faq = SERVICOS_LOCAL[slug].faqsLocais.find(item => item.answer.includes(commercialConfig.diagnosis.priceLabel));
      expect(faq?.answer).toContain("Quando aplicável, o diagnóstico");
      expect(faq?.answer).toContain("valor final");
    }
  });

  it("mantém a mesma regra canônica de cancelamento em runtime e no espelho estático", () => {
    const page = source("src/pages/ColetaEntrega.tsx");
    const prerender = source("scripts/curated-routes-meta.mjs");
    const suffix = "A cobrança e a devolução seguem o contrato aprovado.";
    expect(page).toContain("Aplicam-se as condições da coleta: ${REGRA_CANCELAMENTO} " + suffix);
    expect(prerender).toContain("Aplicam-se as condições da coleta: ${commercialConfig.collection.cancellationRule} " + suffix);
    expect(page).toContain("minPrice: COLETA_TAXA_MINIMA");
    expect(page).not.toContain('price: "299.99"');
    expect(page).not.toContain("Você paga apenas o valor do diagnóstico");
  });

  it("não volta a anunciar valores de peças nem pacotes de serviço sem aprovação", () => {
    const montage = source("src/pages/servicos/MontagemPc.tsx");
    expect(montage).toContain("Montagem a partir de ${VALOR_MONTAGEM_PC_GAMER_LABEL}");
    expect(montage).toContain("Montagem convencional simples a partir de ${VALOR_MONTAGEM_PC_CONVENCIONAL_LABEL}");
    expect(montage).toContain("Peças e componentes orçados à parte");
    expect(montage).not.toMatch(/R\$\s*(?:3\.500|5\.000|1\.800)/);
    expect(source("src/components/HomePricingBlock.tsx")).not.toContain("R$ 168,99");
  });
});
