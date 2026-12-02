import { useEffect } from "react";
import { ArrowRight, CheckCircle2, Clock3, Laptop, MapPin, MessageCircle, ShieldCheck, Wrench } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageSEO } from "@/components/PageSEO";
import { TrustStrip } from "@/components/TrustStrip";
import { commercialConfig } from "@/lib/config/commercial";
import { trackCTAClick, trackPageView } from "@/lib/analytics";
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
      "Não. O suporte remoto tem cobrança condicionada à resolução do problema compatível dentro do limite anunciado. A visita presencial remunera até duas horas de atendimento técnico e não representa promessa de solução universal.",
  },
];

function OfertaSuporteCuritiba() {
  const whatsappMessage =
    "Olá! Vim pela campanha de suporte em Curitiba e RMC. Quero consultar a compatibilidade do meu problema, cobertura e disponibilidade.";
  const whatsappHref = whatsappLink(whatsappMessage);

  useEffect(() => {
    trackPageView(PATH, "Oferta de suporte Curitiba e RMC");
  }, []);

  useJsonLdSlot(
    SCHEMA_SLOTS.faq,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${absoluteUrl(PATH)}#faq`,
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
    SLOT_PRIORITY.page,
  );

  const trackWhatsapp = (location: string) => {
    trackCTAClick("whatsapp", location);
  };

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
      <Header />
      <Breadcrumbs
        items={[
          { label: "Atendimento", href: "/atendimento" },
          { label: "Suporte Curitiba e RMC" },
        ]}
      />

      <main>
        <section className="relative overflow-hidden bg-[hsl(var(--hero-bg))] text-white">
          <div className="container mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-20">
            <div className="max-w-2xl">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-accent-on-dark">
                O Técnico de Informática · Curitiba e Região Metropolitana
              </p>
              <h1 className="text-3xl font-bold leading-tight md:text-5xl">
                Seu computador precisa de ajuda?
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
                Conte o que está acontecendo. A gente verifica se o caso pode ser resolvido remotamente
                ou se precisa de atendimento presencial.
              </p>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsapp("oferta_suporte_curitiba_hero")}
                data-cta-location="oferta_suporte_curitiba_hero"
                data-wa-funnel="required"
                data-wa-message={whatsappMessage}
                className="mt-7 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[hsl(var(--accent))] px-6 py-3 font-bold text-accent-foreground shadow-lg transition-transform motion-safe:hover:-translate-y-0.5 sm:w-auto"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Consultar pelo WhatsApp
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="mt-3 text-xs text-white/70">
                Atendimento mediante confirmação de compatibilidade, cobertura e disponibilidade.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
                  <Laptop className="h-5 w-5" aria-hidden="true" />
                  Suporte remoto
                </div>
                <p className="mt-3 text-3xl font-bold">{remote.priceLabel}</p>
                <p className="mt-1 text-sm text-white/80">
                  Cobrança somente se o problema compatível for resolvido em até {remote.maxResolutionMinutes} minutos.
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
                  <Wrench className="h-5 w-5" aria-hidden="true" />
                  Visita presencial
                </div>
                <p className="mt-3 text-3xl font-bold">A partir de {visit.startingPriceLabel}</p>
                <p className="mt-1 text-sm text-white/80">
                  Atendimento presencial por até {visit.startingTimeLabel}; opção estendida de {visit.timeLabel} por {visit.priceLabel}.
                </p>
              </div>
            </div>
          </div>
        </section>

        <TrustStrip variant="compact" />

        <section className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">Duas modalidades</p>
            <h2 className="mt-2 text-2xl font-bold text-foreground md:text-3xl">
              Escolha o tipo de atendimento
            </h2>
            <p className="mt-3 text-muted-foreground">
              A triagem ajuda a identificar a modalidade adequada antes de qualquer contratação.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Laptop className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Suporte remoto</h3>
                  <p className="text-sm text-muted-foreground">Para software e configurações</p>
                </div>
              </div>
              <p className="mt-6 text-3xl font-bold text-foreground">{remote.priceLabel}</p>
              <p className="mt-1 text-sm font-semibold text-primary">
                Resolução em até {remote.maxResolutionMinutes} minutos
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{remote.billingRule}</p>
              <ul className="mt-5 space-y-3 text-sm text-foreground">
                {[
                  "O computador precisa ligar e iniciar o sistema.",
                  "É necessária conexão estável com a internet.",
                  "Indicado para Windows, programas, e-mail, drivers e configurações.",
                  "Não inclui reparos físicos ou recuperação de mídia danificada.",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsapp("oferta_suporte_curitiba_remoto")}
                data-cta-location="oferta_suporte_curitiba_remoto"
                data-wa-funnel="required"
                data-wa-message={whatsappMessage}
                className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-primary px-5 py-3 font-semibold text-primary transition-colors hover:bg-primary/5"
              >
                Consultar suporte remoto <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </article>

            <article className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Wrench className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Atendimento presencial</h3>
                  <p className="text-sm text-muted-foreground">No endereço, conforme cobertura</p>
                </div>
              </div>
              <p className="mt-6 text-3xl font-bold text-foreground">A partir de {visit.startingPriceLabel}</p>
              <p className="mt-1 text-sm font-semibold text-primary">Atendimento inicial por até {visit.startingTimeLabel}</p>
              <p className="mt-2 text-sm font-medium text-foreground">Opção estendida: {visit.priceLabel} por {visit.timeLabel}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{visit.billingRule}</p>
              <ul className="mt-5 space-y-3 text-sm text-foreground">
                {[
                  "Avaliação e execução de serviços compatíveis no endereço.",
                  visit.travelPolicy,
                  "Peças, componentes, licenças e materiais não inclusos.",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsapp("oferta_suporte_curitiba_presencial")}
                data-cta-location="oferta_suporte_curitiba_presencial"
                data-wa-funnel="required"
                data-wa-message={whatsappMessage}
                className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition-colors hover:opacity-90"
              >
                Consultar visita técnica <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </article>
          </div>
        </section>

        <section className="bg-muted/40 py-12 md:py-16">
          <div className="container mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2 md:items-center">
            <div>
              <div className="flex items-center gap-2 text-primary">
                <MapPin className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm font-semibold uppercase tracking-wide">Cobertura regional</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-foreground md:text-3xl">
                Curitiba e Região Metropolitana
              </h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Consulte atendimento em Curitiba, São José dos Pinhais, Pinhais, Colombo, Araucária e
                Campo Largo. Outros municípios metropolitanos são avaliados conforme agenda e deslocamento.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                A cobertura, o bairro e a disponibilidade são confirmados antes do agendamento. Não há
                promessa de chegada imediata ou atendimento garantido em todos os municípios.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
              <div className="flex items-center gap-3">
                <Clock3 className="h-6 w-6 text-primary" aria-hidden="true" />
                <h3 className="text-lg font-bold text-foreground">Como funciona</h3>
              </div>
              <ol className="mt-5 space-y-4">
                {[
                  ["1", "Conte o que aconteceu", "Descreva o equipamento, o problema e sua cidade/bairro."],
                  ["2", "Confirmamos a modalidade", "Verificamos compatibilidade, cobertura, deslocamento e disponibilidade."],
                  ["3", "Você aprova antes", "Preço, escopo e eventuais adicionais são informados antes de iniciar."],
                ].map(([number, title, description]) => (
                  <li key={number} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {number}
                    </span>
                    <div>
                      <p className="font-semibold text-foreground">{title}</p>
                      <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="container mx-auto max-w-4xl px-4 py-12 md:py-16">
          <div className="mb-7 text-center">
            <div className="flex justify-center">
              <ShieldCheck className="h-8 w-8 text-primary" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-foreground md:text-3xl">Dúvidas frequentes</h2>
          </div>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card px-5">
            {faqs.map((item) => (
              <details key={item.question} className="py-5">
                <summary className="cursor-pointer font-semibold text-foreground marker:text-primary">
                  {item.question}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
          <div className="mt-8 rounded-2xl bg-[hsl(var(--hero-bg))] p-6 text-center text-white md:p-9">
            <h2 className="text-2xl font-bold">Vamos entender o que seu computador precisa?</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/80">
              Fale com a equipe para consultar compatibilidade, cobertura e disponibilidade.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsapp("oferta_suporte_curitiba_final")}
              data-cta-location="oferta_suporte_curitiba_final"
                data-wa-funnel="required"
                data-wa-message={whatsappMessage}
              className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[hsl(var(--accent))] px-6 py-3 font-bold text-accent-foreground"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Consultar pelo WhatsApp
            </a>
          </div>
          <nav aria-label="Links relacionados" className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm">
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="/atendimento-remoto">Detalhes do suporte remoto</a>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="/atendimento-domicilio">Atendimento a domicílio</a>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="/precos-e-politicas">Preços e políticas</a>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="/areas-atendidas">Áreas atendidas</a>
          </nav>
          <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
            {policy.pricingDisclaimer}
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default OfertaSuporteCuritiba;
