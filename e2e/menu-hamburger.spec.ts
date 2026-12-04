import { test, expect } from "@playwright/test";

for (const width of [390, 768]) {
  test(`Home: menu responsivo em ${width}px, navegação e funil`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(
      "/?utm_source=qa&utm_medium=automated&utm_campaign=home_menu",
    );
    await page.waitForFunction(
      () => document.documentElement.dataset.hydrated === "1",
    );
    const header = page.getByTestId("site-header");
    const trigger = header.locator('button[aria-controls="site-menu"]');
    const panel = page.getByRole("navigation", { name: "Menu mobile" });
    await expect(
      header.getByRole("button", { name: "Buscar no portal" }),
    ).toHaveCount(0);
    await expect(trigger).toBeVisible();
    const before = page.url();
    await trigger.focus();
    await trigger.press("Enter");
    await expect(panel).toBeVisible();
    expect(page.url()).toBe(before);
    const groups = panel.locator("details > summary");
    await expect(groups).toHaveCount(5);
    await expect(groups.first()).toBeFocused();
    await expect(groups.first()).toHaveText("Serviços");
    await groups.first().press("Enter");
    await expect(
      panel.getByRole("link", { name: "Todos os serviços", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(
      panel.getByRole("link", { name: "Todos os serviços", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    const bounds = await panel.boundingBox();
    expect(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width).toBe(
      true,
    );
    await panel
      .getByRole("button", { name: "Iniciar atendimento", exact: true })
      .click();
    await expect(panel).toHaveCount(0);
    await expect(page.getByRole("dialog")).toBeVisible();
  });
}
