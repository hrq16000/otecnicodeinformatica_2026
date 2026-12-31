// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { beginProjecttFunnelPreload, isLocallyOwnedProjecttPreloadError } from "./preloadScope";

const eventName = "vite:preloadError";
const globalRecovery = vi.fn((event: Event) => {
  if (isLocallyOwnedProjecttPreloadError(event)) return;
  event.preventDefault();
});
function dispatch(payload: unknown) {
  const event = Object.assign(new Event(eventName, { cancelable: true }), { payload });
  const accepted = window.dispatchEvent(event);
  return { event, accepted };
}
const ownError = () => new TypeError("Failed to fetch dynamically imported module: http://example.invalid/assets/ProjecttFunnel-vwJLFePN.js");
let releases: Array<() => void> = [];
function begin() {
  const release = beginProjecttFunnelPreload();
  releases.push(release);
  return release;
}
afterEach(() => {
  window.removeEventListener(eventName, globalRecovery);
  releases.forEach(release => release());
  releases = [];
  globalRecovery.mockClear();
});

describe("PROJECTT optional chunk recovery scope", () => {
  it("root handler registered first delegates its pending own module without preventing rejection", () => {
    window.addEventListener(eventName, globalRecovery);
    begin();
    for (const payload of [ownError(), new TypeError("Failed to fetch dynamically imported module: https://example.invalid/src/components/ProjecttFunnel.tsx?t=123")]) {
      const { accepted, event } = dispatch(payload);
      expect(accepted).toBe(true);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(globalRecovery).toHaveBeenCalledTimes(2);
  });

  it("preserves global recovery for other URLs, unknown payloads and completed imports", () => {
    window.addEventListener(eventName, globalRecovery);
    expect(dispatch(ownError()).accepted).toBe(false);
    const release = begin();
    expect(dispatch(new Error("Failed to fetch dynamically imported module: https://example.invalid/assets/OtherRoute-X.js")).accepted).toBe(false);
    expect(dispatch(new Error("Failed to fetch dynamically imported module")).accepted).toBe(false);
    expect(dispatch(new Error("Failed to fetch dynamically imported module: https://example.invalid/assets/ProjecttFunnel-X.js.map")).accepted).toBe(false);
    release();
    expect(dispatch(ownError()).accepted).toBe(false);
  });

  it("release is idempotent and does not end another simultaneous ownership", () => {
    window.addEventListener(eventName, globalRecovery);
    const a = begin();
    const b = begin();
    a();
    a();
    expect(dispatch(ownError()).accepted).toBe(true);
    b();
    expect(dispatch(ownError()).accepted).toBe(false);
  });
});
