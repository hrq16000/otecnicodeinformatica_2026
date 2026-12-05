import { describe, expect, it } from "vitest";
import { extractGuideFaq, guideIsComplete, safeGuideUrl } from "./editorialGuide";

describe("editorialGuide", () => {
  it("não aceita conteúdo publicado vazio como guia", () => {
    expect(guideIsComplete({ titulo: "Guia", meta_description: "Descrição", conteudo: "  " })).toBe(false);
  });
  it("mantém URLs internas e fontes HTTPS, bloqueia protocolos ativos e URLs ambíguas", () => {
    expect(safeGuideUrl("/blog/backup-como-proteger-seus-arquivos")).toBe("/blog/backup-como-proteger-seus-arquivos");
    expect(safeGuideUrl("https://learn.microsoft.com/")).toBe("https://learn.microsoft.com/");
    for (const bad of ["javascript:alert(1)", "//externo.example", "/\\externo.example", "data:text/html,x", "https://user:pass@example.com", " javascript:alert(1)"]) {
      expect(safeGuideUrl(bad)).toBe("");
    }
  });
  it("extrai somente H3 da seção FAQ real, sem criar perguntas de um bloco de código", () => {
    const markdown = "```md\n## Perguntas frequentes\n### Falsa\nResposta\n```\n## Perguntas frequentes\n### O que medir?\nCapacidade e consumo.\n\n### Quando parar?\nEm caso de risco.\n## Fontes\nTexto";
    expect(extractGuideFaq(markdown)).toEqual([
      { pergunta: "O que medir?", resposta: "Capacidade e consumo." },
      { pergunta: "Quando parar?", resposta: "Em caso de risco." },
    ]);
    expect(extractGuideFaq("## Perguntas frequentes\n### Duplicada\nOk\n### Duplicada\nOutra")).toEqual([]);
    expect(extractGuideFaq("## Perguntas frequentes\n### Q\n<script>foo</script>")).toEqual([]);
  });
});
