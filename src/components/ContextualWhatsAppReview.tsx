import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { whatsappLink } from "@/lib/siteConfig";
import { trackCTAClick } from "@/lib/analytics";

type Props = {
  message: string;
  location: string;
  title: string;
  description: string;
};

/**
 * Revisão local para formulários que já constituem o funil específico da página.
 * O link ignora o funil técnico global somente após a confirmação explícita
 * da versão exata da mensagem apresentada.
 */
export function ContextualWhatsAppReview({ message, location, title, description }: Props) {
  const checkboxId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [confirmedMessage, setConfirmedMessage] = useState<string | null>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  const confirmed = confirmedMessage === message;

  return (
    <section
      role="region"
      aria-labelledby={`${checkboxId}-title`}
      className="mt-6 rounded-2xl border border-accent/30 bg-accent/5 p-4 sm:p-5"
    >
      <h4 ref={headingRef} tabIndex={-1} id={`${checkboxId}-title`} className="font-heading text-lg font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {title}
      </h4>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      <pre
        aria-label="Prévia da mensagem"
        className="mt-4 max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-background p-3 text-sm text-foreground"
      >
        {message}
      </pre>
      <div className="mt-4 flex items-start gap-3">
        <Checkbox
          id={checkboxId}
          checked={confirmed}
          onCheckedChange={(value) => setConfirmedMessage(value === true ? message : null)}
        />
        <label htmlFor={checkboxId} className="cursor-pointer text-sm leading-6 text-foreground">
          Li e revisei a prévia acima. Confirmo abrir o WhatsApp com estas informações.
        </label>
      </div>
      <Button asChild size="lg" className="mt-4">
        <a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          data-cta-location={location}
          data-wa-funnel="reviewed-exception"
          data-wa-message={message}
          data-funnel-skip="1"
          aria-disabled={!confirmed}
          className={!confirmed ? "pointer-events-none opacity-50" : ""}
          onClick={(event) => {
            if (!confirmed) {
              event.preventDefault();
              return;
            }
            trackCTAClick("whatsapp", location);
          }}
        >
          Confirmar e abrir WhatsApp
        </a>
      </Button>
      <p className="sr-only" aria-live="polite">
        {confirmed
          ? "Confirmação registrada. O WhatsApp pode ser aberto."
          : "Revise a mensagem e confirme antes de abrir o WhatsApp."}
      </p>
    </section>
  );
}

export default ContextualWhatsAppReview;
