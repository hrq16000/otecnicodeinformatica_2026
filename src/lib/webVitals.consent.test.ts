// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Metric } from "web-vitals";

const callbacks = vi.hoisted(() => ({ report: undefined as ((metric: Metric) => void) | undefined }));
vi.mock("web-vitals", () => ({
  onLCP: (callback: (metric: Metric) => void) => { callbacks.report = callback; },
  onCLS: vi.fn(), onINP: vi.fn(), onFCP: vi.fn(), onTTFB: vi.fn(),
}));
vi.mock("@/lib/observability", () => ({
  observabilidadeAtiva: () => false,
  registrarLog: vi.fn(), capturarErro: vi.fn(),
}));
import { initWebVitals, readVitalsAlerts, readVitalsHistory } from "./webVitals";

const sample = {
  name: "LCP", value: 5000, rating: "poor", id: "QA-vital", delta: 5000,
} as Metric;
const gtag = vi.fn();

describe("Web Vitals — consentimento dos eventos analíticos", () => {
  beforeEach(() => {
    localStorage.clear();
    gtag.mockClear();
    window.gtag = gtag;
    initWebVitals();
  });

  it.each([undefined, { analytics: false, ads: false }, { analytics: false, ads: true }])(
    "bloqueia GA4 sem consentimento analítico (%j), mantendo histórico e alerta",
    (consent) => {
      if (consent) localStorage.setItem("lgpd_consent_v2", JSON.stringify(consent));
      callbacks.report!(sample);
      expect(gtag).not.toHaveBeenCalled();
      expect(readVitalsHistory()).toHaveLength(1);
      expect(readVitalsAlerts()).toHaveLength(1);
    },
  );

  it("registra os eventos após aceite e interrompe imediatamente após revogação", () => {
    localStorage.setItem("lgpd_consent_v2", JSON.stringify({ analytics: true, ads: false }));
    callbacks.report!(sample);
    expect(gtag).toHaveBeenCalledTimes(2);
    expect(gtag).toHaveBeenCalledWith("event", "LCP", expect.objectContaining({ metric_value: 5000 }));
    expect(gtag).toHaveBeenCalledWith("event", "web_vital_budget_exceeded", expect.objectContaining({ metric_name: "LCP" }));
    localStorage.setItem("lgpd_consent_v2", JSON.stringify({ analytics: false, ads: false }));
    callbacks.report!(sample);
    expect(gtag).toHaveBeenCalledTimes(2);
    expect(readVitalsHistory()).toHaveLength(2);
    expect(readVitalsAlerts()).toHaveLength(2);
  });
});
