import { useEffect, useId, useRef, useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";

const presetMessages = [
  {
    label: "Visita técnica presencial",
    message: "Olá! Quero solicitar uma visita técnica presencial. Preciso confirmar a modalidade e informar os detalhes do atendimento."
  },
  {
    label: "Diagnóstico com coleta",
    message: "Olá! Quero verificar a possibilidade de diagnóstico com coleta e entrega para meu equipamento."
  },
  {
    label: "Suporte remoto",
    message: "Olá! Quero verificar se meu problema pode ser resolvido por suporte remoto."
  },
  {
    label: "Valor do atendimento geral",
    message: "Olá! Quero solicitar uma avaliação técnica e explicar o serviço de que preciso."
  }
];

export const WhatsAppChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const panelId = useId();
  const titleId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 5000); // Show after 5 seconds

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isOpen) closeRef.current?.focus();
  }, [isOpen]);

  const closePanel = () => {
    setIsOpen(false);
    toggleRef.current?.focus();
  };

  const handleMessageClick = (message: string, location: string) => {
    trackCTAClick("whatsapp", location);
    // Route through the global funnel so the 3-4 questions modal always shows
    window.dispatchEvent(
      new CustomEvent("wa-funnel:open", { detail: { location, message } })
    );
    setIsOpen(false);
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Chat Widget */}
      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={titleId}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              closePanel();
            }
          }}
          className="fixed bottom-24 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-xl border border-border bg-background shadow-2xl sm:right-6 motion-safe:animate-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-200"
        >
          {/* Header */}
          <div className="bg-whatsapp p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="w-10 h-10 shrink-0 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p id={titleId} className="font-semibold">O Técnico de Informática</p>
                  <p className="text-sm text-white">Escolha o tipo de atendimento</p>
                </div>
              </div>
              <button
                ref={closeRef}
                type="button"
                aria-label="Fechar chat"
                onClick={closePanel}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-white hover:bg-black/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white motion-safe:transition-colors motion-safe:duration-150"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-4">
            <p className="text-sm text-muted-foreground mb-4">
              Selecione uma opção para iniciar a conversa:
            </p>
            <div className="space-y-2">
              {presetMessages.map((item, index) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleMessageClick(item.message, `chat_widget_${index + 1}`)}
                  data-cta-location={`chat_widget_${index + 1}`}
                  data-wa-funnel="required"
                  data-wa-message={item.message}
                  className="group min-h-11 w-full rounded-lg bg-secondary p-3 text-left hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-safe:transition-colors motion-safe:duration-150"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {item.label}
                    </span>
                    <Send className="h-4 w-4 shrink-0 text-accent motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="p-3 bg-secondary/50 border-t border-border">
            <p className="text-xs text-center text-muted-foreground">
              Revise sua triagem antes de continuar ao WhatsApp.
            </p>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        ref={toggleRef}
        type="button"
        onClick={() => (isOpen ? closePanel() : setIsOpen(true))}
        className="fixed bottom-6 right-4 z-50 rounded-full bg-whatsapp p-4 text-white shadow-lg hover:bg-whatsapp-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:right-6 motion-safe:transition-colors motion-safe:duration-150"
        aria-label={isOpen ? "Fechar chat WhatsApp" : "Abrir chat WhatsApp"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
      >
        {isOpen ? (
          <X className="h-7 w-7" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-7 w-7" aria-hidden="true" />
        )}
      </button>
    </>
  );
};
