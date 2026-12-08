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
  NationalCoverageLookup,
  NationalServiceShortcuts,
  useNationalSupportLocation,
} from "@/components/commercial/NationalSupportJourney";
import { NationalCampaignRelatedLinks } from "@/components/seo/NationalCampaignRelatedLinks";
import { BrasilHeroPhoto, BrasilServicePhoto, BRASIL_SERVICE_PHOTOS } from "@/components/commercial/BrasilCampaignPhotography";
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
    photo: BRASIL_SERVICE_PHOTOS.computadores,
    title: "PC e notebook",
    description:
      "Lentidão, travamentos, falhas ao ligar e avaliação de hardware.",
  },
  {
    icon: Laptop,
    photo: BRASIL_SERVICE_PHOTOS.sistemas,
    title: "Windows e programas",
    description: "Erros do sistema, drivers, instalações e configurações.",
  },
  {
    icon: Printer,
    photo: BRASIL_SERVICE_PHOTOS.impressoras,
    title: "Impressoras",
    description: "Instalação, conexão, fila de impressão e periféricos.",
  },
  {
    icon: Wifi,
    photo: BRASIL_SERVICE_PHOTOS.redes,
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
  "inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-emerald-300 px-4 py-3 text-center text-base font-bold text-slate-950 shadow-lg shadow-emerald-950/25 transition-[background-color,transform] hover:bg-emerald-200 motion-safe:active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:w-auto";

export default function OfertaSuporteBrasil() {
  const heroEntry = brasilEntry("hero");
  const [locality, setLocality] = useNationalSupportLocation();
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
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.18),transparent_60%)]"
            aria-hidden="true"
          />
          <div className="mx-auto max-w-7xl px-4 pb-7 pt-6 sm:px-6 sm:pb-10 sm:pt-9 lg:px-8 lg:py-14">
            <div className="grid min-w-0 items-center gap-5 md:grid-cols-[1.08fr_0.92fr] md:gap-8 lg:gap-12">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden="true" />
                  Atendimento em todo o Brasil
                </p>
                <h1
                  id="oferta-brasil-title"
                  className="mt-3 font-heading text-[2rem] font-bold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl xl:text-[3.5rem]"
                >
                  Suporte de informática em todo o Brasil
                  <span className="mt-2 block text-lg font-semibold leading-snug text-emerald-200 lg:text-2xl">
                    Um técnico da sua região pode ir até você.
                  </span>
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                  Computador lento, Windows com erros, impressora sem funcionar ou
                  Wi-Fi instável? Solicite atendimento na sua casa ou empresa,
                  conforme disponibilidade local.
                </p>
                <aside
                  data-brasil-visit-price
                  aria-label="Condições da visita técnica"
                  className="mt-4 rounded-2xl border border-emerald-300/25 bg-white/[0.07] px-4 py-3 sm:px-5 sm:py-4"
                >
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-200">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Visita técnica presencial
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0">
                    <span className="text-sm font-medium text-slate-200">A partir de</span>
                    <span className="font-heading text-[2.5rem] font-bold leading-none tracking-tight text-white sm:text-5xl">
                      {visit.startingPriceLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-emerald-100 sm:text-sm">
                    Até {visit.startingTimeLabel} no horário normal ({normal.windowLabel})
                  </p>
                </aside>
                <div className="mt-4 flex flex-col gap-2.5">
                  <a
                    {...portalCta(heroEntry)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={ctaClass}
                  >
                    <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    Consultar técnico na minha cidade
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                  <p className="text-xs leading-relaxed text-slate-300">
                    Valor inicial para tempo técnico no endereço, em serviços compatíveis. Agenda,
                    deslocamento e adicionais confirmados antes do agendamento.{" "}
                    <a href="#condicoes" className="font-semibold text-white underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
                      Confira todas as condições
                    </a>
                  </p>
                </div>
              </div>
              <BrasilHeroPhoto />
            </div>
            <ul className="mt-6 grid gap-3 border-t border-white/15 pt-5 text-sm text-slate-100 sm:grid-cols-3 md:gap-5 lg:mt-8">
              <li className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-300/10 text-emerald-200">
                  <House className="h-5 w-5" aria-hidden="true" />
                </span>
                <span><strong className="block">No seu endereço</strong><span className="text-xs text-slate-300">Visita conforme disponibilidade</span></span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-300/10 text-emerald-200">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <span><strong className="block">Técnico da região</strong><span className="text-xs text-slate-300">Cobertura e agenda consultadas</span></span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-300/10 text-emerald-200">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <span><strong className="block">Orçamento antes da visita</strong><span className="text-xs text-slate-300">Condições para sua aprovação</span></span>
              </li>
            </ul>
          </div>
        </section>
        <section
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16 lg:px-8"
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
          <div className="mt-7 grid gap-4 min-[380px]:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {services.map(({ icon: Icon, photo, title, description }) => (
              <article
                key={title}
                className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md motion-reduce:transition-none"
              >
                <BrasilServicePhoto photo={photo} />
                <div className="p-3 sm:p-5">
                  <span className="inline-flex rounded-lg bg-accent/10 p-2 text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 font-heading text-base font-bold leading-snug sm:text-lg">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <NationalCampaignRelatedLinks />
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
            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <NationalCoverageLookup value={locality} onChange={setLocality} />
              <NationalServiceShortcuts
                locality={locality}
                className="mt-6 border-t border-border pt-6"
              />
              <div
                className="mt-6 border-t border-border pt-6"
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
                className="rounded-2xl border border-border bg-card p-5 shadow-sm"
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
                className="rounded-xl border border-border bg-card p-4 transition-colors open:border-accent/50 motion-reduce:transition-none"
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
