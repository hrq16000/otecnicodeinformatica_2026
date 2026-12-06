import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useRouterState } from "@tanstack/react-router";
import { hasBlockingOverlay } from "@/components/WhatsAppFunnelOnDemand";
import {
  CONSENT_EVENT,
  loadAdsScript,
  readConsent,
  applyConsent,
  saveConsent,
} from "@/lib/consentStore";

// Interações têm prioridade sobre elementos fixos. O mesmo predicado protege
// consentimento e CTA, sem alterar o estado da triagem nem a decisão LGPD.
const MENU_SELECTOR = [
  "#site-menu:not([hidden])",
  'header [aria-haspopup][aria-expanded="true"]',
  'header [aria-controls^="oti-mega-"][aria-expanded="true"]',
  '[aria-haspopup="menu"][aria-expanded="true"]',
  '[role="menu"][data-state="open"]',
  '[role="listbox"][data-state="open"]',
].join(", ");

function hasInteractionObstruction() {
  if (
    hasBlockingOverlay() ||
    document.body.hasAttribute("data-triage-open") ||
    document.querySelector(MENU_SELECTOR)
  )
    return true;
  const focused = document.activeElement;
  if (
    focused instanceof HTMLElement &&
    focused.closest(
      'form, textarea, select, input:not([type="hidden"]), [contenteditable="true"], [role="combobox"]',
    )
  )
    return true;

  // Alguns teclados reduzem apenas a visual viewport. Não confundir zoom com teclado.
  const viewport = window.visualViewport;
  return Boolean(
    viewport &&
    viewport.scale === 1 &&
    window.innerHeight - viewport.height > 120,
  );
}

function overlapsHomeEntry(element: HTMLElement) {
  const box = element.getBoundingClientRect();
  if (!box.width || !box.height) return false;
  // O hero existente identifica a entrada conversacional por este ID.
  // Considerar apenas controles com geometria visível, inclusive os campos
  // adicionais produzidos pela análise; nunca ler conteúdo digitado.
  const controls = document.querySelectorAll<HTMLElement>(
    '#diagnostico-ia :is(textarea, input:not([type="hidden"]), select, button, a[href], [role="combobox"])',
  );
  return Array.from(controls).some((control) => {
    const rect = control.getBoundingClientRect();
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      box.left < rect.right + 6 &&
      box.right > rect.left - 6 &&
      box.top < rect.bottom + 6 &&
      box.bottom > rect.top - 6
    );
  });
}

// Exportado para o CTA flutuante: nenhuma dependência nova ou mudança
// na ponte canônica. A geometria protegida só é necessária para o banner.
export function useOverlayObstructed(
  enabled = true,
  homeBannerRef?: RefObject<HTMLDivElement | null>,
) {
  const [obstructed, setObstructed] = useState(false);

  useLayoutEffect(() => {
    if (!enabled) return;
    let frame: number | null = null;
    const update = () => {
      const banner = homeBannerRef?.current;
      setObstructed(
        hasInteractionObstruction() ||
          Boolean(
            banner &&
            !banner.contains(document.activeElement) &&
            overlapsHomeEntry(banner),
          ),
      );
    };
    const schedule = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        update();
      });
    };

    update();
    // Coalesce mutations from hydration and lazy sections into one check per frame.
    // Immediate focus handling still prevents overlays from blocking input.
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "data-state",
        "data-triage-open",
        "data-f4-funnel-pending",
        "data-f4-funnel-unavailable",
        "aria-modal",
        "aria-expanded",
        "open",
        "hidden",
      ],
    });
    const viewport = window.visualViewport;
    window.addEventListener("resize", schedule);
    viewport?.addEventListener("resize", schedule);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", schedule);

    // Apenas enquanto o aviso estiver indeciso na Home: medir no scroll
    // sem mover o layout. visibility:hidden mantém a caixa mensurável.
    const resize =
      homeBannerRef && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    if (homeBannerRef) {
      window.addEventListener("scroll", schedule, { passive: true });
      if (homeBannerRef.current) resize?.observe(homeBannerRef.current);
      const entry = document.getElementById("diagnostico-ia");
      if (entry) resize?.observe(entry);
    }
    return () => {
      observer.disconnect();
      resize?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
      viewport?.removeEventListener("resize", schedule);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", schedule);
    };
  }, [enabled, homeBannerRef]);

  return enabled && obstructed;
}

// O SSR pode ser entregue em vários chunks. O retângulo fixo cresce para cima
// se o navegador pintar o shell antes de receber suas escolhas; só o markup
// completo deve ser pintado. A regra é independente dos estilos tardios.
const CONSENT_COMPLETE_STYLE =
  "[data-consent-banner-shell]:not(:has(> [data-consent-banner-complete])) { visibility: hidden !important; }";

export const ConsentBanner = () => {
  const isHome = useRouterState({
    select: (state) => state.location.pathname === "/",
  });
  // SSR: mostrar o aviso sem aguardar a hidratação; preferências existentes
  // são aplicadas pelo layout effect antes da primeira pintura no cliente.
  const [open, setOpen] = useState(true);

  useLayoutEffect(() => {
    const saved = readConsent();
    if (!saved) {
      setOpen(true);
    } else {
      setOpen(false);
      applyConsent(saved);
      if (saved.ads) loadAdsScript();
    }
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setOpen(detail === null);
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  const decide = (analytics: boolean, ads: boolean) => {
    saveConsent({ analytics, ads });
    setOpen(false);
  };

  // Rodada 3W — publica a altura ocupada pelo banner para que o botão
  // flutuante de WhatsApp suba enquanto ele estiver visível (sem colisão).
  const ref = useRef<HTMLDivElement>(null);
  const obstructed = useOverlayObstructed(open, isHome ? ref : undefined);
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!open || obstructed) {
      root.style.removeProperty("--consent-banner-h");
      root.removeAttribute("data-consent-banner");
      return;
    }
    root.setAttribute("data-consent-banner", "open");
    const apply = () => {
      const h = ref.current?.getBoundingClientRect().height ?? 0;
      root.style.setProperty("--consent-banner-h", `${Math.round(h)}px`);
    };
    apply();
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(apply) : null;
    if (ref.current) ro?.observe(ref.current);
    window.addEventListener("resize", apply);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", apply);
      root.style.removeProperty("--consent-banner-h");
      root.removeAttribute("data-consent-banner");
    };
  }, [open, obstructed, isHome]);

  if (!open) return null;

  const secondaryBtn: React.CSSProperties = {
    boxSizing: "border-box",
    margin: 0,
    fontFamily: "inherit",
    fontStyle: "normal",
    fontVariant: "normal",
    letterSpacing: "normal",
    textAlign: "center",
    textTransform: "none",
    appearance: "none",
    whiteSpace: isHome ? "normal" : "nowrap",
    lineHeight: "1.4",
    minHeight: 44,
    padding: isHome ? "4px 6px" : "0 16px",
    borderRadius: 10,
    border: "1px solid rgba(255,255,255,.25)",
    background: "transparent",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: isHome ? 12 : 13,
  };

  return (
    // O aviso continua não modal. Pausar a exibição não é uma decisão LGPD;
    // as opções retornam assim que a interação/obstrução termina.
    <>
      <style data-consent-banner-critical>{CONSENT_COMPLETE_STYLE}</style>
      <div
        data-consent-banner-shell=""
        ref={ref}
        role="dialog"
        aria-label="Aviso de privacidade e cookies"
        aria-hidden={obstructed || undefined}
        style={{
          // Geometria SSR explícita: independe da chegada do reset global de CSS.
          // Evita a troca de largura/linhas do diálogo durante o primeiro paint.
          boxSizing: "border-box",
          position: "fixed",
          zIndex: 9999,
          visibility: obstructed ? "hidden" : "visible",
          pointerEvents: obstructed ? "none" : "auto",
          left: "12px",
          right: "auto",
          bottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
          width: isHome
            ? "min(340px, calc(100vw - 84px))"
            : "min(340px, calc(100vw - 108px))",
          background: "rgba(15,23,42,0.96)",
          color: "#fff",
          borderRadius: "12px",
          padding: isHome ? "8px 10px" : "10px 12px",
          boxShadow: isHome
            ? "0 8px 22px rgba(0,0,0,.24)"
            : "0 14px 30px rgba(0,0,0,.35)",
          border: "1px solid rgba(255,255,255,.12)",
          fontFamily: "system-ui, sans-serif",
          fontSize: "12.5px",
          fontWeight: 400,
          fontStyle: "normal",
          fontVariant: "normal",
          letterSpacing: "normal",
          wordSpacing: "normal",
          textTransform: "none",
          overflowWrap: "break-word",
          WebkitTextSizeAdjust: "100%",
          lineHeight: 1.4,
        }}
      >
        <p style={{ margin: 0 }}>
          Usamos <strong style={{ fontWeight: 700 }}>cookies opcionais</strong> de
          análise e anúncios.
        </p>
        <p style={{ margin: isHome ? "3px 0 6px" : "4px 0 8px" }}>
          Mesmo sem aceitá-los, o site registra diretamente dados técnicos mínimos
          das interações no funil de atendimento para medir etapas e conversões,
          sem armazenar IP, nome, telefone ou texto livre.{" "}
          <a
            href="/politica-de-privacidade#telemetria-funil"
            style={{ color: "#7dd3fc", textDecoration: "underline" }}
          >
            Saiba mais
          </a>{" "}
          ·{" "}
          <a
            href="/politica-de-cookies-e-anuncios"
            style={{ color: "#7dd3fc", textDecoration: "underline" }}
          >
            Cookies e anúncios
          </a>
          .
        </p>
        <div
          style={
            isHome
              ? {
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: 4,
                }
              : { display: "flex", gap: 8, flexWrap: "wrap" }
          }
        >
          <button
            type="button"
            onClick={() => decide(false, false)}
            style={secondaryBtn}
          >
            Recusar
          </button>
          <button
            type="button"
            onClick={() => decide(true, false)}
            style={secondaryBtn}
          >
            Só análise
          </button>
          <button
            type="button"
            onClick={() => decide(true, true)}
            style={{
              boxSizing: "border-box",
              margin: 0,
              fontFamily: "inherit",
              fontStyle: "normal",
              fontVariant: "normal",
              letterSpacing: "normal",
              textAlign: "center",
              textTransform: "none",
              appearance: "none",
              whiteSpace: isHome ? "normal" : "nowrap",
              lineHeight: "1.4",
              minHeight: 44,
              padding: isHome ? "4px 6px" : "0 16px",
              borderRadius: 10,
              border: "none",
              background: "hsl(145,65%,28%)",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
              fontSize: isHome ? 12 : 14,
            }}
          >
            Aceitar tudo
          </button>
        </div>
        <span hidden data-consent-banner-complete="" />
      </div>
    </>
  );
};

export default ConsentBanner;
