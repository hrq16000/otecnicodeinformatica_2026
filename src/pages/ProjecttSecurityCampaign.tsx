import cinematicCss from "./projectt/cinematic.css?inline";
import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { PageSEO } from "@/components/PageSEO";
import { useOverlayObstructed } from "@/components/ConsentBanner";
import brandConfig from "@/lib/config/brand";
import campaignMarkup from "./projectt/markup.html?raw";
import { claimProjecttFunnelPreloadError } from "./projectt/preloadScope";

type FunnelIntent = { location: string; message: string };
type ProjecttFunnelComponent = typeof import("@/components/ProjecttFunnel").ProjecttFunnel;
let pendingProjecttFunnel: Promise<ProjecttFunnelComponent> | undefined;

// No eager client download: only explicit intent or a CTA activation starts it.
// Reuse a prewarm already in flight, but don't retain a rejected promise.
function loadProjecttFunnel() {
  if (pendingProjecttFunnel) return pendingProjecttFunnel;

  // Vite dispatches this event before rejecting a failed dynamic import.
  // The root app normally takes ownership and reloads stale chunks. This
  // optional, recoverable module has its own notice; claim only its exact
  // URL while it is in flight. Other preload failures still reach the root
  // recovery handler. Don't preventDefault: Vite must reject the promise.
  window.addEventListener("vite:preloadError", claimProjecttFunnelPreloadError, true);
  pendingProjecttFunnel = import("@/components/ProjecttFunnel")
    .then(({ ProjecttFunnel }) => ProjecttFunnel)
    .catch((error: unknown) => {
      pendingProjecttFunnel = undefined;
      throw error;
    })
    .finally(() => window.removeEventListener("vite:preloadError", claimProjecttFunnelPreloadError, true));
  return pendingProjecttFunnel;
}
const DEFAULT_MESSAGE = "Olá! Gostaria de solicitar uma avaliação da campanha OTI × PROJECTT — segurança eletrônica.";
const campaignMarkupWithBrand = campaignMarkup
  // Include the opening button styles in the first SSR paint, before hydration.
  .replace("</style>", () => cinematicCss + "</style>")
  .replaceAll("__OTI_BRAND_LOGO__", brandConfig.logo)
  .replaceAll("__OTI_BRAND_ALT__", brandConfig.logoAlt);
// Keep the raw HTML prop stable so React does not replace open dialogs on re-render.
const campaignHtml = { __html: campaignMarkupWithBrand };
const SCENES = [
  { type: "ACESSO DIGITAL", title: "O acesso começa antes da entrada.", copy: "Convites digitais e QR Code, conforme a estrutura e a configuração do sistema." },
  { type: "APLICATIVO", title: "A rotina na palma da mão.", copy: "Avisos, entregas, documentos e agendamentos em uma interface centralizada." },
  { type: "GESTÃO EM NUVEM", title: "Mais visibilidade para a administração.", copy: "Cadastros, histórico e permissões de acesso conforme os recursos contratados." },
];
const ALLOWED_LOCATIONS = new Set(["header", "hero", "service_residents", "service_administration", "service_digital_access", "final_cta", "footer", "sticky"]);

export default function ProjecttSecurityCampaign() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [funnelIntent, setFunnelIntent] = useState<FunnelIntent | null>(null);
  const [Funnel, setFunnel] = useState<ProjecttFunnelComponent | null>(null);
  const [funnelLoadFailed, setFunnelLoadFailed] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);
  const blocked = useOverlayObstructed();
  const blockedRef = useRef(blocked);
  blockedRef.current = blocked || Boolean(funnelIntent);

  const closeFunnel = useCallback(() => {
    const opener = openerRef.current;
    openerRef.current = null;
    setFunnelIntent(null);
    setFunnelLoadFailed(false);
    window.requestAnimationFrame(() => opener?.focus({ preventScroll: true }));
  }, []);

  // The visitor may cancel while downloading. A late resolution must never
  // reopen the evaluation dialog or start a lead submission.
  useEffect(() => {
    if (!funnelIntent || Funnel) return;
    let active = true;
    setFunnelLoadFailed(false);
    void loadProjecttFunnel().then(
      (component) => { if (active) setFunnel(() => component); },
      () => { if (active) setFunnelLoadFailed(true); },
    );
    return () => { active = false; };
  }, [funnelIntent, Funnel]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const controller = new AbortController();
    const signal = controller.signal;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
    root.classList.add("js");
    const revealNodes = Array.from(root.querySelectorAll<HTMLElement>(".reveal"));
    let revealObserver: IntersectionObserver | undefined;
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      revealNodes.forEach((node) => node.classList.add("seen"));
    } else {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("seen");
          revealObserver?.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -32px 0px" });
      revealNodes.forEach((node) => revealObserver?.observe(node));
    }
    const nav = root.querySelector<HTMLElement>(".navlinks");
    const menuButton = root.querySelector<HTMLButtonElement>(".menu-toggle");
    const closeMenu = () => { nav?.classList.remove("open"); menuButton?.setAttribute("aria-expanded", "false"); };
    const activateTab = (activeTab: HTMLButtonElement) => {
      const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>(".tab"));
      tabs.forEach((tab) => {
        const active = tab === activeTab;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        const panelId = tab.getAttribute("aria-controls");
        if (panelId) { const panel = root.querySelector<HTMLElement>("#" + panelId); if (panel) panel.hidden = !active; }
      });
    };
    const selectScene = (activeButton: HTMLButtonElement) => {
      const index = Number(activeButton.dataset.scene);
      const scene = SCENES[index];
      if (!scene) return;
      const screen = root.querySelector<HTMLElement>(".cinema-screen");
      if (screen) screen.dataset.active = String(index);
      root.querySelectorAll<HTMLButtonElement>(".scene-choice").forEach((button) => button.setAttribute("aria-pressed", String(button === activeButton)));
      root.querySelectorAll<HTMLElement>(".scene-img").forEach((image) => image.classList.toggle("scene-active", Number(image.dataset.visual) === index));
      const type = root.querySelector<HTMLElement>("#scene-type");
      const title = root.querySelector<HTMLElement>("#scene-title");
      const copy = root.querySelector<HTMLElement>("#scene-text");
      const counter = root.querySelector<HTMLElement>("#scene-number");
      if (type) type.textContent = scene.type;
      if (title) title.textContent = scene.title;
      if (copy) copy.textContent = scene.copy;
      if (counter) counter.textContent = "0" + (index + 1) + " / 03";
    };
    const players = new Map<string, (trigger: HTMLElement) => void>();
    root
      .querySelectorAll<HTMLDialogElement>(".media-dialog")
      .forEach((dialog) => {
        const video = dialog.querySelector("video");
        const status = dialog.querySelector<HTMLElement>('[role="status"]');
        const poster =
          dialog.querySelector<HTMLImageElement>("[data-fallback]");
        const retry = dialog.querySelector<HTMLButtonElement>("[data-retry]");
        if (!video || !status || !poster || !retry) return;
        let opener: HTMLElement | undefined;
        let scrollTop = 0;
        let attempt = 0;
        let timer: number | undefined;
        const fail = () => {
          if (!dialog.open || !retry.hidden) return;
          ++attempt;
          window.clearTimeout(timer);
          video.pause();
          video.hidden = true;
          poster.hidden = false;
          status.textContent = "Não foi possível reproduzir o vídeo.";
          retry.hidden = false;
        };
        const loading = () => {
          if (!dialog.open || !retry.hidden) return;
          status.textContent = "Carregando vídeo…";
          window.clearTimeout(timer);
          timer = window.setTimeout(fail, 8000);
        };
        const start = () => {
          const current = ++attempt;
          retry.hidden = true;
          video.hidden = false;
          poster.hidden = true;
          loading();
          video.load();
          void video.play().catch(() => {
            if (current === attempt) fail();
          });
        };
        players.set(dialog.id, (trigger) => {
          opener = trigger;
          scrollTop = window.scrollY;
          trigger.focus({ preventScroll: true });
          dialog.showModal();
          start();
        });
        // A paused seek may emit waiting without a subsequent playing event.
        const clearLoading = () => {
          if (!dialog.open || !retry.hidden) return;
          window.clearTimeout(timer);
          status.textContent = "";
        };
        video.addEventListener(
          "waiting",
          () => {
            if (!video.paused) loading();
          },
          { signal },
        );
        video.addEventListener(
          "pause",
          () => {
            if (video.paused && !video.error) clearLoading();
          },
          { signal },
        );
        video.addEventListener("playing", clearLoading, { signal });
        video.addEventListener("error", fail, { signal });
        retry.addEventListener(
          "click",
          () => {
            start();
            video.focus({ preventScroll: true });
          },
          { signal },
        );
        const stop = () => {
          ++attempt;
          window.clearTimeout(timer);
          video.pause();
        };
        signal.addEventListener("abort", stop, { once: true });
        dialog.addEventListener(
          "close",
          () => {
            if (dialog.open) return;
            stop();
            opener?.focus({ preventScroll: true });
            window.scrollTo({ top: scrollTop, behavior: "instant" });
            opener = undefined;
          },
          { signal },
        );
      });
    root.querySelectorAll<HTMLElement>("[data-video]").forEach((trigger) => {
      trigger.addEventListener(
        "click",
        (event) => {
          event.preventDefault();
          players.get("media")?.(trigger);
        },
        { signal },
      );
    });
    root.querySelectorAll<HTMLElement>("[data-motion-video]").forEach((trigger) => {
      trigger.addEventListener(
        "click",
        (event) => {
          event.preventDefault();
          players.get("product-motion")?.(trigger);
        },
        { signal },
      );
    });
    const skip = root.querySelector<HTMLButtonElement>(".opening-skip");
    const finishOpening = () => {
      if (document.activeElement === skip) {
        root.querySelector<HTMLElement>(".hero .actions .btn")?.focus({ preventScroll: true });
      }
      root.classList.remove("opening");
    };
    if (!reduceMotion.matches && window.scrollY < 20) {
      root.classList.add("opening");
      skip?.addEventListener("click", finishOpening, { signal });
      const timer = window.setTimeout(() => {
        if (document.activeElement !== skip) finishOpening();
      }, 1250);
      signal.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
      skip?.addEventListener("blur", () => root.classList.remove("opening"), { signal });
    }

    const choices = Array.from(root.querySelectorAll<HTMLButtonElement>(".scene-choice"));
    const screen = root.querySelector<HTMLElement>(".cinema-screen");
    let manualScene = false;
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const cta = target.closest<HTMLAnchorElement>('a[data-projectt-open="true"]');
      if (cta && root.contains(cta)) {
        event.preventDefault();
        event.stopPropagation();
        openerRef.current = cta;
        const location = ALLOWED_LOCATIONS.has(cta.dataset.ctaLocation || "") ? cta.dataset.ctaLocation! : "other";
        setFunnelIntent({ location, message: (cta.dataset.waMessage || DEFAULT_MESSAGE).trim().slice(0, 500) });
        return;
      }
      if (target.closest(".menu-toggle")) {
        const open = !nav?.classList.contains("open");
        nav?.classList.toggle("open", open);
        menuButton?.setAttribute("aria-expanded", String(open));
        return;
      }
      if (target.closest(".navlinks a")) { closeMenu(); return; }
      const tab = target.closest<HTMLButtonElement>(".tab");
      if (tab) { activateTab(tab); return; }
      const scene = target.closest<HTMLButtonElement>(".scene-choice");
      if (scene) { manualScene = true; selectScene(scene); return; }
      const motion = target.closest<HTMLButtonElement>(".motion-toggle");
      if (motion) {
        finishOpening();
        const paused = root.classList.toggle("motion-paused");
        motion.setAttribute("aria-pressed", String(paused));
        motion.setAttribute("aria-label", paused ? "Retomar animações" : "Pausar animações");
        const label = motion.querySelector<HTMLElement>("span");
        if (label) label.textContent = paused ? "▶" : "Ⅱ";
        return;
      }
      const close = target.closest<HTMLButtonElement>(".media-dialog .close");
      if (close) { const dialog = close.closest<HTMLDialogElement>("dialog"); if (dialog?.open) dialog.close(); }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
      const target = event.target;
      if (!(target instanceof HTMLButtonElement) || !target.classList.contains("tab")) return;
      const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>(".tab"));
      const index = tabs.indexOf(target);
      if (index < 0) return;
      let next = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next]?.focus();
      if (tabs[next]) activateTab(tabs[next]);
    };
    const prewarm = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest('a[data-projectt-open="true"]')) return;
      // Prefetch errors during pointer/focus intent are silent; an explicit
      // activation owns the visible error state. Don't submit or track a lead.
      void loadProjecttFunnel().catch(() => undefined);
    };
    root.addEventListener("pointerover", prewarm, { passive: true, signal });
    root.addEventListener("focusin", prewarm, { signal });
    root.addEventListener("click", onClick, { signal });
    root.addEventListener("keydown", onKeyDown, { signal });
    const stage = root.querySelector<HTMLElement>(".stage");
    if (stage && finePointer.matches && !reduceMotion.matches) {
      stage.addEventListener("pointermove", (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !finePointer.matches || reduceMotion.matches || root.classList.contains("motion-paused")) return;
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        stage.style.setProperty("--rx", ((0.5 - y) * 2.5) + "deg");
        stage.style.setProperty("--ry", ((x - 0.5) * 3) + "deg");
      }, { signal });
      stage.addEventListener("pointerleave", () => {
        stage.style.setProperty("--rx", "0deg");
        stage.style.setProperty("--ry", "0deg");
      }, { signal });
    }
    const surfaces = root.querySelectorAll<HTMLElement>(".tile, .movie, .cinema-screen, .closing-card, .showcase");
    surfaces.forEach((surface) => {
      surface.addEventListener("pointermove", (event) => {
        if (!finePointer.matches || reduceMotion.matches || event.pointerType !== "mouse" ||
          root.classList.contains("motion-paused")) return;
        const bounds = surface.getBoundingClientRect();
        surface.style.setProperty("--light-x", (event.clientX - bounds.left) + "px");
        surface.style.setProperty("--light-y", (event.clientY - bounds.top) + "px");
      }, { signal });
      surface.addEventListener("pointerleave", () => {
        surface.style.removeProperty("--light-x");
        surface.style.removeProperty("--light-y");
      }, { signal });
    });
    const progress = root.querySelector<HTMLElement>(".progress");
    const hero = root.querySelector<HTMLElement>(".hero");
    const closing = root.querySelector<HTMLElement>(".closing");
    const floating = root.querySelector<HTMLAnchorElement>(".floating");
    let frame = 0;
    const update = () => {
      if (screen && !manualScene && finePointer.matches && !reduceMotion.matches &&
        !root.classList.contains("motion-paused") && !choices.includes(document.activeElement as HTMLButtonElement)) {
        const bounds = screen.getBoundingClientRect();
        const center = (bounds.top + bounds.height / 2) / window.innerHeight;
        const choice = choices[center > 0.62 ? 0 : center > 0.38 ? 1 : 2];
        if (choice && choice.getAttribute("aria-pressed") !== "true") selectScene(choice);
      }
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (progress) progress.style.width = (ratio * 100) + "%";
      const visible = Boolean(hero && closing && hero.getBoundingClientRect().bottom < 180 && closing.getBoundingClientRect().top > window.innerHeight * 0.7 && !blockedRef.current);
      if (floating) {
        floating.classList.toggle("off", !visible);
        floating.tabIndex = visible ? 0 : -1;
        floating.setAttribute("aria-hidden", String(!visible));
      }
    };
    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => { frame = 0; update(); });
    };
    window.addEventListener("scroll", scheduleUpdate, { passive: true, signal });
    window.addEventListener("resize", scheduleUpdate, { passive: true, signal });
    update();
    return () => {
      controller.abort();
      revealObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      root.classList.remove("js", "motion-paused", "opening");
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const floating = root?.querySelector<HTMLAnchorElement>(".floating");
    const hero = root?.querySelector<HTMLElement>(".hero");
    const closing = root?.querySelector<HTMLElement>(".closing");
    if (!floating) return;
    const visible = Boolean(!blocked && !funnelIntent && hero && closing && hero.getBoundingClientRect().bottom < 180 && closing.getBoundingClientRect().top > window.innerHeight * 0.7);
    floating.classList.toggle("off", !visible);
    floating.tabIndex = visible ? 0 : -1;
    floating.setAttribute("aria-hidden", String(!visible));
  }, [blocked, funnelIntent]);

  const handleCampaignCtaCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const cta = target.closest<HTMLAnchorElement>('a[data-projectt-open="true"]');
    if (!cta || !rootRef.current?.contains(cta)) return;
    event.preventDefault();
    event.stopPropagation();
    openerRef.current = cta;
    const location = ALLOWED_LOCATIONS.has(cta.dataset.ctaLocation || "") ? cta.dataset.ctaLocation! : "other";
    setFunnelIntent({ location, message: (cta.dataset.waMessage || DEFAULT_MESSAGE).trim().slice(0, 500) });
  };

  return (
    <>
      <PageSEO title="Segurança eletrônica para condomínios e empresas | OTI × PROJECTT"
        description="Conheça a experiência PROJECTT para controle de acesso, visitantes, entregas e comunicação em condomínios, administradoras e empresas. Solicite uma avaliação técnica pela parceria OTI × PROJECTT."
        path="/seguranca-eletronica" noindex={true}
        ogImage="https://otecnicodeinformatica.com.br/campaigns/projectt/assets/projectt-social.png" />
      <div id="projectt-campaign" ref={rootRef} data-projectt-campaign="true" onClickCapture={handleCampaignCtaCapture}
        dangerouslySetInnerHTML={campaignHtml} />
      {Funnel && <Funnel intent={funnelIntent} onClose={closeFunnel} />}
      {funnelIntent && !Funnel && (
        <aside data-projectt-funnel-notice="1" aria-label="Carregamento da avaliação"
          style={{
            bottom: "calc(1rem + var(--consent-banner-h, 0px) + env(safe-area-inset-bottom, 0px))",
            maxHeight: "calc(100dvh - 2rem - var(--consent-banner-h, 0px) - env(safe-area-inset-bottom, 0px))",
          }}
          className="fixed left-4 right-4 z-[130] overflow-y-auto rounded-xl border border-slate-600 bg-[#081426] p-4 text-sm text-white shadow-2xl sm:left-auto sm:max-w-sm">
          <p role={funnelLoadFailed ? "alert" : "status"}>{funnelLoadFailed
            ? "Não foi possível abrir a avaliação. Nenhuma solicitação foi enviada."
            : "Preparando sua avaliação…"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {funnelLoadFailed && (
              <button type="button" className="min-h-11 rounded-md bg-white px-3 text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                onClick={() => window.location.reload()}>Recarregar página</button>
            )}
            <button type="button" className="min-h-11 rounded-md border border-slate-400 px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              onClick={closeFunnel}>Fechar aviso</button>
          </div>
        </aside>
      )}
    </>
  );
}
