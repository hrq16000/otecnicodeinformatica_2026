import type { MouseEvent } from "react";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { trackCTAClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useRouterState } from "@tanstack/react-router";
import { resolveCtaPageContext } from "@/lib/ctaPageContext";
import { whatsappLink } from "@/lib/whatsapp";

/**
 * Botão flutuante de WhatsApp.
 * - Visível em mobile, tablet e desktop.
 * - Com JavaScript, todo clique é interceptado e segue pelo funil obrigatório.
 * - O href contextual permanece apenas como fallback SSR/sem JavaScript.
 */
export const WhatsAppFloat = () => {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const message = `Olá! Quero iniciar a triagem de suporte técnico. Contexto: ${resolveCtaPageContext(pathname)}.`;
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    trackCTAClick("whatsapp", "float");
    // Confirmação imediata do toque (mobile): o usuário sabe que o clique funcionou.
    toast.success("Abrindo a triagem rápida do WhatsApp…", { duration: 2000 });
    window.dispatchEvent(
      new CustomEvent("wa-funnel:open", { detail: { location: "float", message } }),
    );
  };


  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      data-cta-location="float"
      data-wa-funnel="required"
      data-wa-message={message}
      data-testid="whatsapp-float"
      aria-label="Falar com técnico pelo WhatsApp"
      className={cn(
        // Rodada 3W — enquanto o banner de cookies está visível o botão sobe
        // (offset dinâmico via --consent-banner-h), respeitando a safe area.
        "wa-float-offset fixed right-4 z-[95] flex min-h-12 items-center gap-2 sm:right-6",
        "bg-[hsl(var(--whatsapp))] hover:bg-[hsl(var(--whatsapp-hover))] text-primary-foreground",
        "pl-4 pr-5 py-3 rounded-full",
        "shadow-[0_4px_20px_hsl(var(--whatsapp)/0.35)] hover:shadow-[0_8px_30px_hsl(var(--whatsapp)/0.5)]",
        "transition-all duration-300 group wa-pulse",
      )}
    >
      <MessageCircle className="h-6 w-6 transition-transform group-hover:rotate-12" />
      <span className="hidden whitespace-nowrap text-sm font-semibold sm:inline">Fale com Técnico</span>
    </a>
  );
};
