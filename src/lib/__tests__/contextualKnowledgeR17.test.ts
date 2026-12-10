import { describe, expect, it } from "vitest";
import { CURATED_PATHS } from "../../../scripts/lib/curated-urls.mjs";
import { enriquecimentoDe } from "../enriquecimentoConteudo";

const pilot = [
  ["/equipamentos/notebook", "decisao-upgrade-notebook", "/problemas/computador-nao-da-imagem"],
  ["/problemas/computador-lento", "medicao-lentidao-sem-formatar", "/ferramentas/ssd-ou-ram"],
  ["/problemas/wifi-instavel", "mapa-causa-wifi", "/glossario/dns"],
  ["/problemas/impressora-nao-imprime", "comunicacao-impressora-condicao-rede", "/ferramentas/roteiro-wifi-instavel"],
] as const;

describe("R17 contextual knowledge pilot", () => {
  const curated = new Set(
    (CURATED_PATHS as (string | { path: string })[]).map((p) =>
      typeof p === "string" ? p : p.path,
    ),
  );

  it.each(pilot)("keeps the editorial relationship from %s valid", (origin, id, destination) => {
    expect(curated.has(origin)).toBe(true);
    expect(curated.has(destination)).toBe(true);
    expect(destination).not.toBe(origin);
    const blocks = enriquecimentoDe(origin)?.blocos ?? [];
    const matches = blocks.filter((block) => block.id === id);
    expect(matches).toHaveLength(1);
    const link = matches[0].fecho;
    expect(link?.to).toBe(destination);
    expect(link?.anchor.trim().length).toBeGreaterThan(8);
    expect(link?.antes.trim()).not.toBe("");
    expect(link?.depois.trim()).not.toBe("");
    expect(link?.relacao?.condicao.trim().length).toBeGreaterThan(20);
    expect(link?.relacao?.tipo).toBeTruthy();
    expect(blocks.filter((block) => block.fecho?.to === destination)).toHaveLength(1);
  });

  it("preserves the existing Windows recovery relationship", () => {
    const blocks = enriquecimentoDe("/problemas/notebook-nao-liga")?.blocos ?? [];
    expect(blocks.find((b) => b.id === "limite-seguro-notebook-nao-liga")?.fecho?.to).toBe(
      "/blog/windows-reparo-automatico-em-loop",
    );
  });
});
