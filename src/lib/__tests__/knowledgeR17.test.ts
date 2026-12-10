import { describe, expect, it } from "vitest";
import { enriquecimentoDe } from "../enriquecimentoConteudo";

const pilots = [
  ["/problemas/notebook-nao-liga", "limite-seguro-notebook-nao-liga", "monitor-sem-sinal-o-que-verificar"],
  ["/problemas/computador-lento", "medicao-lentidao-sem-formatar", "como-fazer-upgrade-ssd-nvme"],
  ["/problemas/wifi-instavel", "registro-minimo-wifi", "computador-nao-conecta-na-internet-por-cabo"],
  ["/problemas/impressora-nao-imprime", "fix-impressora-comunicacao", null],
] as const;

describe("R18 F4 — composição única do conhecimento aplicado", () => {
  it.each(pilots)("mantém bloco proprietário único em %s", (path, id, photoSlug) => {
    const blocks = enriquecimentoDe(path)?.blocos ?? [];
    const owners = blocks.filter((item) => item.id === id);
    expect(owners).toHaveLength(1);
    expect(owners[0].itens.length).toBeGreaterThan(1);
    expect(blocks.filter((item) => item.fotoInstrutiva)).toHaveLength(photoSlug ? 1 : 0);
    const photo = owners[0].fotoInstrutiva;
    if (!photoSlug) {
      expect(photo).toBeUndefined();
      return;
    }
    expect(photo?.src).toBe(`/blog/${photoSlug}.webp`);
    expect(photo?.srcSet).toContain(`/blog/${photoSlug}-768.webp 768w`);
    expect(photo?.width).toBe(1200);
    expect(photo?.height).toBe(630);
    expect(photo?.origem).toContain("commons.wikimedia.org");
    expect(photo?.licencaUrl).toContain("creativecommons.org");
    expect(photo?.autor).toBeTruthy();
    expect(photo?.legenda).toBeTruthy();
    expect(photo?.alt).toBeTruthy();
  });
});
