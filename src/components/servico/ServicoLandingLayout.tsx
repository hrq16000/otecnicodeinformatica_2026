import { ConversationalEntry } from "@/components/ConversationalEntry";
import { portalComposerProps } from "@/components/commercial/portalComposerProps";
import "@/components/commercial/commercial-layouts.css";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { CheckCircle, ArrowRight } from "lucide-react";
import { PageSEO } from "@/components/PageSEO";
import { ServiceLandingSchema, type ServiceFaq } from "@/components/ServiceLandingSchema";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InterlinkingBlock } from "@/components/InterlinkingBlock";
import Breadcrumbs from "@/components/Breadcrumbs";
import { PoliticaAtendimentoBloco } from "@/components/PoliticaAtendimentoBloco";
import { EditorialContentLinks } from "@/components/editorial/EditorialContentLinks";
import { ExperienciaBadge } from "@/components/social-proof/ExperienciaBadge";
import { PageTableOfContents } from "@/components/ui/PageTableOfContents";
import { TrustStrip } from "@/components/TrustStrip";
import { EditorialCallout } from "@/components/servico/EditorialCallout";
import { InlineTriageCTA } from "@/components/servico/InlineTriageCTA";
import { MobileServicoFunnelBar } from "@/components/servico/MobileServicoFunnelBar";
import type { ServicoCaixa } from "@/lib/servicoVisual3q";
import {
  EMPRESARIAL_SERVICO_HERO,
  EMPRESARIAL_CONTEXTO_CARDS,
  type EmpresarialHeroCopy,
} from "@/lib/visualEmpresarial3s";
import { siteConfig } from "@/lib/siteConfig";
import { commercialConfig } from "@/lib/config/commercial";
import { createPortalEntry, portalCta, type PortalEntryContext } from "@/components/commercial/portalEntryContext";
import { RealImageSection, type ImageKey } from "@/components/RealImageSection";
import { imagensParaServico } from "@/lib/servicoImagens";
import { trackPageView, trackCTAClick } from "@/lib/analytics";
import { trackWaClick } from "@/lib/funnelAnalytics";
import { readAttribution } from "@/lib/attribution";
import { getSessionId } from "@/lib/funnelSubmission";
import { copyCtaMobile } from "@/lib/experimentosCtaMobile";
import { whatsappLinkComContexto } from "@/lib/waContextLink";
import { getGeoContext } from "@/lib/geoContext";
import {
  RespostaRapida,
  TabelaDiagnosticaBloco,
  BlocosTecnicos,
  FontesPrimarias,
} from "@/components/BlocosEnriquecimento";
import { ENRIQUECIMENTO_SERVICOS } from "@/lib/enriquecimentoServicos";
import { BlocosB2b4d } from "@/components/b2b/BlocosB2b4d";
import { BlocosRedes4e } from "@/components/redes/BlocosRedes4e";
import { ENRIQUECIMENTO_4A, mesclarEnriquecimento } from "@/lib/enriquecimentoAtp4a";


export interface ServicoLandingData {
  /** Slug curto usado em tracking e no path (/servicos/<path>) */
  path: string;
  trackingKey: string;
  /** SEO */
  metaTitle: string;
  metaDescription: string;
  /** Imagem editorial exclusiva da rota, opcional e sem efeito nas demais. */
  socialImage?: {
    contentUrl: string;
    width: number;
    height: number;
    caption: string;
  };
  /** Schema.org Service name + descrição */
  serviceName: string;
  serviceDescription: string;
  /** Conteúdo visível */
  eyebrow: string;
  h1: string;
  h1Accent?: string;
  intro: string;
  /** Mensagem pré-preenchida do WhatsApp */
  whatsappMessage: string;
  /** Blocos de conteúdo */
  incluso: { title: string; desc: string }[];
  sinais: string[];
  processo: { step: string; title: string; desc: string }[];
  /** Fatores reais que influenciam o valor final (sem preço fechado). */
  fatoresValor?: { title: string; desc: string }[];
  /** Diferenciação residencial x empresarial. */
  atendimento?: { residencial: string; empresarial: string };
  faqs: ServiceFaq[];
  relacionados: { label: string; to: string }[];
  /** Data ISO da última reescrita — atualiza dateModified do schema */
  dateModified?: string;
  /** Nota de preço opcional (ex.: "mão de obra") */
  precoNota?: string;
  /** Bloco extra opcional renderizado antes da FAQ */
  extra?: ReactNode;
  /** Rodada 3P (piloto visual) — resumo objetivo exibido logo abaixo do hero */
  resumo?: { label: string; value: string }[];
  /** Rodada 3P (piloto visual) — sumário "Nesta página" */
  toc?: { id: string; label: string }[];
  /** Rodada 3Q — faixa compacta de confiança (uma única ocorrência) */
  confianca?: boolean;
  /** Rodada 3Q — caixas editoriais contextuais (máximo três) */
  caixas?: ServicoCaixa[];
  caixasTitulo?: string;
  caixasPosicao?: "antes-incluso" | "apos-sinais";
  /** Rodada 3Q — CTA intermediário (mesmo fluxo de triagem) */
  ctaIntermediario?: { titulo: string; texto: string; label: string };
  /** Conteúdo local aprofundado (H2 + parágrafos) para reforço de SEO local */
  blocoLocal?: { titulo: string; paragrafos: string[] }[];
  /** Links internos contextuais para bairros/cidades e problemas próximos */
  linksLocais?: { label: string; to: string }[];
  /** Rodada 3S — variante visual da página (padrão: residencial) */
  variante?: "residencial" | "empresarial";
  /** Rodada 3T — hero empresarial próprio da página (default: copy 3S) */
  heroEmpresarial?: EmpresarialHeroCopy;
  /** Rodada 3T — cartões de contexto B2B próprios da página (default: 3S) */
  contextoEmpresarial?: { titulo: string; texto: string }[];
  /**
   * Rodada 4B — linha de clareza do experimento controlado, renderizada
   * logo abaixo do intro. É ADITIVA: nunca substitui o conteúdo estático,
   * portanto não quebra a paridade HTML × React nem o escopo do serviço.
   */
  clarezaHero?: ReactNode;
  /** Optional cinematic cover; the standard service markup remains the default. */
  heroArtwork?: ReactNode;
  heroArtworkSummary?: string;
  /** Fotos reais (fotografia, nunca imagem gerada) ilustrando a bancada/serviço */
  imagens?: {
    primary: ImageKey;
    secondary?: ImageKey;
    caption?: string;
    secondaryCaption?: string;
  };
}


const CTA_BASE =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-[hsl(var(--accent))] px-7 text-base font-bold text-accent-foreground shadow-[0_14px_34px_-10px_hsl(var(--accent)/0.6)] motion-surface hover:shadow-[0_18px_40px_-12px_hsl(var(--accent)/0.55)]";

/**
 * The experiment's session assignment is a post-hydration state update.
 * Keep that update in the sticky CTA so the full service document (including
 * its hero and editorial sections) does not have to render a second time.
 */
const SessionMobileServicoCta = ({ entry, trackingKey, etapas, ctaLabel, onTrack }: {
  entry: PortalEntryContext;
  trackingKey: string;
  etapas: string[];
  ctaLabel?: string;
  onTrack: (variant: string) => void;
}) => {
  // SSR and the first hydration render use the same control copy.
  const [sessionId, setSessionId] = useState("");
  useEffect(() => {
    setSessionId(getSessionId());
  }, []);
  const copy = copyCtaMobile(entry.route, sessionId, entry.title);
  const href = whatsappLinkComContexto(entry.message, {
    medium: "cta_mobile",
    servico: trackingKey,
    posicao: "mobile_sticky",
    variante: copy.id,
    etapa: "triagem",
  });

  return (
    <MobileServicoFunnelBar
      href={href}
      entry={entry}
      servicoLabel={entry.title}
      etapas={etapas}
      apoio={copy.apoio}
      variante={copy.id}
      ctaLabel={ctaLabel ?? copy.ctaLabel}
      location={entry.ctaLocation}
      onClick={() => onTrack(copy.id)}
    />
  );
};

export const ServicoLandingLayout = ({ data }: { data: ServicoLandingData }) => {
  const isEmpresarial = data.variante === "empresarial";
  const isMontagem = data.path === "montagem-de-pc";
  const offerPrice = isMontagem
    ? commercialConfig.assembly.conventional.priceValue
    : commercialConfig.diagnosis.priceValue;
  const heroEntry = createPortalEntry({
    surface: "service",
    route: `/servicos/${data.path}`,
    ctaLocation: `${data.trackingKey}_hero`,
    title: data.serviceName,
    serviceSlug: data.path,
    intent: isEmpresarial ? "business" : "triage",
    audienceHint: isEmpresarial ? "business" : undefined,
    examples: [`Preciso de orientação sobre ${data.serviceName.toLocaleLowerCase("pt-BR")}`, "Quero explicar os sintomas do equipamento"],
  });
  const entryAt = (position: string) => ({ ...heroEntry, ctaLocation: `${data.trackingKey}_${position}` });
  const waHref = portalCta(heroEntry).href;
  /** Enriquecimento 2 — blocos técnicos opcionais desta página de serviço. */
  const enriquecimento = mesclarEnriquecimento(
    ENRIQUECIMENTO_SERVICOS[data.path],
    ENRIQUECIMENTO_4A[`/servicos/${data.path}`],
  );

  const heroB2B = data.heroEmpresarial ?? EMPRESARIAL_SERVICO_HERO;
  const contextoB2B = data.contextoEmpresarial ?? EMPRESARIAL_CONTEXTO_CARDS;

  useEffect(() => {
    trackPageView(`/servicos/${data.path}`, data.serviceName);
  }, [data.path, data.serviceName]);

  /**
   * Clique em CTA de WhatsApp da página de serviço. Além do evento genérico
   * de CTA, registra `wa_click` com a origem completa (posição do CTA,
   * serviço, cidade detectada e atribuição de campanha) para leitura de
   * conversão por rota no dashboard.
   */
  const handleCtaAt = (position: string, variant?: string) => () => {
    trackCTAClick("whatsapp", data.trackingKey);
    const attr = readAttribution();
    const geo = getGeoContext();
    trackWaClick(`${data.trackingKey}_${position}`, {
      servico: data.trackingKey,
      route: `/servicos/${data.path}`,
      cta_position: position,
      variant: position === "mobile_sticky" ? variant : undefined,
      cidade: geo?.city ?? null,
      attribution_channel: attr.channel,
      utm_source: attr.source,
      landing_page: attr.landing_page,
    });
  };

  /**
   * Etapas exibidas na barra mobile: usa o processo real do serviço
   * (títulos curtos) e cai no padrão de 4 etapas do portal quando a
   * página declara menos de quatro passos.
   */
  const etapasFunil = (() => {
    const doServico = data.processo.map((p) => p.title.split(" ").slice(0, 2).join(" "));
    return doServico.length >= 4
      ? doServico.slice(0, 4)
      : ["Triagem", "Diagnóstico", "Aprovação", "Execução"];
  })();

  // Rodada 3Q — caixas editoriais contextuais (no máximo três por página).
  const caixas = (data.caixas ?? []).slice(0, 3);
  const caixasBlock =
    caixas.length > 0 ? (
      <section id="pontos-de-atencao" className="scroll-mt-24 bg-background py-14 md:py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-8 font-heading text-2xl font-bold text-foreground md:text-3xl">
            {data.caixasTitulo ?? "Pontos de atenção"}
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {caixas.map((caixa) => (
              <EditorialCallout key={caixa.titulo} caixa={caixa} />
            ))}
          </div>
        </div>
      </section>
    ) : null;

  const heroHeadline = (
    <>
      <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-[hsl(var(--accent))] sm:px-4 sm:py-1.5 sm:text-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--accent))]" aria-hidden="true" />
        {isEmpresarial ? heroB2B.contexto : data.eyebrow}
      </span>
      <h1 className={`mt-3 font-heading text-[1.7rem] font-bold leading-[1.1] tracking-tight sm:mt-5 sm:text-4xl ${isEmpresarial ? "md:text-[2.6rem]" : "md:text-5xl"}`}>
        {data.h1}
        {data.h1Accent && <span className="text-[hsl(var(--accent))]"> {data.h1Accent}</span>}
      </h1>
      <ExperienciaBadge className="mt-3 sm:mt-4" />
    </>
  );

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <PageSEO
        title={data.metaTitle}
        description={data.metaDescription}
        ogImage={data.socialImage?.contentUrl}
        ogImageAlt={data.socialImage?.caption}
        path={`/servicos/${data.path}`}
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Serviços", path: "/servicos" },
          { name: data.serviceName, path: `/servicos/${data.path}` },
        ]}
      />
      <ServiceLandingSchema
        serviceName={data.serviceName}
        description={data.serviceDescription}
        path={`/servicos/${data.path}`}
        priceFrom={offerPrice}
        faqs={data.faqs}
        dateModified={data.dateModified}
        primaryImage={data.socialImage}
      />
      <Header />
      <Breadcrumbs
        items={[{ label: "Serviços", href: "/servicos" }, { label: data.serviceName }]}
      />

      <main id="conteudo-principal" className={
        data.path === "manutencao-preventiva-empresas"
          ? "commercial-preventiva"
          : data.path === "backup-para-empresas"
            ? "commercial-backup"
            : undefined
      }>
      {/* Hero — identidade "centro técnico local premium", sem partículas/glow */}
      <section className={`commercial-hero ${data.path === "redes-e-wifi" ? "commercial-hero--redes " : ""}relative overflow-hidden bg-[hsl(var(--hero-bg))] text-white`}>
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--hero-bg))] via-[hsl(205_55%_16%)] to-[hsl(var(--hero-bg-end))]" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--accent)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--accent)) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          aria-hidden="true"
        />
        <div className={`container relative z-10 mx-auto py-8 sm:py-12 ${isEmpresarial ? "md:py-9" : "md:py-20"}`}>
          <div data-ai-entry-slot="service" className="min-w-0 max-w-3xl">
            {data.heroArtwork ? (
              <div className="service-cinematic-cover">
                {data.heroArtwork}
                <div className="service-cinematic-headline">{heroHeadline}</div>
                <div className="service-cinematic-offer">
                  <p>{data.heroArtworkSummary}</p>
                  <div className="service-cinematic-actions">
                    <a
                      {...portalCta(entryAt("hero_visual"))}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleCtaAt("hero_visual")}
                      className={CTA_BASE}
                    >
                      Solicitar diagnóstico
                    </a>
                    <a href="#notebook-triagem" className="service-cinematic-secondary">
                      Explorar o diagnóstico <span aria-hidden="true">↓</span>
                    </a>
                  </div>
                </div>
              </div>
            ) : heroHeadline}
            <p
              className="tldr mt-3 line-clamp-5 max-w-2xl text-[0.95rem] leading-relaxed text-white/85 sm:mt-5 sm:line-clamp-none sm:text-base md:text-lg"
              data-speakable
            >
              {data.intro}
            </p>
            {data.clarezaHero}
            <div id={data.heroArtwork ? "notebook-triagem" : undefined} className="mt-5 min-w-0 max-w-3xl text-left">
              <ConversationalEntry key={heroEntry.route} {...portalComposerProps(heroEntry)} />
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center">
              <a
                {...portalCta(entryAt("hero"))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCtaAt("hero")}
                className={CTA_BASE}
              >
                {isEmpresarial ? heroB2B.ctaPrimario : "Iniciar atendimento"}
              </a>
              {isEmpresarial && (
                <Link
                  to={heroB2B.ctaSecundario.to}
                  data-cta-secundario="empresarial"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]"
                >
                  {heroB2B.ctaSecundario.label}
                </Link>
              )}
            </div>
            <p className="mt-5 text-sm text-white/70">
              {isEmpresarial
                ? heroB2B.condicoes
                : isMontagem
                  ? `Curitiba e região • Montagem convencional a partir de R$ ${offerPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (mão de obra) • Escopo sujeito à avaliação`
                  : `Curitiba e região • A partir de ${siteConfig.minPriceLabel}${
                    data.precoNota ? ` (${data.precoNota})` : ""
                  } • Diagnóstico honesto, sem promessa falsa`}
            </p>
          </div>
        </div>
      </section>

      {/* Rodada 3S — contexto B2B logo abaixo do hero (só variante empresarial) */}
      {isEmpresarial && (
        <section className="border-b border-border bg-secondary py-8" aria-label="Contexto do atendimento empresarial">
          <div className="container mx-auto grid gap-4 px-4 md:grid-cols-3">
            {contextoB2B.map((card) => (
              <div key={card.titulo} className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  {card.titulo}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground">{card.texto}</p>
              </div>
            ))}
          </div>
        </section>
      )}


      {/* Rodada 3P — piloto visual: resumo objetivo + sumário da página. */}
      {(data.resumo?.length || data.toc?.length) && (
        <section className="border-b border-border bg-secondary py-8">
          <div className="container mx-auto grid gap-5 px-4 lg:grid-cols-2">
            {data.resumo && data.resumo.length > 0 && (
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  Resumo do serviço
                </p>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {data.resumo.map((item) => (
                    <div key={item.label}>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {item.label}
                      </dt>
                      <dd className="text-sm font-medium text-foreground">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {data.toc && data.toc.length > 0 && <PageTableOfContents items={data.toc} />}
          </div>
        </section>
      )}

      {/* Rodada 3Q — faixa compacta de confiança (ocorrência única) */}
      {data.confianca && <TrustStrip variant="compact" className="border-b border-border" />}

      {data.caixasPosicao === "antes-incluso" && caixasBlock}

      {/* Enriquecimento 2 — resposta direta antes do conteúdo comercial */}
      {enriquecimento?.respostaRapida && (
        <section className="bg-background pt-10">
          <div className="container mx-auto max-w-3xl px-4">
            <RespostaRapida texto={enriquecimento.respostaRapida} />
          </div>
        </section>
      )}




      {/* O que está incluso */}
      <section id="incluso" className="scroll-mt-24 py-14 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="commercial-chapter text-2xl md:text-3xl font-heading font-bold text-foreground mb-8">
            O que está incluso
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.incluso.map((item) => (
              <div
                key={item.title}
                className="flex gap-3 rounded-xl border border-border bg-card p-5"
              >
                <CheckCircle className="h-5 w-5 flex-shrink-0 text-[hsl(var(--accent))]" />
                <div>
                  <h3 className="font-bold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sinais de que você precisa do serviço */}
      <section id="quando-chamar" className="scroll-mt-24 py-14 md:py-16 bg-secondary">
        <div className="container mx-auto px-4">
          <h2 className="commercial-chapter text-2xl md:text-3xl font-heading font-bold text-foreground mb-8">
            Quando faz sentido chamar o técnico
          </h2>
          <div className="mx-auto grid max-w-3xl gap-3">
            {data.sinais.map((s) => (
              <div
                key={s}
                className="flex items-center gap-3 rounded-lg border border-border bg-background p-4"
              >
                <ArrowRight className="h-5 w-5 flex-shrink-0 text-[hsl(var(--accent))]" />
                <span className="text-foreground">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {data.caixasPosicao === "apos-sinais" && caixasBlock}



      {/* Como funciona */}
      <section id="como-funciona" className="scroll-mt-24 py-14 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-8">
            Como funciona
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.processo.map((p) => (
              <div key={p.step} className="rounded-xl border border-border bg-card p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-[hsl(var(--accent))] text-lg font-bold text-accent-foreground">
                  {p.step}
                </div>
                <h3 className="font-bold text-foreground">{p.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rodada 3Q — CTA intermediário (mesmo fluxo de triagem do hero) */}
      {data.ctaIntermediario && (
        <InlineTriageCTA
          href={waHref}
          entry={entryAt("meio")}
          titulo={data.ctaIntermediario.titulo}
          texto={data.ctaIntermediario.texto}
          label={data.ctaIntermediario.label}
          location={`${data.trackingKey}_meio`}
          onClick={handleCtaAt("meio")}
        />
      )}

      {/* O que pode influenciar o valor */}
      {data.fatoresValor && data.fatoresValor.length > 0 && (
        <section id="fatores-valor" className="scroll-mt-24 py-14 md:py-16 bg-secondary">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-3">
              O que pode influenciar o valor
            </h2>
            <p className="mb-8 max-w-2xl text-muted-foreground">
              {isMontagem
                ? "Os valores de referência de montagem são de mão de obra; componentes, licenças e demais adicionais dependem da configuração e do orçamento aprovado. O valor final considera:"
                : <>Não trabalhamos com preço fechado universal. O diagnóstico começa a partir de{" "}
                  {siteConfig.minPriceLabel} e o valor final depende de fatores reais avaliados caso a caso:</>}
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.fatoresValor.map((item) => (
                <div key={item.title} className="rounded-xl border border-border bg-background p-5">
                  <h3 className="font-bold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Atendimento residencial e empresarial */}
      {data.atendimento && (
        <section className="py-14 md:py-16 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-8">
              Atendimento residencial e empresarial em Curitiba e região
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-bold text-foreground">Residencial</h3>
                <p className="mt-2 text-muted-foreground">{data.atendimento.residencial}</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-bold text-foreground">Empresarial</h3>
                <p className="mt-2 text-muted-foreground">{data.atendimento.empresarial}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {(() => {
        const imgs = data.imagens ?? imagensParaServico(data.trackingKey);
        if (!imgs) return null;
        return (
          <RealImageSection
            imageKey={imgs.primary}
            secondaryImageKey={imgs.secondary}
            caption={imgs.caption}
            secondaryCaption={imgs.secondaryCaption}
            layout={imgs.secondary ? "duo" : "single"}
          />
        );
      })()}

      {data.extra}

      <EditorialContentLinks path={`/servicos/${data.path}`} />

      {/* Conteúdo local aprofundado — reforço de SEO local em Curitiba */}
      {data.blocoLocal && data.blocoLocal.length > 0 && (
        <section className="py-14 md:py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl space-y-10">
              {data.blocoLocal.map((bloco) => (
                <article key={bloco.titulo}>
                  <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-4">
                    {bloco.titulo}
                  </h2>
                  <div className="space-y-4">
                    {bloco.paragrafos.map((p, i) => (
                      <p key={i} className="text-muted-foreground leading-relaxed">
                        {p}
                      </p>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}



      {/* Enriquecimento 2 — tabela diagnóstica e blocos de decisão */}
      {(enriquecimento?.tabelaDiagnostica || enriquecimento?.tabelaExtra || enriquecimento?.blocos) && (
        <section className="bg-background pb-4">
          <div className="container mx-auto max-w-3xl px-4">
            {enriquecimento?.tabelaDiagnostica ? (
              <TabelaDiagnosticaBloco tabela={enriquecimento.tabelaDiagnostica} />
            ) : null}
            <BlocosTecnicos blocos={enriquecimento?.blocos} />
            {enriquecimento?.tabelaExtra ? (
              <TabelaDiagnosticaBloco tabela={enriquecimento.tabelaExtra} id="tabela-decisao" />
            ) : null}
            <FontesPrimarias fontes={enriquecimento?.fontes} />
          </div>
        </section>
      )}

      {/* Rodada 4D — bloco B2B autoral (fail-closed por rota) */}
      <BlocosB2b4d path={`/servicos/${data.path}`} />
      <BlocosRedes4e path={`/servicos/${data.path}`} />

      <PoliticaAtendimentoBloco />


      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 py-14 md:py-16 bg-secondary">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-8">
            Perguntas frequentes
          </h2>
          <div className="mx-auto max-w-3xl space-y-4">
            {data.faqs.map((f) => (
              <div key={f.question} className="rounded-xl border border-border bg-background p-6">
                <h3 className="font-bold text-foreground">{f.question}</h3>
                <p className="mt-2 text-muted-foreground">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-[hsl(var(--hero-bg))] py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-heading font-bold">
            {isEmpresarial ? "Quer organizar o suporte da sua empresa?" : "Vamos resolver isso hoje?"}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-white/80">
            Fale direto com o técnico pelo WhatsApp. Diagnóstico honesto e valor aprovado antes de
            qualquer serviço.
          </p>
          <a
            {...portalCta(entryAt("final"))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleCtaAt("final")}
            className={`${CTA_BASE} mt-7`}
          >
            {isEmpresarial ? heroB2B.ctaPrimario : "Iniciar atendimento"}
          </a>
        </div>
      </section>

      {/* Serviços relacionados */}
      {data.relacionados.length > 0 && (
        <section className="py-10 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="mb-4 text-center text-xl font-heading font-bold text-foreground">
              Serviços relacionados
            </h2>
            <div className="flex flex-wrap justify-center gap-3">
              {data.relacionados.map((r) => (
                <Link
                  key={r.to}
                  to={r.to}
                  className="rounded-lg border border-border bg-card px-5 py-2.5 text-sm text-foreground transition-colors hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]"
                >
                  {r.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Atendimento local — links internos para bairros, cidades e problemas próximos */}
      {data.linksLocais && data.linksLocais.length > 0 && (
        <section className="py-10 bg-secondary">
          <div className="container mx-auto px-4">
            <h2 className="mb-2 text-center text-xl font-heading font-bold text-foreground">
              Atendimento local em Curitiba e região
            </h2>
            <p className="mx-auto mb-5 max-w-2xl text-center text-sm text-muted-foreground">
              Atendemos os principais bairros de Curitiba e cidades da região metropolitana.
              Veja também os problemas mais buscados e a página da sua região:
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {data.linksLocais.map((r) => (
                <Link
                  key={r.to}
                  to={r.to}
                  className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm text-foreground transition-colors hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]"
                >
                  {r.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}



      <InterlinkingBlock />
      </main>
      <Footer />
      {/* Conversão mobile: CTA fixo com a mensagem de funil do próprio serviço */}
      <SessionMobileServicoCta
        entry={entryAt("mobile_sticky")}
        trackingKey={data.trackingKey}
        etapas={etapasFunil}
        ctaLabel={isEmpresarial ? heroB2B.ctaPrimario : undefined}
        onTrack={(variant) => handleCtaAt("mobile_sticky", variant)()}
      />
    </div>
  );
};

export default ServicoLandingLayout;
