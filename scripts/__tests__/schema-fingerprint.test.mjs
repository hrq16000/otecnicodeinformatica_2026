import { describe, expect, it } from "vitest";
import {
  breadcrumbVisivel,
  faqVisivel,
  relatorioDeSchema,
  schemaFingerprint,
} from "../lib/schema-fingerprint.mjs";

describe("inspeção semântica do HTML editorial SSR", () => {
  it("lê FAQ accordion sem incluir índice, sinal decorativo ou conteúdo oculto", () => {
    const html = `<article>
      <details><summary>Índice do artigo</summary></details>
      <section data-faq-visivel>
        <details><summary><span>Como testar?</span><span aria-hidden="true">+</span></summary>
          <p>Uma resposta apresentada ao usuário.</p></details>
        <details hidden><summary>Pergunta oculta?</summary></details>
      </section>
    </article>`;
    expect(faqVisivel(html)).toEqual(["Como testar?"]);
  });

  it("lê perguntas incorporadas no artigo e encerra no H2 seguinte", () => {
    const html = `<article>
      <h2>Diagnóstico</h2><h3>Um subtítulo comum?</h3>
      <h2 id="perguntas-frequentes">Perguntas frequentes</h2>
      <h3>Entrada d&#x27;água?</h3><p>Resposta real.</p>
      <h3>Como usar <strong>rsync</strong>?</h3><p>Outra resposta.</p>
      <h3 hidden>Pergunta não visível?</h3>
      <h2>Referências</h2><h3>Fonte documental</h3>
    </article>`;
    expect(faqVisivel(html)).toEqual(["Entrada d'água?", "Como usar rsync?"]);
  });

  it("não deriva perguntas visíveis do JSON-LD nem de headings fora da FAQ", () => {
    const schema = {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Pergunta realmente ausente?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Uma resposta apenas no schema.",
          },
        },
      ],
    };
    const html = `<article><h2>Outras questões</h2>
      <h3>Pergunta realmente ausente?</h3></article>
      <script type="application/ld+json">${JSON.stringify(schema)}</script>`;
    const resultado = relatorioDeSchema(html);
    expect(resultado.faqVisivel).toEqual([]);
    expect(resultado.faqSchema.map((item) => item.q)).toEqual([
      "Pergunta realmente ausente?",
    ]);
    expect(resultado.fingerprint).toBe(schemaFingerprint(html).fingerprint);
  });

  it("ignora somente separadores ocultos e preserva ordem e níveis reais", () => {
    const trilha = (
      extra = "",
    ) => `<nav aria-label="breadcrumb" data-breadcrumb>
      <ol>
        <li><a href="/">Início</a></li>
        <li aria-hidden="true">/</li>
        <li><a href="/blog">Blog</a></li>
        <li aria-hidden="true">/</li>
        ${extra}
        <li aria-current="page">Guia técnico</li>
      </ol>
    </nav>`;
    expect(breadcrumbVisivel(trilha())).toEqual([
      "Início",
      "Blog",
      "Guia técnico",
    ]);
    expect(breadcrumbVisivel(trilha("<li>Categoria</li>"))).toEqual([
      "Início",
      "Blog",
      "Categoria",
      "Guia técnico",
    ]);
  });

  it("não toma breadcrumb ou FAQ ocultos como evidência visível", () => {
    const html = `<main hidden>
      <nav aria-label="breadcrumb"><ol><li>Início</li></ol></nav>
      <article><h2>Perguntas frequentes</h2><h3>Oculta?</h3></article>
    </main>`;
    expect(breadcrumbVisivel(html)).toEqual([]);
    expect(faqVisivel(html)).toEqual([]);
  });
});
