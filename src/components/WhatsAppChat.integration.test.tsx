import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WhatsAppChat } from "./WhatsAppChat";
import {
  Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription,
} from "./ui/dialog";

vi.mock("@/lib/analytics", () => ({ trackCTAClick: vi.fn() }));

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function openWidget() {
  render(<WhatsAppChat />);
  act(() => { vi.advanceTimersByTime(5000); });
  const toggle = screen.getByRole("button", { name: "Abrir chat WhatsApp" });
  fireEvent.click(toggle);
  return { toggle, panel: screen.getByRole("region", { name: "O Técnico de Informática" }) };
}

describe("F2 — acessibilidade do widget e CTA contextual", () => {
  it("anuncia abertura, move foco e fecha com Escape devolvendo foco", () => {
    const { toggle, panel } = openWidget();
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("aria-controls", panel.id);
    const close = within(panel).getByRole("button", { name: "Fechar chat" });
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: "Escape" });
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("cada CTA fornece contexto próprio e encaminha apenas ao funil", () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const received = vi.fn();
    window.addEventListener("wa-funnel:open", received);
    try {
      const { panel } = openWidget();
      const actions = ["Visita técnica presencial", "Diagnóstico com coleta", "Suporte remoto", "Valor do atendimento geral"];
      const buttons = actions.map((name) => within(panel).getByRole("button", { name }));
      buttons.forEach((button, index) => {
        expect(button).toHaveAttribute("data-wa-funnel", "required");
        expect(button).toHaveAttribute("data-cta-location", "chat_widget_" + (index + 1));
        expect(button.getAttribute("data-wa-message")).toBeTruthy();
        expect(button.getAttribute("data-wa-message")).not.toMatch(/concordo|R\$|\[NOME\]/i);
      });
      expect(new Set(buttons.map((button) => button.getAttribute("data-wa-message"))).size).toBe(4);
      const message = buttons[2].getAttribute("data-wa-message");
      fireEvent.click(buttons[2]);
      expect(received).toHaveBeenCalledTimes(1);
      expect((received.mock.calls[0][0] as CustomEvent).detail).toEqual({
        location: "chat_widget_3", message,
      });
      expect(open).not.toHaveBeenCalled();
      expect(screen.queryByRole("region")).not.toBeInTheDocument();
    } finally {
      window.removeEventListener("wa-funnel:open", received);
    }
  });

  it("dialog shadcn mantém nome acessível, fecha e respeita preferência de movimento", () => {
    vi.useRealTimers();
    const error = vi.spyOn(console, "error");
    render(
      <Dialog>
        <DialogTrigger>Mostrar detalhes</DialogTrigger>
        <DialogContent>
          <DialogTitle>Detalhes</DialogTitle>
          <DialogDescription>Informações para avaliação.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mostrar detalhes" }));
    const dialog = screen.getByRole("dialog", { name: "Detalhes" });
    expect(dialog).toHaveClass("motion-reduce:animate-none");
    const close = within(dialog).getByRole("button", { name: "Fechar" });
    expect(close).toHaveClass("focus-visible:ring-2");
    fireEvent.click(close);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
  });
});
