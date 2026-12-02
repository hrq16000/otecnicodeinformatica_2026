import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditorialFunnelButton } from "./EditorialFunnelButton";
import { contextualCtaHref, contextualCtaId } from "./funnel/contextualCtaLink";
import { SocialProofProvider } from "./social-proof/SocialProofProvider";
import { ExitIntentPopup } from "./social-proof/ExitIntentPopup";

vi.mock("@/lib/siteConfig", () => ({
  whatsappLink: (msg: string) => "https://wa.me/5500000000000?text=" + encodeURIComponent(msg),
}));

afterEach(cleanup);

describe("CTA contextual — hidratação e intenção", () => {
  const props = { location: "oferta_suporte_curitiba_remoto", message: "Consultar suporte remoto" };
  it("preserva apenas o fallback direto no HTML SSR", () => {
    const html = renderToString(<EditorialFunnelButton {...props}>Consultar</EditorialFunnelButton>);
    expect(html).toContain("https://wa.me/");
    expect(html).toContain('data-cta-location="oferta_suporte_curitiba_remoto"');
  });
  it("na interface hidratada não oferece saída direta e preserva a intenção em cliques", () => {
    const open = vi.fn();
    window.addEventListener("wa-funnel:open", open);
    try {
      render(<EditorialFunnelButton {...props}>Consultar</EditorialFunnelButton>);
      const link = screen.getByRole("link", { name: "Consultar" });
      expect(link).toHaveAttribute("href", "#triagem-cta=" + props.location);
      expect(link).not.toHaveAttribute("target");
      fireEvent.click(link);
      fireEvent(link, new MouseEvent("auxclick", { button: 1, bubbles: true, cancelable: true }));
      expect(open).toHaveBeenCalledTimes(2);
      expect(open.mock.calls[0][0].detail).toEqual({ ...props, trigger: link });
    } finally {
      window.removeEventListener("wa-funnel:open", open);
    }
  });
  it("só aceita identificador de CTA, não parâmetros arbitrários", () => {
    expect(contextualCtaId(contextualCtaHref("blog/reparar-pc"))).toBe("blog/reparar-pc");
    expect(contextualCtaId("#triagem-cta=%E0%A4%A")).toBeUndefined();
    expect(contextualCtaId("#triagem-cta=email%40example.test")).toBeUndefined();
    expect(contextualCtaHref("email@example.test")).toBe("#triagem");
  });
  it("não arma pop-ups, escassez ou ofertas sem fonte verificável", () => {
    const { container } = render(<><SocialProofProvider /><ExitIntentPopup /></>);
    fireEvent.mouseLeave(document, { clientY: 0 });
    fireEvent(document, new Event("visibilitychange"));
    expect(container).toBeEmptyDOMElement();
  });
});
