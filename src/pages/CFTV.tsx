import { useEffect, useState } from "react";
import { SafeJsonLd } from "@/components/SafeJsonLd";
import { CftvCatalog } from "@/components/CftvCatalog";
import { kit4, cftvMeta, cftvServiceSchema, cftvTerms } from "../../config/cftv-catalog.mjs";
import { PageSEO } from "@/components/PageSEO";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InterlinkingBlock } from "@/components/InterlinkingBlock";
import { BlocoInteligencia } from "@/components/BlocoInteligencia";
import { RealImageSection } from "@/components/RealImageSection";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/SmartImage";
import { trackPageView, trackCTAClick, trackFaqToggle } from "@/lib/analytics";
import cftvHero from "@/assets/cftv-hero.jpg";
import { WHATSAPP_NUMBER as WA_NUMBER } from "@/lib/siteConfig";
import {
  MessageCircle,
  Shield,
  Eye,
  Smartphone,
  Moon,
  HardDrive,
  CheckCircle2,
  
  AlertTriangle,
  Clock,
  MapPin,
  
  Camera,
  Lock,
  Zap,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const WHATSAPP_NUMBER = WA_NUMBER;
const WHATSAPP_CFTV_MESSAGE = "Olá! Gostaria de um orçamento para o kit 4 câmeras Full HD, com equipamentos e condições de instalação a confirmar.";
const metadata = cftvMeta("Curitiba e Região");

const CFTVPage = () => {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_CFTV_MESSAGE)}`;

  useEffect(() => {
    document.title = metadata.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", metadata.description);
    }
    trackPageView("/cftv", "CFTV");
  }, []);

  const handleCTAClick = (location: string) => {
    trackCTAClick("whatsapp", location);
  };

  return (
    <div className="min-h-screen bg-background">
      <PageSEO title={metadata.title} description={metadata.description} path="/cftv" noindex breadcrumbs={[{ name: "Início", path: "/" }, { name: "CFTV", path: "/cftv" }]} />
      <SafeJsonLd schema={cftvServiceSchema("Curitiba e Região", true)} />

      <Header />

      <main>
        {/* HERO */}
        <section className="relative pt-10 md:pt-12 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <SmartImage src={cftvHero} alt="Câmeras de segurança Intelbras instaladas" wrapperClassName="w-full h-full" className="w-full h-full object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/80 to-primary/60" />
          </div>

          <div className="container mx-auto relative z-10 py-16 md:py-24 lg:py-32">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 bg-accent/20 border border-accent/30 rounded-full px-4 py-1.5 mb-6">
                <Shield className="h-4 w-4 text-accent" />
                <span className="text-accent text-sm font-semibold">Desde 1998 protegendo patrimônios</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-white leading-tight mb-6">
                Câmeras para seu imóvel <span className="text-accent">com acesso remoto</span>
              </h1>

              <p className="text-lg md:text-xl text-white/90 mb-4 max-w-2xl">
                Kit 4 câmeras Full HD com <strong>instalação profissional sob avaliação</strong> e acesso remoto pelo celular. O escopo será confirmado antes da contratação.
              </p>

              <div className="flex flex-wrap items-baseline gap-3 mb-8">
                <span className="text-white/70 text-lg">a partir de</span>
                <span className="text-4xl md:text-5xl font-bold text-accent">{kit4.priceLabel}</span>
              </div>

              <p className="text-white/90 text-sm mb-4">{cftvTerms}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="heroCta" size="xl" asChild>
                  <a href="#catalogo-cftv"><Eye className="h-6 w-6" />Ver todos os kits e serviços</a>
                </Button>
                <Button variant="heroWhatsapp" size="xl" asChild>
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => handleCTAClick("hero")}>
                    <MessageCircle className="h-6 w-6" />
                    Quero Proteger Meu Imóvel
                  </a>
                </Button>
              </div>

              <div className="flex flex-wrap gap-6 mt-8 text-white/80 text-sm">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent" /> Instalação conforme a disponibilidade da agenda</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent" /> Garantia conforme orçamento</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent" /> Sem mensalidade</span>
              </div>
            </div>
          </div>
        </section>

        <CftvCatalog />

        {/* DOR / PROBLEMAS */}
        <section className="py-12 md:py-20 bg-muted/50">
          <div className="container mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary mb-4">
                Você Ainda Deixa Seu Imóvel <span className="text-destructive">Desprotegido?</span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Câmeras ajudam a registrar movimentação, sem substituir medidas de segurança ou vigilância humana.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {[
                { icon: AlertTriangle, title: "Medo ao sair de casa", desc: "Você sai para trabalhar e fica com aquela sensação de que algo pode acontecer. Sem câmeras, não tem como saber o que está ocorrendo." },
                { icon: Moon, title: "Noites inseguras", desc: "Barulhos durante a madrugada e nenhuma visibilidade do que acontece do lado de fora. A escuridão é aliada dos invasores." },
                { icon: Lock, title: "Comércio vulnerável", desc: "Funcionários, estoque, caixa — tudo exposto. Sem vigilância, qualquer incidente vira prejuízo sem provas." },
              ].map((item, i) => (
                <div key={i} className="bg-background rounded-xl p-6 border border-destructive/10 shadow-sm">
                  <div className="bg-destructive/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <item.icon className="h-6 w-6 text-destructive" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SOLUÇÃO - O KIT */}
        <section id="oferta" className="py-12 md:py-20 bg-background">
          <div className="container mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary mb-4">
                Kit 4 câmeras <span className="text-accent">Full HD</span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Gravação contínua e acesso remoto conforme equipamentos e conexão. Não inclui vigilância humana.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto mb-6">
              {[
                { icon: Camera, title: "4 câmeras Full HD", desc: "Modelo e resolução a informar no orçamento." },
                { icon: Moon, title: "Visão Noturna Infravermelho", desc: "Alcance e qualidade dependem do modelo e do ambiente." },
                { icon: HardDrive, title: "DVR + HD para Gravação 24h", desc: "Capacidade, retenção e equipamento a confirmar." },
                { icon: Smartphone, title: "Acesso Remoto pelo Celular", desc: "Veja suas câmeras ao vivo de qualquer lugar pelo app no celular. Android e iPhone." },
                { icon: Zap, title: "Instalação Profissional sob avaliação", desc: "Técnicos especializados fazem toda a instalação, fiação e configuração. Você não precisa se preocupar." },
                { icon: Shield, title: "Garantia conforme orçamento", desc: "Condições de garantia informadas por escrito conforme escopo." },
              ].map((item, i) => (
                <div key={i} className="bg-muted/30 rounded-xl p-6 border border-primary/5 hover:border-accent/30 transition-all hover:shadow-md">
                  <div className="bg-accent/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <item.icon className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* PREÇO DESTAQUE */}
            <div className="max-w-2xl mx-auto bg-gradient-to-br from-primary to-primary/90 rounded-2xl p-8 md:p-10 text-center shadow-xl">
              <p className="text-white/80 text-sm uppercase tracking-wider mb-2">Valor inicial de referência</p>
              <div className="flex items-baseline justify-center gap-2 mb-2">
                <span className="text-5xl md:text-6xl font-bold text-accent">{kit4.priceLabel}</span>
              </div>
              <p className="text-white/70 mb-6">{cftvTerms}</p>

              <ul className="space-y-3 text-left max-w-md mx-auto mb-8">
                {[
                  "4 câmeras Full HD",
                  "DVR 4 canais + HD de gravação",
                  "Cabos, conectores e fonte",
                  "Instalação profissional conforme orçamento",
                  "Configuração do app no celular",
                  "Garantia de 1 ano",
                  "Condições de serviços recorrentes informadas no orçamento",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/90">
                    <CheckCircle2 className="h-5 w-5 text-accent flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Button variant="heroWhatsapp" size="xl" className="w-full sm:w-auto" asChild>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => handleCTAClick("oferta")}>
                  <MessageCircle className="h-6 w-6" />
                  Solicitar orçamento do kit
                </a>
              </Button>

              <p className="text-white/80 text-xs mt-4">* Instalação sujeita a agenda e orçamento.</p>
            </div>
          </div>
        </section>

        {/* PÚBLICO-ALVO */}
        <section className="py-8 md:py-10 bg-muted/50">
          <div className="container mx-auto">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary text-center mb-6">
              Para Quem É Este Kit?
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
              {[
                { emoji: "🏠", title: "Residências", desc: "Proteja sua família e seu lar. Saiba quem está na porta antes de abrir." },
                { emoji: "🏪", title: "Comércios", desc: "Monitore funcionários, clientes e estoque. Reduza furtos e tenha provas." },
                { emoji: "🏢", title: "Condomínios", desc: "Segurança nas áreas comuns, portaria e garagem. Valorize o imóvel." },
                { emoji: "💼", title: "Escritórios", desc: "Controle o acesso e proteja documentos e equipamentos da empresa." },
              ].map((item, i) => (
                <div key={i} className="bg-background rounded-xl p-6 border border-primary/5 text-center hover:shadow-md transition-shadow">
                  <span className="text-4xl mb-4 block">{item.emoji}</span>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PROVA SOCIAL */}
        <section className="py-12 md:py-20 bg-background">
          <div className="container mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary mb-3">
                Por que instalar seu CFTV com a gente
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Atendimento local e direto em Curitiba e região, com projeto adequado ao seu imóvel,
                valor aprovado antes da instalação e sem promessa que não podemos cumprir.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
              {[
                { title: "Projeto sob medida", desc: "Definimos pontos de câmera e cobertura conforme a planta do seu imóvel." },
                { title: "Acesso pelo celular", desc: "Configuramos o monitoramento remoto para você ver as imagens de onde estiver." },
                { title: "Instalação organizada", desc: "Cabeamento limpo, equipamentos testados e orientação de uso na entrega." },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-border bg-card p-6">
                  <h3 className="font-heading font-bold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>


        {/* COBERTURA */}
        <section className="py-8 md:py-10 bg-muted/50">
          <div className="container mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary mb-4">
              Onde Atendemos
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Instalação profissional em toda a região. Agende e receba o técnico no dia combinado.
            </p>
            <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
              {["Curitiba", "São José dos Pinhais", "Araucária", "Campo Largo", "Pinhais", "Itapoá", "Guaratuba", "Litoral do PR"].map((city) => (
                <span key={city} className="inline-flex items-center gap-1.5 bg-background border border-primary/10 rounded-full px-4 py-2 text-sm text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  {city}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Cidades Atendidas */}
        <section className="py-8 md:py-10 bg-background">
          <div className="container mx-auto">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary text-center mb-4">
              CFTV na Sua Cidade
            </h2>
            <p className="text-muted-foreground text-center mb-8 max-w-xl mx-auto">
              Páginas dedicadas com informações de instalação para cada região atendida.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {[
                { name: "Curitiba", path: "/cftv/curitiba" },
                { name: "São José dos Pinhais", path: "/cftv/sao-jose-dos-pinhais" },
                { name: "Araucária", path: "/cftv/araucaria" },
                { name: "Campo Largo", path: "/cftv/campo-largo" },
                { name: "Pinhais", path: "/cftv/pinhais" },
                { name: "Litoral do PR", path: "/cftv/litoral" },
                { name: "Guaratuba", path: "/cftv/guaratuba" },
              ].map((city) => (
                <a key={city.path} href={city.path} className="flex items-center gap-2 bg-muted/30 border border-primary/10 rounded-xl px-5 py-4 hover:border-accent/30 hover:shadow-md transition-all group">
                  <MapPin className="h-4 w-4 text-accent flex-shrink-0" />
                  <span className="text-foreground font-medium text-sm group-hover:text-accent transition-colors">{city.name}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Artigos Relacionados */}
        <section className="py-8 md:py-10 bg-muted/50">
          <div className="container mx-auto">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary text-center mb-4">
              Artigos Sobre Segurança Eletrônica
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {[
                { title: "Câmera Wi-Fi ou DVR: Qual Escolher?", slug: "diferenca-camera-wifi-dvr-qual-escolher", excerpt: "Entenda as diferenças técnicas entre câmeras Wi-Fi e sistemas DVR." },
                { title: "Segurança em Casas de Praia", slug: "seguranca-casas-praia-itapoa-guaratuba", excerpt: "Imóveis de veraneio ficam meses desocupados e são alvos fáceis." },
                { title: "Como Escolher o Melhor Kit de Câmeras", slug: "como-escolher-melhor-kit-cameras-seguranca", excerpt: "Guia completo para escolher o kit ideal de CFTV." },
                { title: "Monitoramento 24 Horas", slug: "monitoramento-24-horas-como-funciona", excerpt: "Saiba como funciona a gravação contínua e o acesso remoto." },
                { title: "Equipe Especializada no Litoral", slug: "equipe-especializada-cftv-litoral-parana", excerpt: "Por que contratar profissionais para instalação no litoral." },
              ].map((article) => (
                <a key={article.slug} href={`/blog/${article.slug}`} className="bg-background rounded-xl p-5 border border-primary/5 hover:border-accent/30 hover:shadow-md transition-all">
                  <h3 className="font-semibold text-foreground text-sm mb-1">{article.title}</h3>
                  <p className="text-muted-foreground text-xs">{article.excerpt}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <FAQSection />

        {/* MATÉRIA EDUCATIVA */}
        <ArticleSection />

        {/* CTA FINAL */}
        <section className="py-10 md:py-24 hero-gradient">
          <div className="container mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-white mb-4">
              Não Espere Acontecer Para Agir
            </h2>
            <p className="text-white/80 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
              Kit 4 câmeras Full HD a partir de <strong className="text-accent">{kit4.priceLabel}</strong>.
            </p>
            <Button variant="heroWhatsapp" size="xl" className="" asChild>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => handleCTAClick("cta_final")}>
                <MessageCircle className="h-6 w-6" />
                Quero Garantir Meu Atendimento Agora
              </a>
            </Button>
            <p className="text-white/80 text-sm mt-4">Instalação sujeita a agenda e orçamento</p>
          </div>
        </section>
      </main>

      <RealImageSection imageKey="cameraSeguranca" caption="Câmera de segurança CFTV instalada profissionalmente" />
      <BlocoInteligencia compact />
      <InterlinkingBlock />
      <Footer />
    </div>
  );
};

/* ============ FAQ ============ */
const faqs = [
  { q: "Precisa pagar mensalidade?", a: "Não! O kit é 100% seu. Gravação local e acesso remoto dependem do equipamento e da conexão. Serviços ou assinaturas de terceiros, quando necessários, são informados no orçamento." },
  { q: "Tem garantia?", a: "As condições de garantia dos equipamentos e da instalação serão apresentadas por escrito conforme o orçamento." },
  { q: "Demora para instalar?", a: "O prazo depende da infraestrutura e dos pontos previstos; a agenda é confirmada no orçamento." },
  { q: "Funciona à noite?", a: "Depende do modelo, do alcance de infravermelho e da iluminação do ambiente." },
  { q: "Consigo ver pelo celular de qualquer lugar?", a: "Sim! Após a instalação, configuramos o aplicativo no seu celular (Android ou iPhone) para que você assista ao vivo e acesse gravações de qualquer lugar do mundo com internet." },
];

const FAQSection = () => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="py-12 md:py-20 bg-background">
      <div className="container mx-auto max-w-3xl">
        <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary text-center mb-6">
          Perguntas Frequentes
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-primary/10 rounded-xl overflow-hidden">
              <button
                className="w-full flex items-center justify-between p-5 text-left bg-muted/30 hover:bg-muted/50 transition-colors"
                onClick={() => {
                  const willOpen = open !== i;
                  trackFaqToggle(faq.q, willOpen ? "open" : "close", "faq_cftv", i);
                  setOpen(willOpen ? i : null);
                }}
              >

                <span className="font-semibold text-foreground pr-4">{faq.q}</span>
                {open === i ? <ChevronUp className="h-5 w-5 text-accent flex-shrink-0" /> : <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />}
              </button>
              {open === i && (
                <div className="p-5 bg-background text-muted-foreground text-sm leading-relaxed border-t border-primary/5">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============ MATÉRIA EDUCATIVA ============ */
const ArticleSection = () => (
  <section className="py-12 md:py-20 bg-muted/50">
    <div className="container mx-auto max-w-3xl">
      <article>
        <h2 className="text-2xl md:text-3xl font-heading font-bold text-primary mb-6">
          O papel das câmeras visíveis na segurança do imóvel
        </h2>

        <div className="prose prose-sm max-w-none text-foreground/80 space-y-4">
          <p>
            Câmeras visíveis ajudam a registrar eventos e podem desestimular ocorrências. O resultado depende da cobertura, iluminação, retenção e medidas complementares. Não há garantia de prevenção de furtos.
          </p>

          <h3 className="text-lg font-heading font-bold text-primary mt-6">Visibilidade e registro</h3>
          <p>
            A gravação pode auxiliar a reconstrução de eventos, desde que o sistema esteja funcionando corretamente e cubra a área necessária.
          </p>

          <h3 className="text-lg font-heading font-bold text-primary mt-6">O monitoramento remoto como aliado</h3>
          <p>
            O acesso remoto permite consultar imagens quando equipamentos, aplicativo e internet estiverem disponíveis. Não significa vigilância humana contínua.
          </p>

          <h3 className="text-lg font-heading font-bold text-primary mt-6">O investimento que se paga</h3>
          <p>
            O orçamento depende do número de pontos, infraestrutura, equipamentos e instalação. Avalie também manutenção e armazenamento.
          </p>

          <div className="bg-accent/10 border border-accent/20 rounded-xl p-5 mt-6">
            <p className="text-foreground font-semibold text-sm">
              💡 A O Técnico de Informática realiza instalação profissional de kits Intelbras em 
              Curitiba, São José dos Pinhais e Região Metropolitana. Kit 4 câmeras Full HD a partir de {kit4.priceLabel}, sujeito a orçamento, 
              com garantia conforme orçamento.
            </p>
          </div>
        </div>
      </article>
    </div>
  </section>
);

export default CFTVPage;
