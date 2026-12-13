import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";
import { serviceBreadcrumbPath } from "@/lib/seo/serviceBreadcrumb";
import { PageSEO } from "@/components/PageSEO";
import { useEffect } from "react";
import { useParams, Link } from "@/lib/router-compat";
import { 
  CheckCircle, Clock, Shield, MessageCircle, 
  MapPin, Star, ChevronDown, AlertTriangle, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RealImageSection } from "@/components/RealImageSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import { trackPageView } from "@/lib/analytics";
import { SERVICOS, CIDADES, getServico, getCidade, getFaqPorServico } from "@/lib/servicoCidadeData";
import { ServiceCityLinks } from "@/components/ServiceCityLinks";
import NotFound from "@/pages/NotFound";
import { SITE_BASE_URL } from "@/lib/siteConfig";
import { createPortalEntry } from "@/components/commercial/portalEntryContext";
import { PortalEntryLink } from "@/components/commercial/PortalEntryLink";
import { resolveLocal } from "@/lib/localIndexPolicy";
import { localServiceLinkLabel, servicoLocal } from "@/lib/servicoCuritibaBlocos";


const ServicoCidadePage = () => {
  const { servico: servicoSlug, cidade: cidadeSlug } = useParams<{ servico: string; cidade: string }>();
  
  const servico = servicoSlug ? getServico(servicoSlug) : undefined;
  const cidade = cidadeSlug ? getCidade(cidadeSlug) : undefined;
  // RODADA 5C: conteúdo local autoral serviço × Curitiba (fail-closed: null = template herdado).
  const local = servicoLocal(servicoSlug ?? "", cidadeSlug ?? "");

  const decisao = resolveLocal(`/servicos/${servicoSlug}/${cidadeSlug}`);
  const seoTitle = local
    ? local.title
    : servico && cidade
      ? `${servico.nome} em ${cidade.nome} | Atendimento sob consulta`
      : "";
  const seoDescription = local
    ? local.description
    : servico && cidade
      ? `Técnico de informática em ${cidade.nome}. ${servico.nome} com atendimento a domicílio conforme a disponibilidade da agenda. Sem sair de casa. WhatsApp.`
      : "";

  useEffect(() => {
    if (!servico || !cidade) return;
    trackPageView(`/servicos/${servicoSlug}/${cidadeSlug}`, `${servico.nome} - ${cidade.nome}`);
  }, [servico, cidade, servicoSlug, cidadeSlug]);

  const faqs = servico && cidade ? local?.faq ?? getFaqPorServico(servico.slug, cidade.nome) : [];
  useJsonLdSlot(SCHEMA_SLOTS.service, local && cidade ? {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_BASE_URL}${local.path}#service`,
    name: local.h1,
    serviceType: local.h1,
    description: seoDescription,
    url: `${SITE_BASE_URL}${local.path}`,
    areaServed: [{ "@type": "City", name: cidade.nome, addressRegion: "PR", addressCountry: "BR" }],
    provider: { "@id": `${SITE_BASE_URL}/#organization` },
  } : null, SLOT_PRIORITY.page);
  useJsonLdSlot(SCHEMA_SLOTS.faq, faqs.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_BASE_URL}/servicos/${servicoSlug}/${cidadeSlug}#faq`,
    mainEntity: faqs.map(f => ({
      "@type": "Question",
      name: f.pergunta,
      acceptedAnswer: { "@type": "Answer", text: f.resposta },
    })),
  } : null, SLOT_PRIORITY.page);
  if (!servico || !cidade) return <NotFound />;
  // Os dois aliases sem pai no catálogo têm ancestral explícito na política local.
  const parentPath = local && decisao.indexability === "index" &&
    ["suporte-empresas", "atendimento-remoto"].includes(servico.slug)
    ? local.parent
    : serviceBreadcrumbPath(servico.slug);
  const breadcrumbName = local?.nome ?? servico.nome;
  const finalLabel = parentPath ? cidade.nome : `${breadcrumbName} — ${cidade.nome}`;

  const isSemVisita = servico.slug === "conserto-tv" || servico.slug === "conserto-celular";
  const route = `/servicos/${servico.slug}/${cidade.slug}`;
  // The policy already maps localized aliases to the shared service catalog.
  const catalogService = decisao.parent?.match(/^\/servicos\/([^/]+)$/)?.[1] ?? servico.servicoSlugExistente;
  const business = ["suporte-tecnico-empresarial", "manutencao-preventiva-empresas", "backup-para-empresas"].includes(catalogService ?? "");
  const entry = createPortalEntry({
    surface: "service",
    route,
    ctaLocation: `${servico.slug}-${cidade.slug}-hero`,
    title: `${servico.nome} em ${cidade.nome}`,
    intent: business ? "business" : servico.slug === "atendimento-remoto" ? "remote" : "triage",
    serviceSlug: catalogService,
    audienceHint: business ? "business" : undefined,
    suggestedArea: { city: cidade.nome, uf: "PR" },
  });

  const beneficios = isSemVisita ? [
    { icon: CheckCircle, titulo: "Atendimento sem Compromisso", descricao: "Avaliamos o equipamento e informamos o valor antes de executar" },
    { icon: Clock, titulo: "Prazo Transparente", descricao: "Informamos o prazo desde o início. Atualizações por WhatsApp" },
    { icon: Shield, titulo: "Garantia no Serviço", descricao: "Todo reparo conta com garantia. Peças de qualidade" },
    { icon: Star, titulo: "Atendimento Humanizado", descricao: "Explicamos o problema com clareza, sem jargão técnico" },
  ] : [
    { icon: MapPin, titulo: `Atendimento em ${cidade.nome}`, descricao: "Modalidade definida após a triagem: remoto, visita ou bancada conforme o caso" },
    { icon: Clock, titulo: "Atendimento conforme a agenda", descricao: "Agende pelo WhatsApp; o horário depende da disponibilidade da agenda" },
    { icon: Shield, titulo: "Garantia conforme o serviço executado", descricao: "Garantia sobre a mão de obra do reparo executado, registrada no orçamento" },
    { icon: Star, titulo: "Valor informado antes", descricao: "Você aprova o valor antes de qualquer execução" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PageSEO
        title={seoTitle}
        description={seoDescription}
        path={decisao.canonical}
        noindex={decisao.indexability !== "index"}
        // Paridade obrigatória com a trilha visível renderizada abaixo.
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Serviços", path: "/servicos" },
          ...(parentPath ? [{ name: breadcrumbName, path: parentPath }] : []),
          { name: finalLabel, path: `/servicos/${servico.slug}/${cidade.slug}` },
        ]}
      />
      <Header />
      <main id="conteudo-principal">
      <Breadcrumbs
        items={[
          { label: "Serviços", href: "/servicos" },
          ...(parentPath ? [{ label: breadcrumbName, href: parentPath }] : []),
          { label: finalLabel },
        ]}
      />

      {/* ═══ HERO — Premium with glow blobs ═══ */}
      <section className="relative pt-10 pb-10 hero-gradient overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-accent/10 rounded-full blur-[100px] animate-breathe" />
          <div className="absolute bottom-1/3 left-1/5 w-56 h-56 bg-primary/8 rounded-full blur-[80px] animate-breathe" style={{ animationDelay: '2s' }} />
        </div>
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-accent/20 text-accent px-4 py-2 rounded-full mb-6 shimmer">
              <MapPin className="h-4 w-4" />
              <span className="font-medium text-sm">{cidade.nome}, PR</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-heading font-bold text-white mb-6 reveal-text">
              {local
                ? local.h1
                : `${servico.nome} em ${cidade.nome}${isSemVisita ? " – Atendimento sem Compromisso" : " – Técnico a Domicílio"}`}
            </h1>

            <p className="text-xl text-white/90 mb-6 max-w-2xl mx-auto reveal-text" data-reveal-delay="100">
              {local
                ? local.subtitulo
                : isSemVisita
                  ? `atendimento humanizado para ${servico.nome.toLowerCase()} em ${cidade.nome}. Traga o equipamento para avaliação.`
                  : `Atendimento em ${cidade.nome} com modalidade e horário definidos após a triagem`
              }
            </p>

            {/* MICRO-RODADA LOCAL 1.2 — abertura autoral própria de cada intenção. */}
            {local?.intro?.length ? (
              <div className="max-w-3xl mx-auto text-left space-y-3 mb-8">
                {local.intro.map((p, i) => (
                  <p key={i} className="text-white/80 leading-relaxed">{p}</p>
                ))}
              </div>
            ) : null}

            {isSemVisita && (
              <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4 mb-6 max-w-lg mx-auto">
                <div className="flex items-center gap-2 text-accent mb-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="font-bold text-sm">IMPORTANTE</span>
                </div>
                <p className="text-white/90 text-sm">
                  Para {servico.slug === "conserto-tv" ? "TVs" : "celulares"}, <strong>não realizamos visita técnica a domicílio</strong>. O equipamento precisa ser trazido à oficina ou podemos organizar coleta.
                </p>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 mb-8 reveal-text" data-reveal-delay="200">
              {(isSemVisita 
                ? [["✓ Sem compromisso"], ["✓ Todas as marcas"], ["✓ Garantia"]]
                : [["✓ Conforme agenda"], ["✓ Sem sair de casa"], ["✓ atendimento sem compromisso"]]
              ).map(([text], i) => (
                <span key={i} className="bg-white/10 backdrop-blur-sm border border-white/10 text-white px-4 py-2 rounded-lg text-sm font-medium">{text}</span>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center reveal-text" data-reveal-delay="300">
              <Button asChild size="lg" variant="whatsapp" className="motion-surface hover:shadow-lg">
                <PortalEntryLink entry={entry}>
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Iniciar atendimento
                </PortalEntryLink>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Benefits with hover effects ═══ */}
      <section className="py-10 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/[0.03] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {beneficios.map((b, i) => (
              <div 
                key={i} 
                className="text-center p-6 bg-secondary rounded-xl border border-border hover:-translate-y-1 hover:shadow-[var(--shadow-lg)] transition-all duration-300 group stagger-item"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="bg-accent/10 rounded-full p-3 w-fit mx-auto mb-4 group-hover:bg-accent/20 transition-all duration-300">
                  <b.icon className="h-8 w-8 text-accent" />
                </div>
                <h3 className="font-bold text-foreground mb-2">{b.titulo}</h3>
                <p className="text-sm text-muted-foreground">{b.descricao}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RealImageSection imageKey="atendimentoDomiciliar" secondaryImageKey="tecnicoTrabalhando" layout="duo" caption={`Técnico em atendimento a domicílio em ${cidade.nome}`} secondaryCaption="Diagnóstico profissional no local" />

      {/* ═══ Process steps with animated numbers ═══ */}
      <section className="py-10 bg-secondary relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary/[0.03] rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground text-center mb-8 reveal-text">
            Como Funciona o Atendimento em {cidade.nome}
          </h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { step: "1", titulo: "Inicie a triagem", desc: `Descreva o problema e confirme a cidade do atendimento` },
              { step: "2", titulo: "Modalidade e agenda", desc: `Definimos o formato de atendimento e o horário disponível em ${cidade.nome}` },
              { step: "3", titulo: "Diagnóstico e execução", desc: "Você recebe o diagnóstico e aprova o escopo antes da execução" },
            ].map((p, i) => (
              <div 
                key={i} 
                className="text-center p-6 bg-background rounded-xl border border-border hover:-translate-y-1 hover:shadow-[var(--shadow-lg)] transition-all duration-300 group stagger-item"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="w-12 h-12 bg-accent text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4 group-hover:shadow-[0_0_20px_rgba(var(--accent-rgb),0.3)] transition-all duration-300">
                  {p.step}
                </div>
                <h3 className="font-bold text-foreground mb-2">{p.titulo}</h3>
                <p className="text-sm text-muted-foreground">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ RODADA 5C — Conteúdo local autoral (serviço × Curitiba) ═══ */}
      {local && (
        <section className="py-10 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto space-y-8">
              {local.blocos.map((b, i) => (
                <article key={i} className="stagger-item" style={{ animationDelay: `${i * 60}ms` }}>
                  <h2 className="text-xl md:text-2xl font-heading font-bold text-foreground mb-3">{b.titulo}</h2>
                  {b.paragrafos.map((p, j) => (
                    <p key={j} className="text-muted-foreground leading-relaxed mb-3">{p}</p>
                  ))}
                </article>
              ))}

              <nav aria-label="Conteúdos relacionados" className="pt-2 border-t border-border">
                <h2 className="text-lg font-heading font-bold text-foreground mb-3">Conteúdos relacionados</h2>
                <ul className="space-y-2">
                  {local.interlinks.map((href) => (
                    <li key={href}>
                      <Link to={href} className="text-accent hover:underline inline-flex items-center gap-2">
                        <Zap className="h-4 w-4" aria-hidden="true" />
                        {localServiceLinkLabel(href)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </section>
      )}


      {/* ═══ FAQ with glass cards ═══ */}
      <section className="py-10 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-1/3 w-72 h-72 bg-accent/[0.03] rounded-full blur-[100px] pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground text-center mb-8 reveal-text">
            Perguntas Frequentes: {servico.nome} em {cidade.nome}
          </h2>
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((item, index) => (
              <details 
                key={index} 
                className="group bg-secondary rounded-xl border border-border hover:border-accent/20 transition-colors stagger-item"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <summary className="flex items-center justify-between p-5 cursor-pointer font-medium text-foreground">
                  {item.pergunta}
                  <ChevronDown className="h-5 w-5 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-5 pb-5 text-muted-foreground">
                  {item.resposta}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA with glow ═══ */}
      <section className="relative py-12 hero-gradient overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-accent/10 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-white mb-4 reveal-text">
            Precisa de {servico.nome} em {cidade.nome}?
          </h2>
          <p className="text-white/90 mb-8 max-w-2xl mx-auto reveal-text" data-reveal-delay="100">
            Descreva o problema, revise seus dados e confirme a modalidade conforme o diagnóstico e a agenda antes de seguir pelo WhatsApp.
          </p>
          <Button asChild size="lg" variant="whatsapp" className="motion-surface hover:shadow-lg reveal-text" data-reveal-delay="200">
            <PortalEntryLink entry={{ ...entry, ctaLocation: `${servico.slug}-${cidade.slug}-final` }}>
              <MessageCircle className="mr-2 h-5 w-5" />
              Solicitar {servico.nome} em {cidade.nome}
            </PortalEntryLink>
          </Button>
        </div>
      </section>

      {/* ═══ Interlinking with hover effects ═══ */}
      <ServiceCityLinks servicoSlug={servico.slug} cidadeSlug={cidade.slug} />

      </main>
      <Footer />
    </div>
  );
};

export default ServicoCidadePage;
