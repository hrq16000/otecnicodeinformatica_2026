import { createFileRoute } from "@tanstack/react-router";
import BlogPage from "@/pages/Blog";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// A rota resolve seu componente antes do SSR, como os artigos em /blog/$slug.
// O React.lazy legado pode emitir PageSEO depois de </head> no isolate frio.
// Manter o PageSEO (inclusive sua política fail-closed) e o sink no mesmo
// segmento resolvido evita mover metadados ou schema para outro proprietário.
function BlogHub() {
  return (
    <>
      <BlogPage />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/blog")({
  component: BlogHub,
});
