import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/ConsertoImpressoraCuritiba";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Keep primary content and JSON-LD in the route-owned chunk for cold SSR.
function RouteComponent() {
  return (
    <>
      <Page />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/conserto-impressora-curitiba")({
  component: RouteComponent,
});
