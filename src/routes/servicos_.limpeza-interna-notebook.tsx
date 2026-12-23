import { createFileRoute } from "@tanstack/react-router";
import NotebookCleaning from "@/pages/servicos/NotebookCleaning";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

export const Route = createFileRoute("/servicos_/limpeza-interna-notebook")({
  component: () => <><NotebookCleaning /><JsonLdSsrSink /></>,
});
