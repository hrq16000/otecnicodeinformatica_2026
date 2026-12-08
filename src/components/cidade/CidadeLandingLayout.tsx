import { LocalPriorityCta } from "@/components/local/LocalPriorityJourney";
import { ConversationalEntry } from "@/components/ConversationalEntry";
import { portalComposerProps } from "@/components/commercial/portalComposerProps";
import "@/components/commercial/commercial-layouts.css";
import { useEffect, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import {
  MapPin,
  CheckCircle,
  ArrowRight,
  MessageCircle,
  Home,
  Building2,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
import { PageSEO } from "@/components/PageSEO";
import { isNoindex } from "@/lib/localIndexPolicy";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";
import { FastHeader } from "@/components/FastHeader";
import { Footer } from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { siteConfig, absoluteUrl } from "@/lib/siteConfig";
import { createPortalEntry, portalCta, type PortalEntryContext } from "@/components/commercial/portalEntryContext";
import { trackPageView, trackCTAClick } from "@/lib/analytics";
import { BlocosLocal4c } from "@/components/local/BlocosLocal4c";
import {
  SERVICOS_CANONICOS,
  CIDADES,
  PROCESSO_ATENDIMENTO,
  MODALIDADES_ATENDIMENTO,
  CURITIBA_BAIRROS,
  type CidadeData,
} from "@/lib/cidadesData";

const CTA_CLASS =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-accent px-7 text-base font-bold text-accent-foreground shadow-[0_14px_34px_-10px_hsl(var(--accent)/0.6)] motion-surface hover:shadow-[0_18px_40px_-12px_hsl(var(--accent)/0.55)]";

export const CidadeLandingLayout = ({ data, priorityEntry }: {
  data: CidadeData;
  /** Opt-in slot for the priority São José dos Pinhais route; other city routes stay unchanged. */
  priorityEntry?: (entry: PortalEntryContext, fallback: ReactNode) => ReactNode;
}) => {
  const path = `/tecnico-informatica-${data.slug}`;
  const heroEntry = createPortalEntry({
    surface: "city", route: path, ctaLocation: "cidade_hero",
    title: `Atendimento de informática em ${data.cidade}`, intent: "triage",
    suggestedArea: { city: data.cidade, uf: "PR" },
  });

  useEffect(() => {
    trackPageView(path, data.h1);
  }, [path, data.h1]);

  const handleCta = (location: string) => trackCTAClick("whatsapp", location);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: data.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  // A cidade é área atendida do serviço; não uma nova unidade física.
  useJsonLdSlot(SCHEMA_SLOTS.service, {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(path)}#service`,
    name: `Atendimento técnico em ${data.cidade}`,
    description: data.metaDescription,
    url: absoluteUrl(path),
    provider: { "@id": `${siteConfig.baseUrl}/#localbusiness` },
    areaServed: { "@type": "City", name: data.cidade, containedInPlace: { "@type": "State", name: "Paraná" } },
  }, SLOT_PRIORITY.page);
  useJsonLdSlot(SCHEMA_SLOTS.faq, faqSchema, SLOT_PRIORITY.page);

  return (
    <div className="min-h-screen bg-background">
      <PageSEO
        title={data.metaTitle}
        description={data.metaDescription}
        path={path}
        noindex={isNoindex(path)}
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Serviços", path: "/servicos" },
          { name: data.cidade, path },
        ]}
      />

      <FastHeader />
      <main className="pt-[var(--site-header-height)]">
        <Breadcrumbs items={[{ label: "Serviços", href: "/servicos" }, { label: data.cidade }]} />

        {/* Hero local */}
        <section className="commercial-hero relative overflow-hidden border-b border-border/60 bg-secondary/40">
          <div className={priorityEntry ? "container mx-auto grid gap-4 py-4 md:gap-6 md:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start" : "container mx-auto py-12 md:py-16"}>
            <div className={priorityEntry ? "min-w-0" : "max-w-3xl"}>
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-sm font-semibold text-accent">
                <MapPin className="h-4 w-4" />
                {data.eyebrow}
              </span>
              <h1 className={priorityEntry ? "mt-3 text-3xl font-heading font-bold leading-tight text-foreground lg:text-5xl" : "mt-5 text-3xl font-heading font-bold leading-tight text-foreground md:text-5xl"}>
                {data.h1}{" "}
                <span className="text-accent">{data.h1Accent}</span>
              </h1>
              <p className={priorityEntry ? "mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg" : "mt-5 max-w-2xl text-lg text-muted-foreground"}>{data.subtitulo}</p>
              {!priorityEntry && (
                <div data-ai-entry-slot="city" className="mt-8 min-w-0">
                  <a
                    {...portalCta(heroEntry)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-wa-source="whatsapp_cta"
                    data-city={data.cidade}
                    onClick={() => handleCta("cidade_hero")}
                    className={CTA_CLASS}
                  >
                    <MessageCircle className="h-5 w-5" />
                    Iniciar atendimento
                  </a>
                </div>
              )}
            </div>
            {priorityEntry?.(heroEntry, (
              <LocalPriorityCta
                entry={heroEntry}
                data-city={data.cidade}
                className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent underline underline-offset-4"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Prefiro a triagem guiada
              </LocalPriorityCta>
            ))}
          </div>
        </section>

        {/* Proposta local + perfil */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto grid gap-10 lg:grid-cols-[1.6fr_1fr]">
            <div>
              <h2 className="commercial-chapter text-2xl font-heading font-bold text-foreground md:text-3xl">
                Atendimento técnico em {data.cidade}
              </h2>
              <div className="mt-5 space-y-4 text-muted-foreground">
                {data.proposta.map((par, i) => (
                  <p key={i}>{par}</p>
                ))}
                <p>
                  A página descreve a cobertura de {data.cidade}, sem indicar endereço de estabelecimento. Para software e configuração, consulte o <Link to="/atendimento-remoto" className="text-accent underline">atendimento remoto</Link>; para problemas físicos, a triagem confirma visita, coleta ou a possibilidade de atendimento por parceiro, conforme a agenda. Veja também <Link to="/areas-atendidas" className="text-accent underline">áreas atendidas</Link> e modalidades antes de contratar.
                </p>
              </div>
              {/* A proposta local antecede o controle compartilhado: conteúdo regional
                  continua em primeiro plano no HTML e o composer permanece acessível. */}
              {!priorityEntry && (
                <div className="mt-8 min-w-0 max-w-3xl text-left">
                  <ConversationalEntry key={heroEntry.route} {...portalComposerProps(heroEntry)} />
                </div>
              )}
              {data.contextoLocal?.length ? (
                <div className="mt-8">
                  <h3 className="text-xl font-heading font-bold text-foreground">
                    O que costuma aparecer nos chamados de {data.cidade}
                  </h3>
                  <div className="mt-4 space-y-4 text-muted-foreground">
                    {data.contextoLocal.map((par, i) => (
                      <p key={i}>{par}</p>
                    ))}
                  </div>
                </div>
              ) : null}
              {data.logisticaLocal?.length ? (
                <div className="mt-8">
                  <h3 className="text-xl font-heading font-bold text-foreground">
                    Deslocamento, acesso e agendamento em {data.cidade}
                  </h3>
                  <div className="mt-4 space-y-4 text-muted-foreground">
                    {data.logisticaLocal.map((par, i) => (
                      <p key={i}>{par}</p>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            <aside className="commercial-info-panel rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold text-foreground">Perfil local</h3>
              <ul className="mt-4 space-y-3">
                {data.perfilLocal.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        {/* Ponte editorial: a página local também orienta antes de converter. */}
        <section className="border-b border-border/60 bg-background py-12 md:py-16" aria-labelledby="leituras-cidade">
          <div className="container mx-auto">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-accent">
                <BookOpen className="h-4 w-4" aria-hidden="true" /> Conteúdo técnico
              </span>
              <h2 id="leituras-cidade" className="mt-2 text-2xl font-heading font-bold text-foreground md:text-3xl">
                Entenda o problema antes de solicitar atendimento
              </h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                A cidade informa onde atendemos; estes guias ajudam a entender o que observar no
                computador, notebook ou rede. Se a orientação já resolver a dúvida, não há motivo
                para contratar um serviço.
              </p>
            </div>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {[
                ["Atlas de Informática", "/guia-tecnico-informatica", "Trilhas de fundamentos, sintomas, verificações seguras e decisões."],
                ["Computador lento", "/problemas/computador-lento", "Separe memória, armazenamento, temperatura e software antes de trocar peças."],
                ["Como proteger seus arquivos", "/blog/backup-como-proteger-seus-arquivos", "Backup é cópia recuperável e testada — não apenas outra pasta no mesmo disco."],
              ].map(([label, to, desc]) => (
                <Link key={to} to={to} className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent/50">
                  <h3 className="font-semibold text-foreground group-hover:text-accent">{label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                    Ler guia <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Serviços atendidos na cidade */}
        <section className="border-y border-border/60 bg-secondary/40 py-12 md:py-16">
          <div className="container mx-auto">
            <h2 className="commercial-chapter text-2xl font-heading font-bold text-foreground md:text-3xl">
              Serviços atendidos em {data.cidade}
            </h2>
            <p className="mt-2 text-muted-foreground">
              Consulte os serviços principais e, quando disponíveis, os detalhes de atendimento na cidade.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[...(data.servicosLocais ?? []), ...SERVICOS_CANONICOS].map((s) => (
                <Link
                  key={s.to}
                  to={s.to}
                  className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/50"
                >
                  <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground group-hover:text-accent">{s.label}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground commercial-editorial-arrow group-hover:text-accent" />
                </Link>
              ))}
            </div>
            <div className="mt-6">
              <Link to="/servicos" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
                Ver todos os serviços <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Formas de atendimento (modalidades) */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Formas de atendimento em {data.cidade}
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              A modalidade é definida na triagem, conforme o equipamento e o problema. Nem todo caso
              permite atendimento no local — parte dos reparos segue para bancada por coleta e entrega.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {MODALIDADES_ATENDIMENTO.map((m) => (
                <Link
                  key={m.to}
                  to={m.to}
                  className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/50"
                >
                  <ArrowRight className="mt-1 h-4 w-4 flex-shrink-0 text-accent" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground group-hover:text-accent">{m.label}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{m.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Bairros atendidos — somente Curitiba é página-mãe dos bairros curados */}
        {data.slug === "curitiba" && (
          <section className="border-y border-border/60 bg-secondary/40 py-12 md:py-16">
            <div className="container mx-auto">
              <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
                Bairros atendidos em Curitiba
              </h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Veja páginas com o atendimento por bairro. A logística é combinada por WhatsApp em toda a cidade.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {CURITIBA_BAIRROS.map((b) => (
                  <Link
                    key={b.to}
                    to={b.to}
                    className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/50"
                  >
                    <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground group-hover:text-accent">{b.label}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{b.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {data.slug !== "curitiba" && data.bairrosIndexaveis?.length ? (
          <section className="border-y border-border/60 bg-secondary/40 py-12 md:py-16">
            <div className="container mx-auto">
              <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
                Bairros de {data.cidade} com páginas próprias
              </h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Consulte os guias de cada bairro para ver sintomas, decisões técnicas e caminhos de atendimento com conteúdo próprio para aquela rota.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.bairrosIndexaveis.map((b) => (
                  <Link
                    key={b.to}
                    to={b.to}
                    className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/50"
                  >
                    <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground group-hover:text-accent">{b.label}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{b.desc}</p>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground commercial-editorial-arrow group-hover:text-accent" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* Malha cidade ↔ cidade: toda landing local aponta para as demais
            cidades reais, sem criar combinações programáticas rasas. */}
        <section className="border-b border-border/60 bg-background py-12 md:py-16">
          <div className="container mx-auto">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Outras cidades atendidas na região
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Compare a cobertura e encontre a página local correspondente à sua cidade. Cada uma
              mantém informações próprias sobre logística, sintomas e formas de atendimento.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {Object.values(CIDADES)
                .filter((cidade) => cidade.slug !== data.slug)
                .map((cidade) => (
                  <Link
                    key={cidade.slug}
                    to={`/tecnico-informatica-${cidade.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-accent/45 hover:text-accent"
                  >
                    <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {cidade.cidade}
                  </Link>
                ))}
            </div>
            <Link to="/bairros" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
              Ver bairros atendidos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>


        {/* Quando chamar um técnico */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Quando chamar um técnico em {data.cidade}
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.quandoChamar.map((q, i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold text-foreground">{q.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{q.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section className="border-y border-border/60 bg-secondary/40 py-12 md:py-16">
          <div className="container mx-auto">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Como funciona o atendimento
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {PROCESSO_ATENDIMENTO.map((p) => (
                <div key={p.step} className="rounded-xl border border-border bg-card p-5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 font-bold text-accent">
                    {p.step}
                  </span>
                  <h3 className="mt-3 font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Preços e políticas + residencial/empresarial */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-6">
              <ShieldCheck className="h-8 w-8 text-accent" />
              <h3 className="mt-3 text-lg font-semibold text-foreground">Preços e políticas</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Diagnóstico/visita a partir de <strong className="text-foreground">{siteConfig.minPriceLabel}</strong>{" "}
                quando aplicável. O valor final depende de equipamento, deslocamento, urgência, complexidade,
                peças e da condição real do problema. Nada é executado sem sua aprovação.
              </p>
              <Link to="/precos-e-politicas" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
                Ver preços e políticas <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <Home className="h-8 w-8 text-accent" />
              <h3 className="mt-3 text-lg font-semibold text-foreground">Atendimento residencial</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Atendimento a domicílio ou por coleta e entrega em {data.cidade}, com horário combinado e
                diagnóstico transparente antes de aprovar o serviço.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <Building2 className="h-8 w-8 text-accent" />
              <h3 className="mt-3 text-lg font-semibold text-foreground">Atendimento empresarial</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Suporte a estações de trabalho, servidores locais e rede da empresa, de forma pontual ou
                recorrente sob consulta, para reduzir paradas.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ local */}
        <section className="border-t border-border/60 bg-secondary/40 py-12 md:py-16">
          <div className="container mx-auto max-w-3xl">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Perguntas frequentes — {data.cidade}
            </h2>
            <div className="mt-8 space-y-4">
              {data.faqs.map((f, i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold text-foreground">{f.question}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="py-14">
          <div className="container mx-auto">
            <div className="rounded-2xl border border-border bg-card p-8 text-center md:p-12">
              <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
                Precisa de um técnico em {data.cidade}?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
                {priorityEntry
                  ? "Descreva o problema na triagem, confirme a modalidade e revise as condições antes de agendar."
                  : "Descreva o problema pelo WhatsApp. Você recebe as primeiras orientações e, se fizer sentido, combinamos a avaliação do equipamento."}
              </p>
              <div className="mt-7">
                {priorityEntry ? (
                  <LocalPriorityCta entry={{ ...heroEntry, ctaLocation: "cidade_final" }} data-city={data.cidade} className={CTA_CLASS}>
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    Iniciar atendimento
                  </LocalPriorityCta>
                ) : (
                <a
                  {...portalCta({ ...heroEntry, ctaLocation: "cidade_final" })}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-wa-source="whatsapp_cta"
                  data-city={data.cidade}
                  onClick={() => handleCta("cidade_final")}
                  className={CTA_CLASS}
                >
                  <MessageCircle className="h-5 w-5" />
                  Iniciar atendimento
                </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Rodada 4C — conteúdo local autoral; fail-closed por cidade. */}
        <BlocosLocal4c path={path} />
      </main>

      <Footer />
    </div>
  );
};

export default CidadeLandingLayout;
