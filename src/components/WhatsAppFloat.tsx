import { MessageCircle } from "lucide-react";
import { useOverlayObstructed } from "@/components/ConsentBanner";
import { cn } from "@/lib/utils";
import { hasBlockingOverlay } from "@/components/WhatsAppFunnelOnDemand";

/** Só inclui contexto público conhecido pelo roteador, nunca query/hash ou
 * um caminho arbitrário informado em uma rota inexistente. */
function contextualMessage(publicPath?: string, recovering = false) {
  if (recovering)
    return "Olá! Preciso de orientação técnica após encontrar uma página indisponível.";
  if (publicPath === "/servicos/limpeza-interna-notebook") return "Quero limpeza interna de notebook com troca de pasta térmica no meu endereço.";
  if (publicPath === "/servicos/limpeza-interna-computador") return "Quero consultar a limpeza interna de computador no meu endereço. Preciso confirmar o tipo de PC.";
  if (publicPath === "/")
    return "Olá! Gostaria de iniciar uma triagem técnica pela página inicial.";
  if (publicPath === "/oferta-suporte-curitiba") {
    return "Olá! Gostaria de avaliar as opções de suporte em Curitiba e região.";
  }
  if (publicPath === "/oferta-suporte-brasil") {
    return "Olá! Gostaria de consultar visita técnica de informática com um profissional local na minha cidade (oferta de suporte Brasil).";
  }
  if (publicPath === "/empresas")
    return "Olá! Gostaria de avaliar atendimento técnico para uma empresa.";
  if (publicPath) {
    const label = publicPath
      .split("/")
      .filter(Boolean)
      .join(" · ")
      .replace(/-/g, " ");
    return `Olá! Gostaria de orientação técnica sobre: ${label}.`;
  }
  return "Olá! Gostaria de iniciar uma triagem técnica.";
}

export const WhatsAppFloat = ({
  publicPath,
  recovering = false,
}: {
  publicPath?: string;
  recovering?: boolean;
}) => {
  const blocked = useOverlayObstructed();
  const isHome = publicPath === "/" && !recovering;
  const message = contextualMessage(publicPath, recovering);

  const FloatElement = isHome ? "button" : "a";

  return (
    <FloatElement
      {...(isHome ? { type: "button" as const } : { href: "/contato" })}
      onClick={(event) => {
        event.preventDefault();
        if (blocked || hasBlockingOverlay()) return;
        event.currentTarget.focus({ preventScroll: true });
        window.dispatchEvent(
          new CustomEvent("wa-funnel:open", {
            detail: { location: "float", message },
          }),
        );
      }}
      data-cta-location="float"
      data-wa-funnel="required"
      data-wa-message={message}
      data-testid="whatsapp-float"
      aria-label="Iniciar atendimento técnico"
      hidden={blocked}
      aria-hidden={blocked || undefined}
      style={
        isHome
          ? {
              bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
              transform: "none", // Home: coluna própria, sem subir por cima da triagem.
            }
          : undefined
      }
      className={cn(
        "wa-float-offset fixed min-h-12 items-center justify-center gap-2",
        isHome
          ? "right-3 z-40 h-12 w-12 sm:right-6 sm:w-auto"
          : "wa-float-action right-4 z-[95] sm:right-6",
        blocked ? "hidden" : "flex",
        "bg-[hsl(var(--whatsapp))] hover:bg-[hsl(var(--whatsapp-hover))] text-white",
        isHome ? "rounded-full p-0 sm:px-4" : "rounded-full pl-4 pr-5 py-3",
        isHome ? "shadow-md" : "shadow-[0_4px_20px_hsl(var(--whatsapp)/0.35)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
      )}
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
      <span className="hidden whitespace-nowrap text-sm font-semibold sm:inline">
        Fale com Técnico
      </span>
    </FloatElement>
  );
};
