import { useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  House,
  Laptop,
  MapPin,
  MessageCircle,
  Monitor,
  Printer,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageSEO } from "@/components/PageSEO";
import { PortalEntry } from "@/components/commercial/PortalEntry";
import {
  brasilEntry,
  portalCta,
} from "@/components/commercial/portalEntryContext";
import { commercialConfig } from "@/lib/config/commercial";
import { trackPageView } from "@/lib/analytics";
import { absoluteUrl } from "@/lib/siteConfig";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";
import { nationalSupportCampaign } from "../../config/national-support-campaign.mjs";

const {
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  faq,
} = nationalSupportCampaign;
const {
  presentialVisit: visit,
  remoteSupport: remote,
  attendanceRates,
  pricingDisclaimer,
} = commercialConfig;
const normal = attendanceRates.normal;

const services = [
  {
    icon: Monitor,
    title: "PC e notebook",
    description:
      "Lentidão, travamentos, falhas ao ligar e avaliação de hardware.",
  },
  {
    icon: Laptop,
    title: "Windows e programas",
    description: "Erros do sistema, drivers, instalações e configurações.",
  },
  {
    icon: Printer,
    title: "Impressoras",
    description: "Instalação, conexão, fila de impressão e periféricos.",
  },
  {
    icon: Wifi,
    title: "Internet e Wi-Fi",
    description: "Rede instável, roteadores e dispositivos sem conexão.",
  },
];
const steps = [
  {
    title: "Informe sua cidade e o problema",
    description:
      "A triagem identifica o equipamento, o sintoma e o local de atendimento, sem presumir seu município.",
  },
  {
    title: "Consultamos um técnico da região",
    description:
      "Verificamos especialidade, cobertura, deslocamento e agenda para a visita no seu endereço.",
  },
  {
    title: "Aprove o orçamento e agende",
    description:
      "Continue pelo WhatsApp com o resumo revisado. O escopo, o valor e o horário são confirmados antes da visita.",
  },
];
const ctaClass =
  "inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-center font-bold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto";

export default function OfertaSuporteBrasil() {
  const heroEntry = brasilEntry("hero");
  useEffect(() => {
    trackPageView(PATH, TITLE);
  }, []);
  useJsonLdSlot(
    SCHEMA_SLOTS.faq,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": absoluteUrl(PATH) + "#faq",
      mainEntity: faq.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
    SLOT_PRIORITY.page,
  );

  return (
    <div className="min-h-screen bg-background">
      <PageSEO
        title={TITLE}
        description={DESCRIPTION}
        path={PATH}
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Serviços", path: "/servicos" },
          { name: "Suporte Brasil", path: PATH },
        ]}
      />
      <Header editorialContext="Oferta de suporte em todo o Brasil" />
      <Breadcrumbs
        items={[
          { label: "Serviços", href: "/servicos" },
          { label: "Suporte Brasil" },
        ]}
      />
      <main>
        <section
          className="relative isolate overflow-hidden bg-[#071521] text-white"
          aria-labelledby="oferta-brasil-title"
        >
          <div
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.22),transparent_60%)]"
            aria-hidden="true"
          />
          <div className="container mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full border border-cyan-100/25 bg-cyan-100/10 px-4 py-2 text-xs font-bold uppercase tracking-wide text-cyan-100">
                <MapPin className="h-4 w-4" aria-hidden="true" /> Atendimento em
                todo o Brasil
              </p>
              <h1
                id="oferta-brasil-title"
                className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl"
              >
                Suporte de informática em todo o Brasil
                <span className="mt-2 block text-2xl font-bold text-emerald-300 sm:text-3xl lg:text-4xl">
                  Um técnico da sua região pode ir até você.
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                Computador lento, Windows com erros, impressora sem funcionar ou
                Wi-Fi instável? Solicite uma visita técnica na sua casa ou
                empresa, em qualquer região do Brasil, conforme disponibilidade
                local.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-200">
                <span className="inline-flex items-center gap-2">
                  <House
                    className="h-5 w-5 text-emerald-300"
                    aria-hidden="true"
                  />{" "}
                  No seu endereço
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck
                    className="h-5 w-5 text-emerald-300"
                    aria-hidden="true"
                  />{" "}
                  Orçamento aprovado antes
                </span>
              </div>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a
                  {...portalCta(heroEntry)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ctaClass}
                >
                  <MessageCircle
                    className="h-5 w-5 shrink-0"
                    aria-hidden="true"
                  />{" "}
                  Consultar técnico na minha cidade{" "}
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
            <aside
              className="min-w-0 rounded-3xl border border-emerald-200/25 bg-white/[0.07] p-5 sm:p-7"
              aria-label="Condições da visita técnica"
            >
              <p className="text-sm font-bold uppercase tracking-wide text-emerald-200">
                Visita técnica presencial
              </p>
              <p className="mt-4 text-sm text-slate-200">A partir de</p>
              <p className="mt-1 text-5xl font-black tracking-tight text-white sm:text-6xl">
                {visit.startingPriceLabel}
              </p>
              <p className="mt-3 text-base font-semibold text-emerald-200">
                Até {visit.startingTimeLabel} no horário normal (
                {normal.windowLabel})
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-200">
                O valor inicial remunera o tempo técnico no endereço, para
                serviços compatíveis. Disponibilidade, eventual deslocamento e
                adicionais são confirmados antes do agendamento.
              </p>
              <a
                href="#condicoes"
                className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-white underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                Confira todas as condições
              </a>
            </aside>
          </div>
        </section>
        <section
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16"
          aria-labelledby="servicos-brasil-title"
        >
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-wide text-accent">
              O que podemos avaliar
            </p>
            <h2
              id="servicos-brasil-title"
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Suporte para sua rotina, em casa ou na empresa
            </h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <span className="inline-flex rounded-xl bg-accent/10 p-3 text-accent">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>
        <section
          className="border-y border-border bg-muted/30 py-12 md:py-16"
          aria-labelledby="cobertura-brasil-title"
        >
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
            <div className="min-w-0">
              <h2
                id="cobertura-brasil-title"
                className="text-3xl font-bold tracking-tight"
              >
                Atendimento nacional, com profissionais locais
              </h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Solicitações de capitais, regiões metropolitanas e cidades do
                interior são bem-vindas. Buscamos a cobertura adequada para o
                endereço informado, sem prometer presença imediata em todos os
                municípios.
              </p>
              <ul className="mt-6 space-y-4">
                <li className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Curitiba e Região Metropolitana:</strong>{" "}
                    atendimento pela operação própria, mediante disponibilidade.{" "}
                    <a
                      href="/oferta-suporte-curitiba"
                      className="underline underline-offset-4"
                    >
                      Ver oferta regional
                    </a>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Demais localidades:</strong> consulta à rede
                    nacional em busca de um técnico parceiro da sua cidade ou
                    região.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Sem disponibilidade de visita?</strong> Podemos
                    avaliar o{" "}
                    <a
                      href="/atendimento-remoto"
                      className="underline underline-offset-4"
                    >
                      suporte remoto
                    </a>
                    , quando o problema for compatível.
                  </span>
                </li>
              </ul>
            </div>
            <div
              className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6"
              data-ai-entry-slot="campaign"
            >
              <h3 className="text-xl font-bold">
                Conte o que está acontecendo
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Informe sua cidade, estado e o problema para iniciar a triagem.
              </p>
              <PortalEntry entry={heroEntry} />
            </div>
          </div>
        </section>
        <section
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16"
          aria-labelledby="passos-brasil-title"
        >
          <h2
            id="passos-brasil-title"
            className="text-center text-3xl font-bold tracking-tight"
          >
            Como agendar o atendimento
          </h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map(({ title, description }, i) => (
              <li
                key={title}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 font-bold text-accent">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </section>
        <section
          id="condicoes"
          className="scroll-mt-24 border-y border-border bg-muted/30 py-12 md:py-16"
          aria-labelledby="condicoes-brasil-title"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2
              id="condicoes-brasil-title"
              className="text-3xl font-bold tracking-tight"
            >
              Preços e condições da campanha
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <article className="rounded-2xl border border-border bg-card p-5">
                <h3 className="text-xl font-bold">Visita no endereço</h3>
                <p className="mt-3 text-sm leading-relaxed">
                  {visit.billingRule}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                  {visit.travelPolicy}
                </p>
              </article>
              <article className="rounded-2xl border border-border bg-card p-5">
                <h3 className="text-xl font-bold">Alternativa remota</h3>
                <p className="mt-3 text-sm leading-relaxed">
                  {remote.billingRule}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                  {remote.scopeLabel}
                </p>
              </article>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              {pricingDisclaimer}{" "}
              <a
                href="/precos-e-politicas"
                className="font-semibold underline underline-offset-4"
              >
                Ver preços e políticas
              </a>
              .
            </p>
          </div>
        </section>
        <section
          className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16"
          aria-labelledby="faq-brasil-title"
        >
          <h2
            id="faq-brasil-title"
            className="text-3xl font-bold tracking-tight"
          >
            Perguntas sobre o atendimento nacional
          </h2>
          <div className="mt-6 space-y-3">
            {faq.map(({ question, answer }) => (
              <details
                key={question}
                className="rounded-xl border border-border bg-card p-4"
              >
                <summary className="cursor-pointer font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {question}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </section>
        <section
          className="bg-[#071521] px-4 py-12 text-center text-white md:py-16"
          aria-labelledby="final-brasil-title"
        >
          <div className="mx-auto max-w-3xl">
            <h2
              id="final-brasil-title"
              className="text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Seu computador precisa de ajuda?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-200">
              Consulte um técnico da sua região e confirme a melhor forma de
              atendimento. Sem compromisso de agendamento até aprovar as
              condições.
            </p>
            <a
              {...portalCta(brasilEntry("final"))}
              target="_blank"
              rel="noopener noreferrer"
              className={`${ctaClass} mt-6`}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" /> Solicitar
              atendimento na minha cidade
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
