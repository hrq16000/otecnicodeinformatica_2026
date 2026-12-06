// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { captureUtmsFromUrl, readUtms, appendUtmsToUrl } from "./utmCapture";

afterEach(() => {
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});
describe("UTM attribution — only bounded campaign tokens", () => {
  it("preserves first-touch QA and campaign, and rejects personal text", () => {
    window.history.replaceState(null, "", "/?utm_source=qa-fila-zero&utm_medium=test&utm_term=person%40example.invalid&utm_campaign=123456789");
    expect(captureUtmsFromUrl()).toEqual({ utm_source: "qa-fila-zero", utm_medium: "test" });
    window.history.replaceState(null, "", "/?utm_source=other&utm_campaign=curitiba-rmc");
    expect(captureUtmsFromUrl()).toEqual({ utm_source: "qa-fila-zero", utm_medium: "test", utm_campaign: "curitiba-rmc" });
    expect(sessionStorage.getItem("utm_payload_v1")).not.toContain("person");
  });
  it("sanitizes historical storage before analytics and WhatsApp", () => {
    sessionStorage.setItem("utm_payload_v1", JSON.stringify({
      utm_source: "google", utm_term: "secret@example.invalid", text: "private", phone: "123456789",
    }));
    expect(readUtms()).toEqual({ utm_source: "google" });
    const url = appendUtmsToUrl(new URL("https://example.invalid/"));
    expect(url.searchParams.get("utm_source")).toBe("google");
    expect(url.searchParams.has("text")).toBe(false);
    expect(sessionStorage.getItem("utm_payload_v1")).not.toContain("secret");
  });
});
