import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("uses the owner-confirmed WhatsApp in links and schema without displaying it", async () => {
  vi.stubEnv("VITE_WHATSAPP_NUMBER", "5541997452053");
  vi.resetModules();
  const contact = await import("./contact");
  const link = new URL(contact.whatsappLink("Atendimento técnico: notebook"));
  expect(link.hostname).toBe("wa.me");
  expect(link.pathname).toBe("/5541997452053");
  expect(link.searchParams.get("text")).toBe("Atendimento técnico: notebook");
  expect(contact.WHATSAPP_PHONE_E164).toBe("+5541997452053");
  expect(contact.WHATSAPP_DISPLAY).toBeUndefined();
});

it.each(["", "5541997086380", "5511999999999", "invalid"])(
  "fails closed for a missing, retired or unapproved contact (%s)",
  async (number) => {
    vi.stubEnv("VITE_WHATSAPP_NUMBER", number);
    vi.resetModules();
    const contact = await import("./contact");
    expect(contact.WHATSAPP_CONFIGURED).toBe(false);
    expect(contact.WHATSAPP_PHONE_E164).toBeUndefined();
    expect(contact.whatsappLink("Atendimento")).toBe("/funil-indisponivel");
  },
);
