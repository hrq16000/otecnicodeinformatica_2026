import { createFileRoute } from "@tanstack/react-router";
import { legacyRouteElements } from "@/legacyRouteElements";

const RouteComponent = legacyRouteElements["/oferta-suporte-curitiba"];

export const Route = createFileRoute("/oferta-suporte-curitiba")({
  component: RouteComponent,
});
