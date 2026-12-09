import { describe, expect, it } from "vitest";
import { blocoConversacional, faqConversacional } from "../../src/lib/intencaoConversacional";
import { CLUSTER_PROBLEMAS_ROUTES } from "../lib/cluster-problemas-static.mjs";
import { CURATED_PATHS } from "../lib/curated-urls.mjs";

const cases = [
  {
    "path": "/problemas/computador-desliga-sozinho",
    "questions": [
      "O que faz um computador desligar sozinho sem aviso?"
    ]
  },
  {
    "path": "/problemas/wifi-instavel",
    "questions": [
      "O que faz o Wi-Fi cair sozinho várias vezes por dia?"
    ]
  },
  {
    "path": "/problemas/impressora-nao-imprime",
    "questions": [
      "O que verificar quando a impressora não quer imprimir?",
      "Como descobrir se a impressora offline perdeu a conexão?",
      "Por que a impressora imprime uma página de teste mas não o documento?",
      "Onde pedir ajuda para uma impressora que não imprime em casa ou no escritório?"
    ]
  }
];

describe("R7-F2 — respostas rastreáveis por intenção", () => {
  for (const entry of cases) {
    it(entry.path + " conserva a URL curada e espelha as respostas", () => {
      expect(CURATED_PATHS).toContain(entry.path);
      const route = CLUSTER_PROBLEMAS_ROUTES.find((r) => r.path === entry.path);
      expect(route).toBeDefined();
      const visible = faqConversacional(entry.path);
      for (const question of entry.questions) {
        const answer = visible.filter((f) => f.q === question);
        expect(answer).toHaveLength(1);
        expect(answer[0].a.length).toBeGreaterThanOrEqual(80);
        const mirrored = route.faq.filter((f) => f.pergunta === question);
        expect(mirrored).toEqual([{ pergunta: question, resposta: answer[0].a }]);
      }
    });
  }
  it("impressora cobre quatro intenções, sem criar URL ou CTA", () => {
    const block = blocoConversacional("/problemas/impressora-nao-imprime");
    expect(new Set(block.perguntas.map((q) => q.tipo))).toEqual(
      new Set(["o-que", "como", "por-que", "onde"]),
    );
  });
});
