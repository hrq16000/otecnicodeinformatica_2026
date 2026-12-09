import { createFileRoute, notFound } from "@tanstack/react-router";
import { legacyRouteElements } from "@/legacyRouteElements";
import NotFound from "@/pages/NotFound";

const RouteComponent = legacyRouteElements["/marcas/:slug"];

export const Route = createFileRoute("/marcas_/$slug")({
  component: RouteComponent,
  notFoundComponent: NotFound,
  loader: async ({ params }) => {
    const { getBrandBySlug } = await import("@/lib/brandsData");
    if (!getBrandBySlug(params.slug)) throw notFound();
  },
});
