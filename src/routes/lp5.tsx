import { createFileRoute } from "@tanstack/react-router";
import FrozenHome from "@/frozen-home/lp5/pages/Index";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

export const Route = createFileRoute("/lp5")({
  head: () => ({
    links: [{ rel: "stylesheet", href: "/frozen-home/lp5/styles.css" }],
  }),
  component: () => (
    <>
      <FrozenHome />
      <JsonLdSsrSink />
    </>
  ),
});
