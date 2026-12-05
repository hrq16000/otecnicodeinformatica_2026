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

  it("falls back to static content when matchMedia throws", () => {
    vi.stubGlobal("matchMedia", () => { throw new Error("unavailable"); });
    vi.stubGlobal("IntersectionObserver", class {});
    render(<AnimatedSection><button>Ver serviço</button></AnimatedSection>);
    expect(screen.getByRole("button")).toBeVisible();
  });

  it("recovers when the optional Web Animations API throws at intersection", () => {
    let callback: IntersectionObserverCallback | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      top: window.innerHeight + 100,
    } as DOMRect);
    vi.stubGlobal("IntersectionObserver", class {
      constructor(cb: IntersectionObserverCallback) { callback = cb; }
      observe() {}
      disconnect = disconnect;
    });
    const { container } = render(<AnimatedSection><button>Ver serviço</button></AnimatedSection>);
    const wrapper = container.firstElementChild as HTMLElement;
    Object.defineProperty(wrapper, "animate", {
      value: vi.fn(() => { throw new Error("unavailable"); }),
    });
    expect(callback).toBeDefined();
    expect(() => callback!([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver)).not.toThrow();
    expect(disconnect).toHaveBeenCalled();
    expect(wrapper).not.toHaveClass("anim-ready");
    expect(screen.getByRole("button")).toBeVisible();
  });
});
