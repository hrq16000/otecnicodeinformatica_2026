import { createFileRoute } from "@tanstack/react-router";
import NotebookNaoLiga from "@/pages/problemas/NotebookNaoLiga";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Resolve content in the route-owned chunk, not a second React.lazy boundary.
// Cold SSR must expose the page and metadata without a reveal script.
function NotebookNaoLigaRoute() {
  return (
    <>
      <NotebookNaoLiga />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/problemas_/notebook-nao-liga")({
  component: NotebookNaoLigaRoute,
});
