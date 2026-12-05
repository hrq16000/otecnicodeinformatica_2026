import { createFileRoute } from "@tanstack/react-router";
import ServicoCore from "@/pages/servicos/ServicoCore";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Keep the canonical service tree and SSR JSON-LD in this route's split chunk.
function RouteComponent() {
  return (
    <>
      <ServicoCore slug="manutencao-preventiva-empresas" />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/servicos_/manutencao-preventiva-empresas")({
  component: RouteComponent,
});
