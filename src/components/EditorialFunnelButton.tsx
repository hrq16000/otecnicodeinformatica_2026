import { forwardRef, type AnchorHTMLAttributes } from "react";
import { whatsappLink } from "@/lib/siteConfig";

/**
 * Entrada contextual de triagem para páginas editoriais.
 * O href mantém o fallback SSR/sem JavaScript; com JavaScript, o listener
 * intercepta a navegação e encaminha a intenção ao funil obrigatório.
 */
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  location: string;
  message: string;
};

export const EditorialFunnelButton = forwardRef<HTMLAnchorElement, Props>(
  ({ location, message, onClick, children, target, rel, ...props }, ref) => (
    <a
      {...props}
      ref={ref}
      href={whatsappLink(message)}
      target={target || "_blank"}
      rel={rel || "noopener noreferrer"}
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
    </a>
  ),
);
EditorialFunnelButton.displayName = "EditorialFunnelButton";
