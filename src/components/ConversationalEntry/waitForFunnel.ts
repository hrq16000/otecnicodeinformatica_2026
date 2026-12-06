/** A dispatched event is not proof that the lazy canonical dialog mounted. */
export function waitForFunnel(signal: AbortSignal, timeoutMs = 12000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error("handoff cancelled"));
      return;
    }
    const observer = new MutationObserver(check);
    const timeout = window.setTimeout(() => finish(false), timeoutMs);
    let settled = false;
    function finish(ok: boolean) {
      if (settled) return;
      settled = true;
      observer.disconnect();
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", abort);
      if (ok) resolve();
      else reject(new Error("funnel unavailable"));
    }
    function abort() {
      finish(false);
    }
    function check() {
      if (document.querySelector('[data-triage="1"]')) finish(true);
      else if (document.querySelector("[data-f4-funnel-unavailable]")) finish(false);
    }
    observer.observe(document.body, { childList: true, subtree: true, attributes: true,
      attributeFilter: ["data-triage-open", "data-triage", "data-f4-funnel-unavailable"] });
    signal.addEventListener("abort", abort, { once: true });
    check();
  });
}
