import { describe, expect, it, vi } from "vitest";
vi.hoisted(() => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network disabled in synthetic tests")));
});
vi.mock("@/integrations/supabase/client", () => { throw new Error("No database in route hint tests"); });
import { resolveTriagePresetHint } from "./routePresetHint";
import { resolveTriagePreset } from "../triagePreset";
import { applyChatExtraction } from "./chatBridge";
import { EMPTY_ANSWERS } from "./triageConfig";
import { buildTriageSummary } from "./triageMachine";

describe("R4 specialized service context", () => {
  it("suggests a standalone monitor, without assuming a PC or diagnosis", () => {
    const preset = resolveTriagePreset("/servicos/conserto-monitor");
    const applied = applyChatExtraction(EMPTY_ANSWERS, {}, { routePreset: preset });
    expect(preset).toEqual(resolveTriagePresetHint("/servicos/conserto-monitor"));
    expect(applied.answers.equipment).toBe("outro");
    expect(applied.answers.fields["equip-nome"]).toBe("monitor");
    expect(applied.answers.symptom).toBeNull();
    expect(applied.provenance["fields.equip-nome"]).toEqual({ source: "route", confirmed: false });
  });
  it("keeps standalone printer services distinct from PC peripherals", () => {
    for (const route of ["/conserto-impressora-curitiba", "/problemas/impressora-nao-imprime", "/servicos/conserto-impressora-3d"]) {
      const applied = applyChatExtraction(EMPTY_ANSWERS, {}, { routePreset: resolveTriagePreset(route) });
      expect(applied.answers.equipment).toBe("outro");
      expect(applied.answers.fields["equip-nome"]).toBe("impressora");
      expect(applied.answers.symptom).toBeNull();
    }
  });
  it("does not auto-assert a business profile, device or contract on the preventive route", () => {
    const preset = resolveTriagePreset("/servicos/manutencao-preventiva-empresas");
    const initial = applyChatExtraction(EMPTY_ANSWERS, {}, { routePreset: preset });
    expect(initial.answers.customerType).toBeNull();
    expect(initial.answers.equipment).toBeNull();
    const selected = applyChatExtraction({ ...EMPTY_ANSWERS, customerType: "business" }, {}, { routePreset: preset });
    expect(selected.answers.business["biz-impact"]).toBe("preventiva");
    expect(selected.answers.business["biz-engagement"]).toBeUndefined();
    expect(selected.answers.business["biz-modality"]).toBeUndefined();
  });
  it("uses backup as an editable need, never overrides a confirmed business need", () => {
    const preset = resolveTriagePreset("/servicos/backup-para-empresas");
    const base = { ...EMPTY_ANSWERS, customerType: "business" as const };
    expect(applyChatExtraction(base, {}, { routePreset: preset }).answers.business["biz-intent"]).toBe("dados");
    expect(applyChatExtraction({ ...base, business: { "biz-intent": "rede" } }, {}, { routePreset: preset }).answers.business["biz-intent"]).toBe("rede");
  });
});

describe("Limpeza interna — contexto do CTA e confirmação do visitante", () => {
  it.each([
    ["/servicos/limpeza-interna-computador", "desktop"],
    ["/servicos/limpeza-interna-notebook", "notebook"],
  ])("preenche o contexto específico em %s", (route, tipo) => {
    const preset = resolveTriagePreset(route);
    expect(preset).toEqual(resolveTriagePresetHint(route));
    const applied = applyChatExtraction(EMPTY_ANSWERS, {}, { routePreset: preset });
    expect(applied.answers).toMatchObject({ equipment: "pc", symptom: "limpeza-interna", fields: { tipo } });
    expect(applied.provenance.symptom).toEqual({ source: "route", confirmed: false });
    expect(applied.provenance["fields.tipo"]).toEqual({ source: "route", confirmed: false });
    expect(applied.answers.customerType).toBeNull();
    expect(applied.answers.fields.liga).toBeUndefined();
    const rows = buildTriageSummary({ ...applied.answers, customerType: "residential" }, false);
    expect(rows).toContainEqual({ label: "Problema", value: "Limpeza interna e troca de pasta térmica" });
  });
  it("não substitui escolhas já confirmadas nem força perfil residencial", () => {
    const routePreset = resolveTriagePreset("/servicos/limpeza-interna-computador");
    const prior = { ...EMPTY_ANSWERS, customerType: "residential" as const, equipment: "pc" as const, symptom: "windows-sistema", fields: { tipo: "notebook" } };
    expect(applyChatExtraction(prior, {}, { routePreset }).answers).toMatchObject({ symptom: "windows-sistema", fields: { tipo: "notebook" } });
    const business = applyChatExtraction({ ...EMPTY_ANSWERS, customerType: "business" }, {}, { routePreset });
    expect(business.answers.equipment).toBeNull();
    expect(business.answers.symptom).toBeNull();
  });
});
