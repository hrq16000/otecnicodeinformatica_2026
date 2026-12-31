// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { claimProjecttFunnelPreloadError } from "./preloadScope";

const eventName = "vite:preloadError";
const globalRecovery = vi.fn((event: Event) => event.preventDefault());
function dispatch(payload: unknown) {
  const event = Object.assign(new Event(eventName, { cancelable: true }), { payload });
  const accepted = window.dispatchEvent(event);
  return { event, accepted };
}

afterEach(() => {
  window.removeEventListener(eventName, globalRecovery);
  window.removeEventListener(eventName, claimProjecttFunnelPreloadError, true);
  globalRecovery.mockClear();
});

describe("PROJECTT optional chunk recovery scope", () => {
  it("claims its own module before the pre-existing root handler, without suppressing Vite's rejection", () => {
    // Register root first explicitly, matching actual app hydration.
    window.addEventListener(eventName, globalRecovery);
    window.addEventListener(eventName, claimProjecttFunnelPreloadError, true);
    for (const path of [
      "/assets/ProjecttFunnel-Ab12cd.js",
      "/src/components/ProjecttFunnel.tsx?t=123",
    ]) {
      const { accepted, event } = dispatch(new TypeError(`Failed to fetch dynamically imported module: https://example.invalid${path}`));
      expect(accepted).toBe(true);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(globalRecovery).not.toHaveBeenCalled();
  });

  it("leaves unrelated, ambiguous and post-import failures to the root recovery", () => {
    window.addEventListener(eventName, globalRecovery);
    window.addEventListener(eventName, claimProjecttFunnelPreloadError, true);
    const unrelated = dispatch(new Error("Failed to fetch dynamically imported module: https://example.invalid/assets/OtherRoute-X.js"));
    expect(unrelated.accepted).toBe(false);
    expect(unrelated.event.defaultPrevented).toBe(true);
    const ambiguous = dispatch(new Error("Failed to fetch dynamically imported module"));
    expect(ambiguous.accepted).toBe(false);
    window.removeEventListener(eventName, claimProjecttFunnelPreloadError, true);
    expect(dispatch(new Error("Failed to fetch dynamically imported module: https://example.invalid/assets/ProjecttFunnel-Ab12cd.js")).accepted).toBe(false);
    expect(globalRecovery).toHaveBeenCalledTimes(3);
  });
});
