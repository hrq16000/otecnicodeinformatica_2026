// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { sanitizeTelemetry, BLOCKED_TELEMETRY_KEYS, track, trackFunnelBusinessProfile, trackFunnelQualification } from "./funnelAnalytics";

describe("telemetria da triagem — bloqueio de PII", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.setItem("lgpd_consent_v2", JSON.stringify({ analytics: true, ads: false }));
    globalThis.gtag = vi.fn();
    (window as unknown as { __waFunnelEvents?: unknown[] }).__waFunnelEvents = [];
    (window as unknown as { __APP_ERRORS__?: Array<Record<string, unknown>> }).__APP_ERRORS__ = [];
  });

  it("não emite analytics ou evento global sem consentimento ou após revogação", () => {
    const listener = vi.fn();
    window.addEventListener("app:funnel-qualification", listener);
    for (const consent of [null, { analytics: false, ads: false }]) {
      localStorage.removeItem("lgpd_consent_v2");
      localStorage.removeItem("lgpd_consent_v1");
      if (consent) localStorage.setItem("lgpd_consent_v2", JSON.stringify(consent));
      track("wa_funnel_step", { step: 1 });
      trackFunnelQualification({ nome: "Pessoa QA", bairro: "Bairro QA" });
    }
    expect(globalThis.gtag).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
    window.removeEventListener("app:funnel-qualification", listener);
  });

  it("rejeita PII óbvia inserida em parâmetros de campanha", () => {
    expect(sanitizeTelemetry({ utm_source: "google", utm_term: "qa@example.com", utm_content: "https://example.com/?email=qa", utm_campaign: "campanha_qa" }))
      .toEqual({ utm_source: "google", utm_campaign: "campanha_qa" });
  });

  it("remove nome, empresa, descrição, endereço, telefone e coordenadas", () => {
    const out = sanitizeTelemetry({
      customer_type: "business",
      nome: "Ana Souza",
      empresa: "ACME & Cia",
      "biz-empresa": "ACME",
      descricao: "texto livre do cliente",
      telefone: "41999999999",
      endereco: "Rua X, 123",
      cep: "80000-000",
      latitude: -25.4,
      longitude: -49.2,
      marca: "Samsung",
      modelo: "50UN",
      wa_message: "mensagem completa",
      bairro: "Batel, Curitiba",
      triage_id: "T-12345",
      origin_url: "https://example.com/?email=ana@example.com",
    });
    expect(out).toEqual({ customer_type: "business" });
  });

  it("nunca serializa o objeto completo da triagem", () => {
    const out = sanitizeTelemetry({ answers: { fields: { nome: "Ana" } }, business: { "biz-intent": "rede" }, step: 3 });
    expect(out).toEqual({ step: 3 });
  });

  it("mantém dimensões categóricas permitidas", () => {
    const out = sanitizeTelemetry({
      customer_type: "business",
      business_intent: "rede",
      business_engagement: "recurring_evaluation",
      business_device_range: "6-15",
      business_impact: "empresa-toda",
      modalidade: "visita",
      bairro: "Batel, Curitiba",
      neighborhood: "Batel",
      triage_id: "T-12345",
      origin_url: "https://example.com/?email=ana@example.com",
      step: 2,
      abandoned_step: "business-context",
    });
    expect(Object.keys(out).sort()).toEqual(
      [
        "abandoned_step",
        "business_device_range",
        "business_engagement",
        "business_impact",
        "business_intent",
        "customer_type",
        "modalidade",
        "step",
      ].sort(),
    );
  });

  it("bloqueia bairro, URL completa e identificadores linkáveis", () => {
    const out = sanitizeTelemetry({
      page_path: "/oferta-suporte-curitiba",
      utm_campaign: "campanha_aprovada",
      bairro: "Batel, Curitiba",
      triage_id: "T-12345",
      origin_url: "https://example.com/?email=ana@example.com",
    });
    expect(out).toEqual({ page_path: "/oferta-suporte-curitiba", utm_campaign: "campanha_aprovada" });
  });

  it("track() não vaza PII mesmo se o chamador enviar", () => {
    track("wa_funnel_step", { step: 1, nome: "Ana", descricao: "texto livre" });
    const payload = (globalThis.gtag as unknown as { mock: { calls: unknown[][] } }).mock.calls[0][2] as Record<string, unknown>;
    for (const k of ["nome", "descricao"]) expect(payload[k]).toBeUndefined();
    expect(payload.step).toBe(1);
  });

  it("trackFunnelQualification envia flags e categorias, nunca dados pessoais", () => {
    const received: Record<string, unknown>[] = [];
    window.addEventListener("app:funnel-qualification", (event) => {
      received.push((event as CustomEvent<Record<string, unknown>>).detail);
    }, { once: true });
    trackFunnelQualification({
      nome: "Ana Souza", bairro: "Batel, Curitiba", urgencia: "today",
      sintoma: "instalar_programa", categoria: "notebook", modalidade: "remoto",
    });
    const calls = (globalThis.gtag as unknown as { mock: { calls: unknown[][] } }).mock.calls;
    const call = calls.find((entry) => entry[1] === "wa_funnel_qualification");
    const payload = call?.[2] as Record<string, unknown>;
    expect(payload.has_nome).toBe(true);
    expect(payload.has_bairro).toBe(true);
    for (const key of ["nome", "bairro", "triage_id", "origin_url"]) expect(payload[key]).toBeUndefined();
    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({
      has_nome: true,
      has_bairro: true,
      urgencia: "today",
      sintoma: "instalar_programa",
      categoria: "notebook",
      modalidade: "remoto",
    });
    expect(JSON.stringify(received)).not.toMatch(/Ana Souza|Batel|T-12345|example\\.com/);
    const buffer = (window as unknown as { __APP_ERRORS__?: Array<Record<string, unknown>> }).__APP_ERRORS__ ?? [];
    const item = buffer.find((entry) => entry.kind === "funnel_qualification");
    expect(item?.has_bairro).toBe(true);
    expect(item?.bairro).toBeUndefined();
    expect(item?.origin_url).toBeUndefined();
  });

  it("perfil empresarial envia apenas enums normalizados", () => {
    trackFunnelBusinessProfile({ intent: "rede", engagement: "one_time", deviceRange: "2-5", impact: "algumas" });
    const payload = (globalThis.gtag as unknown as { mock: { calls: unknown[][] } }).mock.calls[0][2] as Record<string, unknown>;
    expect(payload.business_intent).toBe("rede");
    expect(JSON.stringify(payload)).not.toMatch(/ACME|Ana/);
  });

  it("a lista de bloqueio cobre os campos sensíveis do contrato", () => {
    for (const k of ["nome", "empresa", "descricao", "telefone", "endereco", "cep", "bairro", "neighborhood", "triage_id", "origin_url", "latitude", "longitude", "answers"]) {
      expect(BLOCKED_TELEMETRY_KEYS).toContain(k);
    }
  });
});
