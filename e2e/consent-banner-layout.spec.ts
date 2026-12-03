import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test } from "@playwright/test";

const preflight = readFileSync(createRequire(import.meta.url).resolve("tailwindcss/preflight.css"), "utf8");

// Reproduce the initial CSS race from Lighthouse F0 without changing consent,
// opening WhatsApp or performing six full navigations.
test("SSR consent dialog geometry survives late CSS preflight", async ({ page }) => {
  const response = await page.request.get("/bairros/agua-verde");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  const markup = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    return doc.querySelector('[role="dialog"][aria-label="Aviso de privacidade e cookies"]')?.outerHTML;
  }, html);
  expect(markup).toBeTruthy();
  const rects = () => page.getByRole("dialog").evaluate((banner) =>
    [banner, ...banner.querySelectorAll("p, button")].map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return [x, y, width, height];
    })
  );
  for (const width of [320, 360, 390, 412, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.setContent("<!doctype html><html><body>" + markup + "</body></html>");
    await expect(page.getByRole("dialog")).toBeVisible();
    const before = await rects();
    await page.addStyleTag({ content: preflight });
    const after = await rects();
    expect(after, `dialog and control geometry at ${width}px`).toEqual(before);
  }
});
