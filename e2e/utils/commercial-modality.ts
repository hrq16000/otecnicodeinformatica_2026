import { expect, type Locator } from "@playwright/test";

/** Assert the visible technical indication, not a hidden native option.
 * Only call after the fixture completes the technical/urgency steps.
 * No fallback clicks, internal state, or implicit acceptance.
 */
export async function expectManualModality(dialog: Locator, indication: string) {
  await expect(dialog.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
  const summary = dialog.getByRole("region", { name: "Referência do atendimento" });
  await expect(summary).toBeVisible();
  await expect(summary.getByText(indication, { exact: true })).toBeVisible();
  await expect(summary.getByText("Orçamento sujeito à avaliação", { exact: true })).toBeVisible();
  await expect(summary.getByText("A definir", { exact: true })).toBeVisible();
  await expect(dialog.getByText(/ciência e aceite/i)).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "Agendar agora" })).toHaveCount(0);
  return summary;
}

/** Explicit user acknowledgement. Unknown scope may still proceed for assessment. */
export async function acknowledgeManualRemote(dialog: Locator) {
  const summary = await expectManualModality(dialog, "Atendimento remoto");
  const preference = dialog.getByRole("combobox", { name: /Modalidade pretendida para avaliação/ });
  await expect(preference).toHaveValue("unknown");
  expect(await preference.locator("option").evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).toEqual(["unknown", "remoto"]);
  const quantity = dialog.locator('[data-budget-fact="quantity"]');
  await quantity.fill("1"); // fixture describes one notebook
  await preference.selectOption("remoto");
  await expect(quantity).toHaveValue("1");
  await expect(preference).toHaveValue("remoto");
  await expect(summary.getByText("Orçamento sujeito à avaliação", { exact: true })).toBeVisible();
  const next = dialog.getByRole("button", { name: "Continuar" });
  await expect(next).toBeEnabled();
  await expect(next).not.toHaveAttribute("aria-disabled", "true");
  await next.click();
  await expect(dialog.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "6");
  await expect(dialog.getByText(/ciência e aceite/i).first()).toBeVisible();
  await expect(next).toHaveAttribute("aria-disabled", "true");
  await expect(dialog.getByRole("button", { name: "Agendar agora" })).toHaveCount(0);
}
