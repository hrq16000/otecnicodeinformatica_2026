// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RedeETriagemSection } from "./RedeETriagemSection";

const bridge = vi.hoisted(() => vi.fn(() => "https://wa.me/test-only"));
vi.mock("@/lib/config/eutBridge", () => ({ abrirTriagemWhatsApp: bridge }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Encaminhamento explícito à rede", () => {
  it("apresenta revisão local, não abre o destino ao submeter, invalida revisão ao editar", () => {
    render(<RedeETriagemSection />);
    const choose = screen.getByRole("button", { name: "Escolher encaminhamento à rede e preencher formulário" });
    expect(choose).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Revisar pedido para a rede" })).toBeNull();
    fireEvent.click(choose);
    expect(choose).toHaveAttribute("aria-expanded", "true");
    fireEvent.change(screen.getByLabelText(/Seu nome/), { target: { value: "Pessoa QA" } });
    fireEvent.change(screen.getByLabelText(/^Cidade/), { target: { value: "Curitiba" } });
    fireEvent.change(screen.getByLabelText(/^Equipamento/), { target: { value: "Notebook" } });
    fireEvent.change(screen.getByLabelText(/O que está acontecendo/), { target: { value: "Teste local de tela" } });
    const review = screen.getByRole("button", { name: "Revisar pedido para a rede" });
    fireEvent.submit(review.closest("form")!);
    const heading = screen.getByRole("heading", { name: "Revise o encaminhamento à rede" });
    expect(document.activeElement).toBe(heading);
    expect(screen.getByText(/Nome: Pessoa QA/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Confirmar e abrir WhatsApp da rede" })).toBeTruthy();
    expect(bridge).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/Seu nome/), { target: { value: "Pessoa QA editada" } });
    expect(screen.queryByRole("button", { name: "Confirmar e abrir WhatsApp da rede" })).toBeNull();
    expect(bridge).not.toHaveBeenCalled();
  });
});
