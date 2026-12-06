import { test, expect } from "vitest";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { CATEGORIES, LOCAIS, localizedFaqs } from "../lib/category-local.mjs";

const script = fileURLToPath(
  new URL("../report-faq-parity.mjs", import.meta.url),
);
const categoria = CATEGORIES.find((c) => c.slug === "conserto-celular");
const local = LOCAIS.find((l) => l.slug === "araucaria");
const rota = "/conserto-celular/araucaria";
const faqs = localizedFaqs(categoria, local);
const alvo = faqs.find((f) => f.q.includes("d'água"));

function relatorio(entidade, omitirPergunta = false) {
  const raiz = mkdtempSync(join(tmpdir(), "oti-faq-parity-"));
  try {
    const arquivo = join(raiz, "dist", rota, "index.html");
    mkdirSync(dirname(arquivo), { recursive: true });
    const escape = (s) => s.replace(/'/g, entidade);
    const visivel = faqs
      .map(
        (f) =>
          `<section><h2>${omitirPergunta && f === alvo ? "Pergunta indisponível" : escape(f.q)}</h2><p>${escape(f.a)}</p></section>`,
      )
      .join("");
    const schema = {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };
    writeFileSync(
      arquivo,
      `<main>${visivel}</main><script type="application/ld+json">${JSON.stringify(schema)}</script>`,
    );
    execFileSync(process.execPath, [script, "dist"], {
      cwd: raiz,
      encoding: "utf8",
    });
    return readFileSync(join(raiz, "public/reports/faq-parity.csv"), "utf8")
      .split("\n")
      .find((linha) => linha.startsWith(`"${rota}","`));
  } finally {
    rmSync(raiz, { recursive: true, force: true });
  }
}

test.each(["&#x27;", "&#39;"])(
  "relatório reconhece apóstrofo HTML %s em perguntas e respostas SSR",
  (entidade) => {
    expect(alvo).toBeDefined();
    expect(relatorio(entidade)).toMatch(/,"0","","ok"$/);
  },
);

test("normalização não mascara pergunta realmente ausente", () => {
  const linha = relatorio("&#x27;", true);
  expect(linha).toContain("pergunta só no JSON-LD");
  expect(linha).toMatch(/,"divergente"$/);
});
