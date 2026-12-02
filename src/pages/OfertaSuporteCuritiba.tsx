import "@/components/motion/editorial-cinema.css";
import { useEffect } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  HardDrive,
  Laptop,
  MapPin,
  MessageCircle,
  Monitor,
  Printer,
  ShieldCheck,
  Wifi,
  Wrench,
} from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageSEO } from "@/components/PageSEO";
import { TrustStrip } from "@/components/TrustStrip";
import { commercialConfig } from "@/lib/config/commercial";
import { trackPageView } from "@/lib/analytics";
import { absoluteUrl, whatsappLink } from "@/lib/siteConfig";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";

const PATH = "/oferta-suporte-curitiba";
const TITLE = "Suporte de Informática em Curitiba e Região Metropolitana";
const DESCRIPTION =
  "Suporte remoto e atendimento presencial de informática em Curitiba e RMC. Consulte compatibilidade, cobertura e disponibilidade pelo WhatsApp.";

const policy = commercialConfig;
const remote = policy.remoteSupport;
const visit = policy.presentialVisit;

const faqs = [
  {
    question: "Quando pago pelo suporte remoto?",
    answer: remote.billingRule,
  },
  {
    question: "O que está incluído na visita presencial?",
    answer: visit.billingRule,
  },
  {
    question: "O atendimento está disponível em toda a Região Metropolitana?",
    answer:
      "A cobertura é confirmada conforme município, bairro, agenda e deslocamento. Curitiba e cidades metropolitanas atendidas pelo portal são consultadas no momento do contato; não há disponibilidade garantida em todos os locais.",
  },
  {
    question: "Peças e componentes estão incluídos?",
    answer:
      "Não. Peças, componentes, licenças e materiais não estão incluídos nos valores anunciados. Qualquer item adicional ou mudança de escopo depende de orçamento e aprovação prévios.",
  },
  {
    question: "O atendimento garante que qualquer problema será resolvido?",
    answer:
      "Não. O suporte remoto tem cobrança condicionada à resolução do problema compatível dentro do limite anunciado. A visita presencial remunera o tempo de atendimento técnico contratado e não representa promessa de solução universal.",
  },
];

const problems = [
  {
    icon: Monitor,
    title: "Computador lento ou travando",
    description: "Lentidão, congelamentos, erros e desempenho abaixo do esperado.",
  },
  {
    icon: Laptop,
    title: "Notebook com falhas",
    description: "Dificuldade para ligar, carregar, iniciar ou usar o equipamento.",
  },
  {
    icon: Wifi,
    title: "Internet e Wi-Fi",
    description: "Conexão instável, configuração de rede e dificuldade para conectar.",
  },
  {
    icon: HardDrive,
    title: "Windows e programas",
    description: "Erros do sistema, instalação, configuração, drivers e atualizações.",
  },
  {
    icon: Printer,
    title: "Impressoras e periféricos",
    description: "Falhas de instalação, comunicação, configuração e impressão.",
  },
  {
    icon: Wrench,
    title: "Manutenção e orientação",
    description: "Avaliação técnica para identificar o próximo passo adequado.",
  },
];

const steps = [
  {
    number: "01",
    title: "Conte o que aconteceu",
    description: "Explique o problema, o equipamento e sua cidade ou bairro pelo WhatsApp.",
  },
  {
    number: "02",
    title: "Confirmamos a modalidade",
    description: "Verificamos compatibilidade, cobertura, deslocamento e disponibilidade.",
  },
  {
    number: "03",
    title: "Você aprova antes",
    description: "Apresentamos valor e escopo. O atendimento só começa com sua autorização.",
  },
];

const cities = [
  "Curitiba",
  "São José dos Pinhais",
  "Pinhais",
  "Colombo",
  "Araucária",
  "Campo Largo",
];

function OfertaSuporteCuritiba() {
  const whatsappMessage = (intent: string) =>
    `Contexto: Oferta de suporte de informática em Curitiba e Região Metropolitana (/oferta-suporte-curitiba).\nIntenção inicial: ${intent}. A triagem confirma compatibilidade, modalidade, cobertura e disponibilidade; esta intenção não substitui suas respostas.`;
  const whatsappHref = (intent: string) => whatsappLink(whatsappMessage(intent));

  useEffect(() => {
    trackPageView(PATH, "Oferta de suporte Curitiba e RMC");
  }, []);

  useJsonLdSlot(
    SCHEMA_SLOTS.faq,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": absoluteUrl(PATH) + "#faq",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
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
          { name: "Atendimento", path: "/atendimento" },
          { name: "Suporte Curitiba e RMC", path: PATH },
        ]}
      />
      <Header editorialContext="Oferta de suporte Curitiba e RMC" />
      <Breadcrumbs
        items={[
          { label: "Atendimento", href: "/atendimento" },
          { label: "Suporte Curitiba e RMC" },
        ]}
      />

      <main>
        <figure className="m-0">
          <section className="relative isolate overflow-hidden bg-[#071521] text-white">
            <picture className="oti-cinema-campaign-image absolute inset-0 -z-20 block h-full w-full">
              <source
                media="(max-width: 640px)"
                srcSet="/fotos/bancada-tecnica-mobile.webp"
                type="image/webp"
              />
              <img
                src="/fotos/bancada-tecnica.jpg"
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-55"
              />
            </picture>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06111c] via-[#071521]/90 to-[#071521]/65" />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.22),transparent_48%)]" />

            <div className="container relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:py-24">
              <div className="max-w-3xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-cyan-200/25 bg-cyan-100/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-200 sm:text-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
                  Suporte técnico · Curitiba e RMC
                </p>
                <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
                  Seu computador precisa de ajuda?
                  <span className="mt-2 block text-cyan-300">
                    Encontre o suporte certo para o seu problema.
                  </span>
                </h1>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                  Conte o que está acontecendo. Avaliamos se o caso combina com suporte remoto ou
                  atendimento presencial, com condições explicadas antes de começar.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href={whatsappHref("entender o problema e avaliar a modalidade adequada")}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta-location="oferta_suporte_curitiba_hero"
                    data-wa-funnel="required"
                    data-wa-message={whatsappMessage("entender o problema e avaliar a modalidade adequada")}
                    className="oti-cinema-cta inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[hsl(var(--accent))] px-7 py-4 font-bold text-accent-foreground shadow-[0_14px_35px_rgba(13,148,136,0.24)] motion-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071521]"
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    Falar com um técnico
                    <ArrowRight className="oti-cinema-arrow h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#modalidades"
                    className="inline-flex min-h-14 items-center justify-center rounded-xl border border-white/30 bg-white/5 px-7 py-4 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    Ver preços e modalidades
                  </a>
                </div>

                <div className="mt-8 flex flex-wrap gap-2.5 text-xs font-semibold text-slate-100 sm:text-sm">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3 py-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    Valor aprovado antes
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3 py-2">
                    <Laptop className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                    Remoto ou presencial
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3 py-2">
                    <MapPin className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                    Curitiba e região
                  </span>
                </div>
              </div>

              <aside className="relative mx-auto w-full max-w-xl rounded-[1.75rem] border border-white/20 bg-[#071521]/75 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-7">
                <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-200">
                      Atendimento transparente
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                      Escolha como começar
                    </h2>
                  </div>
                  <span className="rounded-2xl bg-emerald-300/10 p-3 text-emerald-200">
                    <BadgeCheck className="h-7 w-7" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                        <Laptop className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                        Suporte remoto
                      </span>
                      <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-cyan-200">
                        Até 20 min
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold tracking-tight text-white">
                      {remote.priceLabel}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      Você só paga {remote.priceLabel} se o problema compatível for resolvido em até {remote.maxResolutionMinutes} minutos, contados do início da sessão autorizada. Se não houver resolução nesse prazo, a sessão é encerrada sem cobrança.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-200/25 bg-emerald-300/[0.09] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                        <Wrench className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                        Atendimento presencial
                      </span>
                      <span className="rounded-full bg-emerald-200/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-200">
                        No endereço
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold tracking-tight text-white">
                      A partir de {visit.startingPriceLabel}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      Até {visit.startingTimeLabel}; opção estendida de {visit.timeLabel} por{" "}
                      <strong className="text-white">{visit.priceLabel}</strong>.
                    </p>
                  </div>
                </div>

                <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                  Nenhum serviço começa sem confirmação do escopo e sua aprovação do valor.
                </p>
              </aside>
            </div>
          </section>
          <figcaption className="bg-[#071521] px-4 pb-3 text-right text-[10px] text-slate-400">
            Foto:{" "}
            <a
              href="https://www.flickr.com/photos/10154402@N03/5325490543"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              Bruce Guenter
            </a>
            {" · "}
            <a
              href="https://creativecommons.org/licenses/by/2.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              CC BY 2.0
            </a>
          </figcaption>
        </figure>

        <TrustStrip variant="compact" />

        <section id="modalidades" className="scroll-mt-24 bg-[#f5f7fb] py-16 md:py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="oti-cinema-chapter oti-cinema-chapter-center mx-auto mb-10 max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary sm:text-sm">
                Duas modalidades
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Atendimento com preço e limite claros
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                A triagem ajuda a identificar o formato adequado. Você conhece as condições e aprova
                qualquer serviço antes do início.
              </p>
            </div>

            <div className="grid items-stretch gap-6 lg:grid-cols-2">
              <article className="oti-cinema-offer group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_18px_55px_rgba(15,23,42,0.07)] motion-surface sm:p-8">
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-sky-500 to-cyan-400" />
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="oti-cinema-offer-icon rounded-2xl bg-sky-50 p-3 text-sky-700">
                      <Laptop className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-950">Suporte remoto</h3>
                      <p className="mt-1 text-sm text-slate-500">Software e configurações</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-700">
                    Até 20 min
                  </span>
                </div>

                <div className="mt-8 flex flex-wrap items-end gap-x-3 gap-y-1">
                  <p className="text-5xl font-black tracking-tight text-slate-950 sm:text-6xl">
                    {remote.priceLabel}
                  </p>
                  <p className="pb-2 text-sm font-medium text-slate-500">por sessão elegível</p>
                </div>
                <p className="mt-4 rounded-xl bg-sky-50 px-4 py-3 text-sm font-semibold leading-relaxed text-sky-950">
                  {remote.billingRule}
                </p>

                <ul className="mt-6 flex-1 space-y-3 text-sm leading-relaxed text-slate-700">
                  {[
                    remote.scopeLabel,
                    "O computador precisa ligar, iniciar o sistema e ter conexão estável.",
                    "Não inclui reparos físicos ou recuperação de mídia danificada.",
                    "Qualquer continuidade exige nova proposta e autorização prévia.",
                  ].map((item) => (
                    <li key={item} className="flex gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={whatsappHref("consultar suporte remoto")}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cta-location="oferta_suporte_curitiba_remoto"
                  data-wa-funnel="required"
                  data-wa-message={whatsappMessage("consultar suporte remoto")}
                  className="oti-cinema-cta mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-sky-700 px-5 py-3.5 font-bold text-sky-800 transition-colors hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                >
                  Consultar suporte remoto
                  <ArrowRight className="oti-cinema-arrow h-4 w-4" aria-hidden="true" />
                </a>
              </article>

              <article className="oti-cinema-offer group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-800 bg-[#0b1c2b] p-6 text-white shadow-[0_18px_55px_rgba(15,23,42,0.16)] motion-surface sm:p-8">
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-400 to-cyan-400" />
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="oti-cinema-offer-icon rounded-2xl bg-emerald-300/10 p-3 text-emerald-200">
                      <Wrench className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold">Atendimento presencial</h3>
                      <p className="mt-1 text-sm text-slate-300">No endereço, conforme cobertura</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-200">
                    Local
                  </span>
                </div>

                <div className="mt-8 flex flex-wrap items-end gap-x-3 gap-y-1">
                  <p className="text-5xl font-black tracking-tight text-white sm:text-6xl">
                    A partir de {visit.startingPriceLabel}
                  </p>
                </div>
                <p className="mt-2 text-sm font-semibold text-emerald-200">
                  Até {visit.startingTimeLabel} no endereço
                </p>
                <div className="mt-4 rounded-xl border border-emerald-200/15 bg-white/[0.06] px-4 py-3">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-200">
                    Opção estendida
                  </p>
                  <p className="mt-1 text-2xl font-extrabold">
                    {visit.priceLabel} <span className="text-sm font-medium text-slate-300">/ {visit.timeLabel}</span>
                  </p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">{visit.billingRule}</p>

                <ul className="mt-6 flex-1 space-y-3 text-sm leading-relaxed text-slate-200">
                  {[
                    visit.scopeLabel,
                    visit.travelPolicy,
                    "Peças, componentes, licenças e materiais não estão incluídos.",
                    "Tempo adicional ou mudança de escopo exige nova proposta e autorização.",
                  ].map((item) => (
                    <li key={item} className="flex gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={whatsappHref("consultar visita técnica presencial no endereço")}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cta-location="oferta_suporte_curitiba_presencial"
                  data-wa-funnel="required"
                  data-wa-message={whatsappMessage("consultar visita técnica presencial no endereço")}
                  className="oti-cinema-cta mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3.5 font-bold text-slate-950 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1c2b]"
                >
                  Consultar visita técnica
                  <ArrowRight className="oti-cinema-arrow h-4 w-4" aria-hidden="true" />
                </a>
              </article>
            </div>

            <p className="mx-auto mt-6 max-w-4xl text-center text-xs leading-relaxed text-slate-600">
              {policy.pricingDisclaimer}
            </p>
          </div>
        </section>

        <section className="bg-[#071521] py-16 text-white md:py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="oti-cinema-chapter oti-cinema-chapter-center mx-auto mb-10 max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300 sm:text-sm">
                Diagnóstico começa pela conversa
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Que tipo de problema você está enfrentando?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Estes são alguns exemplos de situações que podemos avaliar. A solução e a modalidade
                dependem do diagnóstico e das condições do equipamento.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {problems.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 transition-colors hover:border-cyan-200/35 hover:bg-white/[0.09] sm:p-6"
                >
                  <span className="inline-flex rounded-xl border border-cyan-200/15 bg-cyan-200/10 p-3 text-cyan-200">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="oti-cinema-chapter oti-cinema-chapter-center mx-auto mb-10 max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary sm:text-sm">
                Simples e transparente
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Como funciona o atendimento
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Primeiro entendemos o cenário. Depois, você decide se quer seguir.
              </p>
            </div>

            <ol className="grid gap-5 md:grid-cols-3">
              {steps.map((step) => (
                <li
                  key={step.number}
                  className="oti-cinema-stage relative rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7"
                >
                  <span className="text-sm font-black tracking-[0.18em] text-primary">{step.number}</span>
                  <h3 className="mt-4 text-xl font-extrabold text-slate-950">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-[#eef4f8] py-16 md:py-20">
          <div className="container mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary sm:text-sm">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Atendimento regional
              </p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Curitiba e Região Metropolitana
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                Consulte atendimento na sua cidade e bairro. A cobertura e o deslocamento são
                confirmados antes do agendamento, conforme modalidade e disponibilidade.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Outros municípios metropolitanos podem ser avaliados mediante consulta de agenda e
                deslocamento. Não há promessa de chegada imediata ou disponibilidade garantida em
                todos os locais.
              </p>
              <a
                href={whatsappHref("consultar cobertura e deslocamento para minha cidade ou bairro")}
                target="_blank"
                rel="noopener noreferrer"
                data-cta-location="oferta_suporte_curitiba_cobertura"
                data-wa-funnel="required"
                data-wa-message={whatsappMessage("consultar cobertura e deslocamento para minha cidade ou bairro")}
                className="oti-cinema-cta mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Consultar minha região
                <ArrowRight className="oti-cinema-arrow h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_18px_55px_rgba(15,23,42,0.07)] sm:p-8">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-primary/10 p-3 text-primary">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-950">Cidades em destaque</h3>
                  <p className="mt-1 text-sm text-slate-500">Consulte bairro e disponibilidade</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {cities.map((city) => (
                  <span
                    key={city}
                    className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700"
                  >
                    {city}
                  </span>
                ))}
              </div>
              <div className="mt-7 rounded-xl bg-slate-50 p-4">
                <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-600">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  Agenda, deslocamento e modalidade são confirmados com você antes de qualquer
                  agendamento.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 md:py-20">
          <div className="container mx-auto max-w-4xl px-4 sm:px-6">
            <div className="mb-9 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary sm:text-sm">
                Antes de contratar
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Dúvidas frequentes
              </h2>
            </div>

            <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 sm:px-7">
              {faqs.map((item) => (
                <details key={item.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-bold text-slate-900 marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    {item.question}
                    <span className="rounded-full bg-slate-100 p-2 text-primary transition-transform group-open:rotate-45">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="mt-4 max-w-3xl pr-8 text-sm leading-relaxed text-slate-600">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="relative isolate overflow-hidden bg-[#071521] py-16 text-white md:py-20">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(14,165,233,0.2),transparent_55%)]" />
          <div className="container mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="inline-flex rounded-full border border-cyan-200/20 bg-cyan-200/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">
              Próximo passo
            </span>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Vamos entender o que seu computador precisa?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
              Fale com a equipe para consultar compatibilidade, cobertura e disponibilidade. Você
              recebe as condições antes de decidir.
            </p>
            <a
              href={whatsappHref("iniciar a triagem e confirmar a modalidade adequada")}
              target="_blank"
              rel="noopener noreferrer"
              data-cta-location="oferta_suporte_curitiba_final"
              data-wa-funnel="required"
              data-wa-message={whatsappMessage("iniciar a triagem e confirmar a modalidade adequada")}
              className="oti-cinema-cta mt-8 inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[hsl(var(--accent))] px-7 py-4 font-bold text-accent-foreground shadow-lg motion-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071521]"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Consultar pelo WhatsApp
              <ArrowRight className="oti-cinema-arrow h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="bg-white px-4 py-8 sm:px-6">
          <nav
            aria-label="Links relacionados"
            className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-3 text-sm"
          >
            <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/atendimento-remoto">
              Detalhes do suporte remoto
            </a>
            <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/atendimento-domicilio">
              Atendimento a domicílio
            </a>
            <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/precos-e-politicas">
              Preços e políticas
            </a>
            <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/areas-atendidas">
              Áreas atendidas
            </a>
          </nav>
          <p className="mx-auto mt-6 max-w-4xl text-center text-xs leading-relaxed text-slate-500">
            {policy.pricingDisclaimer}
          </p>
        </section>
      </main>
      <Footer editorialContext="Oferta de suporte Curitiba e RMC" />
    </div>
  );
}

export default OfertaSuporteCuritiba;
