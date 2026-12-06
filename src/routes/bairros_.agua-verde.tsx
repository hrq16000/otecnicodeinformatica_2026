import { createFileRoute } from "@tanstack/react-router";
import AguaVerde from "@/pages/bairros/AguaVerde";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Keep the content and its JSON-LD sink within the route-owned chunk, just
// like Home. The former legacy React.lazy boundary fetched the page and
// BairroLocalLayout only after the shared client entry had already started.
function AguaVerdeRoute() {
  return (
    <>
      <AguaVerde />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/bairros_/agua-verde")({
  component: AguaVerdeRoute,
});
