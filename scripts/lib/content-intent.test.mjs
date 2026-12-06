import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const checker = fileURLToPath(
  new URL("../check-content-intent.mjs", import.meta.url),
);

function article(slug, title, content) {
  return `  "${slug}": {
    title: "${title}",
    content: (<>
      ${content}
    </>),
  },`;
}

function node(
  slug,
  { intent = "informational", topic = slug, bridges = [] } = {},
) {
  return `  {
    url: "/blog/${slug}",
    intent: "${intent}",
    topic: "${topic}",
    bridgesTo: ${JSON.stringify(bridges)},
    doNotDuplicate: [],
  },`;
}

function run(
  t,
  { base = [], supplemental = [], nodes = [], approved = [], prices = "" },
) {
  const dir = mkdtempSync(path.join(tmpdir(), "content-intent-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  function write(relative, content) {
    const file = path.join(dir, relative);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  write(
    "src/data/blogPostsContent.tsx",
    `export const blogPostsContentBase = {\n${base.join("\n")}\n};\n`,
  );
  write(
    "src/data/blogSupplementalPosts.tsx",
    `export const blogSupplementalPosts = {\n${supplemental.join("\n")}\n};\nexport default blogSupplementalPosts;\n`,
  );
  write(
    "src/lib/contentIntentMap.ts",
    `export const contentIntentMap = [\n${nodes.join("\n")}\n];\n`,
  );
  write(
    "src/lib/blogEditorialRegistry.ts",
    approved.map((slug) => `{ slug: "${slug}" }`).join("\n"),
  );
  write("src/lib/precosConfig.ts", prices);
  const result = spawnSync(process.execPath, [checker], {
    cwd: dir,
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  return { code: result.status, output: result.stdout + result.stderr };
}

test("lê o módulo principal e o suplementar, com Link e âncora literal", (t) => {
  const result = run(t, {
    base: [
      article(
        "principal",
        "Principal",
        '<Link to="/blog/suplementar">Contexto</Link>',
      ),
    ],
    supplemental: [
      article(
        "suplementar",
        "Suplementar",
        '<a className="contexto"\n href="/blog/principal">Contexto</a>',
      ),
    ],
    nodes: [
      node("principal", { bridges: ["/blog/suplementar"] }),
      node("suplementar", { bridges: ["/blog/principal"] }),
    ],
    approved: ["principal", "suplementar"],
  });
  assert.equal(result.code, 0, result.output);
  assert.match(result.output, /2 URLs, 2 pares/);
});

test("a versão suplementar prevalece, sem resgatar pontes da versão substituída", (t) => {
  const result = run(t, {
    base: [
      article("sobreposto", "Legado", '<Link to="/blog/legado">Legado</Link>'),
    ],
    supplemental: [
      article("sobreposto", "Novo", '<a href="/blog/novo">Novo</a>'),
    ],
    nodes: [node("sobreposto", { bridges: ["/blog/novo", "/blog/legado"] })],
    approved: ["sobreposto"],
  });
  assert.equal(result.code, 1);
  assert.match(result.output, /1 falha\(s\)/);
  assert.match(
    result.output,
    /sobreposto: ponte declarada ausente .* -> \/blog\/legado/,
  );
  assert.doesNotMatch(result.output, /ausente .* -> \/blog\/novo/);
});

test("não toma URL semelhante, atributo não navegável ou ponte de outro artigo como link", (t) => {
  const result = run(t, {
    base: [
      article(
        "primeiro",
        "Primeiro",
        '<Link to="/blog/alvo-extra">Outro</Link>',
      ),
      article("segundo", "Segundo", '<Link to="/blog/alvo">Alvo</Link>'),
    ],
    supplemental: [
      article(
        "terceiro",
        "Terceiro",
        '<span data-href="/blog/alvo">Texto</span><a href="/blog/alvo-extra">Outro</a>',
      ),
      article("quarto", "Quarto", '<a href="/blog/alvo">Alvo</a>'),
    ],
    nodes: [
      node("primeiro", { bridges: ["/blog/alvo"] }),
      node("segundo", { bridges: ["/blog/alvo"] }),
      node("terceiro", { bridges: ["/blog/alvo"] }),
      node("quarto", { bridges: ["/blog/alvo"] }),
    ],
    approved: ["primeiro", "segundo", "terceiro", "quarto"],
  });
  assert.equal(result.code, 1);
  assert.match(result.output, /2 falha\(s\)/);
  assert.match(result.output, /primeiro: ponte declarada ausente/);
  assert.match(result.output, /terceiro: ponte declarada ausente/);
  assert.doesNotMatch(
    result.output,
    /(?:segundo|quarto): ponte declarada ausente/,
  );
});

test("mantém aprovação, existência, tutorial comercial, preço e título duplicado", (t) => {
  const result = run(t, {
    base: [
      article("principal", "Mesmo título", "<p>R$ 299,99 — setup.exe</p>"),
    ],
    supplemental: [
      article(
        "suplementar",
        "Mesmo título",
        "<p>R$ 199,99 — Media Creation Tool</p>",
      ),
    ],
    nodes: [
      node("principal", { intent: "commercial" }),
      node("suplementar", { intent: "commercial" }),
      node("inexistente"),
    ],
    approved: ["principal", "inexistente"],
    prices: "R$ 100,00",
  });
  assert.equal(result.code, 1);
  assert.match(result.output, /7 falha\(s\)/);
  assert.match(
    result.output,
    /artigo do mapa sem aprovação no registro editorial: suplementar/,
  );
  assert.match(
    result.output,
    /artigo declarado no mapa não existe nos módulos estáticos do blog: inexistente/,
  );
  for (const slug of ["principal", "suplementar"]) {
    assert.match(
      result.output,
      new RegExp(`${slug}: página comercial repete passo a passo`),
    );
    assert.match(
      result.output,
      new RegExp(`${slug}: valor .* não existe em src/lib/precosConfig.ts`),
    );
  }
  assert.match(result.output, /título duplicado entre principal e suplementar/);
});

test("mantém unicidade de URL e tema/intenção e bloqueio de slug local", (t) => {
  const result = run(t, {
    base: [article("guia-curitiba", "Guia local", "<p>Texto</p>")],
    nodes: [node("guia-curitiba"), node("guia-curitiba")],
    approved: ["guia-curitiba"],
  });
  assert.equal(result.code, 1);
  assert.match(result.output, /URL declarada duas vezes/);
  assert.match(result.output, /tema × intenção duplicado/);
  assert.match(result.output, /rota editorial com cidade no slug/);
});
