import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Footer } from "./Footer";

vi.mock("@/components/EditorialFunnelButton", () => ({
  EditorialFunnelButton: () => <button>Iniciar atendimento</button>,
}));

vi.mock("@/lib/jsonLdSlots", () => ({
  SCHEMA_SLOTS: { localBusiness: "localBusiness" },
  SLOT_PRIORITY: { global: 0 },
  useJsonLdSlot: vi.fn(),
}));

describe("rodapé: redes sociais", () => {
  it("renderiza os dois links canônicos no HTML sem depender de hidratação", () => {
    const markup = renderToStaticMarkup(<Footer />);
    const nav = markup.match(
      /<nav aria-label="Redes sociais oficiais">([\s\S]*?)<\/nav>/,
    );
    expect(nav).not.toBeNull();
    const links = Array.from(
      nav![1].matchAll(/href="([^"]+)"/g),
      (match) => match[1],
    );
    expect(links).toEqual([
      "https://www.instagram.com/otecnicoinformatica",
      "https://www.facebook.com/OtecnicoDaInformatica/",
    ]);
    expect(nav![1].match(/rel="noopener noreferrer"/g)).toHaveLength(2);
  });
});
