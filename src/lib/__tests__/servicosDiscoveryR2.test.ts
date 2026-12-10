import { describe, expect, it } from "vitest";
import { DISCOVERY_R2 } from "../../../e2e/fixtures/servicos-descoberta-r2";
import { CURATED_PATHS } from "../../../scripts/lib/curated-urls.mjs";
import { SERVICOS_CORE } from "../servicosCore";
import { SERVICOS_LOCAL, COBERTURA_COMERCIAL_R2 } from "../servicosLocal";
import policy from "../localIndexPolicy.json";
import { servicoCuritibaPorPath } from "../servicoCuritibaBlocos";
import { clusterProblema } from "../clusterProblemas";
import { guiaDecisaoPorSlug } from "../guiasDecisao";

describe("R2 — contrato de descoberta comercial", () => {
  it("seleciona dez serviços distintos sem repetir os da R1", () => {
    expect(new Set(DISCOVERY_R2.map((c) => c.slug)).size).toBe(10);
    expect(DISCOVERY_R2.map((c) => c.slug)).not.toContain("upgrade-ssd-ram");
    expect(DISCOVERY_R2.map((c) => c.slug)).not.toContain(
      "recuperacao-de-dados",
    );
    expect(DISCOVERY_R2.map((c) => c.slug)).not.toContain("redes-e-wifi");
  });

  it.each(DISCOVERY_R2)(
    "$slug mantém conteúdo efetivo e ligações recíprocas",
    (item) => {
      const { slug, title, snippet, problem, guide, regional } = item;
      const path = `/servicos/${slug}`;
      const core = SERVICOS_CORE[slug];
      const effective = SERVICOS_LOCAL[slug] ?? core;
      const block = effective.blocoLocal?.filter((b) => b.titulo === title);
      expect(block).toHaveLength(1);
      expect(block?.[0].paragrafos.join(" ")).toContain(snippet);
      expect(block?.[0].paragrafos).toContain(COBERTURA_COMERCIAL_R2);
      expect(block?.[0].paragrafos.length).toBe(4);
      const links = [
        ...core.relacionados,
        ...(effective.linksLocais ?? []),
      ].map(({ to }) => to);
      expect(CURATED_PATHS).toContain(path);
      for (const destination of [problem, guide, ...regional]) {
        expect(links.filter((to) => to === destination)).toHaveLength(1);
        expect(CURATED_PATHS).toContain(destination);
      }
      // O pilar autoral computador-lento tem seu retorno comprovado pelo teste HTTP.
      const cluster = clusterProblema(problem.split("/").pop()!);
      if (problem !== "/problemas/computador-lento") {
        expect(cluster?.relacionados.map(({ to }) => to)).toContain(path);
      }
      expect(
        guiaDecisaoPorSlug(guide.split("/").pop()!)?.links.map(({ to }) => to),
      ).toContain(path);
      for (const destination of regional) {
        expect(
          policy.entities.find((e) => e.path === destination),
        ).toMatchObject({
          parent: path,
          indexability: "index",
          sitemap: true,
          canonical: destination,
        });
        const page = servicoCuritibaPorPath(destination);
        expect(page?.parent).toBe(path);
        expect(page?.interlinks).toContain(path);
        expect(page?.intentLocal).not.toBe(page?.intentGlobal);
      }
    },
  );
});
