/* OTI PWA — import as a side-effect module after hydration.
 * UI contract: oti:pwa:install-available / install-request / install-result;
 * update-available / update-request / update-applied; installed; state-request.
 * No DOM injection, no automatic prompts, reloads, analytics or storage.
 */
(() => {
  "use strict";
  if (typeof window === "undefined" || typeof navigator === "undefined" ||
      typeof document === "undefined" || !window.isSecureContext ||
      window.top !== window.self || !("serviceWorker" in navigator)) return;

  // Idempotent across repeated script inclusion/hydration.
  const key = Symbol.for("oti.pwa.registration.v1");
  if (window[key]) return;
  window[key] = true;

  let installPrompt = null;
  let prompting = false;
  let registration = null;
  let waiting = null;
  let initialController = navigator.serviceWorker.controller;
  const observedWorkers = new WeakSet();
  const emit = (type, detail = {}) => window.dispatchEvent(new CustomEvent("oti:pwa:" + type, { detail }));
  const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const publishState = () => {
    emit("install-available", { available: Boolean(installPrompt) && !prompting && !standalone() });
    emit("update-available", { available: Boolean(waiting) });
  };

  window.addEventListener("beforeinstallprompt", event => {
    if (typeof event.prompt !== "function" || standalone()) return;
    event.preventDefault();
    installPrompt = event;
    publishState();
  });

  window.addEventListener("oti:pwa:install-request", async () => {
    if (!installPrompt || prompting || standalone() || navigator.userActivation?.isActive === false) return;
    const prompt = installPrompt;
    installPrompt = null;
    prompting = true;
    // Invoke prompt within the actual user activation, before any await or notification.
    try {
      const result = await prompt.prompt();
      const choice = result?.outcome ? result : await prompt.userChoice;
      emit("install-result", { outcome: choice?.outcome || "unknown" });
    } catch {
      emit("install-result", { outcome: "unavailable" });
    } finally {
      prompting = false;
      publishState();
    }
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    emit("installed");
    publishState();
  });

  window.addEventListener("oti:pwa:state-request", publishState);

  function announceWaiting() {
    waiting = registration?.waiting || null;
    publishState();
  }

  window.addEventListener("oti:pwa:update-request", () => {
    if (!waiting || navigator.userActivation?.isActive === false) return;
    waiting.postMessage({ type: "OTI_PWA_SKIP_WAITING" });
  });

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    const controller = navigator.serviceWorker.controller;
    if (controller && initialController && controller !== initialController) emit("update-applied");
    initialController = controller;
    announceWaiting();
    // Explicit UI can choose when to reload. Never interrupt an appointment.
  });

  function observeInstalling(worker) {
    if (!worker || observedWorkers.has(worker)) return;
    observedWorkers.add(worker);
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed" || worker.state === "redundant") announceWaiting();
    });
    // register() may resolve after installation has already begun.
    if (worker.state === "installed" || worker.state === "redundant") announceWaiting();
  }

  async function register() {
    try {
      registration = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
      registration.addEventListener("updatefound", () => observeInstalling(registration.installing));
      observeInstalling(registration.installing);
      announceWaiting();
      emit("registered");
    } catch {
      emit("registration-unavailable");
    }
  }

  function scheduleRegistration() {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(register, { timeout: 3000 });
    } else {
      window.setTimeout(register, 0);
    }
  }

  if (document.readyState === "complete") scheduleRegistration();
  else window.addEventListener("load", scheduleRegistration, { once: true });
})();
