import { test } from "vitest";
import assert from "node:assert/strict";
import { curatedContextLinks } from "../lib/curated-context-links.mjs";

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
