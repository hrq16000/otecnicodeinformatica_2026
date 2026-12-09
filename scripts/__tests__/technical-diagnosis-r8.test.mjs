import { describe, expect, it } from "vitest";
import { CLUSTER_PROBLEMAS } from "../../src/lib/clusterProblemas";
import { CLUSTER_PROBLEMAS_ROUTES } from "../lib/cluster-problemas-static.mjs";

describe("R8-F4: diagnóstico diferencial e paridade de respostas", () => {
  for (const path of [
    "/problemas/wifi-instavel",
    "/problemas/impressora-nao-imprime",
  ]) {
    it(path + " preserva as respostas legadas no espelho estático", () => {
      const runtime = CLUSTER_PROBLEMAS.find((entry) => entry.path === path);
      const snapshot = CLUSTER_PROBLEMAS_ROUTES.find(
        (entry) => entry.path === path,
      );
      expect(runtime.faq).toHaveLength(5);
      for (const { q, a } of runtime.faq) {
        expect(snapshot.faq.filter((item) => item.pergunta === q)).toEqual([
          { pergunta: q, resposta: a },
        ]);
      }
    });
  }

  it("não confunde autoteste, IP e diagnóstico completo", () => {
    const printer = CLUSTER_PROBLEMAS.find(
      (entry) => entry.slug === "impressora-nao-imprime",
    );
    const wifi = CLUSTER_PROBLEMAS.find(
      (entry) => entry.slug === "wifi-instavel",
    );
    expect(printer.antesDeChamar.join(" ")).toContain(
      "o mecanismo funcionou naquele teste",
    );
    expect(printer.faq[0].a).toContain("causa confirmada");
    expect(printer.faq[0].a).not.toContain("permanente");
    expect(wifi.antesDeChamar.join(" ")).toContain(
      "não identifica sozinha a causa",
    );
  });
});
