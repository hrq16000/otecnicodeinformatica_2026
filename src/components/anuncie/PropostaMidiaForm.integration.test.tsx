import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PropostaMidiaForm } from "./PropostaMidiaForm";

const track = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", () => ({ trackCTAClick: track }));
vi.mock("@/lib/siteConfig", () => ({
  whatsappLink: (msg: string) => "https://wa.me/5500000000000?text=" + encodeURIComponent(msg),
}));
afterEach(cleanup);

describe("Proposta de mídia — captura e revisão", () => {
  it("não presume segmento/formato e não abre WhatsApp antes da confirmação", () => {
    render(<PropostaMidiaForm />);
    const field = screen.getByLabelText(/Empresa ou marca/i);
    expect(screen.getByLabelText("Segmento")).toHaveValue("");
    expect(screen.getByLabelText("Tipo de anúncio")).toHaveValue("");
    fireEvent.change(field, { target: { value: "Empresa de teste QA" } });
    fireEvent.click(screen.getByRole("button", { name: "Revisar proposta de mídia" }));
    const final = screen.getByRole("link", { name: "Confirmar e abrir WhatsApp" });
    expect(final).not.toHaveAttribute("href");
    expect(screen.getByLabelText("Prévia da mensagem")).toHaveTextContent("Empresa de teste QA");
    expect(track).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(final).toHaveAttribute("href");
    // Editing invalidates the old review, with form values preserved.
    fireEvent.change(field, { target: { value: "Empresa de teste revisada" } });
    expect(screen.queryByRole("link", { name: "Confirmar e abrir WhatsApp" })).not.toBeInTheDocument();
    expect(field).toHaveValue("Empresa de teste revisada");
    fireEvent.click(screen.getByRole("button", { name: "Revisar proposta de mídia" }));
    expect(screen.getByRole("link", { name: "Confirmar e abrir WhatsApp" })).not.toHaveAttribute("href");
  });
});
