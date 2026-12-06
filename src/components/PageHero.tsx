import "@/components/commercial/commercial-layouts.css";
import { ConversationalEntry } from "@/components/ConversationalEntry";
import { portalComposerProps } from "@/components/commercial/portalComposerProps";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FloatingParticles } from "@/components/FloatingParticles";
import { trackCTAClick } from "@/lib/analytics";
import { useLocation } from "@/lib/router-compat";
import { createPortalEntry, isCommercialHeroRoute, portalCta, type PortalEntryContext } from "@/components/commercial/portalEntryContext";
import { findLocal } from "@/pages/hubs/locais";
import type { HeroImageSet } from "@/pages/arrumar-pc/cityImages";
import { WHATSAPP_NUMBER as WA_NUMBER } from "@/lib/siteConfig";

const WHATSAPP_NUMBER = WA_NUMBER;
const WHATSAPP_MESSAGE = "Olá! Preciso de suporte técnico.";

interface PageHeroProps {
  title: string;
  subtitle: string;
  ctaText?: string;
  /** Mensagem contextual usada no link do WhatsApp (default: genérica). */
  whatsappMessage?: string;
  /**
   * Hero image. Accepts either a simple string URL (legacy) or a responsive
   * HeroImageSet with srcset variants for better LCP performance.
   */
  heroImage?: string | HeroImageSet;
  heroImageAlt?: string;
  portalEntry?: PortalEntryContext;
}

export const PageHero = ({ title, subtitle, ctaText = "Chame no WhatsApp", whatsappMessage = WHATSAPP_MESSAGE, heroImage, heroImageAlt, portalEntry }: PageHeroProps) => {
  const { pathname } = useLocation();
  // Only the known commercial consumers of PageHero are enhanced.
  // The legal and informational pages keep their existing behavior.
  const local = pathname.startsWith("/tecnico-informatica-")
    ? findLocal(pathname.slice("/tecnico-informatica-".length)) : undefined;
  const entry = portalEntry ?? (isCommercialHeroRoute(pathname) ? createPortalEntry({
    surface: "hub", route: pathname.replace(/\/$/, ""), ctaLocation: "page_hero",
    title, intent: pathname === "/atendimento-domicilio" ? "onsite" : "triage",
    suggestedArea: local?.kind === "cidade" ? { city: local.nome, uf: local.uf } : undefined,
  }) : undefined);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleWhatsAppClick = () => {
    trackCTAClick('whatsapp', 'page_hero');
  };

  const heroSet: HeroImageSet | undefined =
    typeof heroImage === "object" && heroImage !== null ? heroImage : undefined;
  const heroSrc: string | undefined =
    typeof heroImage === "string" ? heroImage : heroSet?.src;

  return (
    <section className={entry ? `commercial-hero ${heroSrc ? "commercial-hero--picture " : ""}relative overflow-hidden` : "relative overflow-hidden"}>
      <div className="absolute inset-0 premium-gradient" />
      {!entry && <FloatingParticles count={20} />}
      {!entry && <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-16 left-[10%] w-[500px] h-[500px] rounded-full bg-accent/[0.07] blur-[120px] motion-safe:animate-breathe" />
        <div className="absolute bottom-0 right-[15%] w-[400px] h-[400px] rounded-full bg-primary/[0.06] blur-[100px] motion-safe:animate-breathe" style={{ animationDelay: "2.5s" }} />
      </div>}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`, backgroundSize: '32px 32px' }} />
      
      <div className="container mx-auto relative z-10 pt-14 pb-20 md:pt-20 md:pb-24">
        <div data-ai-entry-slot={entry?.surface} className="min-w-0 max-w-3xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-5 leading-tight [overflow-wrap:anywhere]">
            {title}
          </h1>
          <p className="text-lg md:text-xl text-white/70 mb-8 leading-relaxed max-w-2xl mx-auto [overflow-wrap:anywhere]">
            {subtitle}
          </p>
          {entry && (
            <div className="mt-5 mb-8 min-w-0 max-w-3xl text-left">
              <ConversationalEntry key={entry.route} {...portalComposerProps(entry)} />
            </div>
          )}
          <div className="glow-separator max-w-[160px] mx-auto mb-8" />
          
          <Button
            variant="heroWhatsapp"
            size="lg"
            className="h-auto min-h-12 max-w-full whitespace-normal px-5 py-3 text-center text-base shadow-[0_0_30px_rgba(37,211,102,0.25)] transition-shadow duration-300 hover:shadow-[0_0_40px_rgba(37,211,102,0.4)] motion-reduce:transition-none sm:px-8 md:text-lg"
            asChild
            onClick={handleWhatsAppClick}
          >
            <a {...(entry ? portalCta(entry) : { href: whatsappUrl })} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              {ctaText}
            </a>
          </Button>

          {heroSrc && (
            <div className="mt-10 md:mt-12 max-w-3xl mx-auto">
              <div className={`${entry ? "commercial-photo-frame " : ""}relative rounded-2xl overflow-hidden ring-1 ring-white/15 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]`}>
                <picture>
                  {heroSet?.webpSrcset && (
                    <source
                      type="image/webp"
                      srcSet={heroSet.webpSrcset}
                      sizes={heroSet.sizes}
                    />
                  )}
                  {heroSet?.jpgSrcset && (
                    <source
                      type="image/jpeg"
                      srcSet={heroSet.jpgSrcset}
                      sizes={heroSet.sizes}
                    />
                  )}
                  <img
                    src={heroSrc}
                    alt={heroImageAlt ?? title}
                    width={heroSet?.width ?? 1536}
                    height={heroSet?.height ?? 768}
                    loading="eager"
                    decoding="async"
                    className="w-full h-auto block"
                  />
                </picture>
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg aria-hidden="true" width={1440} height={60} viewBox="0 0 1440 60" fill="none" className="block h-auto w-full" preserveAspectRatio="none">
          <path d="M0 60L48 52C96 44 192 28 288 22C384 16 480 20 576 28C672 36 768 48 864 50C960 52 1056 44 1152 36C1248 28 1344 20 1392 16L1440 12V60H0Z" className="fill-background" />
        </svg>
      </div>
    </section>
  );
};
