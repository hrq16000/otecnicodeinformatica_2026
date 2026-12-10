import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/biblioteca/FerramentaChecklist";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Keep the checklist in its route-owned chunk instead of a second lazy
// boundary: the first SSR request must include the page and its HowTo slots.
function RouteComponent() {
  return (
    <>
      <Page />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/ferramentas_/$slug")({
  component: RouteComponent,
});
