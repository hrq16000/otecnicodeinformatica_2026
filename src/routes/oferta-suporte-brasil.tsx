import { createFileRoute } from "@tanstack/react-router";
import OfertaSuporteBrasil from "@/pages/OfertaSuporteBrasil";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

function OfertaSuporteBrasilRoute() {
  return (
    <>
      <OfertaSuporteBrasil />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/oferta-suporte-brasil")({
  component: OfertaSuporteBrasilRoute,
});
