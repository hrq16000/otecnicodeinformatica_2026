import { test, expect } from "@playwright/test";

const profiles = [
  ["Instagram", "https://www.instagram.com/otecnicoinformatica"],
  ["Facebook", "https://www.facebook.com/OtecnicoDaInformatica/"],
] as const;

test("rodapé apresenta somente os dois perfis oficiais sem JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(new URL("/", baseURL).toString());
    const nav = page.getByRole("navigation", {
      name: "Redes sociais oficiais",
    }).first();
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link")).toHaveCount(2);
    for (const [name, url] of profiles) {
      const link = nav.getByRole("link", { name, exact: true });
      await expect(link).toHaveAttribute("href", url);
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  } finally {
    await context.close();
  }
});
