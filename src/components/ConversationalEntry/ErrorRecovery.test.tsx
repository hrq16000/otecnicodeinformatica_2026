// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ErrorRecovery } from "@/components/ErrorRecovery";
import { brandConfig } from "@/lib/config/brand";

vi.mock("@/lib/config/contact", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/config/contact")>()),
  WHATSAPP_NUMBER: "5500000000000",
}));

describe("ErrorRecovery external reporting", () => {
  for (const kind of ["notFound", "unavailable"] as const) {
    it(`renders a native, privacy-preserving WhatsApp report before hydration: ${kind}`, () => {
      const root = document.createElement("div");
      root.innerHTML = renderToStaticMarkup(<ErrorRecovery kind={kind} />);
      expect(root.querySelector("img")?.getAttribute("src")).toBe(
        brandConfig.logo,
      );
      expect(root.querySelectorAll("h1")).toHaveLength(1);
      expect(
        root.querySelector('meta[name="robots"]')?.getAttribute("content"),
      ).toContain("noindex");
      const report = root.querySelector<HTMLAnchorElement>(
        'a[data-funnel-skip="1"]',
      )!;
      expect(report.textContent).toContain("Comunicar erro pelo WhatsApp");
      expect(report.target).toBe("_blank");
      const url = new URL(report.href);
      expect(url.origin).toBe("https://wa.me");
      expect(url.pathname).toBe("/5500000000000");
      expect(url.searchParams.get("text")).toContain(
        kind === "unavailable" ? "OTI-ERR-LOAD" : "OTI-ERR-404",
      );
      expect(report.getAttribute("referrerpolicy")).toBe("no-referrer");
      if (kind === "unavailable") {
        expect(root.querySelectorAll("a")).toHaveLength(2);
        expect(root.querySelector('a[href=""]')).not.toBeNull();
        expect(root.querySelector('[data-entry-surface="error"]')).toBeNull();
      } else {
        expect(
          root.querySelector('[data-entry-surface="error"]'),
        ).not.toBeNull();
        expect(root.querySelector('a[href="/"]')).not.toBeNull();
      }
    });
  }
});
