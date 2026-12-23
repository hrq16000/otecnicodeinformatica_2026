import { createFileRoute } from "@tanstack/react-router";
import Cleaning from "@/pages/servicos/Cleaning";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

export const Route = createFileRoute("/servicos_/limpeza-interna-computador")({
  component: () => <><Cleaning device="computador" /><JsonLdSsrSink /></>,
});
