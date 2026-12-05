import { createFileRoute } from "@tanstack/react-router";
import FrozenHome from "@/frozen-home/lp7/pages/Index";
import { FrozenHomeArchiveSchema } from "@/lib/seo/FrozenHomeArchiveSchema";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

export const Route = createFileRoute("/lp7")({
  head: () => ({
    links: [{ rel: "stylesheet", href: "/frozen-home/lp7/styles.css" }],
  }),
  component: () => (
    <>
      <FrozenHome />
      <FrozenHomeArchiveSchema />
      <JsonLdSsrSink />
    </>
  ),
});
