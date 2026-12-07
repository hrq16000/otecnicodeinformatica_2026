// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HERO_PHOTO_FADE_MS,
  HERO_PHOTO_HOLD_MS,
  HeroPhotoScene,
} from "./HeroPhotoScene";

function environment(reduced = false, visible = true) {
  vi.useFakeTimers();
  const changeHandlers: (() => void)[] = [];
  const preference = {
    matches: !reduced,
    addEventListener: (_event: string, callback: () => void) =>
      changeHandlers.push(callback),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal("matchMedia", () => preference);
  vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
  let observe: (visible: boolean) => void = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        observe = (shown) =>
          callback(
            [
              { isIntersecting: shown, intersectionRatio: shown ? 1 : 0 },
            ] as IntersectionObserverEntry[],
            this as unknown as IntersectionObserver,
          );
      }
      observe() {
        observe(visible);
      }
      disconnect() {}
    },
  );
  return {
    intersection(shown: boolean) {
      act(() => observe(shown));
    },
    reduceMotion() {
      act(() => {
        preference.matches = false;
        changeHandlers.forEach((callback) => callback());
      });
    },
  };
}

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const layers = (container: HTMLElement) =>
  container.querySelectorAll<HTMLPictureElement>(".oti-home-photo-layer");

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Home photographic scene", () => {
  it("SSR retains a single responsive high-priority image without controls", () => {
    const html = renderToStaticMarkup(<HeroPhotoScene />);
    expect(html.match(/<img\b/g)).toHaveLength(1);
    expect(html).toContain("/fotos/home-2026/hero-640-compact-v2.avif");
    expect(html).toContain(
      "/fotos/home-2026/hero-768.webp 768w, /fotos/home-2026/hero-960.webp 960w, /fotos/home-2026/hero-1280.webp 1280w",
    );
    expect(html).toContain('media="(min-width: 1024px)"');
    expect(html).toContain('fetchPriority="high"');
    expect(html).not.toContain("oti-home-photo-controls");
    expect(html).not.toContain("diagnostico.webp");
  });

  it("recovers the initial failed picture with the same photo and waits for its paint", () => {
    environment();
    const { container } = render(<HeroPhotoScene />);
    fireEvent.error(screen.getByRole("img"));
    const fallback = screen.getByRole("img");
    expect(fallback).toHaveAttribute("src", "/fotos/home-2026/hero-640-compact.webp");
    expect(fallback).toHaveAttribute("fetchpriority", "high");
    expect(container.querySelectorAll("source")).toHaveLength(0);
    advance(HERO_PHOTO_HOLD_MS * 2);
    expect(layers(container)).toHaveLength(0);
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.load(fallback);
    advance(50);
    expect(screen.getByRole("button", { name: "Pausar rotação de fotos" })).toBeVisible();
    advance(HERO_PHOTO_HOLD_MS);
    expect(layers(container)).toHaveLength(1);
  });

  it("does not loop or start motion if the alternate rendition also fails", () => {
    environment();
    const { container } = render(<HeroPhotoScene />);
    fireEvent.error(screen.getByRole("img"));
    const fallback = screen.getByRole("img");
    fireEvent.error(fallback);
    advance(HERO_PHOTO_HOLD_MS * 3);
    expect(screen.getByRole("img")).toBe(fallback);
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("reduced motion neither mounts secondary images nor starts rotation", () => {
    environment(true);
    const { container } = render(<HeroPhotoScene />);
    fireEvent.load(screen.getByRole("img"));
    advance(HERO_PHOTO_HOLD_MS * 3);
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("cancels a waiting automatic picture when paused and still allows manual navigation", () => {
    environment();
    const { container } = render(<HeroPhotoScene />);
    fireEvent.load(screen.getByRole("img"));
    advance(50);
    advance(HERO_PHOTO_HOLD_MS);
    expect(layers(container)).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Pausar rotação de fotos" }));
    expect(layers(container)).toHaveLength(0);
    advance(HERO_PHOTO_HOLD_MS * 2);
    expect(layers(container)).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Próxima fotografia" }));
    expect(layers(container)).toHaveLength(1);
    fireEvent.load(layers(container)[0].querySelector("img")!);
    advance(50);
    expect(layers(container)[0]).toHaveAttribute("data-visible", "true");
  });

  it("cancels a waiting picture when the scene leaves the viewport", () => {
    const view = environment();
    const { container } = render(<HeroPhotoScene />);
    fireEvent.load(screen.getByRole("img"));
    advance(50);
    advance(HERO_PHOTO_HOLD_MS);
    expect(layers(container)).toHaveLength(1);
    view.intersection(false);
    expect(layers(container)).toHaveLength(0);
    advance(HERO_PHOTO_HOLD_MS * 2);
    expect(layers(container)).toHaveLength(0);
  });

  it("loads only after the first image and visible dwell, crossfades after load, and pauses on demand", () => {
    const view = environment(false, false);
    const { container } = render(<HeroPhotoScene />);
    advance(HERO_PHOTO_HOLD_MS * 2);
    expect(layers(container)).toHaveLength(0);
    fireEvent.load(screen.getByRole("img"));
    // The first paint is not competing with carousel controls or observers.
    expect(screen.queryByRole("button")).toBeNull();
    advance(50);
    expect(
      screen.getByRole("button", { name: "Pausar rotação de fotos" }),
    ).toBeVisible();
    advance(HERO_PHOTO_HOLD_MS * 2);
    expect(layers(container)).toHaveLength(0);
    view.intersection(true);
    advance(HERO_PHOTO_HOLD_MS - 1);
    expect(layers(container)).toHaveLength(0);
    advance(1);
    expect(layers(container)).toHaveLength(1);
    expect(layers(container)[0]).toHaveAttribute("data-visible", "false");
    const next = layers(container)[0].querySelector("img")!;
    expect(next).toHaveAttribute("src", "/fotos/home-2026/diagnostico.webp");
    expect(next).toHaveAttribute("fetchpriority", "low");
    fireEvent.load(next);
    advance(50);
    expect(layers(container)[0]).toHaveAttribute("data-visible", "true");
    advance(HERO_PHOTO_FADE_MS);
    expect(layers(container)).toHaveLength(1);
    fireEvent.click(
      screen.getByRole("button", { name: "Pausar rotação de fotos" }),
    );
    advance(HERO_PHOTO_HOLD_MS * 3);
    expect(layers(container)).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Retomar rotação de fotos" }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Próxima fotografia" }));
    expect(layers(container)).toHaveLength(2);
    expect(layers(container)[1]).toHaveAttribute("data-visible", "false");
    fireEvent.error(layers(container)[1].querySelector("img")!);
    expect(layers(container)).toHaveLength(1);
    expect(layers(container)[0]).toHaveAttribute("data-visible", "true");
    view.reduceMotion();
    expect(layers(container)).toHaveLength(0);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
