import { createFileRoute, notFound } from "@tanstack/react-router";
import Page from "@/pages/servico-bairro/ServicoBairroGerado";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";
import NotFound from "@/pages/NotFound";

// Own the primary content boundary in the route chunk, not the legacy lazy registry.
// Keep the existing loader and notFound contract for both city and neighborhood slugs.
function RouteComponent() {
  return (
    <>
      <Page />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/servicos_/$servico_/$cidade")({
  component: RouteComponent,
  notFoundComponent: NotFound,
  loader: async ({ params }) => {
    const [{ SERVICOS_GERADOS }, { BAIRROS_INDEXAVEIS }, { getServico, getCidade }] =
      await Promise.all([
        import("@/lib/servicoBairroFactory"),
        import("@/pages/servico-bairro/wifiTvBairroData"),
        import("@/lib/servicoCidadeData"),
      ]);
    const bairro =
      Object.prototype.hasOwnProperty.call(SERVICOS_GERADOS, params.servico) &&
      Object.prototype.hasOwnProperty.call(BAIRROS_INDEXAVEIS, params.cidade);
    const cidade = getServico(params.servico) && getCidade(params.cidade);
    if (!bairro && !cidade) throw notFound();
  },
});
