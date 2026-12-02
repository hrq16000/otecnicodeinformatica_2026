import { describe, expect, it } from "vitest";
import { decidirModalidadeOs, montarMensagemOs, termosDaModalidade } from "./modalidadeOs";
import { VALOR_VISITA_LABEL, VALOR_COLETA_MINIMO_LABEL, VALOR_IMPRESSORA_3D_MINIMO_LABEL } from "../precosConfig";

describe("OS — coerência das modalidades comerciais", () => {
  for (const [equipamento, problema, liga, modalidade, valor] of [
    ["Notebook", "configuração Windows", true, "visita", VALOR_VISITA_LABEL],
    ["Notebook", "não liga", false, "laboratorio", VALOR_COLETA_MINIMO_LABEL],
    ["Impressora 3D", "calibração", true, "impressora-3d", VALOR_IMPRESSORA_3D_MINIMO_LABEL],
  ] as const) {
    it(`mantém o valor correto de ${modalidade} nos termos e resumo`, () => {
      const decisao = decidirModalidadeOs({ equipamento, problema, liga });
      expect(decisao.modalidade.id).toBe(modalidade);
      const termos = termosDaModalidade(decisao.modalidade.id);
      expect(JSON.stringify(termos)).toContain(valor);
      const msg = montarMensagemOs({
        codigo: "OS-OTI-20261201-1234", nome: "QA", local: "", equipamento,
        marcaModelo: "", acessorios: "", problema, liga, decisao,
        aceites: termos.map(t => t.aceite),
      });
      expect(msg).toContain(valor);
      expect(msg).not.toContain("até até");
      expect(msg).not.toContain("R$ 279,99");
      if (modalidade !== "visita") expect(msg).not.toContain(VALOR_VISITA_LABEL);
      if (modalidade === "visita") {
        expect(msg).toContain("nova proposta e autorização");
        expect(msg).toContain("15 km");
        expect(msg).toContain("R$ 2,00");
      }
    });
  }
});
