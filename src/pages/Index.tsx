import { useEffect } from "react";
import { PageSEO } from "@/components/PageSEO";
import { Header } from "@/components/Header";
import { JsonLdSchema } from "@/components/JsonLdSchema";
import { HeroTriagem } from "@/components/home/HeroTriagem";
import { HomeSections } from "@/components/home/HomeSections";
import { TrustStrip } from "@/components/TrustStrip";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/lib/siteConfig";
import "@/components/home/home-local-first.css";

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
    <div data-home-local-first="active" className="min-h-screen bg-background">
      <PageSEO
        title={siteConfig.homeTitle}
        description={siteConfig.homeDescription}
        path="/"
      />
      <JsonLdSchema />
      <Header />
      <main className="home-local-first-main">
        <HeroTriagem />
        <TrustStrip />
        {/* Navegação, conteúdo e FAQ permanecem no SSR; sem reservas de altura
            para capítulos inteiros acionados apenas por interseção. */}
        <HomeSections />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
