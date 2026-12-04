import { useEffect } from "react";
import { PageSEO } from "@/components/PageSEO";
import { FastHeader } from "@/components/FastHeader";
import { JsonLdSchema } from "@/components/JsonLdSchema";
import { HeroTriagem } from "@/components/home/HeroTriagem";
import { HomeSections } from "@/components/home/HomeSections";
import { TrustStrip } from "@/components/TrustStrip";
import { Footer } from "@/components/Footer";
import {
  HomeEliteTopbar,
  HomeEliteEquipment,
  HomeElitePricing,
  HomeEliteTechnical,
  HomeEliteLogistics,
  HomeEliteBusiness,
} from "@/components/home/HomeEliteSections";
import { HOME_ELITE_NEIGHBORHOODS } from "@/components/home/homeEliteCoverage";
import "@/components/home/home-elite.css";
import { siteConfig } from "@/lib/siteConfig";

const Index = () => {
  useEffect(() => {
    const id = window.setTimeout(() => {
      import("@/lib/analytics").then(({ trackPageView }) =>
        trackPageView("/", "Home"),
      );
    }, 1800);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div data-home-elite className="min-h-screen bg-background">
      <PageSEO
        title={siteConfig.homeTitle}
        description={siteConfig.homeDescription}
        path="/"
      />
      <JsonLdSchema homeNeighborhoods={HOME_ELITE_NEIGHBORHOODS} />
      <FastHeader />
      <div aria-hidden="true" className="h-[var(--site-header-space)]" />
      <main className="home-elite-main">
        <HomeEliteTopbar />
        <HeroTriagem />
        <TrustStrip />
        {/* Navegação, conteúdo e FAQ permanecem no SSR; sem reservas de altura
            para capítulos inteiros acionados apenas por interseção. */}
        <HomeEliteEquipment />
        <HomeElitePricing />
        <HomeEliteTechnical />
        <HomeEliteLogistics />
        <HomeEliteBusiness />
        <HomeSections />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
