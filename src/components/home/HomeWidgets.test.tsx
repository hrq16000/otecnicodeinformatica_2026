// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeReviewWidget } from "./HomeWidgets";
import { HomeBackToTop } from "./HomeBackToTop";

const fixtures = vi.hoisted(() => ({ obstructed: false }));
vi.mock("@/components/ConsentBanner", () => ({
  useOverlayObstructed: () => fixtures.obstructed,
}));
vi.mock("@/components/social-proof", () => ({
  SocialProof: () => null,
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  fixtures.obstructed = false;
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
});

describe("Home widgets without network access", () => {
  it("makes review navigation visible without inventing ratings or testimonials", () => {
    render(<HomeReviewWidget />);
    expect(
      screen.getByRole("heading", { name: "Avaliações de clientes" }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Ver depoimentos" })
        .getAttribute("href"),
    ).toBe("/depoimentos");
    expect(
      screen
        .getByRole("link", { name: "Avaliar atendimento" })
        .getAttribute("href"),
    ).toBe("/como-avaliar");
  });

  it.each([false, true])(
    "returns to top and respects reduced motion: %s",
    (reduced) => {
      vi.stubGlobal(
        "matchMedia",
        vi.fn(() => ({ matches: reduced })),
      );
      const scrollTo = vi
        .spyOn(window, "scrollTo")
        .mockImplementation(() => undefined);
      Object.defineProperty(window, "scrollY", {
        configurable: true,
        value: 0,
      });
      const view = render(<HomeBackToTop />);
      expect(
        screen.queryByRole("button", { name: "Voltar ao topo" }),
      ).toBeNull();
      Object.defineProperty(window, "scrollY", {
        configurable: true,
        value: 700,
      });
      fireEvent.scroll(window);
      fireEvent.click(screen.getByRole("button", { name: "Voltar ao topo" }));
      expect(scrollTo).toHaveBeenCalledWith({
        top: 0,
        left: 0,
        behavior: reduced ? "instant" : "smooth",
      });
      fixtures.obstructed = true;
      view.rerender(<HomeBackToTop />);
      expect(
        screen.queryByRole("button", { name: "Voltar ao topo" }),
      ).toBeNull();
    },
  );
});
