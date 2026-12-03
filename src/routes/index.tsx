import { createFileRoute } from "@tanstack/react-router";
import IndexPage from "@/pages/Index";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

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
  // PageSEO em src/pages/Index.tsx é a única fonte dos metadados da Home.
  // Duplicar og:* aqui faz o gate check:geo reprovar o HTML SSR.
});
