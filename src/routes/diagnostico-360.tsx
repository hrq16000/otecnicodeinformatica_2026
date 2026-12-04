import { createFileRoute } from "@tanstack/react-router";
import Diagnostico360 from "@/pages/Diagnostico360";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

function Diagnostico360Route() {
  return <><Diagnostico360 /><JsonLdSsrSink /></>;
}

export const Route = createFileRoute("/diagnostico-360")({ component: Diagnostico360Route });
