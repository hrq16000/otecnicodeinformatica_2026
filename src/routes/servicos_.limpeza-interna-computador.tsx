import { createFileRoute } from "@tanstack/react-router";
import DesktopCleaning from "@/pages/servicos/DesktopCleaning";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

export const Route = createFileRoute("/servicos_/limpeza-interna-computador")({
  component: () => <><DesktopCleaning /><JsonLdSsrSink /></>,
});
