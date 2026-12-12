import { createFileRoute } from "@tanstack/react-router";
import { legacyRouteElements } from "@/legacyRouteElements";

const RouteComponent = legacyRouteElements["/seguranca-eletronica"];

export const Route = createFileRoute("/seguranca-eletronica")({
  component: RouteComponent,
});
