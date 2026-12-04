import { createFileRoute } from "@tanstack/react-router";
import FrozenHome from "@/frozen-home/lp4/pages/Index";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

export const Route = createFileRoute("/lp4")({
  head: () => ({
    links: [{ rel: "stylesheet", href: "/frozen-home/lp4/styles.css" }],
  }),
  component: () => (
    <>
      <FrozenHome />
      <JsonLdSsrSink />
    </>
  ),
});
