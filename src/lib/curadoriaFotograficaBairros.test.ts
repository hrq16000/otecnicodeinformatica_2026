import { describe, expect, it } from "vitest";
import { BAIRROS } from "@/lib/bairrosData";
import { fotoTecnicaDoBairro } from "@/lib/galeriaBairro";
import { fotoCuradaDoBairro } from "@/lib/curadoriaFotograficaBairros";

const lote = {
  cabral: "computadores",
  "afonso-pena": "redes",
  aviacao: "redes",
  "cidade-jardim-sjp": "computadores",
  merces: "backup",
  xaxim: "upgrades",
  "agua-verde": "bancada-notebook",
  portao: "diagnostico",
  centro: "diagnostico",
  cic: "bancada-notebook",
};

describe("OTI360 — curadoria fotográfica comercial R2", () => {
  it.each(Object.entries(lote))(
    "%s preserva a categoria e a licença",
    (slug, esperado) => {
      const fallback = fotoTecnicaDoBairro(BAIRROS[slug].servicosPrioritarios);
      const foto = fotoCuradaDoBairro(slug, fallback?.slug);
      expect(foto?.slug).toBe(esperado);
      expect(foto?.width).toBe(768);
      expect(foto?.height).toBe(432);
      expect(foto?.avifSrcSet).toMatch(/480w.*768w/);
      expect(foto?.webpSrcSet).toMatch(/480w.*768w/);
      expect(foto?.licencaUrl).toMatch(
        /^https:\/\/(www\.pexels\.com|unsplash\.com)\/license/,
      );
      expect(foto?.origem).toBe(foto?.autorUrl);
      expect(foto?.alt).not.toBe(fallback?.alt);
      expect(fotoCuradaDoBairro(slug, "roteador-wifi")).toBeUndefined();
    },
  );

  it("não expande o lote ou substitui o piloto pela regra compartilhada", () => {
    for (const [slug, bairro] of Object.entries(BAIRROS)) {
      const fallback = fotoTecnicaDoBairro(bairro.servicosPrioritarios);
      if (!Object.hasOwn(lote, slug)) {
        expect(fotoCuradaDoBairro(slug, fallback?.slug)).toBeUndefined();
      }
    }
    expect(fotoCuradaDoBairro("constructor", undefined)).toBeUndefined();
    expect(fotoCuradaDoBairro("batel", "bancada-tecnica")).toBeUndefined();
  });
});
