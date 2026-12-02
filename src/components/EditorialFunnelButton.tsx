import { forwardRef, type ButtonHTMLAttributes } from "react";

/**
 * Entrada contextual de triagem para páginas editoriais.
 * O HTML não contém link direto de WhatsApp; o buffer pré-hidratação e
 * o mesmo funil obrigatório preservam o CTA e a mensagem da página.
 */
type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  location: string;
  message: string;
};

export const EditorialFunnelButton = forwardRef<HTMLButtonElement, Props>(
  ({ location, message, onClick, children, ...props }, ref) => (
    <button
      {...props}
      ref={ref}
      type="button"
      data-wa-funnel="required"
      data-wa-source="whatsapp_cta"
      data-cta-location={location}
      data-wa-message={message}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        window.dispatchEvent(new CustomEvent("wa-funnel:open", {
          detail: { location, message, trigger: event.currentTarget },
        }));
      }}
    >
      {children}
    </button>
  ),
);
EditorialFunnelButton.displayName = "EditorialFunnelButton";
