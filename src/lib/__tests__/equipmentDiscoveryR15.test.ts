import { describe, expect, it } from "vitest";
import { CLUSTER_EQUIPAMENTOS } from "../clusterEquipamentos";
import { CURATED_PATHS } from "../../../scripts/lib/curated-urls.mjs";

describe("equipment to symptom discovery", () => {
  it("connects powered-on devices with no image to the curated diagnostic owner", () => {
    const curated = new Set((CURATED_PATHS as (string | { path: string })[]).map(p => typeof p === "string" ? p : p.path));
    const target = "/problemas/computador-nao-da-imagem";
    expect(curated.has(target)).toBe(true);
    for (const slug of ["notebook", "desktop"]) {
      const item = CLUSTER_EQUIPAMENTOS.find(e => e.slug === slug);
      expect(item).toBeDefined();
      expect(item?.relacionados.filter(e => e.to === target)).toHaveLength(1);
      expect(new Set(item?.relacionados.map(e => e.to)).size).toBe(item?.relacionados.length);
    }
    expect(CLUSTER_EQUIPAMENTOS.find(e => e.slug === "notebook")?.relacionados.some(e => e.to === "/problemas/notebook-nao-liga")).toBe(true);
  });
});
