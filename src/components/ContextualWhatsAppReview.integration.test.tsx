import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ContextualWhatsAppReview } from "./ContextualWhatsAppReview";

const track = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics", () => ({ trackCTAClick: track }));

describe("ContextualWhatsAppReview — contrato de saída local", () => {
  beforeEach(() => {
    sessionStorage.clear();
    track.mockClear();
  });
  afterEach(cleanup);

  const props = {
    message: "Intenção QA: suporte remoto",
    location: "home_triagem_whatsapp",
    title: "Revisar dados",
    description: "Confirme a mensagem",
    buildHref: (message: string) => `https://wa.me/5500000000000?text=${encodeURIComponent(message)}&utm_medium=interno`,
  };

  it("não expõe href acionável nem mede conversão antes de confirmar", () => {
    const onConfirmed = vi.fn();
    render(<ContextualWhatsAppReview {...props} onConfirmed={onConfirmed} />);
    const link = screen.getByRole("link", { name: /Confirmar e abrir WhatsApp/i });
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    fireEvent.click(link);
    expect(track).not.toHaveBeenCalled();
    expect(onConfirmed).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(link).toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "false");
    expect(link).toHaveAttribute("data-funnel-skip", "1");
    expect(link).toHaveAttribute("data-wa-funnel", "reviewed-exception");
    fireEvent.click(link);
    expect(track).toHaveBeenCalledWith("whatsapp", props.location);
    expect(onConfirmed).toHaveBeenCalledTimes(1);
  });

  it("não rouba o foco de um campo quando a revisão surge durante o preenchimento", () => {
    const { rerender } = render(<input aria-label="Cidade" />);
    const field = screen.getByRole("textbox", { name: "Cidade" });
    field.focus();
    rerender(<><input aria-label="Cidade" /><ContextualWhatsAppReview {...props} focusOnMount={false} /></>);
    expect(screen.getByRole("textbox", { name: "Cidade" })).toHaveFocus();
  });

  it("preserva atribuição permitida e remove a confirmação quando o conteúdo muda ou retorna", () => {
    sessionStorage.setItem("utm_payload_v1", JSON.stringify({
      utm_source: "qa",
      utm_medium: "cpc",
      utm_campaign: "f2_revisao",
      utm_content: "home_card",
      gclid: "QA-abc123",
      email: "fixture@example.test",
    }));
    const { rerender } = render(<ContextualWhatsAppReview {...props} />);
    fireEvent.click(screen.getByRole("checkbox"));
    const link = screen.getByRole("link", { name: /Confirmar e abrir WhatsApp/i });
    const url = new URL(link.getAttribute("href")!);
    expect(url.searchParams.get("text")).toBe(props.message);
    expect(url.searchParams.get("utm_medium")).toBe("cpc");
    expect(url.searchParams.get("utm_content")).toBe("home_card");
    expect(url.searchParams.get("utm_campaign")).toBe("f2_revisao");
    expect(url.searchParams.get("gclid")).toBe("QA-abc123");
    expect(url.searchParams.has("email")).toBe(false);
    rerender(<ContextualWhatsAppReview {...props} message="Intenção QA: visita" />);
    expect(link).not.toHaveAttribute("href");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    rerender(<ContextualWhatsAppReview {...props} />);
    expect(link).not.toHaveAttribute("href");
  });
  it("não libera saída não autorizada mesmo após confirmar", () => {
    render(<ContextualWhatsAppReview {...props} buildHref={() => "https://example.test/redirect"} />);
    fireEvent.click(screen.getByRole("checkbox"));
    const link = screen.getByRole("link", { name: /Confirmar e abrir WhatsApp/i });
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("indisponível");
    fireEvent.click(link);
    expect(track).not.toHaveBeenCalled();
  });

});
