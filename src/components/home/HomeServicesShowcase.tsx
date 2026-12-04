import { ArrowUpRight } from "lucide-react";
import { ALEM_DA_INFORMATICA } from "@/lib/homeContextos";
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
    alt: string;
    width: number;
    height: number;
  };
  links: readonly ShowcaseLink[];
};

// Fotografias reais já aprovadas e creditadas em /creditos-de-imagens:
// quatro capas licenciadas (blogEditorialRegistry) e duas fotos do manifesto
// fotosLicenciadas. Usamos as variantes locais já otimizadas, sem novas imagens.
const services: readonly ShowcaseService[] = [
  {
    id: "computadores",
    title: "Computadores e notebooks",
    description: "Diagnóstico de falhas, lentidão, aquecimento, energia e componentes.",
    photo: {
      src: "/blog/quanto-custa-formatar-um-computador-768.webp",
      alt: "Mãos substituindo componentes internos de um computador",
      width: 768,
      height: 403,
    },
    links: [
      { href: "/servicos/manutencao-de-computador", label: "Computadores", location: "svc_pc", analyticsLocation: "contexto_computadores" },
      { href: "/servicos/manutencao-de-notebook", label: "Notebooks", location: "svc_notebook" },
    ],
  },
  {
    id: "sistemas",
    title: "Formatação e sistemas",
    description: "Reinstalação do sistema, drivers, programas e preservação de arquivos quando possível.",
    photo: {
      src: "/blog/como-instalar-windows-11-do-zero-768.webp",
      alt: "Pendrive conectado à lateral de um notebook",
      width: 768,
      height: 403,
    },
    links: [
      { href: "/servicos/formatacao", label: "Ver formatação e sistemas", location: "svc_formatacao", analyticsLocation: "contexto_sistemas" },
    ],
  },
  {
    id: "upgrade",
    title: "SSD, memória e upgrades",
    description: "Melhore o desempenho com armazenamento e memória compatíveis com seu equipamento.",
    photo: {
      src: "/blog/como-fazer-upgrade-ssd-nvme-768.webp",
      alt: "Detalhe de dois módulos de armazenamento SSD M.2",
      width: 768,
      height: 403,
    },
    links: [
      { href: "/servicos/upgrade-ssd-ram", label: "Ver opções de upgrade", location: "svc_upgrade" },
    ],
  },
  {
    id: "montagem",
    title: "Montagem de PCs",
    description: "Configuração convencional ou gamer conforme o uso, as peças e a compatibilidade.",
    photo: {
      src: "/fotos/bancada-tecnica-mobile.webp",
      alt: "Interior de um computador de mesa aberto, com ventoinhas e componentes",
      width: 768,
      height: 551,
    },
    // A política canônica em main ainda não define preços de montagem por tipo.
    // A F5 poderá consumir a fachada comercial quando essa regra for aprovada.
    links: [
      { href: "/servicos/montagem-de-pc", label: "PC convencional", location: "svc_montagem" },
      { href: "/servicos/pc-gamer", label: "PC gamer", location: "contexto_pc_gamer" },
    ],
  },
  {
    id: "dados",
    title: "Recuperação de dados e backup",
    description: "Avaliação da mídia e tentativa de recuperação de arquivos, sem promessa de resultado.",
    photo: {
      src: "/blog/como-recuperar-dados-hd-com-defeito-768.webp",
      alt: "Interior de um disco rígido mecânico com prato e braço de leitura",
      width: 768,
      height: 403,
    },
    links: [
      { href: "/servicos/recuperacao-de-dados", label: "Entender a recuperação", location: "svc_dados", analyticsLocation: "contexto_dados" },
    ],
  },
  {
    id: "redes",
    title: "Redes e suporte empresarial",
    description: "Wi-Fi, cabeamento, estações de trabalho e suporte técnico para a operação.",
    photo: {
      src: "/fotos/estacao-trabalho-desktop.webp",
      alt: "Estação de trabalho com monitor, teclado e periféricos",
      width: 1024,
      height: 765,
    },
    links: [
      { href: "/servicos/redes-e-wifi", label: "Redes e Wi-Fi", location: "contexto_redes" },
      { href: "/servicos/suporte-tecnico-empresarial", label: "Suporte empresarial", location: "svc_empresa", analyticsLocation: "contexto_empresas" },
    ],
  },
];

// A F5 pode reutilizar estes destinos para não repetir a vitrine na lista
// de serviços de HomeSections. A navegação e as rotas existentes são mantidas.
export const HOME_SERVICES_SHOWCASE_ROUTES: readonly string[] = services.flatMap(
  (service) => service.links.map((link) => link.href),
);

const otherSpecialties = [
  ...ALEM_DA_INFORMATICA,
  { label: "Equipamentos de áudio", href: "/conserto-som-curitiba" },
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
  return (
    <section className="oti-home-services" aria-labelledby="contextos-h2">
      <div className="container mx-auto">
        <header className="oti-home-services__header">
          <div>
            <p className="oti-home-services__eyebrow">Especialidades em informática</p>
            <h2 id="contextos-h2">O que podemos resolver para você</h2>
            <p className="oti-home-services__intro">
              Para sua casa ou empresa. Encontre o serviço adequado e confira o escopo antes de solicitar atendimento.
            </p>
          </div>
          <a className="oti-home-services__all" href="/servicos" data-cta-location="home_services_catalog" onClick={() => trackHomeNavigation("home_services_catalog")}>
            Ver todos os serviços <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </header>

        <ul className="oti-home-services__grid">
          {services.map((service) => (
            <li key={service.id} className="oti-home-services__item">
              <article className="oti-home-services__card" aria-labelledby={`showcase-${service.id}`}>
                <div className="oti-home-services__media">
                  <img
                    src={service.photo.src}
                    alt={service.photo.alt}
                    width={service.photo.width}
                    height={service.photo.height}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                  />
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
                        onClick={() => trackHomeNavigation(link.analyticsLocation ?? link.location)}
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

        <nav className="oti-home-services__other" aria-labelledby="home-services-other-title">
          <div>
            <h3 id="home-services-other-title">Outras especialidades</h3>
            <p>Equipamentos e instalações atendidos mediante consulta e disponibilidade.</p>
          </div>
          <ul>
            {otherSpecialties.map((item, index) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  data-cta-location={`home_services_other_${index + 1}`}
                  onClick={() => trackHomeNavigation("alem_da_informatica")}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className="oti-home-services__credits">
          Fotografias ilustrativas reais e licenciadas.{" "}
          <a href="/creditos-de-imagens">Créditos das imagens</a>.
        </p>
      </div>
    </section>
  );
}

export default HomeServicesShowcase;
