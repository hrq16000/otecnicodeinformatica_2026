// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MotionProvider, MOTION_DESKTOP_QUERY, MOTION_PREFERENCE_QUERY, useMotionPolicy } from "@/components/MotionProvider";
import { AnimatedSection } from "@/components/AnimatedSection";
import { useParallax } from "@/hooks/useParallax";
import { Reveal, FadeIn } from "./FadeIn";
import { StaggerGroup } from "./AnimatedList";
import { ScrollScene, TiltCard } from "./DecorativeFrame";
import { RouteTransition } from "./RouteTransition";
import { useState } from "react";

function mockMedia(allow = true, fine = true) {
  const queries = new Map<string, { matches: boolean; listeners: Set<() => void> }>();
  queries.set(MOTION_PREFERENCE_QUERY, { matches: allow, listeners: new Set() });
  queries.set(MOTION_DESKTOP_QUERY, { matches: fine, listeners: new Set() });
  vi.stubGlobal("matchMedia", vi.fn((media: string) => {
    const state = queries.get(media);
    if (!state) throw new Error("Unexpected query");
    return {
      media,
      get matches() { return state.matches; },
      addEventListener: (_: string, fn: () => void) => state.listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => state.listeners.delete(fn),
    };
  }));
  return {
    change(media: string, matches: boolean) {
      const state = queries.get(media)!;
      state.matches = matches;
      act(() => state.listeners.forEach((fn) => fn()));
    },
    count: () => [...queries.values()].reduce((n, state) => n + state.listeners.size, 0),
  };
}

function Policy() {
  const policy = useMotionPolicy();
  return <output data-testid="policy">{JSON.stringify(policy)}</output>;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("motor F1", () => {
  it.each([false, true])("gera HTML completo e hidrata sem divergência (preferência permite=%s)", async (allow) => {
    mockMedia(allow);
    const tree = <MotionProvider><Policy /><FadeIn as="section"><a href="/contato">Contato</a></FadeIn></MotionProvider>;
    const html = renderToString(tree);
    expect(html).toContain("Contato");
    expect(html).not.toContain('data-oti-reveal="active"');
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const errors = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => { root = hydrateRoot(container, tree, { onRecoverableError: errors }); });
      expect(errors).not.toHaveBeenCalled();
      expect(container.querySelector("a")?.getAttribute("href")).toBe("/contato");
      expect(Boolean(container.querySelector("[data-oti-reveal]"))).toBe(allow);
    } finally {
      await act(async () => root?.unmount());
      container.remove();
    }
  });

  it("fica estático sem matchMedia ou sem listener suportado", () => {
    vi.stubGlobal("matchMedia", undefined);
    const view = render(<MotionProvider><Policy /><FadeIn>Texto</FadeIn></MotionProvider>);
    expect(screen.getByTestId("policy")).toHaveTextContent('"reducedMotion":true');
    expect(view.container.querySelector("[data-oti-reveal]")).toBeNull();
    view.unmount();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<MotionProvider><Policy /></MotionProvider>);
    expect(screen.getByTestId("policy")).toHaveTextContent('"ready":false');
  });

  it("reage a preferência e pointer em tempo real, removendo listeners", () => {
    const media = mockMedia();
    const view = render(<MotionProvider><Policy /><FadeIn>Texto</FadeIn></MotionProvider>);
    expect(screen.getByTestId("policy")).toHaveTextContent('"desktopFine":true');
    expect(view.container.querySelector("[data-oti-reveal]")).not.toBeNull();
    media.change(MOTION_DESKTOP_QUERY, false);
    expect(screen.getByTestId("policy")).toHaveTextContent('"desktopFine":false');
    media.change(MOTION_PREFERENCE_QUERY, false);
    expect(view.container.querySelector("[data-oti-reveal]")).toBeNull();
    expect(document.documentElement.dataset.otiMotion).toBe("static");
    view.unmount();
    expect(media.count()).toBe(0);
    expect(document.documentElement.dataset.otiMotion).toBeUndefined();
  });

  it("Reveal/AnimatedSection não ocultam conteúdo quando observer falta ou falha", () => {
    mockMedia();
    vi.stubGlobal("IntersectionObserver", undefined);
    const view = render(<MotionProvider><AnimatedSection><button>Continuar</button></AnimatedSection></MotionProvider>);
    expect(screen.getByRole("button")).toBeVisible();
    expect(view.container.querySelector("[data-oti-reveal]")).toBeNull();
    view.unmount();
    vi.stubGlobal("IntersectionObserver", class { constructor() { throw new Error("unsupported"); } });
    render(<MotionProvider><Reveal>Conteúdo</Reveal></MotionProvider>);
    expect(screen.getByText("Conteúdo")).toBeVisible();
  });

  it("não anima primeira dobra; só inicia após entrada posterior e desconecta observer", () => {
    mockMedia();
    let callback: IntersectionObserverCallback;
    let target: Element;
    const disconnect = vi.fn();
    class Observer {
      constructor(cb: IntersectionObserverCallback) { callback = cb; }
      observe(el: Element) { target = el; }
      disconnect = disconnect;
    }
    vi.stubGlobal("IntersectionObserver", Observer);
    const view = render(<MotionProvider><Reveal>Acima</Reveal></MotionProvider>);
    const emit = (isIntersecting: boolean) => act(() => callback([{ target, isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver));
    emit(true);
    expect(view.container.querySelector("[data-oti-reveal]")).toBeNull();
    view.unmount();
    render(<MotionProvider><Reveal>Abaixo</Reveal></MotionProvider>);
    emit(false);
    expect(screen.getByText("Abaixo")).not.toHaveAttribute("data-oti-reveal");
    emit(true);
    expect(screen.getByText("Abaixo")).toHaveAttribute("data-oti-reveal", "active");
    expect(disconnect).toHaveBeenCalled();
  });

  it("reveal termina e não se rearma após alternar preferência", () => {
    vi.useFakeTimers();
    try {
      const media = mockMedia();
      const view = render(<MotionProvider><FadeIn>Texto</FadeIn></MotionProvider>);
      expect(view.container.querySelector("[data-oti-reveal]")).not.toBeNull();
      act(() => vi.advanceTimersByTime(160));
      expect(view.container.querySelector("[data-oti-reveal]")).toBeNull();
      media.change(MOTION_PREFERENCE_QUERY, false);
      media.change(MOTION_PREFERENCE_QUERY, true);
      expect(view.container.querySelector("[data-oti-reveal]")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("StaggerGroup preserva ul/li e não anima coleções acima de seis", () => {
    mockMedia();
    const items = Array.from({ length: 7 }, (_, i) => String(i));
    const view = render(<MotionProvider><StaggerGroup as="ul" items={items} keyOf={(v) => v}>{(v) => v}</StaggerGroup></MotionProvider>);
    expect(screen.getAllByRole("listitem")).toHaveLength(7);
    expect(view.container.querySelectorAll("[data-oti-reveal]")).toHaveLength(0);
    view.unmount();
    render(<MotionProvider><StaggerGroup as="ul" items={items.slice(0, 6)} keyOf={(v) => v}>{(v) => v}</StaggerGroup></MotionProvider>);
    expect(screen.getAllByRole("listitem")[5].style.getPropertyValue("--oti-motion-delay")).toBe("200ms");
    expect(screen.getAllByRole("listitem").every((el) => el.dataset.otiReveal === "active")).toBe(true);
  });

  it("ScrollScene e TiltCard habilitam apenas decoração inerte em desktop fine", () => {
    const media = mockMedia(true, false);
    const view = render(<MotionProvider>
      <ScrollScene decorative={<span>Arte</span>}><a href="/servicos">Serviços</a></ScrollScene>
      <TiltCard decorative={<span>Textura</span>}><button>Detalhes</button></TiltCard>
    </MotionProvider>);
    expect(view.container.querySelectorAll("[data-oti-desktop]")).toHaveLength(0);
    expect(view.container.querySelectorAll('[aria-hidden="true"][inert]')).toHaveLength(2);
    media.change(MOTION_DESKTOP_QUERY, true);
    expect(view.container.querySelectorAll('[data-oti-desktop="true"]')).toHaveLength(2);
    expect(screen.getByRole("link")).not.toHaveAttribute("aria-hidden");
    expect(screen.getByRole("button")).not.toHaveAttribute("inert");
    media.change(MOTION_PREFERENCE_QUERY, false);
    expect(view.container.querySelectorAll("[data-oti-desktop]")).toHaveLength(0);
  });

  it("tilt limita a camada ornamental, não move CTA e limpa ao sair/focar", () => {
    mockMedia();
    vi.stubGlobal("PointerEvent", MouseEvent);
    let frameCallback: FrameRequestCallback | undefined;
    vi.stubGlobal("requestAnimationFrame", vi.fn((fn: FrameRequestCallback) => { frameCallback = fn; return 1; }));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const view = render(<MotionProvider><TiltCard decorative="Arte"><button>CTA</button></TiltCard></MotionProvider>);
    const wrapper = view.container.querySelector<HTMLElement>(".oti-motion-frame")!;
    const layer = view.container.querySelector<HTMLElement>(".oti-motion-tilt")!;
    vi.spyOn(wrapper, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 100, height: 100 } as DOMRect);
    const event = new MouseEvent("pointermove", { bubbles: true, clientX: 200, clientY: -100 });
    Object.defineProperty(event, "pointerType", { value: "mouse" });
    fireEvent(wrapper, event);
    act(() => frameCallback?.(1));
    expect(layer.style.getPropertyValue("--oti-tilt-x")).toBe("3deg");
    expect(layer.style.getPropertyValue("--oti-tilt-y")).toBe("3deg");
    expect(wrapper.style.transform).toBe("");
    act(() => screen.getByRole("button").focus());
    expect(layer.style.getPropertyValue("--oti-tilt-x")).toBe("");
    expect(screen.getByRole("button")).toHaveFocus();
  });

  it("parallax legado só aceita decoração opt-in inerte e limpa na redução", () => {
    const media = mockMedia();
    function Example() {
      useParallax();
      return <><span data-parallax aria-hidden="true" inert>Arte</span><a data-parallax href="/contato">Contato</a></>;
    }
    render(<MotionProvider><Example /></MotionProvider>);
    expect(screen.getByText("Arte")).toHaveAttribute("data-oti-parallax", "true");
    expect(screen.getByRole("link")).not.toHaveAttribute("data-oti-parallax");
    media.change(MOTION_PREFERENCE_QUERY, false);
    expect(screen.getByText("Arte")).not.toHaveAttribute("data-oti-parallax");
  });

  it("RouteTransition preserva DOM, foco e estado; transição é opt-in", () => {
    mockMedia();
    function Counter() {
      const [count, setCount] = useState(0);
      return <button onClick={() => setCount((n) => n + 1)}>{count}</button>;
    }
    const tree = (routeKey: string, enabled = false) => <MotionProvider><RouteTransition routeKey={routeKey} enabled={enabled}><Counter /></RouteTransition></MotionProvider>;
    const view = render(tree("/a"));
    const button = screen.getByRole("button");
    fireEvent.click(button);
    act(() => button.focus());
    view.rerender(tree("/b"));
    expect(screen.getByRole("button")).toBe(button);
    expect(button).toHaveTextContent("1");
    expect(button).toHaveFocus();
    expect(view.container.querySelector("[data-oti-route]")).toBeNull();
    view.rerender(tree("/c", true));
    expect(view.container.querySelector("[data-oti-route]")).not.toBeNull();
    expect(screen.getByRole("button")).toBe(button);
  });
});
