import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const articleSource = read("src/data/blogPostsContent.tsx");
const faqSource = read("src/components/BlogPostFAQ.tsx");
const manifest = read("src/lib/blogEditorialSources.ts");

function record(source, slug) {
  const start = source.indexOf(`  "${slug}": {`);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = source.indexOf("\n  },", start);
  expect(end).toBeGreaterThan(start);
  return source.slice(start, end);
}

describe("R24 F4 — recuperação editorial seletiva", () => {
  it("preserva dados antes de reparar mídia suspeita", () => {
    const slug = "disco-com-setores-defeituosos-smart-o-que-fazer";
    const article = record(articleSource, slug);
    expect(article).toContain("Não espere dias por uma segunda leitura");
    expect(article).toContain("nem aplique corte universal de 90%");
    expect(article).toContain(
      "Prepare a retirada da mídia sem perder a última cópia",
    );
    expect(article).not.toContain("Acima de 90% planeje substituição");
    expect(faqSource).toContain(
      "não espere dias para confirmar uma falha ativa",
    );
    expect(record(manifest, slug)).toContain("seagate-smart-warning-20261101");
  });

  it("não confunde sincronização e migração com cópia validada", () => {
    const slug = "como-migrar-arquivos-para-um-computador-novo";
    const article = record(articleSource, slug);
    expect(article).toContain("Sempre manter neste dispositivo");
    expect(article).toContain(
      "Valide o trabalho real antes de entregar a máquina anterior",
    );
    expect(faqSource).toContain(
      "Um hash igual não comprova que o inventário está completo",
    );
    expect(record(manifest, slug)).toContain("ms-migration-on-demand-20261102");
  });

  it("distingue detecção, autenticação e compatibilidade sem promessa", () => {
    const slug = "rede-wifi-nao-aparece-na-lista-o-que-verificar";
    const article = record(articleSource, slug);
    expect(article).toContain(
      "Wi-Fi 6 no nome comercial não comprova suporte a 6 GHz",
    );
    expect(article).toContain(
      "Esquecer a rede é um teste para um nome que aparece",
    );
    expect(article).toContain(
      "não restaure o roteador para testar uma hipótese",
    );
    expect(record(manifest, slug)).toContain("wifi-6ghz-intel-20261104");
  });
});
