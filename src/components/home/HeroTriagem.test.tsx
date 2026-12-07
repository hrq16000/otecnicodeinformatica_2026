// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { commercialConfig } from "@/lib/config";
import { sugerir } from "@/lib/buscaInteligente";
import { HeroTriagem, HomeHeroDiscovery } from "./HeroTriagem";

const mocks = vi.hoisted(() => ({
  analyze: vi.fn(),
  continue: vi.fn(),
  suggest: vi.fn(),
}));
vi.mock("@/components/ConversationalEntry/canonicalAdapter", () => ({
  canonicalEntryAdapter: { analyze: mocks.analyze, continue: mocks.continue },
}));
vi.mock("./homeConversationAdapter", () => ({
  analyzeHomeConversation: mocks.analyze,
}));
vi.mock("./homeLocality.functions", () => ({
  suggestHomeLocality: mocks.suggest,
}));

beforeEach(() => {
  mocks.analyze.mockResolvedValue({
    summary: "Classificação preliminar.",
    fields: [],
  });
  mocks.continue.mockImplementation(async () => {
    const funnel = document.createElement("div");
    funnel.dataset.triage = "1";
    document.body.appendChild(funnel);
    return "requested";
  });
  mocks.suggest.mockResolvedValue(null);
  // jsdom implements neither native method; browser behavior is exercised by the E2E.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});
afterEach(() => {
  cleanup();
  document
    .querySelectorAll('[data-triage="1"]')
    .forEach((element) => element.remove());
  vi.clearAllMocks();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("Home — compact conversational entry", () => {
  it("complements editable text, opens a conversation, answers via canonical adapter and hands off after closing it", async () => {
    mocks.analyze.mockResolvedValueOnce({
      summary: "Classificação preliminar.",
      fields: [],
      question: "O notebook acende alguma luz?",
    });
    render(<HeroTriagem />);
    const composer = screen.getByRole("region", {
      name: "O que está acontecendo?",
    });
    const input = within(composer).getByRole("textbox", {
      name: "O que está acontecendo?",
    });
    fireEvent.change(input, {
      target: { value: "Meu notebook precisa de ajuda." },
    });
    fireEvent.click(
      within(composer).getByRole("button", { name: "Não liga" }),
    );
    fireEvent.click(
      within(composer).getByRole("button", { name: "Tela preta" }),
    );
    fireEvent.click(
      within(composer).getByRole("button", { name: "Não liga" }),
    );
    expect(input).toHaveValue(
      "Meu notebook precisa de ajuda. Meu computador não liga. Meu notebook liga, mas a tela fica preta.",
    );
    fireEvent.click(within(composer).getByRole("button", { name: "Analisar" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Triagem técnica",
    });
    expect(dialog).toHaveAttribute("open");
    await within(dialog).findByText("O notebook acende alguma luz?");
    fireEvent.change(
      within(dialog).getByRole("textbox", { name: "Sua resposta" }),
      { target: { value: "Sim, uma luz azul." } },
    );
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Enviar resposta" }),
    );
    await waitFor(() => expect(mocks.continue).toHaveBeenCalledOnce());
    expect(mocks.analyze).toHaveBeenCalledTimes(2);
    expect(mocks.analyze.mock.calls[1][0].reply).toBe("Sim, uma luz azul.");
    expect(mocks.continue.mock.calls[0][0].previous.summary).toBe(
      "Classificação preliminar.",
    );
    expect(dialog).not.toHaveAttribute("open");
  });

  it("detects approximate city automatically without starting AI or manufacturing confirmation", async () => {
    mocks.suggest.mockResolvedValueOnce({
      city: "São José dos Pinhais",
      uf: "PR",
    });
    render(<HeroTriagem />);
    await screen.findByText(/São José dos Pinhais, PR.*aprox/);
    expect(mocks.suggest).toHaveBeenCalledOnce();
    expect(mocks.analyze).not.toHaveBeenCalled();
    expect(screen.queryByText("Onde precisa de atendimento?")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Sugerir pela rede" }),
    ).toBeNull();
  });

  it("retains safe GA4 first-touch event without personal text or lead", async () => {
    const gtag = vi.fn();
    vi.stubGlobal("gtag", gtag);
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
        utm_term: "private@example.test",
      }),
    );
    render(
      <>
        <HeroTriagem />
        <HomeHeroDiscovery />
      </>,
    );
    const composer = screen.getByRole("region", {
      name: "O que está acontecendo?",
    });
    fireEvent.change(
      within(composer).getByRole("textbox", {
        name: "O que está acontecendo?",
      }),
      {
        target: {
          value: "Meu notebook não liga. Contato: private@example.test",
        },
      },
    );
    fireEvent.click(within(composer).getByRole("button", { name: "Analisar" }));
    await waitFor(() => expect(mocks.analyze).toHaveBeenCalledOnce());
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "home_busca_sintoma",
      expect.objectContaining({
        click_location: "hero_triagem_busca",
        page_path: "/",
        utm_source: "qa-ai-first-f2",
      }),
    );
    expect(JSON.stringify(gtag.mock.calls)).not.toMatch(
      /private@example.test|generate_lead|conversion/,
    );
    const discovery = screen
      .getByText("Mais orientações técnicas")
      .closest("details")!;
    expect(discovery.open).toBe(false);
    discovery.open = true;
    const catalogue = screen.getByRole("navigation", {
      name: "Orientações de problemas no catálogo",
    });
    catalogue.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(
      within(catalogue).getByRole("link", { name: sugerir("")[0].label }),
    );
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "home_navegacao",
      expect.objectContaining({ click_location: "hero_sintoma_chip" }),
    );
  });

  it("SSR retains canonical offer, photograph, composer before scene; no duplicated CTA or photo overlay", () => {
    const html = renderToStaticMarkup(<HeroTriagem />);
    expect(html).toContain(commercialConfig.presentialVisit.startingPriceLabel);
    expect(html).toContain(
      `por até ${commercialConfig.presentialVisit.startingTimeLabel}`,
    );
    expect(html.indexOf('id="diagnostico-ia"')).toBeLessThan(
      html.indexOf('class="oti-home-premium__scene"'),
    );
    expect(html).toContain("/fotos/home-2026/hero-640-compact-v2.avif");
    expect(html).toContain("/fotos/home-2026/hero-640-compact.webp");
    expect(html).toContain("/fotos/home-2026/hero-1280.webp");
    expect(html).not.toContain("Solicitar atendimento");
    expect(html).not.toContain("Ver serviços");
    expect(html).not.toContain("Atendimento em horário normal");
    expect(html).not.toContain("oti-home-premium__caption");
    const discovery = renderToStaticMarkup(<HomeHeroDiscovery />);
    for (const item of sugerir(""))
      expect(discovery).toContain(`href="${item.href}"`);
  });

  it("preserves the historical #triagem anchor at the canonical SSR composer", () => {
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(<HeroTriagem />),
      "text/html",
    );
    const entry = doc.querySelector("#diagnostico-ia");
    expect(entry).not.toBeNull();
    const aliases = doc.querySelectorAll("#triagem");
    expect(aliases).toHaveLength(1);
    expect(aliases[0].parentElement).toBe(entry);
    expect(aliases[0].getAttribute("aria-hidden")).toBe("true");
    expect(entry?.querySelectorAll("form.oti-home-composer")).toHaveLength(1);
  });

  it("does not duplicate the optional slot", () => {
    const { rerender } = render(
      <HeroTriagem entrySlot={<p>Slot local SSR</p>} />,
    );
    expect(
      screen.queryByRole("textbox", { name: "O que está acontecendo?" }),
    ).toBeNull();
    rerender(<HeroTriagem entrySlot={null} />);
    expect(
      screen.getAllByRole("textbox", { name: "O que está acontecendo?" }),
    ).toHaveLength(1);
  });
});
