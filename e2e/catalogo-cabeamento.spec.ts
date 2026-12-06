import { expect, test } from "@playwright/test";

test("cabeamento na página de rede abre a triagem sem sair para WhatsApp", async ({
  page,
  context,
}) => {
  let outbound = 0;
  await context.route("https://wa.me/**", (route) => {
    outbound += 1;
    return route.abort();
  });
  await page.goto("/servicos/redes-e-wifi?utm_source=qa&utm_medium=automated");
  const cookie = page.getByRole("button", { name: /Aceitar tudo/i });
  if (await cookie.isVisible()) await cookie.click();
  await page.waitForFunction(
    () =>
      (window as Window & { __waFunnelBridgeReady?: boolean })
        .__waFunnelBridgeReady,
  );
  const entry = page.getByRole("link", {
    name: "Iniciar triagem de cabeamento",
  });
  await expect(entry).toHaveAttribute("data-wa-message", /cabeamento/i);
  await entry.click();
  await expect(
    page.getByRole("dialog", { name: "Triagem antes do atendimento" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/servicos\/redes-e-wifi/);
  expect(outbound).toBe(0);
});
