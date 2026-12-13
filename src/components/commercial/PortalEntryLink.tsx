import { forwardRef, useEffect, useState, type AnchorHTMLAttributes } from "react";
import { CONTACT_FALLBACK_URL } from "@/lib/siteConfig";
import { portalCta, type PortalEntryContext } from "./portalEntryContext";

/** A real neutral fallback link before hydration and without JS. The existing
 * editorial-ready contract buffers taps until the canonical modal is ready. */
export const PortalEntryLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & {
  entry: PortalEntryContext;
}>(({ entry, children, onClick, ...props }, ref) => {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <a
      {...props}
      {...portalCta(entry, CONTACT_FALLBACK_URL)}
      ref={ref}
      data-wa-editorial-ready={ready ? "1" : "0"}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("wa-funnel:open", {
          detail: { location: entry.ctaLocation, message: entry.message },
        }));
      }}
    >
      {children}
    </a>
  );
});
PortalEntryLink.displayName = "PortalEntryLink";
