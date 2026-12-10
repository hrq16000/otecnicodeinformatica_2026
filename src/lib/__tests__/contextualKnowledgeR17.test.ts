import { describe, expect, it } from "vitest";
import { CURATED_PATHS } from "../../../scripts/lib/curated-urls.mjs";
import { enriquecimentoDe } from "../enriquecimentoConteudo";
import { interlinksDe } from "../interlinksGerados";

const pilot = [
  ["/equipamentos/notebook", "decisao-upgrade-notebook", "/problemas/computador-nao-da-imagem"],
  ["/problemas/computador-lento", "medicao-lentidao-sem-formatar", "/ferramentas/ssd-ou-ram"],
  ["/problemas/wifi-instavel", "mapa-causa-wifi", "/glossario/dns"],
  ["/problemas/impressora-nao-imprime", "comunicacao-impressora-condicao-rede", "/ferramentas/roteiro-wifi-instavel"],
  ["/equipamentos/notebook","notebook-verificar","/problemas/notebook-molhado"],
  ["/problemas/wifi-instavel","registro-minimo-wifi","/ferramentas/roteiro-wifi-instavel"],
  ["/problemas/wifi-instavel","matriz-teste-wifi","/equipamentos/roteador"],
  ["/problemas/notebook-nao-liga","r17-notebook-observar-partida","/ferramentas/roteiro-falha-de-inicializacao"],
  ["/problemas/computador-lento","r17-lento-memoria","/glossario/memoria-ram"],
  ["/problemas/computador-lento","r17-lento-armazenamento","/glossario/ssd"],
  ["/problemas/impressora-nao-imprime","r17-impressora-driver-atualizacao","/glossario/driver"],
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

  it("uses curated domain relations instead of lexical guesses for the four owners", () => {
    const expected = {
      "/problemas/notebook-nao-liga": [
        "/servicos/manutencao-de-notebook",
        "/servicos/conserto-placa",
        "/problemas/computador-nao-da-imagem",
        "/problemas/notebook-nao-carrega"
      ],
      "/problemas/computador-lento": [
        "/servicos/manutencao-de-computador",
        "/servicos/upgrade-ssd-ram",
        "/problemas/hd-fazendo-barulho",
        "/problemas/computador-esquentando"
      ],
      "/problemas/wifi-instavel": [
        "/servicos/redes-e-wifi",
        "/servicos/suporte-home-office",
        "/problemas/impressora-nao-imprime"
      ],
      "/problemas/impressora-nao-imprime": [
        "/conserto-impressora-curitiba",
        "/servicos/redes-e-wifi",
        "/problemas/wifi-instavel"
      ]
    };
    for (const [origin, destinations] of Object.entries(expected)) {
      const links = interlinksDe(origin);
      expect(links.map((link) => link.href)).toEqual(destinations);
      expect(new Set(destinations).size).toBe(destinations.length);
      expect(destinations.every((destination) => curated.has(destination) && destination !== origin)).toBe(true);
      expect(links.every((link) => link.contexto !== "bairro")).toBe(true);
    }
  });

  it("preserves the existing Windows recovery relationship", () => {
    const blocks = enriquecimentoDe("/problemas/notebook-nao-liga")?.blocos ?? [];
    expect(blocks.find((b) => b.id === "limite-seguro-notebook-nao-liga")?.fecho?.to).toBe(
      "/blog/windows-reparo-automatico-em-loop",
    );
  });
});
