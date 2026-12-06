import { useEffect } from "react";
import { PageSEO } from "@/components/PageSEO";
import { FastHeader } from "@/frozen-home/lp7/components/FastHeader";
import { JsonLdSchema } from "@/components/JsonLdSchema";
import { HeroTriagem } from "@/frozen-home/lp7/components/home/HeroTriagem";
import { HomeSections } from "@/frozen-home/lp7/components/home/HomeSections";
import { TrustStrip } from "@/frozen-home/lp7/components/TrustStrip";
import { Footer } from "@/frozen-home/lp7/components/Footer";
import frozenHomeMeta from "@/frozen-home/meta.json";
import { FrozenHomeFaqSchema } from "@/frozen-home/FrozenHomeFaqSchema";

const Index = () => {
  useEffect(() => {
    const id = window.setTimeout(() => {
      import("@/lib/analytics").then(({ trackPageView }) =>
        trackPageView("/lp7", "Home preservada LP7"),
      );
    }, 1800);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div data-frozen-home="lp7" className="min-h-screen bg-background">
      <PageSEO
        {...frozenHomeMeta.lp7}
        breadcrumbs={[
          { name: "Home atual", path: "/" },
          { name: "Versão preservada LP7", path: "/lp7" },
        ]}
      />
      <FrozenHomeFaqSchema />
      <JsonLdSchema />
      <FastHeader />
      <div aria-hidden="true" className="h-[var(--site-header-space)]" />
      <main>
        <HeroTriagem />
        <TrustStrip />
        {/* Navegação, conteúdo e FAQ permanecem no SSR; sem reservas de altura
            para capítulos inteiros acionados apenas por interseção. */}
        <HomeSections />
      </main>
      <Footer />
      <div className="container mx-auto flex flex-wrap items-center justify-center gap-3 py-4 text-sm text-muted-foreground">
        <nav aria-label="breadcrumb">
          <a href="/" className="underline">Home atual</a> · <span aria-current="page">Versão preservada LP7</span>
        </nav>
        <nav aria-label="Outras versões históricas da Home" className="flex flex-wrap justify-center gap-3">
          <a href="/lp4" className="underline">Ver LP4</a>
          <a href="/lp5" className="underline">Ver LP5</a>
        </nav>
      </div>
    </div>
  );
};

export default Index;
