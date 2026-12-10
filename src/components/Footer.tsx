import { siteConfig, whatsappLink, BRAND_LOGO_PATH } from "@/lib/siteConfig";
import { brandConfig } from "@/lib/config";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";
import { useMemo } from "react";
import { EditorialFunnelButton } from "@/components/EditorialFunnelButton";

const trackFooterWhatsApp = (location: string) =>
  import("@/lib/analytics").then(({ trackCTAClick }) => trackCTAClick("whatsapp", location));

// Download do mídia kit medido separadamente do CTA principal da /anuncie.
const trackFileDownload = (fileName: string, location: string) =>
  import("@/lib/analytics").then((m) => m.trackFileDownload(fileName, location));

const linkClass = "inline-block rounded-sm py-0.5 text-sm leading-relaxed text-white/85 transition-colors duration-150 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none";

const columns: Array<{ title: string; links: Array<{ label: string; to: string }> }> = [
  {
    title: "Serviços",
    links: [
      { label: "Todos os serviços", to: "/servicos" },
      { label: "Formatação", to: "/servicos/formatacao" },
      { label: "Manutenção de notebook", to: "/servicos/manutencao-de-notebook" },
      { label: "Upgrade SSD/RAM", to: "/servicos/upgrade-ssd-ram" },
      { label: "Remoção de vírus", to: "/servicos/remocao-de-virus" },
      { label: "Recuperação de dados", to: "/servicos/recuperacao-de-dados" },
      { label: "Redes e Wi-Fi", to: "/servicos/redes-e-wifi" },
    ],
  },
  {
    title: "Problemas e profissionais",
    links: [
      { label: "Todos os problemas", to: "/problemas" },
      { label: "Computador lento", to: "/problemas/computador-lento" },
      { label: "Tela azul", to: "/problemas/tela-azul" },
      { label: "Wi-Fi instável", to: "/problemas/wifi-instavel" },
      { label: "Profissionais", to: "/profissionais" },
      { label: "Cadastrar profissional", to: "/profissionais/cadastro" },
    ],
  },
  {
    title: "Atendimento",
    links: [
      { label: "Como funciona", to: "/como-funciona" },
      { label: "Preços e políticas", to: "/precos-e-politicas" },
      { label: "Suporte empresarial", to: "/servicos/suporte-tecnico-empresarial" },
      { label: "Atendimento a domicílio", to: "/atendimento-domicilio" },
      { label: "Atendimento remoto", to: "/atendimento-remoto" },
      { label: "Oferta de suporte Curitiba e RMC", to: "/oferta-suporte-curitiba" },
      { label: "Oferta de suporte em todo o Brasil", to: "/oferta-suporte-brasil" },
      { label: "Diagnóstico técnico", to: "/diagnostico-tecnico" },
      { label: "Equipamentos atendidos", to: "/equipamentos-atendidos" },
      { label: "Coleta e entrega", to: "/coleta-e-entrega" },
      { label: "FAQ", to: "/faq" },
    ],
  },
  {
    title: "Regiões",
    links: [
      { label: "Áreas atendidas", to: "/areas-atendidas" },
      { label: "Bairros atendidos", to: "/bairros" },
      { label: "Curitiba", to: "/tecnico-informatica-curitiba" },
      { label: "São José dos Pinhais", to: "/tecnico-informatica-sao-jose-pinhais" },
      { label: "Pinhais", to: "/tecnico-informatica-pinhais" },
      { label: "Colombo", to: "/tecnico-informatica-colombo" },
      { label: "Araucária", to: "/tecnico-informatica-araucaria" },
      { label: "Campo Largo", to: "/tecnico-informatica-campo-largo" },
    ],
  },
  {
    title: "Institucional",
    links: [
      { label: "Sobre", to: "/sobre" },
      { label: "Responsabilidade técnica", to: "/gestor-responsavel" },
      { label: "Contato", to: "/contato" },
      { label: "Status da ordem de serviço", to: "/status-da-ordem-de-servico" },
      { label: "Depoimentos", to: "/depoimentos" },
      { label: "Como avaliar", to: "/como-avaliar" },
      { label: "Termos e condições", to: "/termos-e-condicoes" },
      { label: "Política de privacidade", to: "/politica-de-privacidade" },
      { label: "Política de cookies e anúncios", to: "/politica-de-cookies-e-anuncios" },
      { label: "Status de anúncios", to: "/status-de-anuncios" },
      { label: "Anuncie / patrocine", to: "/anuncie" },
    ],
  },
];

export const Footer = ({ editorialContext }: { editorialContext?: string } = {}) => {
  const currentYear = new Date().getFullYear();

  // JSON-LD LocalBusiness — sem aggregateRating/review inventado. Telefone só aqui e em wa.me.
  const localBusinessSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": ["LocalBusiness"],
      "@id": `${siteConfig.baseUrl}/#localbusiness`,
      parentOrganization: { "@id": `${siteConfig.baseUrl}/#organization` },
      name: siteConfig.brandName,
      ...(siteConfig.legalName ? { legalName: siteConfig.legalName } : {}),
      foundingDate: siteConfig.foundedYear,
      description: siteConfig.defaultDescription,
      image: `${siteConfig.baseUrl}${BRAND_LOGO_PATH}`,
      logo: `${siteConfig.baseUrl}${BRAND_LOGO_PATH}`,
      url: siteConfig.baseUrl,
      telephone: siteConfig.phoneE164,
      priceRange: "$$",
      currenciesAccepted: "BRL",
      paymentAccepted: "Cash, Credit Card, Debit Card, PIX",
      address: {
        "@type": "PostalAddress",
        addressLocality: siteConfig.primaryCity,
        addressRegion: siteConfig.region,
        addressCountry: siteConfig.country,
      },
      ...(siteConfig.geo
        ? { geo: { "@type": "GeoCoordinates", latitude: siteConfig.geo.lat, longitude: siteConfig.geo.lng } }
        : {}),
      areaServed: siteConfig.serviceArea
        .filter((c) => c !== "Região Metropolitana de Curitiba")
        .map((c) => ({ "@type": "City", name: c, containedInPlace: { "@type": "State", name: "Paraná" } })),
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: siteConfig.phoneE164,
          contactType: "customer support",
          areaServed: "BR",
          availableLanguage: ["Portuguese", "pt-BR"],
          ...(siteConfig.whatsappConfigured ? { url: whatsappLink() } : {}),
        },
      ],
      ...(siteConfig.sameAs.length ? { sameAs: siteConfig.sameAs } : {}),
    }),
    []
  );

  // LocalBusiness institucional: slot global, cedido a schemas de rota mais específicos.
  useJsonLdSlot(SCHEMA_SLOTS.localBusiness, localBusinessSchema, SLOT_PRIORITY.global);
  // Organization/WebSite vivem em <InstitutionalJsonLd /> na raiz do app,
  // garantindo a entidade única mesmo em rotas sem rodapé.

  return (
    <footer className="bg-[hsl(var(--hero-bg))] text-white">
      <div className="container mx-auto py-12 md:py-16">
        <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.35fr_repeat(5,minmax(0,1fr))]">
          <div className="space-y-4">
            <div className="inline-flex w-fit rounded-md bg-white/95 px-2 py-1">
              <img alt={brandConfig.logoAlt} className="h-auto max-h-12 w-auto max-w-[190px] object-contain" src={brandConfig.logo} width="200" height="45" loading="lazy" decoding="async" />
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-white/80">
              {brandConfig.brandName} — assistência técnica em informática para notebooks,
              computadores, redes e suporte empresarial em {siteConfig.primaryCity},
              São José dos Pinhais e Região Metropolitana.
            </p>
            <EditorialFunnelButton
              location="footer_primary"
              message={editorialContext
                ? `Olá! Quero iniciar atendimento técnico. Contexto: ${editorialContext}.`
                : "Olá! Quero iniciar atendimento técnico pela página que estou consultando."}
              onClick={() => trackFooterWhatsApp("footer_primary")}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-bold text-accent-foreground transition-[background-color,box-shadow] duration-150 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
            >
              Iniciar atendimento
            </EditorialFunnelButton>
            <nav aria-label="Redes sociais oficiais">
              <h3 className="text-sm font-bold text-white">Siga a OTI</h3>
              <ul className="flex flex-wrap gap-x-4">
                {siteConfig.socialProfiles.map(({ label, url }) => (
                  <li key={url}>
                    <a
                      href={url}
                      className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-white/85 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="mb-3 text-sm font-bold text-white">{col.title}</h3>
              <ul className="space-y-2">
                {col.links.map((l) => {
                  const isPdf = l.to.endsWith(".pdf");
                  return (
                    <li key={l.to}>
                      <a
                        href={l.to}
                        className={linkClass}
                        {...(isPdf
                          ? {
                              target: "_blank",
                              rel: "noopener",
                              "data-cta-location": "footer_midia_kit_pdf",
                              onClick: () =>
                                trackFileDownload(l.to.replace(/^\//, ""), "footer_midia_kit_pdf"),
                            }
                          : {})}
                      >
                        {l.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} {siteConfig.brandName} — {siteConfig.primaryCity}, {siteConfig.region}. Todos os direitos reservados.</p>
          {siteConfig.serviceArea.length ? (
            <p>{siteConfig.serviceArea.filter((c) => c !== "Região Metropolitana de Curitiba").join(" · ")}</p>
          ) : null}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
