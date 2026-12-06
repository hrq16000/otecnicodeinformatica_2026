import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("uses the owner-confirmed WhatsApp 5541997452053 for contact links and schema", async () => {
  vi.stubEnv("VITE_WHATSAPP_NUMBER", "5541997452053");
  vi.resetModules();
  const contact = await import("./contact");
  expect(contact.whatsappLink("Atendimento")).toBe("https://wa.me/5541997452053?text=Atendimento");
  expect(contact.WHATSAPP_PHONE_E164).toBe("+5541997452053");
  expect(contact.WHATSAPP_DISPLAY).toBeUndefined();
});