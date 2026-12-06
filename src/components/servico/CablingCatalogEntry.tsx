import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/siteConfig";

const LOCAL_TITLE = "Instalação de cabeamento de rede";
const LOCATION = "servico_redes_cabeamento";

export function CablingCatalogEntry() {
  const [title, setTitle] = useState(LOCAL_TITLE);

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    let current = true;
    let requested = false;
    const observer = new IntersectionObserver((entries) => {
      if (!current || requested || !entries.some((entry) => entry.isIntersecting))
        return;
      requested = true;
      observer.disconnect();
      // Load the catalog only when the below-the-fold service entry is visible.
      void import("@/lib/cabling-catalog.functions")
        .then(({ getCablingCatalogEntry }) =>
          current ? getCablingCatalogEntry() : null,
        )
        .then((entry) => {
          if (current && entry) setTitle(entry.title);
        })
        .catch(() => {
          /* Local entry remains available; never delay triage. */
        });
    });
    observer.observe(section);
    return () => {
      current = false;
      observer.disconnect();
    };
  }, []);

  const message = `Olá! Preciso de atendimento para: ${title}.`;
  return (
    <section
      ref={sectionRef}
      aria-labelledby="cabling-service-title"
      className="rounded-xl border border-border p-5"
    >
      <h2 id="cabling-service-title" className="font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Informe os detalhes do local e revise o pedido antes de enviar.
      </p>
      <a
        className="mt-3 inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`}
        data-wa-funnel="required"
        data-wa-message={message}
        data-cta-location={LOCATION}
      >
        Iniciar triagem de cabeamento
      </a>
    </section>
  );
}
