import { fontPreloads } from "@/lib/fontPreloads";
import { createFileRoute } from "@tanstack/react-router";
import IndexPage from "@/pages/Index";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";
import {
  HOME_HERO_DESKTOP_SIZES,
  HOME_HERO_DESKTOP_SRCSET,
  HOME_PHOTOGRAPHY,
} from "@/components/home/homePhotography";

// Componentes específicos da Home ficam na fronteira de code splitting da
// rota, não na entrada compartilhada. O sink continua dentro do segmento
// resolvido, após o conteúdo que registra os slots no SSR.
function HomeRoute() {
  return (
    <>
      <IndexPage />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/")({
  component: HomeRoute,
  // Recursos do LCP são descobertos no head da rota já no SSR.
  // Media queries mutuamente exclusivas evitam downloads
  // duplicados e mantêm a versão desktop nas telas grandes.
  head: () => ({
    links: [
      {
        rel: "preload",
        as: "image",
        href: HOME_PHOTOGRAPHY.hero.mobileAvif,
        type: "image/avif",
        media: "(max-width: 719px)",
        fetchPriority: "high",
      },
      {
        rel: "preload",
        as: "image",
        href: HOME_PHOTOGRAPHY.hero.mobile,
        media: "(min-width: 720px) and (max-width: 1023px)",
        fetchPriority: "high",
      },
      {
        rel: "preload",
        as: "image",
        href: HOME_PHOTOGRAPHY.hero.desktop,
        imageSrcSet: HOME_HERO_DESKTOP_SRCSET,
        imageSizes: HOME_HERO_DESKTOP_SIZES,
        type: "image/webp",
        media: "(min-width: 1024px)",
        fetchPriority: "high",
      },
      fontPreloads[0],
      { ...fontPreloads[1], fetchPriority: "low" },
    ],
  }),
  // PageSEO em src/pages/Index.tsx é a única fonte dos metadados da Home.
  // Duplicar og:* aqui faz o gate check:geo reprovar o HTML SSR.
});
