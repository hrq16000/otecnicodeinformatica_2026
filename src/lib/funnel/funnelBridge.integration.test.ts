import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildDiagnosisMessage, buildReviewedWhatsAppUrl, clearTriageLead,
  DIAGNOSIS_EVENT, installFunnelBridge, leadSummary, readTriageLead,
  STORAGE_KEY, syncInlineForm, validateTriageLead,
} from "../../../js/funnel-bridge.js";

const fixture = { servicoId: "computador-lento", urgencia: "Média", source: "ia" };
const emit = (detail: unknown = fixture) =>
  window.dispatchEvent(new CustomEvent(DIAGNOSIS_EVENT, { detail }));
function capture() {
  installFunnelBridge(window);
  emit();
  const lead = readTriageLead(window);
  if (!lead) throw new Error("fixture not captured");
  return lead;
}
afterEach(() => {
  clearTriageLead(window);
  document.body.replaceChildren();
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});
describe("bridge CRO — sessão mínima e revisão explícita", () => {
  it("persiste apenas identificadores aprovados, sem transcript/estimativa", () => {
    installFunnelBridge(window);
    emit({ ...fixture, symptom: "PII-FIXTURE", resumo: "PII-FIXTURE", price: "R$ 1", nome: "PII-FIXTURE" });
    const raw = sessionStorage.getItem(STORAGE_KEY)!;
    const lead = readTriageLead(window)!;
    expect(lead.servicoId).toBe("computador-lento");
    expect(Object.keys(JSON.parse(raw)).sort()).toEqual(["originPath","servicoId","source","timestamp","urgencia","version"]);
    expect(raw).not.toMatch(/PII-FIXTURE|R\$ 1/);
    expect(leadSummary(lead)).toContain("Computador lento");
  });
  it("rejeita serviço falso, sessão vencida e origem diferente", () => {
    const lead = capture();
    expect(validateTriageLead(lead, "/outro")).toBeNull();
    expect(validateTriageLead(lead, lead.originPath, lead.timestamp + 31 * 60000)).toBeNull();
    emit({ ...fixture, servicoId: "__proto__" });
    expect(readTriageLead(window)).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });
  it("funciona quando a sessão está indisponível", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(capture().servicoId).toBe("computador-lento");
  });
  it("preenche select e textarea por nomes, sem sobrescrever valores ou links", () => {
    document.body.innerHTML = '<a href="/contato">WhatsApp</a><section data-triage-form="inline"><select name="servico"><option value="">Escolha</option><option value="computador-lento">Lento</option><option value="formatacao">Formatar</option></select><textarea name="observacao"></textarea></section>';
    const form = document.querySelector("section")!;
    const scroll = vi.fn();
    form.scrollIntoView = scroll;
    const lead = capture();
    expect(syncInlineForm(window, lead)).toBe(true);
    const select = form.querySelector("select")!;
    const text = form.querySelector("textarea")!;
    expect(select.value).toBe("computador-lento");
    expect(text.value).toContain("Sugestão preliminar");
    expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
    select.value = "formatacao";
    text.value = "Minha edição";
    syncInlineForm(window, lead);
    expect(select.value).toBe("formatacao");
    expect(text.value).toBe("Minha edição");
    expect(document.querySelector("a")?.getAttribute("href")).toBe("/contato");
  });
  it("tolera radio, campos ausentes e reduced motion", () => {
    const lead = capture();
    expect(syncInlineForm(window, lead)).toBe(false);
    document.body.innerHTML = '<section data-triage-form="inline"><input type="radio" name="service" value="computador-lento"></section>';
    const form = document.querySelector("section")!;
    form.scrollIntoView = vi.fn();
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    expect(syncInlineForm(window, lead)).toBe(true);
    expect(form.querySelector("input")?.checked).toBe(true);
    expect(form.scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ behavior: "auto" }));
  });
  it("gera mensagem revisada, com protocolo estável, modalidade real e estimativa do motor", () => {
    const lead = capture();
    const context = { symptomLabel: "Remover vírus ou lentidão", estimate: "Estimativa canônica", route: "visita" as const };
    const msg = buildDiagnosisMessage(lead, context);
    expect(msg).toContain("*Diagnóstico IA:* Computador lento");
    expect(msg).toContain("#" + lead.timestamp);
    expect(msg).toContain("Gostaria de agendar o diagnóstico presencial.");
    expect(buildDiagnosisMessage(lead, { ...context, route: "coleta" })).not.toContain("presencial");
    expect(buildDiagnosisMessage({ ...lead, source: "local" }, context)).toContain("*Diagnóstico local:*");
    expect(buildReviewedWhatsAppUrl(msg, false, "5511999999999")).toBeNull();
    expect(buildReviewedWhatsAppUrl(msg, true, "invalid")).toBeNull();
    const url = buildReviewedWhatsAppUrl(msg, true, "5511999999999")!;
    expect(url.hostname).toBe("wa.me");
    expect(url.searchParams.get("text")).toBe(msg);
  });
});
