// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NATIONAL_CAMPAIGN_PATH, nationalCampaignCtaLocation } from "./nationalCampaignTelemetry";
import { buildRouteContext, recordTouchpoint } from "./analyticsContract";
import { trackCTAClick } from "./analytics";
import { track, trackFunnelOpen, trackFunnelSubmit, trackWaClick } from "./funnelAnalytics";

const { insert, route } = vi.hoisted(() => ({
  insert: vi.fn(async () => ({ error: null })),
  route: { path: "/oferta-suporte-brasil" },
}));
vi.mock("./funnelOrigin", () => ({ funnelTelemetryPath: () => route.path }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert }) },
}));
vi.mock("./observability", () => ({
  capturarEvento: vi.fn(),
  registrarEtapaFunil: vi.fn(),
}));
vi.mock("./clickDedup", () => ({ podeMedirEvento: () => ({ aceito: true }) }));

describe("mensuração da campanha nacional", () => {
  const cta = "oferta_suporte_brasil_final";
  let calls: Array<{ name: string; payload: Record<string, unknown> }>;
  beforeEach(() => {
    route.path = NATIONAL_CAMPAIGN_PATH;
    calls = [];
    insert.mockClear();
    sessionStorage.clear();
    window.gtag = vi.fn((kind: unknown, event: unknown, payload: unknown) => {
      if (kind === "event" && typeof event === "string") {
        calls.push({ name: event, payload: payload as Record<string, unknown> });
      }
    });
    history.replaceState({}, "", NATIONAL_CAMPAIGN_PATH + "?utm_source=qa&utm_medium=e2e&utm_campaign=brasil&email=qa%40example.invalid&utm_content=qa%40example.invalid");
    recordTouchpoint(buildRouteContext());
  });

  it("captura atribuição na primeira visualização sem cidade inventada nem query privada", () => {
    const ctx = buildRouteContext();
    expect(ctx).toMatchObject({ route: NATIONAL_CAMPAIGN_PATH, intent: "commercial" });
    expect(ctx.city).toBeUndefined();
    track("page_view", ctx as unknown as Record<string, unknown>);
    const view = calls.find((event) => event.name === "page_view")!.payload;
    expect(view).toMatchObject({ page_path: NATIONAL_CAMPAIGN_PATH, utm_source: "qa", utm_medium: "e2e", utm_campaign: "brasil" });
    expect(view).not.toHaveProperty("utm_content");
    expect(JSON.stringify(view)).not.toContain("example.invalid");
  });

  it("não conta o clique de abertura ou captura delegada como saída ou lead", () => {
    trackCTAClick("whatsapp", cta);
    trackWaClick(cta, { captura: "delegada" });
    trackFunnelOpen(cta, true);
    expect(calls.map(({ name }) => name)).toContain("triage_start");
    expect(calls.some(({ name }) => name === "click_whatsapp")).toBe(false);
    for (const event of ["wa_click", "whatsapp_open", "generate_lead", "conversion", "triage_complete"]) {
      expect(calls.some(({ name }) => name === event)).toBe(false);
    }
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it("correlaciona início, conclusão e intenção de saída revisada, sem fabricar lead", () => {
    trackFunnelOpen(cta, true);
    trackFunnelSubmit({ ctaLocation: cta, equipamento: "pc", minimumAccepted: true });
    trackCTAClick("whatsapp", "funnel_" + cta);
    trackWaClick("funnel_" + cta);
    const start = calls.find(({ name }) => name === "triage_start")!.payload;
    expect(start.journey_id).toBeTruthy();
    for (const name of ["triage_start", "triage_complete", "whatsapp_open"]) {
      const matching = calls.filter((event) => event.name === name);
      expect(matching).toHaveLength(1);
      expect(matching[0].payload).toMatchObject({
        route: NATIONAL_CAMPAIGN_PATH,
        journey_id: start.journey_id,
        cta_location: cta,
        utm_source: "qa",
        utm_campaign: "brasil",
      });
    }
    expect(calls.filter(({ name }) => name === "click_whatsapp")).toHaveLength(1);
    expect(calls.filter(({ name }) => name === "generate_lead")).toHaveLength(0);
  });

  it("não interpreta rótulo arbitrário como posição da campanha", () => {
    expect(nationalCampaignCtaLocation("oferta_suporte_brasil_hero")).toBe("oferta_suporte_brasil_hero");
    expect(nationalCampaignCtaLocation("funnel_" + cta)).toBe(cta);
    expect(nationalCampaignCtaLocation("oferta_suporte_brasil_qa@example.invalid")).toBe("other");
    expect(nationalCampaignCtaLocation("oferta_suporte_brasil_texto_inventado")).toBe("other");
  });

  it("preserva comportamento histórico em outras rotas", () => {
    route.path = "/oferta-suporte-curitiba";
    trackCTAClick("whatsapp", "oferta_suporte_curitiba_hero");
    expect(calls.filter(({ name }) => name === "click_whatsapp")).toHaveLength(1);
    expect(calls.filter(({ name }) => name === "generate_lead")).toHaveLength(1);
  });
});
