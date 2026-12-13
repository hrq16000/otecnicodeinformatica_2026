import "@/features/motion-f3/commercial-editorial.css";
import { ConversationalEntry } from "@/components/ConversationalEntry";
import { portalComposerProps } from "@/components/commercial/portalComposerProps";
import { useEffect } from "react";
import { Link } from "@/lib/router-compat";
import { PageSEO } from "@/components/PageSEO";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LazyOnVisible } from "@/components/LazyOnVisible";
import { SkeletonList } from "@/components/SkeletonSection";
import { AnimatedSection } from "@/components/AnimatedSection";
import { CalculadoraDeslocamento } from "@/components/CalculadoraDeslocamento";
import { BlocosB2b4d } from "@/components/b2b/BlocosB2b4d";
import { WaterCoolerTecnico } from "@/components/editorial/WaterCoolerTecnico";
import { Button } from "@/components/ui/button";
import { createPortalEntry, portalCta } from "@/components/commercial/portalEntryContext";
import { captureUtmsFromUrl } from "@/lib/utmCapture";
import { trackPageView } from "@/lib/analytics";
import { AlertTriangle, Building2, Network, Printer, ShieldCheck } from "lucide-react";

/**
 * ÁREA EMPRESARIAL — atendimento PJ tratado como operação, não como um item
 * da lista residencial. Página de conversão (noindex): o conteúdo indexável
 * do cluster empresarial continua em /empresa-de-ti-curitiba, sem canibalizar.
 */

const CENARIOS = [
  {
    icon: AlertTriangle,
    titulo: "Alguém não consegue trabalhar agora",
    texto:
      "Estação travada, sistema que não abre, máquina que não liga. A triagem empresarial começa por quem está parado, não pelo equipamento.",
  },
  {
    icon: Network,
    titulo: "A rede está instável",
    texto:
      "Wi-Fi que cai em parte do escritório, cabeamento improvisado, roteador saturado, VPN que derruba o acesso ao sistema.",
  },
  {
    icon: Printer,
    titulo: "Impressoras e periféricos somem da rede",
    texto:
      "Fila travada, impressora que aparece só em algumas máquinas, digitalização que parou depois de uma troca de roteador.",
  },
  {
    icon: Building2,
    titulo: "Parque desatualizado ou crescendo",
    texto:
      "Computadores lentos demais para o uso atual, novas estações a configurar, padronização de máquinas e contas.",
  },
  {
    icon: ShieldCheck,
    titulo: "Backup e continuidade",
    texto:
      "Arquivos só na máquina do funcionário, backup que ninguém confere, risco concentrado em um único disco.",
  },
];

const businessEntry = createPortalEntry({
  surface: "business",
  route: "/empresas",
  ctaLocation: "empresas_hero",
  title: "Atendimento técnico empresarial",
  intent: "business",
  audienceHint: "business",
});

const Empresas = () => {
  useEffect(() => {
    trackPageView("/empresas", "Empresas");
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <PageSEO
        title="Atendimento técnico para empresas | Solicitar suporte"
        description="Solicite atendimento técnico empresarial: estação parada, rede instável, impressoras, backup e manutenção preventiva. Triagem por prioridade de operação."
        path="/empresas"
        noindex
      />
      <Header />

      <main className="f3-empresas">
        <section className="f3-business-hero border-b border-border bg-card">
          <div data-ai-entry-slot="business" className="container mx-auto py-12 md:py-16">
            <p className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--categoria)/0.12)] px-4 py-1.5 font-heading text-xs font-semibold uppercase tracking-wider text-[hsl(var(--categoria))]">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Operação empresarial
            </p>
            <h1 className="mt-5 max-w-3xl font-heading text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
              O que está impedindo sua equipe de trabalhar?
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              A triagem empresarial é diferente da residencial: primeiro medimos o impacto na
              operação, depois o equipamento. Quem está parado entra na frente.
            </p>
            <div className="mt-5 min-w-0 max-w-3xl text-left">
              <ConversationalEntry key={businessEntry.route} {...portalComposerProps(businessEntry)} />
            </div>
            <Button asChild size="lg" className="mt-8">
              <a {...portalCta(businessEntry)} target="_blank" rel="noopener noreferrer">
                Organizar atendimento empresarial
              </a>
            </Button>
          </div>
        </section>

        <section className="container mx-auto py-12">
          <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
            Situações que atendemos
          </h2>
          <ul className="f3-scenarios mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CENARIOS.map(({ icon: Icon, titulo, texto }, i) => (
              <li key={titulo}>
                <AnimatedSection className="f3-scenario-reveal h-full" delay={Math.min(i, 5) * 40}>
                  <div className="f3-scenario h-full rounded-2xl border border-border bg-card p-6">
                    <Icon className="h-6 w-6 text-accent" aria-hidden="true" />
                    <h3 className="mt-4 font-heading text-lg font-bold text-foreground">{titulo}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{texto}</p>
                  </div>
                </AnimatedSection>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="container mx-auto py-4 md:py-6"
          aria-labelledby="projectt-security-title"
        >
          <div className="grid gap-5 rounded-2xl border border-border bg-secondary/40 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Outra frente de atuação · OTI × PROJECTT
              </p>
              <h2
                id="projectt-security-title"
                className="mt-2 font-heading text-xl font-bold text-foreground md:text-2xl"
              >
                Segurança eletrônica e controle de acesso
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
                Soluções para condomínios, administradoras e empresas: controle
                de acesso, visitantes, entregas e comunicação. A avaliação tem
                apresentação e funil próprios, separados do suporte de informática.
              </p>
            </div>
            <Button asChild size="lg" className="w-full md:w-auto">
              <a
                href="/seguranca-eletronica"
                data-cta-location="empresas_projectt_campaign"
                onClick={(event) => {
                  const destination = new URL("/seguranca-eletronica", window.location.origin);
                  for (const [key, value] of Object.entries(captureUtmsFromUrl())) {
                    if (value) destination.searchParams.set(key, value);
                  }
                  event.currentTarget.href = destination.pathname + destination.search;
                }}
              >
                Conhecer a campanha OTI × PROJECTT
              </a>
            </Button>
          </div>
        </section>

        <WaterCoolerTecnico variant="empresas" />

        <section id="solicitar" className="border-y border-border bg-card">
          <div className="container mx-auto grid gap-10 py-12 lg:grid-cols-[3fr_2fr]">
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
                Solicitar atendimento empresarial
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Descreva a situação da operação no atendimento contextual. Você poderá revisar
                as informações antes de encaminhar a solicitação ao técnico.
              </p>
              <div className="mt-8 rounded-2xl border border-border bg-background p-5 sm:p-7">
                <p className="font-heading text-lg font-semibold text-foreground">
                  Comece pelo que precisa de atenção
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  <li>• Qual atividade ou equipamento está afetado?</li>
                  <li>• Há pessoas impedidas de trabalhar?</li>
                  <li>• O problema é pontual ou faz parte de um planejamento?</li>
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  O mesmo funil reúne os dados necessários. Não é preciso preencher um formulário separado.
                </p>
                <Button asChild size="lg" className="mt-6 w-full sm:w-auto">
                  <a
                    {...portalCta({ ...businessEntry, ctaLocation: "empresas_solicitar_atendimento" })}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Iniciar triagem empresarial
                  </a>
                </Button>
              </div>
            </div>

            <div className="space-y-6">
              <LazyOnVisible
                minHeight="320px"
                rootMargin="0px 0px 200px"
                placeholder={<SkeletonList rows={4} />}
              >
                <CalculadoraDeslocamento />
              </LazyOnVisible>
              <div className="f3-conducao rounded-2xl border border-border bg-background p-6">
                <h3 className="font-heading text-lg font-bold text-foreground">Como conduzimos</h3>
                <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <li>1. Entendimento do impacto na operação.</li>
                  <li>2. Definição da modalidade: remoto, visita ou coleta.</li>
                  <li>3. Diagnóstico e cenário real, com o que é e o que não é possível.</li>
                  <li>4. Autorização antes de qualquer serviço ou peça adicional.</li>
                  <li>5. Execução, conclusão e registro do que foi feito.</li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto py-12">
          <h2 className="font-heading text-2xl font-bold text-foreground">Continue por aqui</h2>
          <ul className="f3-business-links mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Empresa de TI em Curitiba", href: "/empresa-de-ti-curitiba" },
              { label: "Suporte técnico empresarial", href: "/servicos/suporte-tecnico-empresarial" },
              { label: "Manutenção preventiva para empresas", href: "/servicos/manutencao-preventiva-empresas" },
              { label: "Backup para empresas", href: "/servicos/backup-para-empresas" },
              { label: "Suporte para home office", href: "/servicos/suporte-home-office" },
              { label: "Redes e Wi-Fi", href: "/servicos/redes-e-wifi" },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  to={l.href}
                  className="block rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground hover:border-accent"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <BlocosB2b4d path="/empresas" />
      </main>

      <Footer />
    </div>
  );
};

export default Empresas;
