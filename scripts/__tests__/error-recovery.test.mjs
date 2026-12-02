import { describe, expect, it } from "vitest";
import { renderRecoveryPage, recoveryLinks } from "../../src/lib/error-recovery.mjs";

describe("documentos de erro independentes da aplicação", () => {
  for (const kind of ["notFound", "unavailable"]) {
    it(`${kind}: recuperável sem JS, sem dados estruturados e sem canonical`, () => {
      const html = renderRecoveryPage(kind);
      expect(html).toMatch(/<meta name="robots" content="noindex, nofollow">/);
      expect(html).toMatch(/<main\b/);
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      expect(html).not.toMatch(/<script\b|rel=["']canonical|application\/ld\+json|wa\.me|onclick=/i);
      for (const { href, label } of recoveryLinks) {
        expect(html).toContain(`href="${href}"`);
        expect(html).toContain(label);
      }
      expect(html).toContain('href="/"');
    });
  }
  it("a falha de carregamento pode tentar a mesma URL sem JS", () => {
    expect(renderRecoveryPage("unavailable")).toContain('href="">Tentar novamente');
  });
});
