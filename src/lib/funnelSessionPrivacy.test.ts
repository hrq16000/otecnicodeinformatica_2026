// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getSessionId } from "./funnelSubmission";
import { sanitizeTelemetry, track } from "./funnelAnalytics";
import { containsTrackingPII } from "./trackingPrivacy";

const KEY = "funnel_session_id";
const LEGACY_FALSE_POSITIVE = "s_mxgg7ag0_12345678";

describe("R14 funnel session privacy contract", () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.__waFunnelEvents = [];
  });
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    // Restore the normal storage path, releasing any volatile fallback.
    getSessionId();
    sessionStorage.clear();
  });

  it("reproduces a legacy generated false positive and repairs it without weakening PII filtering", () => {
    const legacy = `s_${Date.parse("2026-12-09T18:15:00Z").toString(36)}_${(parseInt("12345678", 36) / 36 ** 8).toString(36).slice(2, 10)}`;
    expect(legacy).toBe(LEGACY_FALSE_POSITIVE);
    expect(containsTrackingPII(legacy)).toBe(true);
    expect(sanitizeTelemetry({ session_id: legacy })).not.toHaveProperty("session_id");
    sessionStorage.setItem(KEY, legacy);
    const id = getSessionId();
    expect(id).toMatch(/^s_[a-p]{32}$/);
    expect(sessionStorage.getItem(KEY)).toBe(id);
    expect(getSessionId()).toBe(id);
    expect(sanitizeTelemetry({ session_id: id, email: "qa@example.invalid", probe: "12345678901" })).toEqual({ session_id: id });
  });

  it("retains a valid existing opaque session and rotates unsafe stored values", () => {
    sessionStorage.setItem(KEY, "s_mxgg7ag0_abcdabcd");
    expect(getSessionId()).toBe("s_mxgg7ag0_abcdabcd");
    for (const invalid of ["12345678901", "qa@example.invalid", "bad%value", "x".repeat(81)]) {
      sessionStorage.setItem(KEY, invalid);
      expect(getSessionId()).toMatch(/^s_[a-p]{32}$/);
      expect(getSessionId()).not.toBe(invalid);
    }
  });

  it("keeps both event payloads complete with blocked storage and no gtag", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    const id = getSessionId();
    expect(id).toMatch(/^s_[a-p]{32}$/);
    expect(getSessionId()).toBe(id);
    // Exercise the production payload builder without persisting clicks/leads.
    for (const name of ["wa_funnel_open", "triage_start"]) track(name, { cta_location: "qa" });
    const pair = window.__waFunnelEvents ?? [];
    expect(pair.map((event) => event.name)).toEqual(["wa_funnel_open", "triage_start"]);
    expect(pair.map((event) => event.payload.session_id)).toEqual([id, id]);
  });

  it("keeps the same session when reads work but writes fail", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
    const id = getSessionId();
    expect(getSessionId()).toBe(id);
    expect(containsTrackingPII(id)).toBe(false);
  });

  it("passes the unchanged privacy boundary across 1024 fresh sessions", () => {
    const ids = new Set<string>();
    for (let i = 0; i < 1024; i++) {
      sessionStorage.clear();
      const id = getSessionId();
      expect(id).toMatch(/^s_[a-p]{32}$/);
      expect(sanitizeTelemetry({ session_id: id })).toEqual({ session_id: id });
      expect(getSessionId()).toBe(id);
      ids.add(id);
    }
    expect(ids.size).toBe(1024);
  });
});
