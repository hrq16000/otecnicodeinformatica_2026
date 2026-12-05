// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnimatedSection } from "./AnimatedSection";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("AnimatedSection progressive enhancement", () => {
  it("keeps SSR content in the normal flow without a hidden class", () => {
    const html = renderToStaticMarkup(<AnimatedSection><h2>Serviços</h2></AnimatedSection>);
    expect(html).toContain("Serviços");
    expect(html).not.toContain("anim-ready");
  });

  it("does not hide content when observer support is absent", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<AnimatedSection><button>Ver serviço</button></AnimatedSection>);
    expect(screen.getByRole("button")).toBeVisible();
    expect(container.querySelector(".anim-ready")).toBeNull();
  });

  it("does not hide content when observer construction fails", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      top: window.innerHeight + 100,
    } as DOMRect);
    vi.stubGlobal("IntersectionObserver", class { constructor() { throw new Error("unavailable"); } });
    const { container } = render(<AnimatedSection><a href="/servicos">Serviços</a></AnimatedSection>);
    expect(screen.getByRole("link")).toBeVisible();
    expect(container.querySelector(".anim-ready")).toBeNull();
  });
});
