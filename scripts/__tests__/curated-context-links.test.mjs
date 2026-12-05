import { test } from "vitest";
import assert from "node:assert/strict";
import {
  curatedContextLinks,
  inspectCuratedContent,
} from "../lib/curated-context-links.mjs";

const links = (...paths) =>
  paths.map((p) => `<a href="${p}">${p}</a>`).join("");

test("SSR: conta os links do main mesmo depois de divs aninhadas", () => {
  assert.deepEqual(
    curatedContextLinks(
      `<header>${links("/menu")}</header><main><section><div>${links("/a")}</div></section><article>${links("/b", "/c")}</article></main><footer>${links("/rodape")}</footer>`,
    ),
    ["/a", "/b", "/c"],
  );
});

test("menus, header/footer internos, roles e links ocultos não mascaram escassez", () => {
  assert.deepEqual(
    curatedContextLinks(`<main>
    <nav>${links("/nav")}</nav><header>${links("/header")}</header><footer>${links("/footer")}</footer>
    <div role="navigation">${links("/role")}</div><div hidden>${links("/hidden")}</div>
    <div aria-hidden="true">${links("/aria")}</div><div inert>${links("/inert")}</div>
    <template>${links("/template")}</template><!-- ${links("/comment")} -->
    <noscript>${links("/fallback")}</noscript>${links("/real", "/real")}
    </main>`),
    ["/real"],
  );
});

test("somente anchors internos, sem fragmentos, logo ou URLs protocol-relative", () => {
  assert.deepEqual(
    curatedContextLinks(`<main><link href="/css">
    ${links("/a", "/b", "/a", "/logo.webp", "/c#anchor", "//external.test/a", "https://external.test/a", "#fragment", "mailto:user@example.test")}
    <a href='/d'>d</a><a href=/e>e</a>
    </main>`),
    ["/a", "/b", "/d", "/e"],
  );
});

test("só navegação ou main ausente não passa no mínimo de três", () => {
  assert.deepEqual(
    curatedContextLinks(
      `<header>${links("/a", "/b", "/c")}</header><main></main>`,
    ),
    [],
  );
  assert.deepEqual(
    curatedContextLinks(`<body>${links("/a", "/b", "/c")}</body>`),
    [],
  );
});

test("main moderno tem precedência, sem herdar links do fallback", () => {
  assert.deepEqual(
    curatedContextLinks(`<main>${links("/real")}</main>
    <div data-static-shell="1">${links("/a", "/b", "/c")}</div>`),
    ["/real"],
  );
  assert.deepEqual(
    curatedContextLinks(`<main>${links("/a")}</main><main>${links("/b", "/c")}</main>
    <div data-static-shell="1">${links("/a", "/b", "/c")}</div>`),
    [],
  );
});

test("preserva shell legado e noscript explícito, sem contabilizar menus", () => {
  assert.deepEqual(
    curatedContextLinks(`<div data-static-shell="1"><nav>${links("/menu")}</nav>
    <section><div>${links("/a")}</div></section>${links("/b", "/c")}</div>`),
    ["/a", "/b", "/c"],
  );
  assert.deepEqual(
    curatedContextLinks(`<body><noscript><div style="min-height:100vh">
    ${links("/a", "/b", "/c")}</div></noscript></body>`),
    ["/a", "/b", "/c"],
  );
});

test("não roda JavaScript nem contabiliza anchors simuladas em strings", () => {
  assert.deepEqual(
    curatedContextLinks(`<main><script>document.write('<a href="/injetado">x</a>')</script>
    ${links("/real")}</main>`),
    ["/real"],
  );
});

test("SSR streaming: reconhece segmentos React comprovados sem executar scripts", () => {
  assert.deepEqual(
    curatedContextLinks(`<body><!--$?--><template id="B:0"></template><!--/$-->
    <div hidden id="S:0"><template id="P:1"></template></div>
    <div hidden id="S:1"><main>${links("/a", "/b", "/c")}<div hidden>${links("/invisivel")}</div></main></div>
    <script>$RS("S:1","P:1")</script><script>$RC("B:0","S:0")</script>
    </body>`),
    ["/a", "/b", "/c"],
  );
});

test("não confunde hidden comum, instrução ausente ou destino em navegação com SSR válido", () => {
  const source = `<div hidden id="S:1"><main>${links("/a", "/b", "/c")}</main></div>`;
  assert.deepEqual(curatedContextLinks(source), []);
  assert.deepEqual(
    curatedContextLinks(
      `<nav><template id="P:1"></template></nav>${source}<script>$RS("S:1","P:1")</script>`,
    ),
    [],
  );
  assert.deepEqual(
    curatedContextLinks(
      `<template id="P:1"></template><template id="P:1"></template>${source}<script>$RS("S:1","P:1")</script>`,
    ),
    [],
  );
});

test("não conta um segmento que sai do main ao ser transportado", () => {
  assert.deepEqual(
    curatedContextLinks(`<template id="P:1"></template><main>
    <div hidden id="S:1">${links("/a", "/b", "/c")}</div>${links("/real")}</main>
    <script>$RS("S:1","P:1")</script>`),
    ["/real"],
  );
});

test("segmento inserido no main: não conta query como destinos extras", () => {
  assert.deepEqual(
    inspectCuratedContent(
      `<main><h1>Guia</h1><p>Introdução</p><template id="P:1"></template></main>
      <div hidden id="S:1">${links("/a", "/a?utm_source=qa", "/guia", "/b")}</div>
      <script>$RS("S:1","P:1")</script>`,
      { pagePath: "/guia" },
    ).links,
    ["/a", "/b"],
  );
});

test("H1 e introdução são do conteúdo, não da navegação ou hidden", () => {
  const result =
    inspectCuratedContent(`<header><h1>Menu</h1><p>Menu</p></header>
  <main><div style="display:none"><h1>Oculto</h1></div>
  <header><h1>Artigo</h1><p>Introdução real</p></header>
  <div id="dup"></div><span id="dup"></span></main>`);
  assert.deepEqual(result.h1s, ["Artigo"]);
  assert.equal(result.intro, "Introdução real");
  assert.deepEqual(result.duplicateIds, ["dup"]);
});

test("não conta transporte ambíguo para o mesmo template", () => {
  assert.deepEqual(
    curatedContextLinks(`<main><template id="P:1"></template>${links("/real")}</main>
    <div hidden id="S:1">${links("/a")}</div><div hidden id="S:2">${links("/b")}</div>
    <script>$RS("S:1","P:1");$RS("S:2","P:1")</script>`),
    ["/real"],
  );
});

test("extrai metadados reais do head, inclusive duplicatas", () => {
  const result = inspectCuratedContent(`<html><head>
    <title>Guia</title><meta content="Resposta" name="description">
    <link href="/guia" rel="canonical"><meta name="robots" content="index,follow">
    <meta property="og:url" content="/guia"><meta name="robots" content="noindex">
    </head><body><main><h1>Guia</h1><p>Introdução</p></main></body></html>`);
  assert.deepEqual(result.meta, {
    titles: ["Guia"],
    descriptions: ["Resposta"],
    canonicals: ["/guia"],
    robots: ["index,follow", "noindex"],
    ogUrls: ["/guia"],
  });
});

test("CSS hidden, sr-only e detalhes fechados não inflacionam links", () => {
  assert.deepEqual(
    curatedContextLinks(`<main><div class="hidden">${links("/hidden")}</div>
      <span class="sr-only">${links("/sr-only")}</span>
      <details><summary>Mais</summary>${links("/closed")}</details>
      <details open><summary>Leitura</summary>${links("/open")}</details>
      ${links("/real", "/real")}</main>`),
    ["/open", "/real"],
  );
});
