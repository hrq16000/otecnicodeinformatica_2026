import { createFileRoute, notFound } from "@tanstack/react-router";
import { legacyRouteElements } from "@/legacyRouteElements";
import NotFound from "@/pages/NotFound";

const RouteComponent = legacyRouteElements["/servicos/:servico/:cidade"];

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
      Object.hasOwn(SERVICOS_GERADOS, params.servico) &&
      Object.hasOwn(BAIRROS_INDEXAVEIS, params.cidade);
    const cidade = getServico(params.servico) && getCidade(params.cidade);
    if (!bairro && !cidade) throw notFound();
  },
});
