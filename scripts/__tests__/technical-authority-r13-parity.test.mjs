import { describe, expect, it } from "vitest";
import { CLUSTER_PROBLEMAS } from "../../src/lib/clusterProblemas";
import { faqConversacional } from "../../src/lib/intencaoConversacional";
import { CLUSTER_PROBLEMAS_ROUTES } from "../lib/cluster-problemas-static.mjs";

describe("R13-F4: preservação editorial pós-merge", () => {
  for (const [path, count] of [
    ["/problemas/wifi-instavel", 9],
    ["/problemas/computador-desliga-sozinho", 10],
    ["/problemas/impressora-nao-imprime", 9],
  ]) {
    it(path + " preserva a paridade profunda e perguntas únicas", () => {
      const runtime = CLUSTER_PROBLEMAS.find((entry) => entry.path === path);
      const snapshot = CLUSTER_PROBLEMAS_ROUTES.find(
        (entry) => entry.path === path,
      );
      expect(runtime).toBeDefined();
      expect(snapshot).toBeDefined();
      const pairs = [...runtime.faq, ...faqConversacional(path)];
      expect(pairs).toHaveLength(count);
      expect(new Set(pairs.map((pair) => pair.q)).size).toBe(count);
      expect(snapshot.faq).toHaveLength(count);
      for (const { q, a } of pairs) {
        expect(snapshot.faq.filter((item) => item.pergunta === q)).toEqual([
          { pergunta: q, resposta: a },
        ]);
      }
    });
  }
});
