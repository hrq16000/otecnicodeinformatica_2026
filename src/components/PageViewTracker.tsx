import { useEffect } from "react";
import { funnelTelemetryPath } from "@/lib/funnelOrigin";
import { ANALYTICS_EVENTS, buildRouteContext, getJourneyId, recordTouchpoint } from "@/lib/analyticsContract";
type FunnelAnalytics = typeof import("@/lib/funnelAnalytics");
let loadedAnalytics: FunnelAnalytics | undefined;
const loadAnalytics = () => import("@/lib/funnelAnalytics").then((module) => {
  loadedAnalytics = module;
  return module;
});

/**
 * RODADA 6 — FASE 8. Page view com contexto comum (rota, família, cidade,
 * bairro, serviço, intenção). Campos ausentes não são inventados.
 *
 * Nunca bloqueia navegação: qualquer falha é silenciosa (fail open).
 */
export const PageViewTracker = ({ path }: { path?: string }) => {
  useEffect(() => {
    try {
      const ctx = buildRouteContext(funnelTelemetryPath());
      const touch = recordTouchpoint(ctx);
      const payload = {
        ...ctx,
        journey_id: getJourneyId(),
        first_touch_route: touch.first_touch?.landing_route,
        last_touch_route: touch.last_touch.landing_route,
      };
      // The first touch is already captured synchronously. Keep the transport
      // and its dependencies out of the initial SSR/hydration import graph.
      void loadAnalytics().then(({ track, registrarPageView }) => {
        track(ANALYTICS_EVENTS.pageView, payload);
        if (ctx.route === funnelTelemetryPath()) registrarPageView();
      }).catch(() => { /* optional analytics */ });
    } catch {
      /* analytics nunca impede a navegação */
    }
  }, [path]);

  // FASE 13 — abandono de triagem sem timer invasivo.
  useEffect(() => {
    const onHide = () => {
      try {
        loadedAnalytics?.registrarAbandonoSePendente();
      } catch {
        /* fail open */
      }
    };
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, []);

  return null;
};

export default PageViewTracker;
