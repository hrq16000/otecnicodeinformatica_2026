import { createFileRoute, notFound } from "@tanstack/react-router";
import { legacyRouteElements } from "@/legacyRouteElements";
import NotFound from "@/pages/NotFound";

const RouteComponent = legacyRouteElements["/procedimentos/:slug"];

export const Route = createFileRoute("/procedimentos_/$slug")({
  component: RouteComponent,
  notFoundComponent: NotFound,
  loader: async ({ params }) => {
    const { getProblemaPageBySlug } = await import("@/lib/problemaPagesData");
    if (!getProblemaPageBySlug(params.slug)) throw notFound();
  },
});
