import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";

// A triagem completa só é necessária após uma intenção real do visitante.
// Seu formulário, diálogos e catálogos não devem ocupar a thread principal
// de todas as páginas durante a primeira pintura/LCP.
const DeferredFunnel = lazy(() =>
  import("@/components/WhatsAppFunnel").then(({ WhatsAppFunnel }) => ({
    default: WhatsAppFunnel,
  })),
);

type FunnelIntent = { location?: string; message?: string };
type FunnelWindow = Window & {
  __waFunnelQueue?: FunnelIntent[];
  __waFunnelBridgeReady?: boolean;
  __waFunnelIntentReady?: boolean;
  __lastCtaType?: string;
  __lastCtaLocation?: string;
};

const SCHEDULING_HASHES = new Set(["#agendamento", "#agendar", "#triagem"]);

function isWhatsAppHref(href: string | null | undefined) {
  if (!href) return false;
  try {
    const url = new URL(href, window.location.origin);
    return ["wa.me", "api.whatsapp.com"].includes(url.hostname);
  } catch {
    return false;
  }
}

function getPreset(href: string | null | undefined) {
  if (!href) return undefined;
  try {
    return new URL(href, window.location.origin).searchParams.get("text") || undefined;
  } catch {
    return undefined;
  }
}

function hasSchedulingContext() {
  try {
    const raw = sessionStorage.getItem("wa-funnel:deeplink-ctx");
    if (!raw) return false;
    const ctx = JSON.parse(raw) as { path?: string; savedAt?: number };
    return (
      ctx.path === window.location.pathname &&
      typeof ctx.savedAt === "number" &&
      Date.now() - ctx.savedAt <= 30 * 60 * 1000
    );
  } catch {
    return false;
  }
}

// ConsentBanner é não modal (não possui aria-modal/data-state).
// A busca legada não tem role=dialog, mas o shell identifica seu host.
const MODAL_SELECTOR =
  '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [role="dialog"][aria-modal="true"], dialog[open]';

function hasModal() {
  return Boolean(document.querySelector(MODAL_SELECTOR) ||
    document.querySelector("[data-f4-search] > *"));
}

export function hasBlockingOverlay() {
  return document.body.hasAttribute("data-f4-funnel-pending") || hasModal() || Boolean(document.querySelector("[data-f4-funnel-unavailable]"));
}

function FunnelUnavailable() {
  return (
    <div data-f4-funnel-unavailable role="status" className="wa-float-offset fixed left-4 right-4 z-[110] rounded-lg border bg-background p-4 text-foreground shadow-lg sm:left-auto sm:max-w-sm">
      <p>Não foi possível carregar a triagem.</p>
      <a href="/contato" className="font-semibold underline">Acessar a página de atendimento</a>
    </div>
  );
}

/** Falha do chunk/árvore da triagem não derruba a rota nem recria o funil. */
class FunnelBoundary extends Component<{
  children: ReactNode;
  onFailure: () => void;
}, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onFailure();
  }

  override render() {
    return this.state.failed ? <FunnelUnavailable /> : this.props.children;
  }
}

/**
 * Ponte leve de intenção antes do import assíncrono da triagem.
 * A própria triagem assume os handlers assim que estiver montada; nenhum CTA
 * pode navegar direto ao WhatsApp enquanto o chunk ainda está carregando.
 */
export function WhatsAppFunnelOnDemand() {
  const [requested, setRequested] = useState(false);
  const failed = useRef(false);

  useEffect(() => {
    const appWindow = window as FunnelWindow;
    let active = true;
    let opener: HTMLElement | null = null;
    let wasOpen = false;
    const rememberOpener = () => {
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    };
    const request = () => {
      if (failed.current) return;
      document.body.setAttribute("data-f4-funnel-pending", "1");
      setRequested(true);
    };
    const queue = (location: string, message?: string) => {
      if (failed.current || appWindow.__waFunnelQueue?.length) return;
      rememberOpener();
      (appWindow.__waFunnelQueue ||= []).push({ location, message });
      request();
    };
    const clearPending = () => document.body.removeAttribute("data-f4-funnel-pending");
    const observe = new MutationObserver(() => {
      const open = document.body.hasAttribute("data-triage-open") ||
        Boolean(document.querySelector('[data-triage="1"]'));
      if (open) clearPending();
      if (wasOpen && !open) {
        const target = opener;
        opener = null;
        requestAnimationFrame(() => {
          if (!hasBlockingOverlay() && target?.isConnected &&
              (document.activeElement === document.body || document.activeElement === null)) {
            target.focus({ preventScroll: true });
          }
        });
      }
      wasOpen = open;
    });
    observe.observe(document.body, { childList: true, attributeFilter: ["data-triage-open"], subtree: true });

    if (
      appWindow.__waFunnelQueue?.length ||
      SCHEDULING_HASHES.has(window.location.hash.toLowerCase()) ||
      hasSchedulingContext()
    ) {
      rememberOpener();
      request();
    }

    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");

      const scheduling = href && SCHEDULING_HASHES.has(href.toLowerCase());
      if (!scheduling && (!isWhatsAppHref(href) || anchor.dataset.funnelSkip === "1")) return;
      if (hasModal() || document.body.hasAttribute("data-f4-funnel-pending")) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      rememberOpener();
      if (appWindow.__waFunnelBridgeReady) return;
      if (scheduling) {
        request();
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      let location = "cta";
      const ctaLocation = anchor.closest<HTMLElement>("[data-cta-location]")?.dataset.ctaLocation;
      if (ctaLocation) location = ctaLocation;
      else if (anchor.closest("header")) location = "header";
      else if (anchor.closest("footer")) location = "footer";
      else if (anchor.closest("[data-wa-medium]")) {
        location = anchor.closest<HTMLElement>("[data-wa-medium]")?.dataset.waMedium || "cta";
      } else if (anchor.getAttribute("aria-label")?.toLowerCase().includes("whatsapp")) {
        location = "float";
      }
      queue(location, anchor.dataset.waMessage || getPreset(href));
    };

    const onOpen = (event: Event) => {
      if (hasModal() || document.body.hasAttribute("data-f4-funnel-pending")) {
        event.stopImmediatePropagation();
        return;
      }
      rememberOpener();
      if (appWindow.__waFunnelBridgeReady) return;
      const detail = (event as CustomEvent<FunnelIntent>).detail || {};
      queue(detail.location || "programmatic", detail.message);
    };

    // Compatibilidade com gatilhos antigos: não montar um segundo chatbot
    // nem criar outra sessão. O preset vem da origem pública conhecida.
    const onLegacyChatbot = () => {
      const message = document.querySelector<HTMLElement>('[data-testid="whatsapp-float"]')?.dataset.waMessage;
      window.dispatchEvent(new CustomEvent("wa-funnel:open", {
        detail: { location: "hero", message },
      }));
    };

    const onHashChange = () => {
      if (!appWindow.__waFunnelBridgeReady && !hasBlockingOverlay() &&
          SCHEDULING_HASHES.has(window.location.hash.toLowerCase())) request();
    };

    const originalOpen = window.open.bind(window);
    window.open = ((url?: string | URL, targetName?: string, features?: string) => {
      if (active && !appWindow.__waFunnelBridgeReady) {
        const href = typeof url === "string" ? url : url?.toString();
        if (isWhatsAppHref(href)) {
          const location =
            appWindow.__lastCtaType === "whatsapp"
              ? appWindow.__lastCtaLocation || "programmatic"
              : "programmatic";
          queue(location, getPreset(href));
          return null;
        }
      }
      return originalOpen(url, targetName, features);
    }) as typeof window.open;

    const onFunnelPreloadError = (event: Event) => {
      // O cliente global tenta recarregar qualquer chunk inválido. Para o
      // chunk explícito da triagem, deixar a Promise rejeitar e a boundary
      // oferecer recuperação local, sem perder a rota nem entrar em reload.
      const payload = (event as Event & { payload?: unknown }).payload;
      if (document.body.hasAttribute("data-f4-funnel-pending") &&
          /WhatsAppFunnel[-.]/i.test(String(payload))) {
        event.stopImmediatePropagation();
      }
    };
    const blockSearch = (event: Event) => {
      if (document.body.hasAttribute("data-triage-open") ||
          document.body.hasAttribute("data-f4-funnel-pending") ||
          document.querySelector(MODAL_SELECTOR)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") blockSearch(event);
    };
    // Capture antecede os listeners do modal canônico depois do import lazy.
    window.addEventListener("click", onClick, true);
    window.addEventListener("wa-funnel:open", onOpen, true);
    window.addEventListener("openChatbot", onLegacyChatbot);
    window.addEventListener("openSmartSearch", blockSearch, true);
    window.addEventListener("vite:preloadError", onFunnelPreloadError, true);
    window.addEventListener("keydown", onShortcut, true);
    window.addEventListener("hashchange", onHashChange);
    appWindow.__waFunnelIntentReady = true;
    return () => {
      appWindow.__waFunnelIntentReady = false;
      active = false;
      observe.disconnect();
      clearPending();
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("wa-funnel:open", onOpen, true);
      window.removeEventListener("openChatbot", onLegacyChatbot);
      window.removeEventListener("openSmartSearch", blockSearch, true);
      window.removeEventListener("vite:preloadError", onFunnelPreloadError, true);
      window.removeEventListener("keydown", onShortcut, true);
      window.removeEventListener("hashchange", onHashChange);
      window.open = originalOpen;
    };
  }, []);

  const handleFailure = () => {
    failed.current = true;
    document.body.removeAttribute("data-f4-funnel-pending");
    (window as FunnelWindow).__waFunnelQueue = [];
  };

  return requested ? (
    <FunnelBoundary onFailure={handleFailure}>
      <Suspense fallback={
        <div role="status" className="wa-float-offset fixed left-4 right-4 z-[110] rounded-lg border bg-background p-4 text-foreground shadow-lg sm:left-auto sm:max-w-sm">
          Abrindo atendimento… <a href="/contato" className="underline">Ir à página de atendimento</a>
        </div>
      }>
        <DeferredFunnel />
      </Suspense>
    </FunnelBoundary>
  ) : null;
}
