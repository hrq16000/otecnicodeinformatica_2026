import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { utmsFromSearch, type UtmPayload } from "@/lib/trackingPrivacy";
import { captureUtmsFromUrl } from "@/lib/utmCapture";
import { ALEM_DA_INFORMATICA } from "@/lib/homeContextos";
import { HOME_PHOTOGRAPHY } from "./homePhotography";
import "./home-services.css";

type ShowcaseLink = {
  href: string;
  label: string;
  location: string;
  analyticsLocation?: string;
};

type ShowcaseService = {
  id: string;
  title: string;
  description: string;
  photo: {
    src: string;
    desktopCard: string;
    alt: string;
    width: number;
    height: number;
  };
  links: readonly ShowcaseLink[];
};

// Curadoria exclusiva da Home; os arquivos de blog, serviços e LPs permanecem intactos.
const services: readonly ShowcaseService[] = [
  {
    id: "computadores",
    title: "Computadores e notebooks",
    description:
      "Diagnóstico de falhas, lentidão, aquecimento, energia e componentes.",
    photo: HOME_PHOTOGRAPHY.computadores,
    links: [
      {
        href: "/servicos/manutencao-de-computador",
        label: "Computadores",
        location: "svc_pc",
        analyticsLocation: "contexto_computadores",
      },
      {
        href: "/servicos/manutencao-de-notebook",
        label: "Notebooks",
        location: "svc_notebook",
      },
    ],
  },
  {
    id: "sistemas",
    title: "Formatação e sistemas",
    description:
      "Reinstalação do sistema, drivers, programas e preservação de arquivos quando possível.",
    photo: HOME_PHOTOGRAPHY.sistemas,
    links: [
      {
        href: "/servicos/formatacao",
        label: "Ver formatação e sistemas",
        location: "svc_formatacao",
        analyticsLocation: "contexto_sistemas",
      },
    ],
  },
  {
    id: "upgrade",
    title: "SSD, memória e upgrades",
    description:
      "Melhore o desempenho com armazenamento e memória compatíveis com seu equipamento.",
    photo: HOME_PHOTOGRAPHY.upgrade,
    links: [
      {
        href: "/servicos/upgrade-ssd-ram",
        label: "Ver opções de upgrade",
        location: "svc_upgrade",
      },
    ],
  },
  {
    id: "montagem",
    title: "Montagem de PCs",
    description:
      "Configuração convencional ou gamer conforme o uso, as peças e a compatibilidade.",
    photo: HOME_PHOTOGRAPHY.montagem,
    // A política canônica em main ainda não define preços de montagem por tipo.
    // A F5 poderá consumir a fachada comercial quando essa regra for aprovada.
    links: [
      {
        href: "/servicos/montagem-de-pc",
        label: "PC convencional",
        location: "svc_montagem",
      },
      {
        href: "/servicos/pc-gamer",
        label: "PC gamer",
        location: "contexto_pc_gamer",
      },
    ],
  },
  {
    id: "dados",
    title: "Recuperação de dados e backup",
    description:
      "Avaliação da mídia e tentativa de recuperação de arquivos, sem promessa de resultado.",
    photo: HOME_PHOTOGRAPHY.dados,
    links: [
      {
        href: "/servicos/recuperacao-de-dados",
        label: "Entender a recuperação",
        location: "svc_dados",
        analyticsLocation: "contexto_dados",
      },
    ],
  },
  {
    id: "redes",
    title: "Redes e suporte empresarial",
    description:
      "Wi-Fi, cabeamento, estações de trabalho e suporte técnico para a operação.",
    photo: HOME_PHOTOGRAPHY.redes,
    links: [
      {
        href: "/servicos/redes-e-wifi",
        label: "Redes e Wi-Fi",
        location: "contexto_redes",
      },
      {
        href: "/servicos/suporte-tecnico-empresarial",
        label: "Suporte empresarial",
        location: "svc_empresa",
        analyticsLocation: "contexto_empresas",
      },
    ],
  },
];

// A F5 pode reutilizar estes destinos para não repetir a vitrine na lista
// de serviços de HomeSections. A navegação e as rotas existentes são mantidas.
export const HOME_SERVICES_SHOWCASE_ROUTES: readonly string[] =
  services.flatMap((service) => service.links.map((link) => link.href));

type OtherSpecialty = {
  label: string;
  href: string;
  analyticsLocation?: string;
};

const otherSpecialties: OtherSpecialty[] = [
  ...ALEM_DA_INFORMATICA,
  { label: "Equipamentos de áudio", href: "/conserto-som-curitiba" },
  {
    label: "Segurança eletrônica (OTI × PROJECTT)",
    href: "/seguranca-eletronica",
    analyticsLocation: "home_projectt_security_campaign",
  },
];

// O evento GA4 permanece home_navegacao; location identifica apenas o link.
function trackHomeNavigation(location: string) {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "home_navegacao", {
    event_category: "engagement",
    click_location: location,
    page_path: window.location.pathname,
  });
}

/** Vitrine SSR independente. A F5 substitui ContextosBento no ponto de composição. */
export function HomeServicesShowcase() {
  // Keep a complete native href in SSR and before the pointer/keyboard
  // activation. Never rewrite the destination during the click itself.
  const search = useRouterState({
    select: (state) => state.location.searchStr,
  });
  const [sessionUtms, setSessionUtms] = useState<UtmPayload>({});
  useEffect(() => {
    const next = captureUtmsFromUrl();
    // No attribution is the common landing case; avoid an extra render.
    if (Object.keys(next).length) setSessionUtms(next);
  }, [search]);
  const campaignParams = new URLSearchParams();
  for (const [key, value] of Object.entries({
    ...utmsFromSearch(search),
    ...sessionUtms,
  })) {
    if (value) campaignParams.set(key, value);
  }
  const campaignHref = campaignParams.size
    ? `/seguranca-eletronica?${campaignParams}`
    : "/seguranca-eletronica";

  return (
    <section className="oti-home-services" aria-labelledby="contextos-h2">
      <div className="container mx-auto">
        <header className="oti-home-services__header">
          <div>
            <p className="oti-home-services__eyebrow">
              Especialidades em informática
            </p>
            <h2 id="contextos-h2">O que podemos resolver para você</h2>
            <p className="oti-home-services__intro">
              Para sua casa ou empresa. Encontre o serviço adequado e confira o
              escopo antes de solicitar atendimento.
            </p>
          </div>
          <a
            className="oti-home-services__all"
            href="/servicos"
            data-cta-location="home_services_catalog"
            onClick={() => trackHomeNavigation("home_services_catalog")}
          >
            Ver todos os serviços <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </header>

        <ul className="oti-home-services__grid">
          {services.map((service) => (
            <li key={service.id} className="oti-home-services__item">
              <article
                className="oti-home-services__card"
                aria-labelledby={`showcase-${service.id}`}
              >
                <div className="oti-home-services__media">
                  <picture>
                    {/* Lazy images can use their actual layout width. The
                        fallback follows the one/two/three-column grid and
                        errs slightly larger where the CSS gap is fluid. */}
                    <img
                      src={service.photo.src}
                      srcSet={`${service.photo.desktopCard} 480w, ${service.photo.src} 768w`}
                      sizes="auto, (min-width: 1280px) 404px, (min-width: 1024px) calc((100vw - 60px) / 3), (min-width: 640px) calc((100vw - 46px) / 2), calc(100vw - 34px)"
                      alt={service.photo.alt}
                      width={service.photo.width}
                      height={service.photo.height}
                      loading="lazy"
                      decoding="async"
                      fetchPriority="low"
                    />
                  </picture>
                </div>
                <div className="oti-home-services__body">
                  <h3 id={`showcase-${service.id}`}>{service.title}</h3>
                  <p>{service.description}</p>
                  <div className="oti-home-services__links">
                    {service.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        data-cta-location={link.location}
                        onClick={() =>
                          trackHomeNavigation(
                            link.analyticsLocation ?? link.location,
                          )
                        }
                      >
                        {link.label}
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>

        <nav
          className="oti-home-services__other"
          aria-labelledby="home-services-other-title"
        >
          <div>
            <h3 id="home-services-other-title">Outras especialidades</h3>
            <p>
              Soluções complementares, incluindo segurança eletrônica e controle
              de acesso, com avaliação e escopo próprios.
            </p>
          </div>
          <ul>
            {otherSpecialties.map((item, index) => {
              const location =
                item.analyticsLocation ?? `home_services_other_${index + 1}`;
              const track = () =>
                trackHomeNavigation(
                  item.analyticsLocation ?? "alem_da_informatica",
                );

              return (
                <li key={item.href}>
                  {item.href === "/seguranca-eletronica" ? (
                    <a
                      href={campaignHref}
                      data-cta-location={location}
                      onClick={track}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <a
                      href={item.href}
                      data-cta-location={location}
                      onClick={track}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <details className="oti-home-services__credits">
          <summary>
            Fotografias ilustrativas reais e licenciadas · créditos
          </summary>
          <ul className="mt-2 space-y-1">
            {Object.entries(HOME_PHOTOGRAPHY).map(([id, photo]) => (
              <li key={id}>
                <a
                  href={photo.source}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                >
                  {photo.author}
                </a>
                {" · "}
                <a
                  href={photo.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                >
                  {photo.license}
                </a>
                {" — "} {photo.alt}.
              </li>
            ))}
          </ul>
          <a href="/creditos-de-imagens">Demais créditos das imagens</a>.
        </details>
      </div>
    </section>
  );
}

export default HomeServicesShowcase;
