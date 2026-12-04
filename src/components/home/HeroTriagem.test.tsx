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
    const catalogue = screen.getByRole("navigation", {
      name: "Orientações de problemas no catálogo",
    });
    // Avoid an actual navigation from jsdom; only inspect the emitted event.
    catalogue.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(within(catalogue).getAllByRole("link")[0]);
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "home_navegacao",
      expect.objectContaining({
        click_location: "hero_sintoma_chip",
      }),
    );
    const payload = JSON.stringify(gtag.mock.calls);
    expect(payload).not.toContain("private@example.test");
    expect(payload).not.toContain(description);
    expect(payload).not.toContain("generate_lead");
    expect(payload).not.toContain("conversion");
  });
});
