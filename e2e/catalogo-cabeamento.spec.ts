import { expect, test } from "@playwright/test";
import { EXPECTED_WHATSAPP_NUMBER } from "./site-env";

test("cabeamento abre a triagem contextual, preserva os dados e só encaminha após revisão", async ({
  page,
  context,
}) => {
  await context.route(
    /^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/,
    (route) => route.abort(),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    window.open = (url) => {
      document.documentElement.dataset.qaCapturedWhatsapp = String(url);
      return null;
    };
  });
  await page.goto(
    "/servicos/redes-e-wifi?utm_source=qa-cabeamento&utm_medium=test",
  );
  const cookie = page.getByRole("button", { name: /^Recusar$/i });
  if (await cookie.isVisible()) await cookie.click();
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
  const entry = page.getByRole("link", {
    name: "Iniciar triagem de cabeamento",
  });
  await expect(entry).toHaveAttribute("data-wa-message", /cabeamento/i);
  await entry.click();
  const dialog = page.getByRole("dialog", {
    name: "Triagem antes do atendimento",
  });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(
    /\/servicos\/redes-e-wifi\?utm_source=qa-cabeamento/,
  );
  await dialog
    .getByRole("radio", { name: /Para mim ou minha residência/i })
    .click();
  await dialog.getByLabel(/Seu nome/i).fill("Pessoa QA");
  await dialog.getByLabel(/Bairro e cidade/i).fill("Batel, Curitiba");
  const detail = "Dois pontos entre o escritório e a sala";
  await dialog
    .getByLabel(/Onde você precisa instalar os pontos de rede/i)
    .fill(detail);
  await dialog.getByRole("button", { name: "Continuar" }).click();
  await dialog.getByRole("radio", { name: "Esta semana" }).click();
  await expect(
    dialog.getByText("Visita técnica", { exact: true }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "Continuar" }).click();
  await expect(
    dialog.getByText(/Registro de ciência e aceite eletrônico/),
  ).toBeVisible();
  for (const term of await dialog
    .getByRole("checkbox", { name: "Confirmar item de ciência" })
    .all()) {
    await term.click();
  }
  await dialog.getByRole("button", { name: "Continuar" }).click();
  await expect(
    dialog.getByRole("button", { name: /Prévia da mensagem do WhatsApp/ }),
  ).toHaveAttribute("aria-expanded", "true");
  await expect(dialog.locator("pre")).toContainText("cabeamento de rede");
  await expect(dialog.locator("pre")).toContainText(detail);
  await expect(dialog.locator("pre")).toContainText("Batel");
  await expect(dialog.locator("pre")).toContainText("*Modalidade indicada:* Visita técnica");
  await expect(dialog.locator("pre")).toContainText("*Modalidade comercial:*");
  await expect(dialog.locator("pre")).toContainText("*Disponibilidade e logística:*");
  const preview = (await dialog.locator("pre").textContent())!;
  const captured = () =>
    page.locator("html").getAttribute("data-qa-captured-whatsapp");
  expect(await captured()).toBeNull();
  // Confirm only against the offline browser: do not emit conversions or
  // persist the fixture to CRM. The actual app still constructs the URL.
  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.fallback(),
  );
  await dialog.getByRole("checkbox", { name: /Conferi os dados/ }).check();
  await dialog.getByRole("button", { name: "Agendar agora" }).click();
  await expect.poll(captured).not.toBeNull();
  const url = new URL((await captured())!);
  expect(url.host).toBe("wa.me");
  expect(url.pathname).toBe("/" + EXPECTED_WHATSAPP_NUMBER);
  expect(url.searchParams.get("text")).toContain(detail);
  expect(url.searchParams.get("text")!.split("*Resumo comercial")[1].split("_Triagem")[0])
    .toBe(preview.split("*Resumo comercial")[1].split("_Triagem")[0]);
});
