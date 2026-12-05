// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { sanitizeUtms, safeTrackingPath, utmsFromSearch, safeAnalyticsLocation, safeAnalyticsReferrer } from "./trackingPrivacy";
import { appendUtmsToUrl, captureUtmsFromUrl, readUtms } from "./utmCapture";
import { auditWhatsAppUrl } from "./whatsappUtm";
import { validarDestino, validarValorUtm, sanitizarValorUtm, construirLinkAquisicao } from "./utmLinkBuilder";
import { readAttribution } from "./attribution";
import { sanitizeTelemetry } from "./funnelAnalytics";
import { funnelTelemetryPath } from "./funnelOrigin";

describe("F5: tracking privacy", () => {
  beforeEach(() => { sessionStorage.clear(); history.replaceState(null, "", "/"); });
  it("allows campaign labels and ignores arbitrary keys, formatted PII and encoded URLs", () => {
    expect(sanitizeUtms({
      utm_source: "google", utm_medium: "cpc", utm_campaign: "curitiba-notebook",
      utm_term: "000.000.000-00", utm_content: "fake@example.invalid", gclid: "AbCdEf_1234",
      email: "fake@example.invalid", text: "private"
    })).toEqual({ utm_source: "google", utm_medium: "cpc", utm_campaign: "curitiba-notebook", gclid: "AbCdEf_1234" });
    expect(utmsFromSearch("?utm_campaign=https%3A%2F%2Fexample.invalid&utm_source=a&utm_source=b")).toEqual({});
  });
  it("does not retain six-digit personal campaign tokens or unknown routes", () => {
    expect(sanitizeUtms({ utm_term: "cliente-123456", utm_source: "site" })).toEqual({ utm_source: "site" });
    history.replaceState(null, "", "/privado/cliente-teste?utm_source=site");
    expect(funnelTelemetryPath()).toBe("/unknown");
  });
  it("scrubs poisoned storage and preserves first-touch attribution", () => {
    sessionStorage.setItem("utm_payload_v1", JSON.stringify({ utm_source: "google", utm_term: "000-000-0000", text: "private", unknown: "private" }));
    history.replaceState(null, "", "/?utm_source=other&utm_medium=cpc");
    expect(captureUtmsFromUrl()).toEqual({ utm_source: "google", utm_medium: "cpc" });
    expect(readUtms()).toEqual({ utm_source: "google", utm_medium: "cpc" });
    expect(sessionStorage.getItem("utm_payload_v1")).not.toContain("private");
    const url = appendUtmsToUrl(new URL("https://wa.me/000?utm_campaign=fake%40example.invalid&text=oi"));
    expect(url.searchParams.has("utm_campaign")).toBe(false);
    expect(url.searchParams.get("text")).toBe("oi");
    expect(url.searchParams.has("unknown")).toBe(false);
  });
  it("never echoes the WhatsApp message or recipient in the audit, rejects host lookalikes", () => {
    const audit = auditWhatsAppUrl("https://wa.me/00000000000?text=private&utm_source=site&utm_medium=cta&utm_campaign=home&click_location=hero");
    expect(audit.ok).toBe(true);
    expect(JSON.stringify(audit)).not.toMatch(/private|00000000000/);
    expect(auditWhatsAppUrl("https://evilwa.me/?utm_source=site").ok).toBe(false);
  });
  it("rejects a formatted or encoded identifier before building campaign URLs", () => {
    expect(validarValorUtm("utm_content", "000-000-0000").ok).toBe(false);
    expect(sanitizarValorUtm("fake@example.invalid")).toBe("");
    expect(validarDestino("/\\example.invalid").ok).toBe(false);
    expect(validarDestino("/fake%40example.invalid").ok).toBe(false);
    expect(safeTrackingPath("/status/secret-token?email=fake@example.invalid")).toBe("/status");
  });
  it("gives third-party analytics only a safe page URL and referral origin", () => {
    expect(safeAnalyticsLocation("/servicos/ssd", "https://example.invalid", "?utm_source=google&email=fake%40example.invalid"))
      .toBe("https://example.invalid/servicos/ssd?utm_source=google");
    expect(safeAnalyticsReferrer("https://www.google.com/search?q=private")).toBe("https://www.google.com/");
  });
  it("rejects malformed campaign form input with a fixed error", () => {
    expect(construirLinkAquisicao({ destino: 123 } as never)).toEqual({ ok: false, erro: "Campos de campanha inválidos." });
  });
  it("drops recognized PII regardless of alias and validates campaign values", () => {
    expect(sanitizeTelemetry({
      customer_type: "business", extra_label: "fake@example.invalid",
      phone_number: 11111111111, cpf: "000.000.000-00",
      utm_campaign: "https://example.invalid/path", page_path: "/status/private",
      labels: ["hardware", "000-000-0000"],
      utm_source: "google",
    })).toEqual({ customer_type: "business", page_path: "/status", labels: "hardware", utm_source: "google" });
  });
  it("validates persisted attribution before returning it", () => {
    sessionStorage.setItem("attribution_v1", JSON.stringify({ channel: "seo", source: "fake@example.invalid", landing_page: "/status/private" }));
    expect(readAttribution()).toEqual({ channel: "seo", source: "direto", landing_page: "/status" });
  });
});
