import { createFileRoute } from "@tanstack/react-router";
import ServicoCore from "@/pages/servicos/ServicoCore";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Keep the canonical service tree and SSR JSON-LD in this route's split chunk.
function RouteComponent() {
  return (
    <>
      <ServicoCore slug="backup-para-empresas" />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/servicos_/backup-para-empresas")({
  component: RouteComponent,
});
