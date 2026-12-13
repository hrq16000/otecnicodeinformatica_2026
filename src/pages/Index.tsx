import { useEffect, useRef, useState, type ComponentType } from "react";
import homeCinematicCss from "@/components/cinematic/cinematic.css?inline";
import { PageSEO } from "@/components/PageSEO";
import { Header } from "@/components/Header";
import { JsonLdSchema } from "@/components/JsonLdSchema";
import { HeroTriagem, HomeHeroDiscovery } from "@/components/home/HeroTriagem";
import { HomeSections } from "@/components/home/HomeSections";
import { HOME_PHOTOGRAPHY } from "@/components/home/homePhotography";
import { HomeTrustStrip } from "@/components/home/HomeTrustAndKnowledge";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/lib/siteConfig";
import "@/components/home/home-local-first.css";

const Index = () => {
  const homeRef = useRef<HTMLDivElement>(null);
  const [BackToTop, setBackToTop] = useState<ComponentType | null>(null);
  useEffect(() => {
    let requested = false;
    let active = true;
    const update = () => {
      const y = window.scrollY;
      const root = homeRef.current;
      if (root) root.dataset.homeScrolled = y > 42 ? "1" : "0";
      if (!requested && y > 600) {
        requested = true;
        // This optional control is not present above the fold. Request its
        // module only once it can be used; a failed chunk must not break Home.
        void import("@/components/home/HomeBackToTop")
          .then(({ HomeBackToTop }) => {
            if (active) setBackToTop(() => HomeBackToTop);
          })
          .catch(() => undefined);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      active = false;
      window.removeEventListener("scroll", update);
    };
  }, []);
  useEffect(() => {
    const id = window.setTimeout(() => {
      // Analytics is optional; preserve the R4 release-transition fallback.
      void import("@/lib/analytics")
        .then(({ trackPageView }) => trackPageView("/", "Home"))
        .catch(() => undefined);
    }, 1800);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div
      ref={homeRef}
      data-home-local-first="active"
      className="min-h-screen bg-background"
    >
      <style dangerouslySetInnerHTML={{ __html: homeCinematicCss }} />
      <PageSEO
        title={siteConfig.homeTitle}
        description={siteConfig.homeDescription}
        path="/"
      />
      <JsonLdSchema />
      <Header homeNavigation />
      <main className="home-local-first-main">
        <HeroTriagem />
        <HomeTrustStrip />
        {/* Navegação, conteúdo e FAQ permanecem no SSR; sem reservas de altura
            para capítulos inteiros acionados apenas por interseção. */}
        <HomeSections />
        <HomeHeroDiscovery />
        <div className="container mx-auto home-photo-credit">
          Fotografia ilustrativa ·{" "}
          <a
            href={HOME_PHOTOGRAPHY.hero.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            {HOME_PHOTOGRAPHY.hero.author}
          </a>
          {" · "}
          <a
            href={HOME_PHOTOGRAPHY.hero.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Licença
          </a>
          {" · "}
          <a href="/creditos-de-imagens">Créditos das imagens</a>
        </div>
      </main>
      <Footer />
      {BackToTop && <BackToTop />}
    </div>
  );
};

export default Index;
