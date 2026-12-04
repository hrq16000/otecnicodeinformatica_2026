import { useEffect } from "react";
import { PageSEO } from "@/components/PageSEO";
import { FastHeader } from "@/frozen-home/lp6/components/FastHeader";
import { JsonLdSchema } from "@/components/JsonLdSchema";
import { HeroTriagem } from "@/frozen-home/lp6/components/home/HeroTriagem";
import { HomeSections } from "@/frozen-home/lp6/components/home/HomeSections";
import { TrustStrip } from "@/frozen-home/lp6/components/TrustStrip";
import { Footer } from "@/frozen-home/lp6/components/Footer";
import frozenHomeMeta from "@/frozen-home/meta.json";
import { FrozenHomeFaqSchema } from "@/frozen-home/FrozenHomeFaqSchema";

const Index = () => {
  useEffect(() => {
    const id = window.setTimeout(() => {
      import("@/lib/analytics").then(({ trackPageView }) =>
        trackPageView("/lp6", "Home preservada LP6"),
      );
    }, 1800);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div data-frozen-home="lp6" className="min-h-screen bg-background">
      <PageSEO {...frozenHomeMeta.lp6} />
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
      <nav
        aria-label="Versões históricas da Home"
        className="container mx-auto flex flex-wrap justify-center gap-3 py-4 text-sm text-muted-foreground"
      >
        <span>Versão preservada LP6</span>
        <a className="underline" href="/">
          Home atual
        </a>
        <a className="underline" href="/lp4">
          LP4
        </a>
        <a className="underline" href="/lp5">
          LP5
        </a>
      </nav>
    </div>
  );
};

export default Index;
