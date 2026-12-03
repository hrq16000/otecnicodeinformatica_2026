import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AtlasTrilhas } from "@/components/informatica/AtlasTrilhas";
import { ATLAS_TEMAS } from "@/lib/atlasInformatica";

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children, ...attrs }: { to: string; children: React.ReactNode }) => (
    <a href={to} {...attrs}>{children}</a>
  ),
}));

const css = readFileSync("src/components/editorial/f5-editorial.css", "utf8");

describe("F5 editorial: apresentação estática e SSR", () => {
  it("mantém todos os temas, etapas e links do Atlas no HTML inicial", () => {
    const html = renderToStaticMarkup(<AtlasTrilhas />);
    expect(html).toContain('class="f5-editorial-atlas-lanes');
    expect(html).not.toMatch(/anim-ready|motion-enter|data-motion-hidden/);
    for (const tema of ATLAS_TEMAS) {
      expect(html).toContain(`id="tema-${tema.id}"`);
      let cursor = html.indexOf(`id="tema-${tema.id}"`);
      for (const passo of tema.trilha) {
        const index = html.indexOf(`href="${passo.to}"`, cursor);
        expect(index, `${tema.id}/${passo.etapa}`).toBeGreaterThan(cursor);
        cursor = index;
      }
    }
  });

  it("não depende de JS/reveal para tornar o texto disponível", () => {
    expect(css).not.toMatch(/@keyframes|opacity\s*:\s*0(?:\D|$)|visibility\s*:\s*hidden|display\s*:\s*none|transition\s*:\s*all|\btransform\s*:/);
    for (const file of ["Blog.tsx", "BlogPost.tsx", "FAQ.tsx", "ProcedimentosPlaca.tsx", "problemas/ProblemasHub.tsx"]) {
      const source = readFileSync(`src/pages/${file}`, "utf8");
      expect(source).not.toMatch(/<AnimatedSection|<FloatingParticles/);
      expect(source).toContain("f5-editorial-title");
    }
  });

  it("usa F1 somente após a política habilitada, com fallback estático e suporte a reduced motion", () => {
    expect(css).toContain('html[data-oti-motion="enabled"] .f5-editorial-card');
    expect(css).toContain("var(--oti-motion-fast, 0ms)");
    expect(css).toContain("var(--oti-motion-standard, ease-out)");
    expect(css).toContain("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    expect(css).toContain('html[data-reduced-motion="true"] .f5-editorial-card');
    expect(css).toContain("outline: 2px solid");
  });
});
