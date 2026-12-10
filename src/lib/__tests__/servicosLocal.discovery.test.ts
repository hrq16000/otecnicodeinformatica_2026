import { describe, expect, it } from "vitest";
import { CURATED_PATHS } from "../../../scripts/lib/curated-urls.mjs";
import policy from "../localIndexPolicy.json";
import { servicoCuritibaPorPath } from "../servicoCuritibaBlocos";
import { SERVICOS_LOCAL } from "../servicosLocal";

const cases = [
  {
    slug: "upgrade-ssd-ram",
    regional: "upgrade-ssd",
    support: ["/decisoes/ssd-ou-memoria-ram"],
  },
  {
    slug: "recuperacao-de-dados",
    regional: "backup-recuperacao",
    support: ["/problemas/arquivos-apagados", "/problemas/hd-fazendo-barulho"],
  },
  {
    slug: "redes-e-wifi",
    regional: "redes-wifi",
    support: ["/problemas/wifi-instavel", "/problemas/impressora-nao-imprime"],
  },
];

describe("Descoberta comercial de serviços existentes", () => {
  it.each(cases)(
    "$slug vincula os destinos editoriais e regionais canônicos",
    ({ slug, regional, support }) => {
      const parent = `/servicos/${slug}`;
      const links = SERVICOS_LOCAL[slug].linksLocais.map(({ to }) => to);

      expect(CURATED_PATHS).toContain(parent);
      expect(new Set(links).size).toBe(links.length);
      for (const path of support) {
        expect(links).toContain(path);
        expect(CURATED_PATHS).toContain(path);
      }

      for (const city of ["curitiba", "sao-jose-dos-pinhais"]) {
        const path = `/servicos/${regional}/${city}`;
        expect(links).toContain(path);
        expect(CURATED_PATHS).toContain(path);
        expect(
          policy.entities.find((entity) => entity.path === path),
        ).toMatchObject({
          family: "SERVICO_CIDADE",
          canonical: path,
          parent,
          indexability: "index",
          sitemap: true,
        });
        const local = servicoCuritibaPorPath(path);
        expect(local?.parent).toBe(parent);
        expect(local?.interlinks).toContain(parent);
        expect(local?.intentLocal).not.toBe(local?.intentGlobal);
      }
    },
  );
});
