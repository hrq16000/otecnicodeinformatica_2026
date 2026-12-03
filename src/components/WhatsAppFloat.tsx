import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { hasBlockingOverlay } from "@/components/WhatsAppFunnelOnDemand";

/** Só inclui contexto público conhecido pelo roteador, nunca query/hash ou
 * um caminho arbitrário informado em uma rota inexistente. */
function contextualMessage(publicPath?: string, recovering = false) {
  if (recovering) return "Olá! Preciso de orientação técnica após encontrar uma página indisponível.";
  if (publicPath === "/") return "Olá! Gostaria de iniciar uma triagem técnica pela página inicial.";
  if (publicPath === "/oferta-suporte-curitiba") {
    return "Olá! Gostaria de avaliar as opções de suporte em Curitiba e região.";
  }
  if (publicPath === "/empresas") return "Olá! Gostaria de avaliar atendimento técnico para uma empresa.";
  if (publicPath) {
    const label = publicPath.split("/").filter(Boolean).join(" · ").replace(/-/g, " ");
    return `Olá! Gostaria de orientação técnica sobre: ${label}.`;
  }
  return "Olá! Gostaria de iniciar uma triagem técnica.";
}

export const WhatsAppFloat = ({
  publicPath,
  recovering = false,
}: { publicPath?: string; recovering?: boolean }) => {
  const [blocked, setBlocked] = useState(false);
  const message = contextualMessage(publicPath, recovering);

  useEffect(() => {
    const update = () => setBlocked(hasBlockingOverlay());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-state", "data-triage-open", "data-f4-funnel-pending", "aria-modal", "open"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <a
      href="/contato"
      onClick={(event) => {
        event.preventDefault();
        if (hasBlockingOverlay()) return;
        event.currentTarget.focus({ preventScroll: true });
        window.dispatchEvent(new CustomEvent("wa-funnel:open", {
          detail: { location: "float", message },
        }));
      }}
      data-cta-location="float"
      data-wa-funnel="required"
      data-wa-message={message}
      data-testid="whatsapp-float"
      aria-label="Iniciar atendimento técnico"
      hidden={blocked}
      className={cn(
        "wa-float-offset fixed right-4 z-[95] min-h-12 items-center gap-2 sm:right-6",
        blocked ? "hidden" : "flex",
        "bg-[hsl(var(--whatsapp))] hover:bg-[hsl(var(--whatsapp-hover))] text-primary-foreground",
        "pl-4 pr-5 py-3 rounded-full",
        "shadow-[0_4px_20px_hsl(var(--whatsapp)/0.35)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
      )}
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
      <span className="hidden whitespace-nowrap text-sm font-semibold sm:inline">Fale com Técnico</span>
    </a>
  );
};
