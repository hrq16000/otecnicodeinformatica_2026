import { createFileRoute } from "@tanstack/react-router";
import { CablingCatalogEntry } from "@/components/servico/CablingCatalogEntry";
import ServicoCore from "@/pages/servicos/ServicoCore";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Keep the canonical service tree and SSR JSON-LD in this route's split chunk.
function RouteComponent() {
  return (
    <>
      <ServicoCore slug="redes-e-wifi" serviceEntry={<CablingCatalogEntry />} />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/servicos_/redes-e-wifi")({
  component: RouteComponent,
});
