import { describe, it, expect } from "vitest";
import {
  MODALIDADES,
  REGRA_CANCELAMENTO,
  REGRA_SUPORTE_REMOTO,
  NOTA_VISITA_AVULSA,
  VALOR_SUPORTE_REMOTO_LABEL,
  VALOR_VISITA_LABEL,
  VALOR_PACOTE_2H_LABEL,
  VALOR_COLETA_MINIMO_LABEL,
  FAIXAS_ATENDIMENTO,
  VALOR_MONTAGEM_PC_CONVENCIONAL_LABEL,
  VALOR_MONTAGEM_PC_GAMER_LABEL,
  getAttendanceRate,
} from "./precosConfig";

describe("precosConfig — política comercial canônica", () => {
  it("mantém as três modalidades oficiais", () => {
    expect(MODALIDADES.map((m) => m.id)).toEqual([
      "suporte-remoto",
      "visita-2h",
      "coleta-diagnostico",
    ]);
  });

  it("publica os valores permanentes aprovados", () => {
    expect(VALOR_SUPORTE_REMOTO_LABEL).toBe("R$ 99,99");
    expect(VALOR_VISITA_LABEL).toBe("R$ 99,99");
    expect(VALOR_PACOTE_2H_LABEL).toMatch(/pacote fixo descontinuado/i);
    expect(VALOR_PACOTE_2H_LABEL).not.toMatch(/R\$/);
    expect(VALOR_COLETA_MINIMO_LABEL).toBe("R$ 299,99");
    expect(MODALIDADES[0].unidade).toContain("20 minutos");
    expect(MODALIDADES[1].unidade).toContain("20 minutos");
    expect(MODALIDADES[1].unidade).toContain("10h às 17h");
    expect(VALOR_MONTAGEM_PC_CONVENCIONAL_LABEL).toBe("R$ 199");
    expect(VALOR_MONTAGEM_PC_GAMER_LABEL).toBe("R$ 349");
  });

  it("só cobra o remoto quando houver resolução no limite anunciado", () => {
    expect(REGRA_SUPORTE_REMOTO).toMatch(/somente se o problema compatível for resolvido/i);
    expect(REGRA_SUPORTE_REMOTO).toMatch(/sem cobrança/i);
    expect(REGRA_SUPORTE_REMOTO).toMatch(/nova proposta e autorização/i);
    expect(MODALIDADES[0].detalhes.join(" ")).toMatch(/sem cobrança/i);
  });

  it("define a entrada normal presencial e exclui o pacote revogado", () => {
    expect(NOTA_VISITA_AVULSA).toContain("R$ 99,99");
    expect(NOTA_VISITA_AVULSA).toContain("até 20 minutos");
    expect(NOTA_VISITA_AVULSA).toContain("10h às 17h");
    expect(NOTA_VISITA_AVULSA).not.toContain("R$ 199,99");
    expect(NOTA_VISITA_AVULSA).not.toContain("até 2 horas");
    expect(NOTA_VISITA_AVULSA).toMatch(/15 km/);
    expect(MODALIDADES[1].detalhes.join(" ")).toMatch(/nova proposta e autorização/i);
    expect(MODALIDADES[1].detalhes.join(" ")).toMatch(/Peças/i);
  });

  it("respeita todas as fronteiras de horário e não inventa a tarifa 08h–10h", () => {
    expect(FAIXAS_ATENDIMENTO.normal.priceValue).toBe(99.99);
    expect(FAIXAS_ATENDIMENTO.emergency.priceValue).toBe(299);
    expect(FAIXAS_ATENDIMENTO.overnight.minPriceValue).toBe(499);
    expect(FAIXAS_ATENDIMENTO.overnight.maxPriceValue).toBe(599);
    for (let minute = 0; minute < 1440; minute++) {
      for (const urgent of [false, true]) {
        const expected = minute < 480 || minute >= 1320 ? "overnight"
          : urgent || minute >= 1020 ? "emergency" : minute >= 600 ? "normal" : null;
        expect(getAttendanceRate(minute, urgent)?.id ?? null).toBe(expected);
      }
    }
    expect(getAttendanceRate(-1)).toBeNull();
    expect(getAttendanceRate(1440)).toBeNull();
    expect(getAttendanceRate(600.5)).toBeNull();
  });

  it("preserva a regra de cancelamento da coleta", () => {
    expect(REGRA_CANCELAMENTO).toMatch(/24 horas corridas após a coleta/);
    expect(REGRA_CANCELAMENTO).toMatch(/não é compatível/);
    expect(MODALIDADES[2].detalhes.join(" ")).toMatch(/24 horas/);
  });

  it("não promete solução universal, prazo de chegada ou peças inclusas", () => {
    const texto = JSON.stringify(MODALIDADES).toLowerCase();
    for (const proibido of ["garantia de solução", "resolvemos qualquer", "chega em até", "peças inclusas"]) {
      expect(texto).not.toContain(proibido);
    }
  });
});
