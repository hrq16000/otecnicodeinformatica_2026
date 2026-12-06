import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { blogPostsContentBase } from "@/data/blogPostsContent";
import { blogSupplementalPosts } from "@/data/blogSupplementalPosts";
import { programmaticPosts } from "@/data/blogProgrammaticPosts";
import { extractEmbeddedFaq } from "@/lib/articleEmbeddedFaq";
import {
  getEditorialApproval,
  isEditorialApproved,
} from "@/lib/blogEditorialRegistry";
import {
  getArticleSources,
  getTechnicalReviewStatus,
} from "@/lib/blogEditorialSources";

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

// Mesma precedência do loader SSR/BlogPost; a versão-base não é reativada.
const posts = {
  ...blogPostsContentBase,
  ...blogSupplementalPosts,
  ...programmaticPosts,
};
const windows = "como-instalar-windows-11-do-zero";
const display = "como-trocar-tela-notebook-passo-a-passo";
const printer = "impressora-offline-como-resolver";

const htmlOf = (slug: string) =>
  renderToStaticMarkup(posts[slug].content).replace(/\s+/g, " ");

describe("F3/R15 — recuperação focal de guias existentes", () => {
  it("SSD ausente: diagnóstico não destrutivo e ponte para o guia dedicado", () => {
    const html = htmlOf(windows);
    expect(html).toContain("detectada na BIOS/UEFI, sem gravar no disco");
    expect(html).toContain("driver oficial para a controladora de armazenamento");
    expect(html).toContain("Não altere o modo da controladora por tentativa");
    expect(html).toContain("nem exclua partições de outro disco");
    expect(html).toContain(
      'href="/blog/ssd-nao-aparece-no-instalador-do-windows"',
    );
    expect(html).toContain(
      "investigue o hardware antes de tentar reinstalar de novo",
    );
  });

  it("tela: roteamento e teste de tampa sem manipular cabo energizado", () => {
    const html = htmlOf(display);
    expect(html).toContain("registre a passagem do cabo");
    expect(html).toContain("folga previstos para o movimento da dobradiça");
    expect(html).toContain("movimento normal da tampa");
    expect(html).toContain("sensor de fechamento/suspensão");
    expect(html).toContain(
      "isole novamente a alimentação antes de manuseá-los",
    );
  });

  it("impressora: distingue host indisponível de defeito da impressora", () => {
    const html = htmlOf(printer);
    expect(html).toContain("fila é compartilhada por outro computador");
    expect(html).toContain("indisponibilidade do host");
    expect(html).toContain("não remova drivers ou filas compartilhadas");
    expect(html).toContain("sem autorização");
  });

  it.each([
    [windows, 4],
    [display, 5],
    [printer, 5],
  ] as const)("preserva owner, aprovação, fontes e FAQ de %s", (slug, count) => {
    expect(posts[slug]).toBe(blogSupplementalPosts[slug]);
    expect(isEditorialApproved(slug)).toBe(true);
    expect(getEditorialApproval(slug)?.reviewedAt).toBe("2026-12-06");
    expect(getTechnicalReviewStatus(slug)).toBe("reviewed");
    expect(getArticleSources(slug).length).toBeGreaterThanOrEqual(2);
    const faq = extractEmbeddedFaq(posts[slug].content);
    expect(faq).toHaveLength(count);
    expect(faq.every(({ q, a }) => q.length > 0 && a.length > 0)).toBe(true);
  });
});
