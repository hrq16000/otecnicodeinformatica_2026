import { createFileRoute } from "@tanstack/react-router";
import GamerExperiencePage from "@/pages/servicos/GamerExperience";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

export const Route = createFileRoute("/servicos_/pc-gamer")({
  component: () => <><GamerExperiencePage /><JsonLdSsrSink /></>,
});
