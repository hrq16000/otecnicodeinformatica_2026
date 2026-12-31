import { isLocallyOwnedProjecttPreloadError } from "../pages/projectt/preloadScope";
import pwaRegisterUrl from "../../assets/js/pwa-register.js?url&no-inline";
import tokensUrl from "../a11y/design-tokens.css?url";
import accessibilityUrl from "../a11y/accessibility.css?url";
import controllerUrl from "../a11y/a11y-controller.js?url&no-inline";

// Carregar o pacote isolado após hidratação; não alterar a árvore SSR nem
// interceptar os diálogos React. Aguarda ambos os estilos para evitar flash
// do skip link sem CSS. Os URLs gerados pelo Vite têm hash de conteúdo.
function installAccessibility() {
  document.documentElement.dataset.otiTheme = "light";
  const loadStylesheet = (href: string) => new Promise<void>((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.otiA11y = "";
    link.addEventListener("load", () => resolve(), { once: true });
    link.addEventListener("error", () => {
      link.remove();
      reject(new Error("Accessibility stylesheet unavailable"));
    }, { once: true });
    document.head.append(link);
  });
  void Promise.all([loadStylesheet(tokensUrl), loadStylesheet(accessibilityUrl)])
    .then(() => {
      const script = document.createElement("script");
      script.src = controllerUrl;
      script.async = true;
      script.dataset.otiA11y = "";
      script.addEventListener("error", () => script.remove(), { once: true });
      document.head.append(script);
    })
    .catch(() => {
      // A aplicação conserva seus próprios mecanismos de foco e menus;
      // uma falha de carregamento não interrompe a hidratação nem o funil.
      document.querySelectorAll("link[data-oti-a11y]").forEach((link) => link.remove());
    });
}

// ported from src/main.tsx (pré-migração TanStack Start).
// Roda uma única vez no cliente, após a hidratação — nunca no SSR.

let started = false;

export function runClientInit() {
  if (started || typeof window === "undefined") return;
  started = true;

  // A hidratação terminou quando este efeito raiz executa. O sinal não pode
  // depender do download assíncrono do módulo de relatório de erros, pois os
  // CTAs pré-hidratação usam este atributo para decidir entre enfileirar e
  // tratar o clique imediatamente.
  try {
    document.documentElement.dataset.hydrated = "1";
  } catch { /* noop */ }

  void import("@/lib/errorReporter").then(({ initErrorReporter, APP_BUILD_INFO }) => {
    initErrorReporter();

    // Sinaliza hidratação + versão do build (o meta vem do head() da rota raiz).
    try {
      const meta = document.querySelector('meta[name="app-version"]');
      if (meta) meta.setAttribute("content", `${APP_BUILD_INFO.version} @ ${APP_BUILD_INFO.buildTime}`);
      // Cache-bust automático: 1 reload se a versão mudou nesta sessão (sem loop).
      try {
        const KEY = "__app_version__";
        const last = sessionStorage.getItem(KEY);
        if (last && last !== APP_BUILD_INFO.version) {
          sessionStorage.setItem(KEY, APP_BUILD_INFO.version);
          if (!sessionStorage.getItem("__app_version_reloaded__")) {
            sessionStorage.setItem("__app_version_reloaded__", "1");
            location.reload();
          }
        } else if (!last) {
          sessionStorage.setItem(KEY, APP_BUILD_INFO.version);
        } else {
          sessionStorage.removeItem("__app_version_reloaded__");
        }
      } catch { /* noop */ }
    } catch { /* noop */ }
  });

  void import("@/lib/ctaRuntimeGuard").then(({ installCtaRuntimeGuard }) => installCtaRuntimeGuard());
  // Medição de leads por rota: WhatsApp e (se existir) toque em telefone.
  void import("@/lib/leadTapTracking").then(({ installLeadTapTracking }) => installLeadTapTracking());
  // RODADA 1 — trava de indexação + analytics só da propriedade própria.
  void import("@/lib/indexingPolicy").then(({ applyIndexingPolicy }) => applyIndexingPolicy());

  // Tema único (claro): remove qualquer `dark` herdado e força color-scheme light.
  try {
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "light";
    localStorage.removeItem("theme");
  } catch { /* noop */ }

  installAccessibility();

  // Recarrega 1x quando um chunk antigo (deploy novo) falha em ser baixado.
  const RELOAD_KEY = "__chunk_reloaded__";
  const isChunkLoadError = (msg: string) =>
    /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk \d+ failed/i.test(
      msg || "",
    );
  const handleChunkError = (msg: string) => {
    if (!isChunkLoadError(msg)) return;
    try {
      if (sessionStorage.getItem(RELOAD_KEY)) return;
      sessionStorage.setItem(RELOAD_KEY, "1");
      window.location.reload();
    } catch {
      window.location.reload();
    }
  };
  window.addEventListener("error", (e) => handleChunkError(e?.message || ""));
  window.addEventListener("unhandledrejection", (e) =>
    handleChunkError((e?.reason && (e.reason.message || String(e.reason))) || ""),
  );
  window.addEventListener("load", () => {
    try { sessionStorage.removeItem(RELOAD_KEY); } catch { /* noop */ }
  });
  window.addEventListener("vite:preloadError", (e: Event) => {
    // A pending optional PROJECTT import intentionally handles its own rejection.
    // Check ownership here, not in a second listener on the same event target.
    if (isLocallyOwnedProjecttPreloadError(e)) return;
    e.preventDefault?.();
    handleChunkError("Failed to fetch dynamically imported module");
  });

  const runWhenIdle = (fn: () => void) => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(fn, { timeout: 3000 });
    } else {
      window.setTimeout(fn, 1200);
    }
  };

  // PWA opcional: módulo estático local, após hidratação, sem acionar
  // o recovery global de chunks se o navegador não conseguir carregá-lo.
  if (import.meta.env.PROD && window.isSecureContext && "serviceWorker" in navigator) {
    runWhenIdle(() => {
      void import(/* @vite-ignore */ pwaRegisterUrl).catch(() => { /* noop */ });
    });
  }

  runWhenIdle(() => {
    void import("@/lib/whatsappUtm").then(({ initWhatsAppUtm }) => initWhatsAppUtm());
    void import("@/lib/webVitals").then(({ initWebVitals }) => initWebVitals());
  });

  // O coletor local de erros já foi instalado acima. O transporte opcional
  // de observabilidade não deve disputar CPU/rede com a hidratação e o LCP.
  window.setTimeout(() => {
    runWhenIdle(() => {
      void import("@/lib/observability")
        .then(({ iniciarObservabilidade }) => iniciarObservabilidade())
        .catch(() => { /* transporte opcional; o coletor local permanece */ });
    });
  }, 4000);

  // GA4/Ads não participa da primeira pintura. O Consent Mode e o stub
  // window.gtag já existem no HTML SSR, então eventos disparados antes do
  // download do gtag.js permanecem enfileirados no dataLayer. Adiar o script
  // de terceiros evita competir com hidratação/LCP e reduz TBT sem perder a
  // semântica de consentimento nem alterar qualquer budget.
  window.setTimeout(() => {
    runWhenIdle(() => {
      void import("@/lib/analytics").then(({ initGoogleTags }) => initGoogleTags());
    });
  }, 6000);
}
