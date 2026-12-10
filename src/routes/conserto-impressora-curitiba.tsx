import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/ConsertoImpressoraCuritiba";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Keep the primary content and its schema in the route-owned split chunk.
// The legacy React.lazy boundary could place the cold SSR H1 inside a Fizz
// hidden segment that requires JavaScript to reveal.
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
