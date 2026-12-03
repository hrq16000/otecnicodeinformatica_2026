import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createPortalEntry, CURITIBA_ACTIONS, curitibaEntry, isCommercialHeroRoute, portalCta } from "./portalEntryContext";

describe("F3: contexto público dos templates comerciais", () => {
  it("preserves all five campaign entry intents, without guessing location or modality", () => {
    const entries = (Object.keys(CURITIBA_ACTIONS) as (keyof typeof CURITIBA_ACTIONS)[]).map(curitibaEntry);
    expect(new Set(entries.map(e => e.ctaLocation)).size).toBe(5);
    expect(new Set(entries.map(e => e.message)).size).toBe(5);
    expect(new Set(entries.map(e => portalCta(e)["data-ai-entry-campaign-action"])).size).toBe(5);
    for (const entry of entries) {
      expect(entry.route).toBe("/oferta-suporte-curitiba");
      expect(entry.suggestedArea).toBeUndefined();
      expect(entry).not.toHaveProperty("modality");
      expect(entry).not.toHaveProperty("urgency");
      expect(entry.message).toContain("esta intenção não substitui suas respostas");
      expect(entry.examples.length).toBeGreaterThan(0);
    }
    expect(curitibaEntry("remoto").intent).toBe("remote");
    expect(curitibaEntry("presencial").intent).toBe("onsite");
    expect(curitibaEntry("cobertura").intent).toBe("coverage");
  });

  it("keeps an advertised municipality/neighborhood as a suggestion, not a visitor answer", () => {
    const entry = createPortalEntry({
      surface: "neighborhood", route: "/bairros/batel", ctaLocation: "bairro_hero",
      title: "Atendimento no Batel", intent: "triage",
      suggestedArea: { city: "Curitiba", uf: "PR", neighborhood: "Batel" },
    });
    const a = portalCta(entry);
    expect(a["data-ai-entry-city"]).toBe("Curitiba");
    expect(a["data-ai-entry-neighborhood"]).toBe("Batel");
    expect(a["data-ai-entry-area-source"]).toBe("route_suggestion");
    expect(entry.message).toContain("confirmar o local do atendimento");
    expect(entry).not.toHaveProperty("confirmed");
    expect(entry).not.toHaveProperty("address");
  });

  it("carries the canonically supplied service and business hint without creating answers", () => {
    const entry = createPortalEntry({
      surface: "service", route: "/servicos/suporte-tecnico-empresarial", ctaLocation: "suporte_hero",
      title: "Suporte técnico empresarial", intent: "business",
      serviceSlug: "suporte-tecnico-empresarial", audienceHint: "business",
    });
    expect(portalCta(entry)["data-ai-entry-service"]).toBe("suporte-tecnico-empresarial");
    expect(portalCta(entry)["data-ai-entry-audience"]).toBe("business");
    expect(entry.message).toContain("operação empresarial");
    expect(entry).not.toHaveProperty("customerType");
    expect(entry).not.toHaveProperty("fields");
  });

  it("renders the root capture contract deterministically in SSR and preserves the alternate fallback href", () => {
    const entry = curitibaEntry("remoto");
    const props = portalCta(entry);
    const render = () => renderToStaticMarkup(<a {...props}>Iniciar atendimento</a>);
    expect(render()).toContain('data-wa-funnel="required"');
    expect(render()).toContain('data-cta-location="oferta_suporte_curitiba_remoto"');
    expect(render()).toContain('data-wa-message="Contexto:');
    expect(render()).toBe(render());
    const fallback = portalCta(entry, "/atendimento");
    expect(fallback.href).toBe("/atendimento");
    expect(fallback["data-wa-message"]).toBe(entry.message);
  });

  it("does not extend commerce to policy/status/admin or unknown PageHero routes", () => {
    for (const path of ["/politica-privacidade", "/politica-cookies-anuncios", "/status-anuncios", "/admin", "/404", "/blog/exemplo"]) {
      expect(isCommercialHeroRoute(path)).toBe(false);
    }
    for (const path of ["/arrumar-pc", "/arrumar-pc/curitiba", "/atendimento-domicilio", "/tecnico-informatica-campo-magro", "/conserto-tv-curitiba", "/conserto-videogame/curitiba"]) {
      expect(isCommercialHeroRoute(path)).toBe(true);
    }
  });
});
