import { describe, expect, it } from "vitest";
import {
  BRAZIL_UFS,
  nationalCoverage,
  nationalLocality,
  parseNationalLocality,
  NATIONAL_SHORTCUTS,
} from "./nationalSupport";
import { applyNationalSupportIntent } from "./nationalSupportHandoff";
import { EMPTY_ANSWERS } from "./triageConfig";
import {
  buildTriageSummary,
  buildWhatsAppMessage,
  determineServiceRoute,
  getIdentityFields,
  getPricingRules,
  getSteps,
  getTermsForAnswers,
  resetForCustomerType,
  validateStep,
} from "./triageMachine";
import { firstMissingStep } from "./chatBridge";
import { generateWhatsAppLink } from "./chatBridge";

const recife = nationalLocality({ city: "Recife", uf: "PE" })!;
const curitiba = nationalLocality({ city: "curitiba", uf: "pr" })!;
const entry = (locality = recife) =>
  applyNationalSupportIntent(
    { ...EMPTY_ANSWERS, customerType: "residential" },
    { locality, shortcut: "notebook" },
  );

describe("campanha nacional: cidade e UF informadas, sem consulta inventada", () => {
  it("aceita as 27 UFs e normaliza apenas municípios conhecidos", () => {
    expect(BRAZIL_UFS).toHaveLength(27);
    expect(curitiba).toEqual({
      city: "Curitiba",
      uf: "PR",
      label: "Curitiba, PR",
    });
    expect(nationalCoverage(curitiba)).toBe("own");
    expect(
      nationalCoverage(
        nationalLocality({ city: "Sao Jose dos Pinhais", uf: "PR" })!,
      ),
    ).toBe("own");
    expect(
      nationalCoverage(nationalLocality({ city: "Curitiba", uf: "SP" })!),
    ).toBe("partners");
    expect(
      nationalCoverage(nationalLocality({ city: "Londrina", uf: "PR" })!),
    ).toBe("partners");
    expect(nationalCoverage(recife)).toBe("partners");
    expect(parseNationalLocality("Batel, Curitiba")).toEqual({
      city: "Curitiba",
      uf: "PR",
      label: "Batel, Curitiba, PR",
    });
    const local = {
      ...entry(curitiba),
      fields: {
        ...entry(curitiba).fields,
        bairro: "Batel, Curitiba",
        "private-address": "Rua Teste, 123",
      },
    };
    expect(
      applyNationalSupportIntent(local, { locality: curitiba }).fields,
    ).toMatchObject({
      bairro: "Batel, Curitiba",
      "private-address": "Rua Teste, 123",
    });
  });
  it.each([
    "",
    "Curitiba",
    "Recife, XX",
    "Rua X 123, PR",
    "São Paulo, SP, 123",
    "https://x, PR",
  ])("não considera localidade completa: %s", (value) =>
    expect(parseNationalLocality(value)).toBeUndefined(),
  );
  it("não presume cidade nem apaga dados neutros de uma triagem existente", () => {
    const known = {
      ...entry(),
      fields: {
        ...entry().fields,
        nome: "Cliente QA",
        liga: "liga-normal",
        "private-address": "Rua Teste, 123",
      },
      urgency: "semana",
      termsAccepted: { "ciencia-geral": true },
    };
    const changed = applyNationalSupportIntent(known, {
      locality: curitiba,
      shortcut: "notebook",
    });
    expect(changed.fields).toMatchObject({
      nome: "Cliente QA",
      tipo: "notebook",
      liga: "liga-normal",
      bairro: "Curitiba, PR",
    });
    expect(changed.fields["private-address"]).toBeUndefined();
    expect(changed.urgency).toBe("semana");
    expect(changed.termsAccepted).toEqual({});
    expect(
      applyNationalSupportIntent(EMPTY_ANSWERS, { shortcut: "notebook" }).fields
        .bairro,
    ).toBeUndefined();
  });
  it("os seis atalhos aproveitam catálogo e não fabricam sintoma ou estado", () => {
    for (const { id } of NATIONAL_SHORTCUTS) {
      const next = applyNationalSupportIntent(EMPTY_ANSWERS, {
        shortcut: id,
        locality: recife,
      });
      expect(next.customerType).toBeNull();
      expect(next.fields.bairro).toBe("Recife, PE");
      expect(next.fields.liga).toBeUndefined();
      expect(next.urgency).toBeNull();
      expect(next.symptom).toBe(id === "windows" ? "windows-sistema" : null);
      expect(next.equipment).toBe(
        ["computador", "notebook", "windows"].includes(id) ? "pc" : "outro",
      );
      expect(firstMissingStep(next)).toBe(0);
    }
    expect(
      applyNationalSupportIntent(entry(), { shortcut: "computador" }).fields
        .tipo,
    ).toBe("desktop");
    const wifi = applyNationalSupportIntent(EMPTY_ANSWERS, {
      shortcut: "wifi",
    });
    expect(wifi.fields["equip-nome"]).toBe("Wi-Fi");
    expect(getIdentityFields(wifi).map((f) => f.id)).not.toContain("liga");
    expect(determineServiceRoute(wifi)).toBe("visita");
  });
  it("preserva o ramo PJ e os dados confirmados em vez de forçar PF", () => {
    const company = {
      ...resetForCustomerType(entry(), "business"),
      business: {
        "biz-descricao": "Descrição confirmada",
        "biz-intent": "rede",
      },
    };
    const next = applyNationalSupportIntent(company, { shortcut: "wifi" });
    expect(next.customerType).toBe("business");
    expect(next.business).toEqual(company.business);
    expect(next.fields.bairro).toBe("Recife, PE");
  });
  it("distingue remoto, visita, bancada local e consulta especializada/externa", () => {
    const working = {
      ...entry(),
      fields: { ...entry().fields, liga: "liga-normal" },
    };
    expect(
      determineServiceRoute({ ...working, symptom: "instalar-configurar" }),
    ).toBe("remoto");
    expect(
      determineServiceRoute({ ...working, symptom: "windows-sistema" }),
    ).toBe("visita");
    const broken = {
      ...working,
      symptom: "nao-liga-placa",
      fields: { ...working.fields, liga: "nao-liga" },
    };
    expect(determineServiceRoute(broken)).toBe("orientacao");
    expect(getPricingRules(broken).routeLabel).toMatch(/bancada.*confirmar/i);
    expect(
      determineServiceRoute({
        ...broken,
        fields: { ...broken.fields, bairro: "Curitiba, PR" },
      }),
    ).toBe("coleta");
    expect(
      determineServiceRoute({ ...broken, nationalSupport: undefined }),
    ).toBe("coleta");
    expect(
      determineServiceRoute({ ...working, symptom: "recuperar-arquivos" }),
    ).toBe("orientacao");
    expect(
      determineServiceRoute(
        applyNationalSupportIntent(entry(), { shortcut: "impressora" }),
      ),
    ).toBe("orientacao");
  });
  it("mantém termos originais apropriados e bloqueia revisão sem novo aceite/localidade", () => {
    const a = {
      ...entry(),
      symptom: "windows-sistema",
      fields: { ...entry().fields, nome: "QA", liga: "liga-normal" },
      urgency: "semana",
    };
    const identity = getSteps(a).indexOf("identity");
    expect(validateStep(identity, a).ok).toBe(true);
    expect(
      validateStep(identity, {
        ...a,
        fields: { ...a.fields, bairro: "Recife" },
      }),
    ).toMatchObject({ ok: false, firstIncomplete: "bairro" });
    const terms = getTermsForAnswers(a);
    expect(terms.map((t) => t.id)).toContain("visita-valor");
    expect(terms.map((t) => t.id)).toContain("brasil-disponibilidade");
    const termStep = getSteps(a).indexOf("terms");
    expect(validateStep(termStep, a).ok).toBe(false);
    expect(
      validateStep(termStep, {
        ...a,
        termsAccepted: Object.fromEntries(terms.map((t) => [t.id, true])),
      }).ok,
    ).toBe(true);
    const rows = buildTriageSummary(a);
    expect(rows).toContainEqual({ label: "Cidade/UF", value: "Recife, PE" });
    expect(
      rows.find((r) => r.label === "Cobertura a consultar")?.value,
    ).toContain("parceiro");
    const message = buildWhatsAppMessage(a, "QA", "/oferta-suporte-brasil");
    expect(message).toContain("*Cidade/UF:* Recife, PE");
    expect(message).toContain("/oferta-suporte-brasil");
    expect(
      generateWhatsAppLink({ message, reviewConfirmed: true }, "5541997452053")
        .pathname,
    ).toBe("/5541997452053");
  });
});
