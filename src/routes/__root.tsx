/// <reference types="vite/client" />
import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
  useRouterState,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import appCss from "../styles.css?url";
// A query CSS ?url&no-inline é reprocessada como CSS pelo Tailwind no preview.
// ?url mantém o asset CSS emitido e o link SSR, sem o transform inválido.
import cinematicCss from "../components/cinematic/cinematic.css?url";
// Route-owned presentation must be in the initial SSR stylesheet manifest.
// These opt-in selectors are also imported by lazy consumers; Vite shares them
// with the root chunk so hydration cannot introduce a second geometry.
import "@/components/editorial/f5-editorial.css";
import "@/components/commercial/commercial-layouts.css";
import "@/features/motion-f3/commercial-editorial.css";
import "@/features/service-catalog/css/catalog-faq.css";
import { OS_PREHYDRATION_SCRIPT } from "@/lib/os/osPrehydration";

import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { ErrorRecovery, ErrorRecoveryContext } from "@/components/ErrorRecovery";
import { MotionProvider } from "@/components/MotionProvider";
import { GeoAutoDetect } from "@/components/GeoAutoDetect";
import { InstitutionalJsonLd } from "@/components/InstitutionalJsonLd";
import {
  JsonLdCollectorContext,
  JsonLdSsrSink,
  createJsonLdCollector,
} from "@/lib/jsonLdSsr";
import { PageViewTracker } from "@/components/PageViewTracker";
import { RouteTransition } from "@/components/motion/RouteTransition";
import { RouteLoader } from "@/components/RouteLoader";
import { RouteProgress } from "@/components/RouteProgress";
import { WhatsAppFunnelOnDemand } from "@/components/WhatsAppFunnelOnDemand";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { GlobalSmartSearch } from "@/components/GlobalSmartSearch";
import { ScrollToTop } from "@/components/ScrollToTop";
import ConsentBanner from "@/components/ConsentBanner";
import {
  IdleEnhancements,
  LegacyNotFound,
  legacyRouteElements,
  legacyNavigateRedirects,
} from "@/legacyRouteElements";
import { REDIRECT_MATRIX } from "@/lib/redirectMatrix";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { runClientInit } from "@/lib/clientInit";

// Google Consent Mode v2 — precisa rodar antes de qualquer ping (LGPD).
// Portado do <head> do index.html pré-migração.
/**
 * Buffer pré-hidratação do CTA de WhatsApp: o botão é servido no HTML, mas o
 * handler React só existe depois da hidratação. Sem isto, um toque rápido no
 * CTA principal não abre nada e o lead se perde. O clique é enfileirado e
 * drenado pelo funil assim que ele monta.
 */
const WA_PREHYDRATION_SCRIPT = `
window.__waFunnelQueue = window.__waFunnelQueue || [];
document.addEventListener('click', function (e) {
  var t = e.target && e.target.closest ? e.target.closest('[data-wa-funnel="required"]') : null;
  if (!t) return;
  var hydrated = document.documentElement.dataset.hydrated === '1';
  var editorialWaiting = t.hasAttribute('data-wa-editorial-ready') &&
    (!hydrated || t.getAttribute('data-wa-editorial-ready') !== '1' || !window.__waFunnelIntentReady);
  if (hydrated && !editorialWaiting) return;
  // O shell pode estar hidratado enquanto a rota editorial ainda não está.
  // Captura a intenção uma única vez; se a ponte já montou, use o mesmo evento
  // canônico. Senão, o buffer será drenado pela própria ponte.
  if (editorialWaiting) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (window.__waFunnelIntentReady) {
      window.dispatchEvent(new CustomEvent('wa-funnel:open', { detail: {
        location: t.getAttribute('data-cta-location') || 'cta',
        message: t.getAttribute('data-wa-message') || undefined
      } }));
      return;
    }
  }
  // O float tem link HTML independente para /contato. Com JS a intenção
  // pré-hidratação é consumida pelo mesmo modal, sem navegar.
  if (t.getAttribute('data-testid') === 'whatsapp-float') {
    e.preventDefault();
    setTimeout(function () {
      if (document.documentElement.dataset.hydrated !== '1') {
        var fallback = document.querySelector('[data-f4-runtime-fallback]');
        if (fallback) fallback.hidden = false;
      }
    }, 8000);
  }
  if (window.__waFunnelQueue.length) return;
  window.__waFunnelQueue.push({ location: t.getAttribute('data-cta-location') || 'float', message: t.getAttribute('data-wa-message') || undefined });
}, true);
`;

const CONSENT_MODE_SCRIPT = `
window.dataLayer = window.dataLayer || [];
// Idempotente: nunca sobrescreve um gtag já instalado (spies de teste,
// tag manager carregado antes). Sem declaração \`function gtag\` — uma
// declaração global de mesmo nome clobbaria o gtag existente na hoist.
if (typeof window.gtag !== 'function') {
  window.gtag = function () { window.dataLayer.push(arguments); };
}
window.gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  wait_for_update: 500
});
try {
  var saved = localStorage.getItem('lgpd_consent_v1');
  if (saved === 'granted') {
    window.gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted'
    });
  }
} catch(e){}
window.gtag('js', new Date());
`.trim();

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "google-site-verification", content: "hH7-vkXHHN9ydWs9z8BqVEQPuiuRFSRBhXJOjwFsi8g" },
      // title/description/robots/og:title/og:description/twitter:* de página
      // são emitidos por <PageSEO> (SSR via React 19). Manter defaults aqui
      // duplicaria as tags no <head> e o crawler leria a versão genérica.
      { "http-equiv": "x-dns-prefetch-control", content: "on" },
      { name: "theme-color", content: "#0b2733" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      {
        name: "keywords",
        content:
          "técnico de informática curitiba, assistência técnica informática curitiba, conserto de computador curitiba, formatação curitiba, remover vírus curitiba, suporte técnico curitiba, técnico notebook curitiba, manutenção de computador curitiba, técnico de informática são josé dos pinhais, assistência técnica são josé dos pinhais, técnico de informática araucária, técnico de informática campo largo, técnico de informática pinhais, atendimento a domicílio informática, conserto pc domicílio curitiba",
      },
      { name: "google-adsense-account", content: "ca-pub-3762170279587706" },
      { name: "author", content: "O Técnico de Informática" },
      { name: "geo.region", content: "BR-PR" },
      { name: "geo.placename", content: "Curitiba" },
      { name: "geo.position", content: "-25.4284;-49.2733" },
      { name: "ICBM", content: "-25.4284, -49.2733" },
      { name: "app-version", content: "bootstrap" },
      { name: "format-detection", content: "telephone=no" },
      { name: "msapplication-TileColor", content: "#0b2733" },
      { name: "application-name", content: "O Técnico de Informática" },
      // Ambas as manutenções cinematográficas possuem alt editorial via PageSEO.
      // O fallback permanece idêntico nas demais rotas.
      ...(matches.some(
        (match: { routeId: string }) =>
          match.routeId === "/servicos_/manutencao-de-notebook" ||
          match.routeId === "/servicos_/manutencao-de-computador",
      )
        ? [{ property: "og:image:type", content: "image/jpeg" }]
        : [
            { property: "og:image:alt", content: "O Técnico de Informática" },
            { property: "og:image:type", content: "image/png" },
          ]),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // CSS editorial pequeno e escopado: a triagem da campanha precisa da
      // mesma geometria no SSR, antes de baixar/hidratar os chunks de rota.
      // The active Home owns its hero geometry in hero-entry.css and the
      // simulator styles in home-local-first.css. Do not load the legacy
      // campaign sheet there (nor Tela Azul/Água Verde); other heads retain it.
      ...(matches.some(
        (match: { routeId: string }) =>
          match.routeId === "/" ||
          match.routeId === "/problemas_/tela-azul" ||
          match.routeId === "/bairros_/agua-verde",
      )
        ? []
        : [{ rel: "stylesheet", href: cinematicCss }]),
      // O cabeçalho usa logo-dark.webp e já o solicita no HTML SSR.
      // Não pré-carregar logo.webp: duplicava 37 KB antes do LCP da Home.
      { rel: "dns-prefetch", href: "https://www.googletagmanager.com" },
      { rel: "dns-prefetch", href: "https://www.google-analytics.com" },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/figtree-var.woff2",
        crossOrigin: "anonymous",
        // Manter a descoberta antecipada também na Home móvel: o relatório
        // LHCI atribuiu CLS de 0,133 à chegada tardia da fonte neste viewport.
      },
      // On Home let the heading request Outfit via @font-face after the photo
      // preload. Keep the body font early to stabilize the first layout.
      ...(matches.some((match: { routeId: string }) => match.routeId === "/")
        ? []
        : [
            {
              rel: "preload",
              as: "font",
              type: "font/woff2",
              href: "/fonts/outfit-var.woff2",
              crossOrigin: "anonymous" as const,
            },
          ]),
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", sizes: "192x192", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
    scripts: [
      // Versão do build no HTML servido: permite ao smoke pós-deploy e ao
      // DeployVersionCheck confirmarem qual build está no ar.
      {
        children: `window.__APP_VERSION__="${__APP_VERSION__}";window.__APP_BUILD_TIME__="${__APP_BUILD_TIME__}";`,
      },
      { children: CONSENT_MODE_SCRIPT },
      { children: WA_PREHYDRATION_SCRIPT },
      { children: OS_PREHYDRATION_SCRIPT },
      // AdSense não pode iniciar no SSR antes da decisão LGPD: a injeção
      // condicional e idempotente pertence a consentStore.loadAdsScript().
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: RootNotFound,
  errorComponent: RootErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning style={{ colorScheme: "light" }}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // O status HTTP pode ficar defasado durante navegação SPA; observar os
  // matches também preserva a distinção 404 recuperável × runtime 5xx.
  const routeFailed = useRouterState({
    select: (s) => s.matches.some(
      (match) => match.status === "error" || match.status === "notFound" || match._notFound === true,
    ),
  });
  const runtimeFailed = useRouterState({
    select: (s) => s.matches.some((match) => match.status === "error"),
  });
  const [recoveryActive, setRecoveryActive] = useState(false);
  // A rota raiz conhece o status HTTP; o contexto cobre também fallbacks
  // de slugs legados que renderizam NotFound dentro de um componente.
  const recovering = routeFailed || recoveryActive;
  const privateSurface = /^\/(?:admin(?:[/-]|$)|auth(?:[/-]|$)|login(?:[/-]|$)|checkout(?:[/-]|$)|pagamento(?:[/-]|$)|ordem-de-servico(?:[/-]|$)|status(?:[/-]|$)|painel(?:[/-]|$)|minha-conta(?:[/-]|$)|cadastro(?:[/-]|$)|reset-password(?:[/-]|$))/i.test(pathname);
  const publicPath = Object.prototype.hasOwnProperty.call(legacyRouteElements, pathname) ? pathname : undefined;
  // Landing B2B de campanha: página isolada, sem WhatsApp, busca ou triagem do site.
  const isolatedLanding = /^\/suporte-ti-empresas\/?$/.test(pathname);
  // Coletor por renderização (SSR); no cliente os slots seguem via efeito.
  const jsonLdCollector = useMemo(() => createJsonLdCollector(), [pathname]);

  // ported from main.tsx — observabilidade, indexing policy, analytics, cache-bust
  useEffect(() => {
    runClientInit();
  }, []);

  // ported from App.tsx AppInit — UTMs + atribuição first-touch
  useEffect(() => {
    import("@/lib/utmCapture").then(({ captureUtmsFromUrl }) => captureUtmsFromUrl());
    import("@/lib/attribution").then(({ captureAttribution }) => captureAttribution());
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppErrorBoundary>
        <MotionProvider>
          <RouteProgress />
          <ScrollToTop />
          <GeoAutoDetect />
          <PageViewTracker path={pathname} />
          <JsonLdCollectorContext.Provider value={jsonLdCollector}>
            {/* Institucional dentro do provider: seus slots entram no coletor
                da requisição antes da rota. A EMISSÃO fica com o sink único,
                renderizado como irmão da página dentro da fronteira de
                Suspense do roteador (ver `comSinkDeJsonLd` em
                src/legacyRouteElements.tsx): emitir aqui, fora dessa
                fronteira, publicava o shell antes de a rota lazy registrar
                seus slots — origem do P0 SSR_JSONLD_INTERMITENTE. */}
            <InstitutionalJsonLd />
            <ErrorRecoveryContext.Provider value={setRecoveryActive}>
              <RouteTransition routeKey={pathname}>
                <Suspense fallback={<RouteLoader />}>
                  <Outlet />
                </Suspense>
              </RouteTransition>
            </ErrorRecoveryContext.Provider>
          </JsonLdCollectorContext.Provider>


          {/* Instância estável: a 404 é recuperável, não uma falha do motor.
              O shell de erro real mantém links HTML independentes. */}
          {!privateSurface && !isolatedLanding && !runtimeFailed && (
            <>
              <WhatsAppFunnelOnDemand />
              {/* O funil inline já tem conversão própria; o float cobre o botão
                  Continuar em telas intermediárias. Preserve-o na recuperação. */}
              {(publicPath !== "/atendimento" || recovering) && (
                <WhatsAppFloat publicPath={publicPath} recovering={recovering} />
              )}
              <a hidden data-f4-runtime-fallback href="/contato"
                className="wa-float-offset fixed right-4 z-[95] rounded-lg bg-background p-4 text-foreground shadow-lg">
                Triagem indisponível. Acessar a página de atendimento.
              </a>
            </>
          )}
          {!recovering && !privateSurface && !isolatedLanding && (
            <>
              <div data-f4-search className="contents"><GlobalSmartSearch /></div>
              <IdleEnhancements />
            </>
          )}
          {/* Consentimento continua acessível, inclusive na recuperação. */}
          <ConsentBanner />
        </MotionProvider>
      </AppErrorBoundary>
    </QueryClientProvider>
  );
}

/**
 * 404 raiz: primeiro consulta a matriz única de redirects 301 (mesma fonte de
 * verdade do CDN e do gate check:index-health) e os aliases <Navigate> do
 * roteador antigo; só então renderiza o NotFound real.
 */
function RootNotFound() {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const normalized = pathname.replace(/\/+$/, "") || "/";
  const target =
    legacyNavigateRedirects[normalized] ??
    REDIRECT_MATRIX.find((r) => r.from === normalized)?.to;

  useEffect(() => {
    if (target) {
      router.navigate({ to: target, replace: true });
    }
  }, [target, router]);

  if (target) return null;
  return (
    <Suspense fallback={<RouteLoader />}>
      <LegacyNotFound />
    </Suspense>
  );
}

function RootErrorComponent({ error }: ErrorComponentProps) {
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return <ErrorRecovery kind="unavailable" />;
}
