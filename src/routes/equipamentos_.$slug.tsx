import { createFileRoute } from "@tanstack/react-router";
import ClusterEquipamentoPage from "@/pages/equipamentos/ClusterEquipamentoPage";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Resolve content in the route-owned chunk, not a second React.lazy boundary.
// Cold SSR must expose the page and metadata without a reveal script.
function ClusterEquipamentoPageRoute() {
  return (
    <>
      <ClusterEquipamentoPage />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/equipamentos_/$slug")({
  component: ClusterEquipamentoPageRoute,
});
