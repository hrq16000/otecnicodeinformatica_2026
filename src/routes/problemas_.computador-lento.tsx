import { createFileRoute } from "@tanstack/react-router";
import ComputadorLento from "@/pages/problemas/ComputadorLento";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Resolve content in the route-owned chunk, not a second React.lazy boundary.
// Cold SSR must expose the page and metadata without a reveal script.
function ComputadorLentoRoute() {
  return (
    <>
      <ComputadorLento />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/problemas_/computador-lento")({
  component: ComputadorLentoRoute,
});
