// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MegaMenu, type MegaGrupo } from "./MegaMenu";

const grupos: MegaGrupo[] = [
  { id: "guias", label: "Guias", colunas: [{ titulo: "Guia", links: [{ label: "Ler guia", href: "/blog" }] }] },
  { id: "servicos", label: "Serviços", colunas: [{ titulo: "Serviço", links: [{ label: "Ver serviço", href: "/servicos" }] }] },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("MegaMenu keyboard and pointer", () => {
  it("retains the open panel when a focused link outlives the pointer timer", () => {
    vi.useFakeTimers();
    render(<MegaMenu grupos={grupos} />);
    const trigger = screen.getByRole("button", { name: "Guias" });
    fireEvent.click(trigger);
    const panel = screen.getByRole("region", { name: "Guias" });
    const link = within(panel).getByRole("link", { name: "Ler guia" });
    act(() => link.focus());
    fireEvent.mouseLeave(screen.getByRole("navigation"));
    act(() => vi.advanceTimersByTime(200));
    expect(link).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(link, { key: "Escape" });
    expect(screen.queryByRole("region", { name: "Guias" })).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("does not steal focus when Escape belongs to another control", () => {
    render(<><MegaMenu grupos={grupos} /><button>Outro controle</button></>);
    fireEvent.click(screen.getByRole("button", { name: "Guias" }));
    const outside = screen.getByRole("button", { name: "Outro controle" });
    act(() => outside.focus());
    fireEvent.keyDown(outside, { key: "Escape" });
    expect(outside).toHaveFocus();
  });
});
