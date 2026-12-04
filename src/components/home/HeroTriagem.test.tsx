// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { commercialConfig } from "@/lib/config";
import { whatsappLink } from "@/lib/siteConfig";
import { sugerir } from "@/lib/buscaInteligente";
import { HeroTriagem } from "./HeroTriagem";

const analyze = vi.hoisted(() =>
  vi.fn().mockResolvedValue({
    summary: "Classificação preliminar.",
    fields: [],
  }),
);
vi.mock("@/components/ConversationalEntry/canonicalAdapter", () => ({
  canonicalEntryAdapter: {
    analyze,
    continue: vi.fn().mockResolvedValue("requested"),
  },
}));

afterEach(() => {
  cleanup();
  analyze.mockClear();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("Home conversational engagement", () => {
  it("retains GA4 legacy event names and safe first-touch attribution without a lead or text", async () => {
    window.history.replaceState(
      null,
      "",
      "/?utm_source=qa-ai-first-f2&utm_medium=test",
    );
    sessionStorage.setItem(
      "utm_payload_v1",
      JSON.stringify({
        utm_source: "qa-ai-first-f2",
        utm_medium: "test",
        utm_campaign: "campaign-qa",
        utm_term: "private@example.test",
      }),
    );
    sessionStorage.setItem(
      "attribution_v1",
      JSON.stringify({
        channel: "campanha",
        source: "qa-ai-first-f2",
        landing_page: "/",
      }),
    );
    const gtag = vi.fn();
    vi.stubGlobal("gtag", gtag);
    render(<HeroTriagem />);
    const composer = screen.getByRole("region", {
      name: "Conte o que o computador está fazendo",
    });
    fireEvent.click(
      within(composer).getByRole("button", { name: /^Não liga$/ }),
    );
    const description = "Meu notebook não liga. Contato: private@example.test";
    fireEvent.change(
      within(composer).getByRole("textbox", {
        name: "O que está acontecendo?",
      }),
      {
        target: { value: description },
      },
    );
    fireEvent.submit(composer.querySelector("form")!);
    await waitFor(() => expect(analyze).toHaveBeenCalledTimes(1));
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "home_busca_sintoma",
      expect.objectContaining({
        click_location: "hero_triagem_busca",
        page_path: "/",
        utm_source: "qa-ai-first-f2",
        utm_medium: "test",
        utm_campaign: "campaign-qa",
        attribution_channel: "campanha",
        intencao: expect.any(String),
        confianca: expect.any(String),
      }),
    );
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "home_navegacao",
      expect.objectContaining({
        click_location: "hero_triagem_busca",
      }),
    );
    const discovery = screen
      .getByText("Mais orientações técnicas")
      .closest("details")!;
    expect(discovery.open).toBe(false);
    discovery.open = true;
    const catalogue = screen.getByRole("navigation", {
      name: "Orientações de problemas no catálogo",
    });
    // Avoid an actual navigation from jsdom; only inspect the emitted events.
    catalogue.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(
      within(catalogue).getByRole("link", { name: sugerir("")[0].label }),
    );
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "home_navegacao",
      expect.objectContaining({
        click_location: "hero_sintoma_chip",
      }),
    );
    const services = screen.getByRole("link", { name: "Ver serviços" });
    services.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(services);
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "home_navegacao",
      expect.objectContaining({
        click_location: "hero_caminho_servico",
      }),
    );
    const payload = JSON.stringify(gtag.mock.calls);
    expect(payload).not.toContain("private@example.test");
    expect(payload).not.toContain(description);
    expect(payload).not.toContain("generate_lead");
    expect(payload).not.toContain("conversion");
  });
});

describe("Home Premium — local-first Hero", () => {
  it("keeps the canonical offer, contextual CTA and manual fallback without duplicating the Header logo", () => {
    render(<HeroTriagem />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Assistência técnica de informática",
    );
    expect(document.querySelector(".oti-home-premium__logo")).toBeNull();
    expect(
      screen.getByText(commercialConfig.presentialVisit.startingPriceLabel)
        .tagName,
    ).toBe("STRONG");
    expect(
      screen.getByText(
        `por até ${commercialConfig.presentialVisit.startingTimeLabel}`,
      ),
    ).toBeTruthy();
    expect(screen.getByText(/Atendimento em horário normal/)).toBeTruthy();

    const cta = screen.getByRole("link", { name: "Solicitar atendimento" });
    expect(cta.getAttribute("data-wa-funnel")).toBe("required");
    expect(cta.getAttribute("data-cta-location")).toBe("home_hero_atendimento");
    expect(cta.getAttribute("data-wa-source")).toBe("whatsapp_cta");
    expect(cta.getAttribute("href")).toBe(
      whatsappLink(cta.getAttribute("data-wa-message")!),
    );
    expect(
      screen.getByRole("link", { name: "Ver serviços" }).getAttribute("href"),
    ).toBe("/servicos");
    expect(
      screen
        .getByRole("link", { name: "Preços e condições" })
        .getAttribute("href"),
    ).toBe("/precos-e-politicas");
    expect(
      screen
        .getByRole("link", { name: "Outros canais de atendimento" })
        .getAttribute("href"),
    ).toBe("/contato");
    expect(
      screen
        .getByRole("button", { name: "Continuar sem análise" })
        .getAttribute("data-wa-funnel"),
    ).toBe("required");
  });

  it("accepts the F3 entry slot without mounting or duplicating the fallback", () => {
    const { rerender } = render(
      <HeroTriagem
        entrySlot={
          <div aria-label="Entrada local de teste">Localidade revisável</div>
        }
      />,
    );
    expect(
      screen.getByText("Localidade revisável").closest("#diagnostico-ia"),
    ).toBeTruthy();
    expect(
      screen.queryByRole("textbox", { name: "O que está acontecendo?" }),
    ).toBeNull();
    expect(
      screen.queryByRole("region", {
        name: "Conte o que o computador está fazendo",
      }),
    ).toBeNull();
    rerender(<HeroTriagem entrySlot={null} />);
    expect(
      screen.getAllByRole("textbox", { name: "O que está acontecendo?" }),
    ).toHaveLength(1);
  });

  it("SSR retains offer, credited photograph, editor and discovery links in visual reading order", () => {
    const html = renderToStaticMarkup(<HeroTriagem />);
    const offer = html.indexOf("Solicitar atendimento");
    const editor = html.indexOf('id="diagnostico-ia"');
    const scene = html.indexOf('class="oti-home-premium__scene"');
    expect(offer).toBeGreaterThan(-1);
    expect(scene).toBeGreaterThan(offer);
    expect(editor).toBeGreaterThan(scene);
    expect(html).toContain("/fotos/home-2026/hero-640-compact.avif");
    expect(html).toContain("/fotos/home-2026/hero-640-compact.webp");
    expect(html).toContain("/fotos/home-2026/hero-640.webp");
    expect(html).toContain('decoding="sync"');
    expect(html).toContain("/fotos/home-2026/hero-1280.webp");
    expect(html).toContain(
      "https://unsplash.com/photos/a-man-is-working-on-a-laptop-with-a-screwdriver-BaYXhLMxkBI",
    );
    expect(html).toContain("/creditos-de-imagens");
    expect(html).toContain('data-wa-funnel="required"');
    expect(html).toContain('href="/contato"');
    expect(html).toContain('href="/diagnostico-tecnico"');
    expect(html).toContain('href="/servicos/suporte-tecnico-empresarial"');
    expect(html).toContain('href="/atendimento"');
    for (const item of sugerir(""))
      expect(html).toContain(`href="${item.href}"`);
    expect(html).not.toContain("oti-core");
    expect(html).not.toContain("oti-home-premium__shortcut");
    const slotHtml = renderToStaticMarkup(
      <HeroTriagem entrySlot={<p>Slot local SSR</p>} />,
    );
    expect(slotHtml).toContain("Slot local SSR");
    expect(slotHtml).not.toContain("O que está acontecendo?");
  });
});
