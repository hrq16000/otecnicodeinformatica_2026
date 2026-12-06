import { createFileRoute } from "@tanstack/react-router";
import FrozenHome from "@/frozen-home/lp6/pages/Index";
import { FrozenHomeArchiveSchema } from "@/lib/seo/FrozenHomeArchiveSchema";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

export const Route = createFileRoute("/lp6")({
  head: () => ({
    links: [{ rel: "stylesheet", href: "/frozen-home/lp6/styles.css" }],
  }),
  component: () => (
    <>
      <FrozenHome />
      <FrozenHomeArchiveSchema />
      <JsonLdSsrSink />
    </>
  ),
});
