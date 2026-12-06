import { lazy, Suspense, useState, type ReactNode } from "react";
import {
  BookOpen,
  Building2,
  ChevronDown,
  Search,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { siteConfig, whatsappLink } from "@/lib/siteConfig";
import { Link } from "@/lib/router-compat";
import { DISCOVERY_PILLAR_LINKS } from "@/frozen-home/lp6/discoveryPillars";
import { CONTEXTOS } from "@/frozen-home/lp6/homeContextos";
import { EeatProofsSection } from "@/frozen-home/lp6/components/EeatProofsSection";
import { ProvasDeConfiancaSection } from "@/frozen-home/lp6/components/home/ProvasDeConfiancaSection";
import { AtendimentoFluxoSection } from "@/frozen-home/lp6/components/home/AtendimentoFluxoSection";
import { BancadaRealSection } from "@/frozen-home/lp6/components/home/BancadaRealSection";
import { RegioesCuritibaSection } from "@/frozen-home/lp6/components/home/RegioesCuritibaSection";
import { ContextosBento } from "@/frozen-home/lp6/components/home/ContextosBento";
import { EncontreSuaSolucao } from "@/frozen-home/lp6/components/home/EncontreSuaSolucao";
import { CondicoesAtendimento } from "@/frozen-home/lp6/components/home/CondicoesAtendimento";
import { RedeETriagemSection } from "@/frozen-home/lp6/components/home/RedeETriagemSection";
import { PerformanceSimulator } from "@/frozen-home/lp6/components/cinematic/PerformanceSimulator";
import { WaterCoolerTecnico } from "@/frozen-home/lp6/components/editorial/WaterCoolerTecnico";
import { FaixaFotografica } from "@/frozen-home/lp6/components/home/FaixaFotografica";
import { HomeFaqSsr } from "@/frozen-home/lp6/components/home/HomeFaqSsr";
import {
  VALOR_SUPORTE_REMOTO_LABEL,
  TEMPO_SUPORTE_REMOTO_LABEL,
  VALOR_VISITA_LABEL,
  TEMPO_VISITA_LABEL,
  VALOR_COLETA_MINIMO_LABEL,
  REGRA_SUPORTE_REMOTO,
  REGRA_VISITA_PRESENCIAL,
  POLITICA_DESLOCAMENTO,
  REGRA_CANCELAMENTO,
  QUANDO_VISITA_COMPATIVEL,
} from "@/lib/precosConfig";

const ReviewsGrid = lazy(() =>
  import("@/frozen-home/lp6/components/ReviewsGrid").then((m) => ({
    default: m.ReviewsGrid,
  })),
);

const track = (loc: string) =>
  import("@/lib/analytics").then(({ trackCTAClick }) =>
    trackCTAClick("whatsapp", loc),
  );

const pains = [
  {
    t: "Está lento demais",
    d: "Demora para ligar, trava ao abrir programas e engasga com várias abas.",
  },
  { t: "Não liga", d: "Sem reação, sem luz ou liga e desliga em seguida." },
  {
    t: "Esquenta e desliga sozinho",
    d: "Ventoinha acelerada, base quente e desligamento no meio do uso.",
  },
  {
    t: "Tela azul e erros do Windows",
    d: "Reinícios inesperados, falha de inicialização e mensagens de erro recorrentes.",
  },
  {
    t: "Tela sem imagem",
    d: "O equipamento parece ligar, mas a tela fica preta, piscando ou com manchas.",
  },
  {
    t: "Ficou sem espaço",
    d: "Disco cheio, atualização travada e avisos de armazenamento insuficiente.",
  },
  {
    t: "Bateria ou teclado com defeito",
    d: "Não segura carga, só funciona na tomada, teclas falhando ou travadas.",
  },
  {
    t: "Precisa de mais desempenho",
    d: "SSD, memória ou troca de peça para o equipamento acompanhar o uso atual.",
  },
  {
    t: "Perdi arquivos",
    d: "Exclusão acidental, disco não reconhecido ou pasta que sumiu depois de uma falha.",
  },
  {
    t: "Internet e rede instáveis",
    d: "Wi-Fi caindo, sinal fraco em parte do imóvel ou cabeamento improvisado.",
  },
  {
    t: "Computador da empresa fora de operação",
    d: "Estação parada, sistema inacessível ou impressora e rede travando o time.",
  },
  {
    t: "Quero montar ou atualizar um PC",
    d: "Configuração nova, troca de plataforma ou upgrade planejado por etapas.",
  },
];

const services = [
  {
    t: "Manutenção de notebooks",
    d: "Limpeza interna, pasta térmica, teclado, dobradiça, carga e falhas de placa.",
    loc: "svc_notebook",
    href: "/servicos/manutencao-de-notebook",
  },
  {
    t: "Manutenção de computadores",
    d: "Desktop e All in One: diagnóstico de hardware, energia, armazenamento e temperatura.",
    loc: "svc_pc",
    href: "/servicos/manutencao-de-computador",
  },
  {
    t: "Formatação e sistemas",
    d: "Reinstalação do Windows, drivers, contas, licenças e programas de trabalho.",
    loc: "svc_formatacao",
    href: "/servicos/formatacao",
  },
  {
    t: "Upgrade de SSD e memória",
    d: "Troca por SSD, ampliação de RAM e migração do sistema sem começar do zero.",
    loc: "svc_upgrade",
    href: "/servicos/upgrade-ssd-ram",
  },
  {
    t: "Limpeza e manutenção preventiva",
    d: "Rotina para evitar superaquecimento, ruído e desligamento em uso pesado.",
    loc: "svc_preventiva",
    href: "/servicos/manutencao-preventiva-empresas",
  },
  {
    t: "Recuperação de dados",
    d: "Tentativa de leitura e cópia de arquivos conforme o estado real da mídia.",
    loc: "svc_dados",
    href: "/servicos/recuperacao-de-dados",
  },
  {
    t: "Montagem e upgrade de PCs",
    d: "Configuração definida pelo uso — trabalho, estudo, edição ou jogos.",
    loc: "svc_montagem",
    href: "/servicos/montagem-de-pc",
  },
  {
    t: "Redes e suporte para empresas",
    d: "Estações, Wi-Fi, cabeamento e suporte técnico para a operação não parar.",
    loc: "svc_empresa",
    href: "/servicos/suporte-tecnico-empresarial",
  },
];

// Disclosure nativo: o conteúdo editorial está no SSR e é acessível sem JS.
// A abertura é uma escolha explícita, sem placeholders de altura ou animações de layout.
const HomeDisclosure = ({
  title,
  description,
  children,
  onOpen,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  onOpen?: () => void;
}) => (
  <details
    className="group/home-disclosure rounded-xl border border-border bg-card"
    onToggle={
      onOpen
        ? (event) => {
            if (event.currentTarget.open) onOpen();
          }
        : undefined
    }
  >
    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-foreground marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
      <span className="min-w-0">
        <span className="block font-heading text-base font-bold">{title}</span>
        {description && (
          <span className="mt-0.5 block text-sm font-normal text-muted-foreground">
            {description}
          </span>
        )}
      </span>
      <ChevronDown
        aria-hidden="true"
        className="size-5 shrink-0 text-muted-foreground group-open/home-disclosure:rotate-180"
      />
    </summary>
    <div className="border-t border-border px-3 py-3 sm:px-4 [&>section]:py-6 md:[&>section]:py-8">
      {children}
    </div>
  </details>
);

const Heading = ({
  id,
  title,
  children,
  icon: Icon,
  compact = false,
}: {
  id: string;
  title: string;
  children?: ReactNode;
  icon?: LucideIcon;
  compact?: boolean;
}) => (
  <header className={compact ? "mb-2 max-w-3xl" : "mb-5 max-w-3xl"}>
    <h2
      id={id}
      className={`font-heading font-bold tracking-tight text-foreground ${compact ? "text-lg md:text-xl" : "text-2xl md:text-3xl"}`}
    >
      {Icon && (
        <Icon
          aria-hidden="true"
          focusable="false"
          className="mr-2 inline size-5 align-[-0.1em] text-accent"
        />
      )}
      {title}
    </h2>
    {children && (
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
        {children}
      </p>
    )}
  </header>
);

const TermosLink = () => (
  <p className="mt-3 text-xs text-muted-foreground">
    Antes de agendar, confira os{" "}
    <a
      href="/termos-e-condicoes"
      className="underline underline-offset-2 hover:text-foreground"
    >
      termos, condições, valores e prazos
    </a>
    .
  </p>
);

// Mantém os presets, a atribuição e o interceptador canônico de WhatsApp.
// O href é exclusivamente o fallback quando o runtime não está disponível.
const FunnelButton = ({
  loc,
  msg,
  children,
  primary = false,
}: {
  loc: string;
  msg: string;
  children: ReactNode;
  primary?: boolean;
}) => (
  <a
    href={whatsappLink(msg)}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => track(loc)}
    data-cta-location={loc}
    data-wa-funnel="required"
    data-wa-source="whatsapp_cta"
    data-wa-message={msg}
    className={
      primary
        ? "inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-accent px-6 text-base font-bold text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
        : "inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    }
  >
    {children}
  </a>
);

const HomeTrustDetails = () => {
  // Avaliações são dinâmicas, não conteúdo do SSR. Não consultar o backend
  // nem reservar caixas de skeleton antes de o leitor solicitar os detalhes.
  const [reviewsRequested, setReviewsRequested] = useState(false);
  return (
    <div className="container mx-auto pb-5 pt-2">
      <HomeDisclosure
        title="Compromissos verificáveis e avaliações"
        description="Garantia, nota fiscal quando aplicável, registro e responsabilidade técnica."
        onOpen={() => setReviewsRequested(true)}
      >
        <ProvasDeConfiancaSection />
        <EeatProofsSection descricao="Dados verificáveis, compromissos operacionais e escopo real de trabalho." />
        <BancadaRealSection />
        {reviewsRequested && (
          <Suspense
            fallback={
              <p role="status" className="py-3 text-sm text-muted-foreground">
                Carregando avaliações verificadas…
              </p>
            }
          >
            <ReviewsGrid
              title="O que dizem sobre o atendimento"
              whatsappCta={false}
              fallback={false}
              limit={6}
            />
          </Suspense>
        )}
        <a
          href="/depoimentos"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4"
        >
          Depoimentos
        </a>
      </HomeDisclosure>
    </div>
  );
};

// Elimina a segunda vitrine dos mesmos destinos: o Bento já os oferece.
// Mantém os escopos, links e identificadores de navegação no HTML.
const bentoServiceRoutes = new Set(CONTEXTOS.map((contexto) => contexto.href));

const ServiceList = ({ items }: { items: typeof services }) => (
  <ul className="grid gap-x-6 divide-y divide-border sm:grid-cols-2 sm:divide-y-0">
    {items.map((s) => (
      <li key={s.href} className="min-w-0 border-border py-2 sm:border-b">
        <a
          href={s.href}
          data-cta-location={s.loc}
          className="group block min-h-11 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="block font-heading text-base font-bold text-foreground group-hover:text-accent group-hover:underline">
            {s.t}
          </span>
          <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">
            {s.d}
          </span>
        </a>
      </li>
    ))}
  </ul>
);

const HomeServices = () => (
  <>
    <ContextosBento />
    <section
      id="servicos"
      className="border-b border-border py-8 md:py-12"
      aria-labelledby="home-services-title"
    >
      <div className="container mx-auto">
        <Heading
          id="home-services-title"
          title="O que fazemos, em ordem do que mais chega aqui"
          icon={Wrench}
        >
          Notebook e computador, sistemas, upgrade, dados e ambiente
          empresarial. Cada página explica escopo, limites e o que não está
          incluso.
        </Heading>
        <ServiceList
          items={services.filter((item) => !bentoServiceRoutes.has(item.href))}
        />
        <div className="mt-3">
          <HomeDisclosure
            title="Detalhes dos serviços já apresentados"
            description="Computadores, sistemas, recuperação de dados e suporte empresarial."
          >
            <ServiceList
              items={services.filter((item) =>
                bentoServiceRoutes.has(item.href),
              )}
            />
          </HomeDisclosure>
        </div>
        <nav
          aria-label="Páginas essenciais do atendimento"
          className="mt-4 grid gap-2 sm:grid-cols-2"
        >
          {DISCOVERY_PILLAR_LINKS.filter(
            (item) => item.to === "/equipamentos-atendidos",
          ).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-xl border border-border px-3 py-3 hover:border-accent"
            >
              <span className="block font-semibold text-primary">
                {item.title}
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">
                {item.description}
              </span>
            </Link>
          ))}
          <a
            href="/servicos"
            className="flex min-h-11 items-center font-semibold text-accent underline underline-offset-4"
          >
            Ver todos os serviços
          </a>
        </nav>
        <div className="mt-4 grid gap-2">
          <Heading
            id="home-symptoms-title"
            title="Problemas que resolvemos todo dia"
            icon={Search}
            compact
          />
          <HomeDisclosure
            title="Reconheça o sintoma"
            description="Sinais que ajudam a descrever o problema, mesmo sem saber o nome do defeito."
          >
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pains.map((p) => (
                <div key={p.t} className="border-b border-border pb-2">
                  <dt className="font-semibold text-foreground">{p.t}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{p.d}</dd>
                </div>
              ))}
            </dl>
          </HomeDisclosure>
          <HomeDisclosure
            title="Encontre sua solução"
            description="Exploração guiada: problema, equipamento, solução e atendimento."
          >
            <EncontreSuaSolucao />
          </HomeDisclosure>
        </div>
      </div>
    </section>
  </>
);

const HomeModalities = () => (
  <section
    className="border-b border-border bg-secondary/30 py-8 md:py-12"
    aria-labelledby="home-modalities-title"
  >
    <div className="container mx-auto">
      <Heading id="home-modalities-title" title="Como atendemos">
        A modalidade depende do equipamento, da causa do problema e do ambiente
        em que ele é usado.
      </Heading>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            href: "/atendimento-remoto",
            title: "Atendimento remoto",
            description:
              "Problemas de software resolvidos à distância, quando compatíveis.",
          },
          {
            href: "/atendimento-domicilio",
            title: "Visita técnica",
            description:
              "O técnico vai até o seu endereço, conforme disponibilidade.",
          },
          {
            href: "/coleta-e-entrega",
            title: "Coleta e entrega",
            description: DISCOVERY_PILLAR_LINKS.find(
              (item) => item.to === "/coleta-e-entrega",
            )?.description,
          },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-xl border border-border bg-card p-4 hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="font-heading font-bold text-foreground">
              {item.title}
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
              {item.description}
            </span>
          </a>
        ))}
      </div>
      <div className="mt-3 grid gap-2">
        <Heading
          id="home-audience-title"
          title="Uso pessoal ou operação de empresa?"
          icon={Building2}
          compact
        />
        <HomeDisclosure
          title="Pessoa física ou jurídica"
          description="Atendimento residencial e empresarial têm prioridades diferentes."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="font-heading font-bold text-foreground">
                Residencial e uso pessoal
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Notebook e PC lentos, formatação, remoção de vírus, upgrade de
                SSD/RAM, backup de fotos e documentos, Wi-Fi doméstico e
                recuperação de dados. O atendimento pode ser no endereço, remoto
                ou com coleta, conforme o caso.
              </p>
              <FunnelButton
                loc="home_router_pf"
                msg="Olá! Sou pessoa física e preciso de atendimento para o meu equipamento."
              >
                Sou pessoa física
              </FunnelButton>
            </div>
            <div>
              <h3 className="font-heading font-bold text-foreground">
                Empresarial e profissional
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Estações de trabalho, rede e cabeamento, suporte técnico
                contínuo, manutenção preventiva e resposta a urgências
                operacionais. A triagem empresarial prioriza o que impede a
                equipe de trabalhar.
              </p>
              <a
                href="/empresa-de-ti-curitiba"
                className="block min-h-11 pt-3 text-sm font-semibold text-accent underline"
              >
                Ver atendimento empresarial
              </a>
              <FunnelButton
                loc="home_router_pj"
                msg="Olá! Represento uma empresa em Curitiba e preciso de suporte de informática."
              >
                Somos empresa
              </FunnelButton>
            </div>
          </div>
          <TermosLink />
        </HomeDisclosure>
        <HomeDisclosure
          title="Do primeiro contato à entrega"
          description="Triagem, diagnóstico, escopo e execução após aprovação."
        >
          <AtendimentoFluxoSection />
        </HomeDisclosure>
      </div>
      <a
        href="/como-funciona"
        className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4"
      >
        Como funciona o atendimento
      </a>
    </div>
  </section>
);

const HomeCommercial = () => (
  <section
    className="border-b border-border py-8 md:py-12"
    aria-labelledby="home-commercial-title"
  >
    <div className="container mx-auto">
      <Heading
        id="home-commercial-title"
        title="Condições comerciais e cobertura"
      />
      <div className="rounded-xl border border-border bg-card p-4 md:p-5">
        <h3 className="font-heading text-lg font-bold text-foreground">
          Como funciona o valor
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Publicamos duas modalidades com preço e limite definidos. Reparos
          complexos, coleta, peças e serviços fora desses escopos recebem
          avaliação e orçamento antes da execução.
        </p>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li className="flex gap-3">
            <span className="text-accent" aria-hidden="true">
              ▸
            </span>
            <span>
              Suporte remoto:{" "}
              <strong className="text-foreground">
                {VALOR_SUPORTE_REMOTO_LABEL}
              </strong>{" "}
              quando o problema compatível é resolvido em até{" "}
              {TEMPO_SUPORTE_REMOTO_LABEL}. {REGRA_SUPORTE_REMOTO}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent" aria-hidden="true">
              ▸
            </span>
            <span>
              Visita técnica presencial:{" "}
              <strong className="text-foreground">{VALOR_VISITA_LABEL}</strong>{" "}
              por {TEMPO_VISITA_LABEL}. {REGRA_VISITA_PRESENCIAL}{" "}
              {POLITICA_DESLOCAMENTO}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent" aria-hidden="true">
              ▸
            </span>
            <span>
              Na maioria dos casos: diagnóstico com compromisso e tentativa de
              reparos compatíveis, com coleta e entrega inclusas, valor mínimo
              pré-aprovado de{" "}
              <strong className="text-foreground">
                {VALOR_COLETA_MINIMO_LABEL}
              </strong>
              . Peças não inclusas.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent" aria-hidden="true">
              ▸
            </span>
            <span>{REGRA_CANCELAMENTO}</span>
          </li>
          <li className="flex gap-3">
            <span className="text-accent" aria-hidden="true">
              ▸
            </span>
            <span>{QUANDO_VISITA_COMPATIVEL}</span>
          </li>
        </ul>

        <p className="mt-3 rounded-lg bg-secondary p-4 text-sm text-muted-foreground">
          {siteConfig.pricingDisclaimer}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-5">
          <a
            href="/precos-e-politicas"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4"
          >
            Ver preços e políticas
          </a>
          <FunnelButton
            loc="pricing_cta"
            msg="Olá! Quero um valor para meu equipamento."
          >
            Consultar valor do meu caso
          </FunnelButton>
        </div>
        <TermosLink />
      </div>
      <div className="mt-3 grid gap-2">
        <HomeDisclosure
          title="Condições combinadas antes, não depois"
          description="Aprovação, visita, coleta, prazos, garantia e pagamento."
        >
          <CondicoesAtendimento />
        </HomeDisclosure>
        <HomeDisclosure
          title="Regiões, bairros e cidades atendidas"
          description={
            DISCOVERY_PILLAR_LINKS.find(
              (item) => item.to === "/areas-atendidas",
            )?.description
          }
        >
          <RegioesCuritibaSection />
          <nav
            aria-label="Páginas de cobertura local"
            className="flex flex-wrap gap-x-5"
          >
            {[
              {
                href: "/tecnico-informatica-curitiba",
                label: "Atendimento em Curitiba",
              },
              { href: "/bairros/batel", label: "Batel" },
              { href: "/bairros/agua-verde", label: "Água Verde" },
              {
                href: "/tecnico-informatica-sao-jose-pinhais",
                label: "São José dos Pinhais",
              },
              { href: "/tecnico-informatica-pinhais", label: "Pinhais" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </HomeDisclosure>
      </div>
      <a
        href="/areas-atendidas"
        className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4"
      >
        Ver áreas atendidas
      </a>
    </div>
  </section>
);

const HomeTechnical = () => (
  <section
    className="border-b border-border bg-secondary/30 py-8 md:py-12"
    aria-labelledby="home-technical-title"
  >
    <div className="container mx-auto">
      <Heading
        id="home-technical-title"
        title="Encontre a página certa para o seu caso"
        icon={BookOpen}
      >
        Entenda o diagnóstico, explore a bancada virtual e consulte orientações
        antes de decidir.
      </Heading>
      <nav
        aria-label="Diagnóstico e referência técnica"
        className="mb-4 grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {DISCOVERY_PILLAR_LINKS.filter(
          (item) => item.to === "/diagnostico-tecnico",
        ).map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="min-h-11 py-2 text-sm font-semibold text-accent underline underline-offset-4"
            title={item.description}
          >
            {item.title}
          </Link>
        ))}
        {[
          {
            href: "/guia-tecnico-informatica",
            label: "Técnico de informática: o que faz e guia completo",
          },
          { href: "/diagnostico-60s", label: "Diagnóstico em 60 segundos" },
          {
            href: "/problemas-reais-e-casos",
            label: "Problemas reais e casos",
          },
          { href: "/marcas", label: "Marcas atendidas" },
          {
            href: "/quando-nao-compensa",
            label: "Quando não compensa consertar",
          },
          { href: "/blog", label: "Blog técnico" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="flex min-h-11 items-center py-2 text-sm font-semibold text-foreground hover:text-accent hover:underline"
          >
            {item.label}
          </a>
        ))}
      </nav>
    </div>
    {/* Área técnica complementar: os três módulos continuam visíveis e usam
        os próprios componentes/contratos de mídia, sem novo motor ou lazy. */}
    <div className="[&>section]:py-6 md:[&>section]:py-8">
      <PerformanceSimulator />
      <WaterCoolerTecnico variant="home" />
      <FaixaFotografica />
    </div>
    <div className="container mx-auto pt-4">
      <Heading
        id="home-formatting-title"
        title="Como uma formatação é feita sem virar prejuízo"
        icon={ShieldCheck}
        compact
      />
      <HomeDisclosure
        title="Passo a passo e dúvidas sobre formatação"
        description="A ordem importa mais que a velocidade: passos para evitar perda de arquivo e retrabalho."
      >
        <div className="mx-auto grid max-w-5xl gap-3 lg:grid-cols-[1.15fr_1fr]">
          <ol className="space-y-3 rounded-xl border border-border bg-card p-4">
            {[
              {
                t: "Levantar o que precisa sobreviver",
                d: "Documentos, fotos, e-mails configurados no aplicativo, senhas do navegador, licenças e perfis de programa. A lista vem antes de qualquer clique em “formatar”.",
              },
              {
                t: "Checar a saúde do disco",
                d: "Formatar um disco que já está falhando adianta pouco e pode inviabilizar a cópia dos dados. A verificação define se o caminho é formatação ou troca.",
              },
              {
                t: "Copiar e conferir o backup",
                d: "Cópia feita não é cópia válida. Os arquivos são abertos a partir do destino para confirmar que estão íntegros.",
              },
              {
                t: "Instalar o sistema a partir da fonte oficial",
                d: "Somente mídia e download oficiais da Microsoft. Imagem modificada e ativador trazem risco de segurança e problema de licença.",
              },
              {
                t: "Drivers, programas e atualizações",
                d: "Drivers do modelo, os programas de uso real e as atualizações pendentes. É esta etapa que define se a máquina volta útil ou só volta ligando.",
              },
              {
                t: "Devolver com os dados no lugar",
                d: "Restauração do backup, conferência junto com você e orientação sobre o que mudou no equipamento.",
              },
            ].map((p, i) => (
              <li key={p.t} className="flex gap-4">
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm font-bold text-accent"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">{p.t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {p.d}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="space-y-3">
            <div className="divide-y divide-border rounded-xl border border-border bg-card">
              {[
                {
                  q: "Formatar deixa o computador rápido de novo?",
                  a: "Quando a lentidão vem de software acumulado, sim. Quando vem de disco desgastado, pouca memória ou superaquecimento, a máquina volta lenta em pouco tempo — por isso o diagnóstico vem antes.",
                },
                {
                  q: "Preciso levar o computador?",
                  a: "Nem sempre. Se o sistema ainda inicia, boa parte dos casos é resolvida remotamente ou em visita. Quando o sistema não sobe, o caminho passa a ser bancada.",
                },
                {
                  q: "Quanto tempo demora?",
                  a: "O que consome tempo é o backup e a reinstalação dos programas, não a formatação em si. O prazo é estimado depois de ver o volume de dados e o estado do disco.",
                },
              ].map((f) => (
                <details key={f.q} className="group px-4 py-1">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span
                      className="text-accent transition-transform group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>

            <nav
              aria-label="Conteúdo sobre formatação"
              className="rounded-xl border border-border bg-card p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Aprofundar antes de decidir
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a
                    href="/blog/quanto-custa-formatar-um-computador"
                    className="font-medium text-foreground transition-colors hover:text-accent hover:underline"
                  >
                    Quanto custa formatar um computador
                  </a>
                  <span className="block text-xs text-muted-foreground">
                    O que entra no valor e o que é cobrado à parte.
                  </span>
                </li>
                <li>
                  <a
                    href="/blog/como-formatar-pc-sem-perder-arquivos"
                    className="font-medium text-foreground transition-colors hover:text-accent hover:underline"
                  >
                    Como formatar sem perder arquivos
                  </a>
                  <span className="block text-xs text-muted-foreground">
                    O backup que realmente cobre tudo que importa.
                  </span>
                </li>
                <li>
                  <a
                    href="/problemas/computador-lento"
                    className="font-medium text-foreground transition-colors hover:text-accent hover:underline"
                  >
                    Computador lento: descobrir a causa
                  </a>
                  <span className="block text-xs text-muted-foreground">
                    Antes de formatar, saber se formatar resolve.
                  </span>
                </li>
                <li>
                  <a
                    href="/servicos/formatacao"
                    className="font-medium text-foreground transition-colors hover:text-accent hover:underline"
                  >
                    Serviço de formatação
                  </a>
                  <span className="block text-xs text-muted-foreground">
                    Escopo, modalidades e condições do atendimento.
                  </span>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </HomeDisclosure>
    </div>
  </section>
);

const HomeFinalCta = () => (
  <section
    className="bg-[hsl(var(--hero-bg))] py-10 text-white md:py-14"
    aria-labelledby="home-final-cta"
  >
    <div className="container mx-auto text-center">
      <h2
        id="home-final-cta"
        className="mx-auto max-w-2xl font-heading text-2xl font-bold tracking-tight md:text-3xl"
      >
        Descreva o problema. A parte técnica é com a gente.
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-white/80">
        Conte o que está acontecendo com o equipamento na triagem. Você recebe a
        modalidade indicada, o prazo estimado e as condições antes de qualquer
        execução.
      </p>
      <div className="mx-auto mt-5 max-w-sm">
        <FunnelButton
          loc="cta_final"
          msg="Olá! Preciso resolver um problema técnico hoje. Pode me ajudar?"
          primary
        >
          Iniciar atendimento
        </FunnelButton>
      </div>
      <p className="mt-4 text-xs text-white/70">
        Antes de agendar, confira os{" "}
        <a
          href="/termos-e-condicoes"
          className="underline underline-offset-2 hover:text-white"
        >
          termos, condições, valores e prazos
        </a>
        .
      </p>
    </div>
  </section>
);

export const HomeSections = () => (
  <>
    <HomeTrustDetails />
    <HomeServices />
    <HomeModalities />
    <HomeCommercial />
    <RedeETriagemSection />
    <HomeTechnical />
    {/* Mesma fonte do FAQPage JSON-LD, renderizada no SSR. */}
    <HomeFaqSsr />
    <HomeFinalCta />
  </>
);

export default HomeSections;
