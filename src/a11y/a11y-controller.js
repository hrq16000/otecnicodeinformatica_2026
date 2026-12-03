/**
 * OTI — controller de acessibilidade independente, sem dependências.
 * Carregue uma vez, após a hidratação quando houver framework SSR.
 *
 * Contrato de markup:
 * - main ou [role="main"]: destino do skip link automático.
 * - button[type="button"][data-oti-dropdown-trigger][aria-controls="id"]:
 *   painel id="id" data-oti-dropdown-panel hidden; aria-expanded="false".
 *   Disclosure de navegação: Tab segue ordem DOM, Escape fecha e devolve foco.
 * - button[type="button"][data-oti-dialog-open="id"]: abre dialog nativo
 *   id="id" data-oti-focus-trap aria-labelledby="titulo" com nome acessível
 *   e botão type="button" data-oti-dialog-close. showModal() torna o fundo
 *   inerte; somente este modal explícito tem navegação circular.
 * - detalhes nativos em nav podem fechar com Escape.
 * Não reimplemente componentes React/Radix, não use tabindex positivo,
 * não use o atributo de trap em menus não modais. Nenhuma ação comercial.
 */
(() => {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const instance = Symbol.for("oti.a11y.controller.v1");
  if (window[instance]) return;
  window[instance] = true;

  const OWN_TRIGGER = "button[data-oti-dropdown-trigger][aria-controls]";
  const OTHER_TRIGGER = 'button[aria-expanded="true"][aria-controls]';
  const SKIP = "a[data-oti-skip-link]";
  const DIALOG = "dialog[data-oti-focus-trap]";
  const FOCUSABLE = [
    "a[href]", "area[href]", "button", "input:not([type=hidden])",
    "select", "textarea", "iframe", "object", "embed", "summary",
    "audio[controls]", "video[controls]", "[contenteditable]", "[tabindex]",
  ].join(",");
  const dialogOpeners = new WeakMap();
  let skipTarget = null;
  let updateFrame = 0;

  const element = (target) => target instanceof Element ? target : null;
  const visible = (el) => {
    if (!(el instanceof HTMLElement) || !el.isConnected) return false;
    if (el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
    const style = getComputedStyle(el);
    return style.visibility !== "hidden" && style.visibility !== "collapse" &&
      el.getClientRects().length > 0;
  };
  const enabled = (el) => visible(el) &&
    !el.matches(":disabled") && el.getAttribute("aria-disabled") !== "true";
  const focus = (el) => {
    if (!enabled(el)) return false;
    el.focus({ preventScroll: true });
    return document.activeElement === el;
  };

  function mainLandmark() {
    return [...document.querySelectorAll('main,[role="main"]')].find((main) =>
      visible(main) && !main.closest('dialog,[role="dialog"],[role="alertdialog"]')
    ) || null;
  }

  function uniqueMainId(main) {
    if (main.id) return main.id;
    let id = "oti-main-content";
    let suffix = 1;
    while (document.getElementById(id)) id = "oti-main-content-" + suffix++;
    main.id = id;
    return id;
  }

  function ensureSkipLink() {
    if (!document.body) return;
    let link = document.querySelector(SKIP);
    const main = mainLandmark();
    skipTarget = main;
    if (!main) {
      if (link && !link.hidden) link.hidden = true;
      return;
    }

    // Preserve a pre-existing application skip link instead of duplicating it.
    if (!link) {
      const existing = [...document.querySelectorAll(
        'a.skip-link,a[data-skip-link],a[href^="#"]'
      )].find((a) => {
        if (a.matches(".skip-link,[data-skip-link]")) return true;
        const label = (a.getAttribute("aria-label") || a.textContent || "").trim();
        const hash = a.getAttribute("href");
        return !!main.id && hash === "#" + main.id &&
          /pular|ir direto|skip/i.test(label);
      });
      if (existing) return;
      link = document.createElement("a");
      link.className = "oti-skip-link";
      link.setAttribute("data-oti-skip-link", "");
      link.append(document.createTextNode("Pular para o conteúdo principal"));
      const hint = document.createElement("span");
      hint.setAttribute("data-oti-keyboard-hint", "");
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = "Enter: pular · Tab: avançar · Shift+Tab: voltar · Esc: fechar";
      link.append(hint);
      document.body.prepend(link);
    }
    const id = uniqueMainId(main);
    const href = "#" + encodeURIComponent(id);
    if (link.getAttribute("href") !== href) link.setAttribute("href", href);
    if (link.hidden) link.hidden = false;
    if (!main.hasAttribute("data-oti-skip-target")) main.setAttribute("data-oti-skip-target", "");
  }

  function activateSkip(event) {
    const main = skipTarget && visible(skipTarget) ? skipTarget : mainLandmark();
    if (!main) return; // Preserve native anchor fallback.
    event.preventDefault();
    const temporary = !main.hasAttribute("tabindex");
    if (temporary) {
      main.setAttribute("tabindex", "-1");
      main.addEventListener("blur", () => {
        if (main.getAttribute("tabindex") === "-1") main.removeAttribute("tabindex");
      }, { once: true });
    }
    if (!focus(main)) {
      if (temporary && main.getAttribute("tabindex") === "-1") main.removeAttribute("tabindex");
      return;
    }
    // No route, query, hash or history mutation; keep campaign attribution.
    main.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function controlledPanel(trigger) {
    const id = trigger.getAttribute("aria-controls")?.trim();
    // One control -> one panel. Skip ambiguous IDREF lists.
    return id && !/\s/.test(id) ? document.getElementById(id) : null;
  }

  function ownedPanel(trigger) {
    const panel = controlledPanel(trigger);
    return panel instanceof HTMLElement && panel.matches("[data-oti-dropdown-panel]") ? panel : null;
  }

  function isOpen(trigger) {
    return trigger.getAttribute("aria-expanded") === "true";
  }

  function setDropdown(trigger, open, restore = false) {
    const panel = ownedPanel(trigger);
    if (!panel) return false;
    if (restore && !focus(trigger)) return false;
    // Close children before parent; never leave stale expanded descendants
    // ready to reopen or receive Tab while their parent is hidden.
    if (!open) {
      for (const child of panel.querySelectorAll(OWN_TRIGGER)) {
        const childPanel = ownedPanel(child);
        if (childPanel && panel.contains(childPanel) && childPanel !== panel) {
          child.setAttribute("aria-expanded", "false");
          childPanel.hidden = true;
        }
      }
    }
    trigger.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    return true;
  }

  function openOwnedDropdowns() {
    return [...document.querySelectorAll(OWN_TRIGGER)].filter((button) =>
      isOpen(button) && visible(button) && !!ownedPanel(button)
    );
  }

  function insideDropdown(trigger, target) {
    return !!target && (trigger.contains(target) || !!ownedPanel(trigger)?.contains(target));
  }

  function closeOutside(target) {
    for (const trigger of openOwnedDropdowns()) {
      if (!insideDropdown(trigger, target)) setDropdown(trigger, false);
    }
  }

  function ownedDropdownAt(target) {
    // Closest nested dropdown has priority over its parent.
    const matches = openOwnedDropdowns().filter((trigger) => insideDropdown(trigger, target));
    return matches.find((candidate) =>
      !matches.some((other) => other !== candidate && ownedPanel(candidate)?.contains(other))
    ) || null;
  }

  function nativeDetailsAt(target) {
    const details = target?.closest("details[open]");
    return details && (details.closest("nav,[role=navigation]") || details.hasAttribute("data-oti-dropdown"))
      ? details : null;
  }

  function externalDisclosureAt(target) {
    // Fallback for conventional navigation disclosures only. Do not steal
    // combobox/listbox/dialog Escape or arbitrary expansion/accordion keys.
    const matches = [...document.querySelectorAll(OTHER_TRIGGER)].filter((trigger) => {
      if (trigger.matches(OWN_TRIGGER) || !enabled(trigger) ||
          (trigger.form && trigger.type !== "button")) return false;
      const popup = trigger.getAttribute("aria-haspopup");
      const nav = trigger.closest('nav,[role="navigation"]');
      if (popup && popup !== "true" && popup !== "menu") return false;
      if (!popup && !nav) return false;
      const panel = controlledPanel(trigger);
      return visible(panel) && (trigger.contains(target) || panel.contains(target));
    });
    return matches.find((candidate) =>
      !matches.some((other) => other !== candidate && controlledPanel(candidate)?.contains(other))
    ) || null;
  }

  function closeExternalDisclosure(trigger) {
    const activeBefore = document.activeElement;
    const panel = controlledPanel(trigger);
    // Allow an existing application handler to finish first. Only invoke its
    // existing button if it is still open; never mutate React-owned state.
    requestAnimationFrame(() => {
      if (!enabled(trigger)) return;
      if (isOpen(trigger) && visible(panel)) trigger.click();
      requestAnimationFrame(() => {
        const active = document.activeElement;
        if (!isOpen(trigger) && (active === activeBefore || active === document.body ||
            panel?.contains(active))) focus(trigger);
      });
    });
  }

  function tabbable(dialog) {
    const candidates = [...dialog.querySelectorAll(FOCUSABLE)].filter((el) =>
      enabled(el) && el.tabIndex >= 0
    );
    // A named radio group contributes only its selected radio, or first one.
    const valid = candidates.filter((el) => {
      if (!(el instanceof HTMLInputElement) || el.type !== "radio" || !el.name) return true;
      const group = candidates.filter((other) => other instanceof HTMLInputElement &&
        other.type === "radio" && other.name === el.name && other.form === el.form);
      return el === (group.find((radio) => radio.checked) || group[0]);
    });
    // Respect existing positive tabindex order without creating one.
    return valid.map((el, order) => ({ el, order })).sort((a, b) => {
      const rank = (entry) => entry.el.tabIndex > 0 ? entry.el.tabIndex : Infinity;
      return rank(a) - rank(b) || a.order - b.order;
    }).map(({ el }) => el);
  }

  function trapTab(event, target) {
    const dialog = target?.closest(DIALOG);
    // Nonmodal dialog.show() must retain ordinary Tab navigation.
    if (!(dialog instanceof HTMLDialogElement) || !dialog.open || !dialog.matches(":modal")) return;
    const items = tabbable(dialog);
    if (!items.length) {
      // Native modal maintains focus and remains closable with Escape.
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!items.includes(active) || (!event.shiftKey && active === last) ||
        (event.shiftKey && active === first)) {
      event.preventDefault();
      focus(event.shiftKey ? last : first);
    }
  }

  function openDialog(trigger, event) {
    const id = trigger.getAttribute("data-oti-dialog-open");
    const dialog = id ? document.getElementById(id) : null;
    if (!(dialog instanceof HTMLDialogElement) || !dialog.matches(DIALOG) ||
        dialog.open || typeof dialog.showModal !== "function" || !enabled(trigger)) return;
    event.preventDefault();
    dialogOpeners.set(dialog, trigger);
    try {
      dialog.showModal();
    } catch {
      dialogOpeners.delete(dialog);
    }
  }

  function onClick(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey) return;
    const target = element(event.target);
    if (!target) return;
    const skip = target.closest(SKIP);
    if (skip) {
      activateSkip(event);
      return;
    }
    const close = target.closest("button[data-oti-dialog-close]");
    if (close) {
      const dialog = close.closest(DIALOG);
      if (dialog instanceof HTMLDialogElement && dialog.open && enabled(close)) {
        event.preventDefault();
        dialog.close();
        return;
      }
    }
    const opener = target.closest("button[data-oti-dialog-open]");
    if (opener) {
      openDialog(opener, event);
      return;
    }
    const trigger = target.closest(OWN_TRIGGER);
    if (!trigger || !enabled(trigger) || !ownedPanel(trigger)) return;
    event.preventDefault();
    closeOutside(trigger);
    setDropdown(trigger, !isOpen(trigger));
  }

  function onKeyDown(event) {
    if (event.defaultPrevented || event.isComposing || event.key === "Process") return;
    const target = element(event.target);
    if (event.key === "Tab" && !event.altKey && !event.ctrlKey && !event.metaKey) {
      document.documentElement.setAttribute("data-oti-keyboard-mode", "");
      trapTab(event, target);
      return; // Preserve native forward/backward Tab elsewhere.
    }
    if (event.key !== "Escape" || event.altKey || event.ctrlKey || event.metaKey) return;
    // The focused dropdown (including nested disclosure) gets first refusal.
    const owned = ownedDropdownAt(target);
    if (owned && setDropdown(owned, false, true)) {
      event.preventDefault();
      return;
    }
    const details = nativeDetailsAt(target);
    const external = target && externalDisclosureAt(target);
    if (details && (!external || !details.contains(external))) {
      const summary = details.querySelector(":scope > summary");
      if (summary && focus(summary)) {
        details.open = false;
        event.preventDefault();
        return;
      }
    }
    if (external) {
      event.preventDefault();
      closeExternalDisclosure(external);
    }
    // A native modal otherwise receives default Escape/cancel/close.
  }

  function init() {
    ensureSkipLink();
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", (event) => closeOutside(element(event.target)));
    document.addEventListener("pointerdown", (event) => {
      document.documentElement.removeAttribute("data-oti-keyboard-mode");
      closeOutside(element(event.target));
    }, { passive: true });
    document.addEventListener("close", (event) => {
      const dialog = event.target;
      if (!(dialog instanceof HTMLDialogElement) || !dialog.matches(DIALOG)) return;
      const opener = dialogOpeners.get(dialog);
      dialogOpeners.delete(dialog);
      if (opener && !dialog.open) focus(opener);
    }, true);
    // Coalesce SPA landmark replacements; no global input mutations.
    const observer = new MutationObserver(() => {
      if (updateFrame) return;
      updateFrame = requestAnimationFrame(() => {
        updateFrame = 0;
        ensureSkipLink();
      });
    });
    observer.observe(document.body, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ["id", "role", "hidden", "aria-hidden", "inert"],
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
