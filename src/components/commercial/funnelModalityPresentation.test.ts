import { describe, expect, it } from "vitest";
import { EMPTY_ANSWERS, type TriageAnswers } from "@/lib/funnel/triageConfig";
import { estimateTriageBudget } from "@/lib/technicalBudgetTriage";
import { projectTechnicalQuote } from "@/lib/commercialQuotePresentation";
import { commercialModalityOptions, projectFunnelModality } from "./funnelModalityPresentation";
import { serializeTechnicalQuote } from "./technicalQuotePresentation";

const residential = (equipment: TriageAnswers["equipment"], symptom: string, fields: TriageAnswers["fields"] = {}): TriageAnswers => ({
  ...EMPTY_ANSWERS, customerType: "residential", equipment, symptom, fields,
});

describe("projeção da modalidade técnica sem confirmação comercial inventada", () => {
  const cases = [
    ["cabeamento", residential("cabeamento", "Dois pontos de rede"), "Visita técnica", true],
    ["TV sem cidade confirmada", residential("tv", "nao-liga", { bairro: "Batel" }), "Coleta e entrega", false],
    ["TV nacional", residential("tv", "nao-liga", { bairro: "Campinas, SP" }), "Coleta e entrega", false],
    ["gamer", residential("pc", "trocar-componente", { liga: "liga-normal", tipo: "desktop" }), "Coleta e entrega", true],
    ["impressora/periférico", residential("pc", "impressora-periferico", { liga: "liga-normal" }), "Visita técnica", true],
    ["impressora em bancada", residential("outro", "Impressora não liga", { "equip-nome": "impressora" }), "Coleta e entrega", false],
    ["notebook não liga", residential("pc", "nao-liga-placa", { liga: "nao-liga", tipo: "notebook" }), "Coleta e entrega", true],
    ["notebook remoto", residential("pc", "instalar-configurar", { liga: "liga-normal", tipo: "notebook" }), "Atendimento remoto", true],
    ["empresa", {
      ...EMPTY_ANSWERS, customerType: "business",
      business: { "biz-intent": "pontual", "biz-engagement": "one_time", "biz-modality": "visita" },
    } as TriageAnswers, "Visita técnica", true],
  ] as const;

  it.each(cases)("%s conserva a indicação técnica quando o motor não tem fatos confirmados", (_, answers, label, local) => {
    const result = estimateTriageBudget({ answers });
    expect(result.modality).toBeNull();
    expect(result.status).toBe("manual-assessment");
    const projected = projectFunnelModality(answers, result, local);
    expect(projected.modality).toBe(label);
    expect(projected.modalityStatus?.commercial).toBe("A confirmar após avaliação comercial.");
    if (label === "Coleta e entrega" && !local) {
      expect(projected.modalityStatus?.availability).toContain("Nenhuma retirada agendada");
    }
    const message = serializeTechnicalQuote({ ...projectTechnicalQuote(result, "1"), ...projected });
    expect(message).toContain(`*Modalidade indicada:* ${label}`);
    expect(message).toContain("*Modalidade comercial:* A confirmar após avaliação comercial.");
    expect(message).toContain("Orçamento sujeito à avaliação");
  });

  it("limita as preferências às modalidades compatíveis com a indicação", () => {
    expect(commercialModalityOptions(residential("pc","instalar-configurar",{liga:"liga-normal"})).map(o=>o.value)).toEqual(["remoto"]);
    expect(commercialModalityOptions(residential("tv","nao-liga")).map(o=>o.value)).toEqual(["coleta","bancada"]);
    expect(commercialModalityOptions(residential("pc","montagem-de-pc",{tipo:"desktop"})).map(o=>o.value)).toEqual(["bancada","visita"]);
    expect(commercialModalityOptions(EMPTY_ANSWERS)).toEqual([]);
  });

  it("compacta somente razões repetidas mantendo condições e pendências distintas", () => {
    const result = estimateTriageBudget({answers:residential("tv","nao-liga")});
    const projection = {...projectTechnicalQuote(result,"qa"),...projectFunnelModality(residential("tv","nao-liga"),result,false)};
    const message = serializeTechnicalQuote(projection);
    for (const condition of projection.conditions) expect(message).toContain(condition);
    for (const item of projection.items) {
      expect(message).toContain(item.label);
      if(item.detail) expect(message).toContain(item.detail);
    }
    for (const pending of projection.pendingInformation) expect(message).toContain(pending.label);
    expect(message).toContain("Nenhuma retirada agendada");
  });

  it("não apresenta coleta a partir do fallback interno sem equipamento", () => {
    const answers = { ...EMPTY_ANSWERS, customerType: "residential" } as TriageAnswers;
    expect(projectFunnelModality(answers, { modality: null, facts: estimateTriageBudget({ answers }).facts }, false).modality).toBeNull();
  });

  it("não afirma modalidade comercial confirmada nem retirada quando o motor considera coleta", () => {
    const answers = residential("tv", "nao-liga");
    const result = estimateTriageBudget({ answers, confirmed: { modality: "coleta" } });
    const projected = projectFunnelModality(answers, result, false);
    expect(projected.modality).toBe("Coleta e entrega");
    expect(projected.modalityStatus?.commercial).toContain("contratação a confirmar");
    expect(projected.modalityStatus?.availability).toContain("Nenhuma retirada agendada");
  });

  it("não apresenta uma modalidade comercial incompatível com a triagem de segurança", () => {
    const answers = residential("tv", "nao-liga");
    const result = estimateTriageBudget({ answers, confirmed: { modality: "visita" } });
    expect(projectFunnelModality(answers, result, false)).toMatchObject({
      modality: "Coleta e entrega", modalityStatus: { commercial: "A confirmar após avaliação comercial." },
    });
  });
});
