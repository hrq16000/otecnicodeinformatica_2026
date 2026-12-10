import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/servico-bairro/RedesWifiSaoJosePinhais";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// This explicit route bypasses the dynamic service/local route boundary.
// Keep its own primary content in the route-owned split chunk.
function RouteComponent() {
  return (
    <>
      <Page />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/servicos_/redes-wifi_/sao-jose-dos-pinhais")({
  component: RouteComponent,
});
