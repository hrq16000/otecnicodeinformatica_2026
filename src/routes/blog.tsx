import { createFileRoute } from "@tanstack/react-router";
import BlogPage from "@/pages/Blog";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";

// Resolve the page in the route chunk before SSR. A cold legacy React.lazy
// boundary can stream PageSEO metadata after </head>, although the full
// document contains the tags. Keep the same metadata and JSON-LD owners.
function BlogRoute() {
  return (
    <>
      <BlogPage />
      <JsonLdSsrSink />
    </>
  );
}

export const Route = createFileRoute("/blog")({
  component: BlogRoute,
});
