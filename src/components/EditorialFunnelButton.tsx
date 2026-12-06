import { forwardRef, useEffect, useState, type ButtonHTMLAttributes } from "react";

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
  ({ location, message, onClick, children, ...props }, ref) => {
    // A raiz pode hidratar antes de uma rota lazy: o buffer continua
    // responsável pelo CTA até o handler local estar realmente instalado.
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    return (
      <button
        {...props}
        ref={ref}
        type="button"
        data-wa-funnel="required"
        data-wa-source="whatsapp_cta"
        data-wa-editorial-ready={ready ? "1" : "0"}
        data-cta-location={location}
        data-wa-message={message}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          window.dispatchEvent(new CustomEvent("wa-funnel:open", {
            detail: { location, message },
          }));
        }}
      >
        {children}
      </button>
    );
  },
);
EditorialFunnelButton.displayName = "EditorialFunnelButton";
