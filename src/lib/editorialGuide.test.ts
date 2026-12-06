import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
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

describe("paridade FAQ com o Markdown realmente renderizado — R12", () => {
  const render = (markdown: string) =>
    renderToStaticMarkup(createElement(ReactMarkdown, { skipHtml: true, children: markdown }));

  it("mantém pergunta e resposta simples visíveis, mesmo com fontes depois", () => {
    const markdown = "## Perguntas frequentes\n### O que medir?\nCapacidade e consumo.\n\n### Quando parar?\nEm caso de risco.\n## Fontes\n[Microsoft](https://learn.microsoft.com/)";
    const html = render(markdown);
    const faq = extractGuideFaq(markdown);
    expect(faq).toHaveLength(2);
    for (const { pergunta, resposta } of faq) {
      expect(html).toContain(`<h3>${pergunta}</h3>`);
      expect(html).toContain(`<p>${resposta}</p>`);
    }
  });

  it("não cria FAQ a partir de comentário HTML que o SSR descarta", () => {
    const markdown = "<!--\n## Perguntas frequentes\n### Oculta?\nResposta oculta.\n-->";
    expect(render(markdown)).not.toContain("Oculta?");
    expect(extractGuideFaq(markdown)).toEqual([]);
  });

  it("não confunde uma cerca com texto após o marcador com fechamento de código", () => {
    const markdown = "```md\n```outro\n## Perguntas frequentes\n### Oculta?\nResposta\n```";
    expect(render(markdown)).not.toContain("<h3>");
    expect(extractGuideFaq(markdown)).toEqual([]);
  });

  it.each([
    "## Perguntas frequentes\n### Pergunta? ###\nResposta",
    "## Perguntas frequentes\n### Pergunta?\nA &amp; B.",
    "## Perguntas frequentes\n### Pergunta?\nResposta\n---",
    "## Perguntas frequentes\n### Pergunta?\nResposta\n+",
    "## Perguntas frequentes\n### Pergunta?\nResposta\n1.",
    "## Perguntas frequentes\n### Pergunta?\nResposta\n## Fontes\nTexto\n## Perguntas frequentes\n### Outra?\nResposta",
    "## Perguntas frequentes\n### Pergunta?\nResposta\n## Fontes\nTexto\n\nPerguntas frequentes\n--------------------",
  ])("não emite schema para sintaxe que não garante paridade: %s", (markdown) => {
    expect(extractGuideFaq(markdown)).toEqual([]);
  });
});

describe("recovered battery guide SQL (issue #32)", () => {
  const migration = readFileSync(
    new URL("../../supabase/migrations/20261205090000_refina_guia_bateria.sql", import.meta.url),
    "utf8",
  );
  const markdown = migration.match(/\$conteudo\$([\s\S]*?)\$conteudo\$/)?.[1] ?? "";
  it("preserves the original row guard, slug and publication/indexing flags", () => {
    expect(migration).toMatch(/WHERE slug = 'bateria-do-notebook-dura-pouco'\s+AND titulo = 'Bateria do notebook dura pouco: desgaste, configuração ou defeito\?'\s+AND updated_at = created_at;/);
    const updatedColumns = migration.match(/\nSET\s+([\s\S]*?)\nWHERE /)?.[1] ?? "";
    expect(updatedColumns).toContain("conteudo = $conteudo$");
    expect(updatedColumns).not.toMatch(/^\s*(?:slug|publicado|indexavel|tipo|id|created_at)\s*=/m);
  });
  it("has five visible FAQs and the safety guidance before the diagnostic", () => {
    expect(markdown).toContain("powercfg /batteryreport");
    expect(markdown).toContain("não existe um percentual universal");
    expect(markdown).toContain("interrompa o uso");
    expect(markdown.indexOf("Antes de testar")).toBeLessThan(markdown.indexOf("Gere o relatório"));
    expect(extractGuideFaq(markdown)).toHaveLength(5);
    expect(markdown).toContain("https://support.microsoft.com/");
    expect(markdown).toContain("https://learn.microsoft.com/");
  });
});
