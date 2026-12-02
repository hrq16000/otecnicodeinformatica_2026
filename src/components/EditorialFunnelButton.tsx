import { forwardRef, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { whatsappLink } from "@/lib/siteConfig";
import { contextualCtaHref } from "@/components/funnel/contextualCtaLink";

/**
 * Fallback contextual no SSR; após hidratação, até o menu de contexto e a
 * abertura em nova aba levam à triagem, nunca diretamente ao WhatsApp.
 */
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  location: string;
  message: string;
  ssrHref?: string;
};

export const EditorialFunnelButton = forwardRef<HTMLAnchorElement, Props>(
  ({ location, message, ssrHref, onClick, onAuxClick, children, target, rel, ...props }, ref) => {
    const [hydrated, setHydrated] = useState(false);
    useEffect(() => setHydrated(true), []);
    const open = (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      window.dispatchEvent(new CustomEvent("wa-funnel:open", {
        detail: { location, message, trigger: event.currentTarget },
      }));
    };
    return (
      <a
        {...props}
        ref={ref}
        href={hydrated ? contextualCtaHref(location) : ssrHref || whatsappLink(message)}
        target={hydrated ? undefined : target || "_blank"}
        rel={rel || "noopener noreferrer"}
        data-wa-funnel="required"
        data-wa-source="whatsapp_cta"
        data-cta-location={location}
        data-wa-message={message}
        onClick={(event) => {
          onClick?.(event);
          open(event);
        }}
        onAuxClick={(event) => {
          onAuxClick?.(event);
          if (event.button === 1) open(event);
        }}
      >
        {children}
      </a>
    );
  },
);
EditorialFunnelButton.displayName = "EditorialFunnelButton";
