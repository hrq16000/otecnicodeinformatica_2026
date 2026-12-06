import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SafeJsonLd, serializeJsonLd } from "./SafeJsonLd";

describe("JSON-LD raw-text safety", () => {
  it("preserves JSON values without allowing a closing script tag on SSR", () => {
    const schema = {
      "@context": "https://schema.org",
      name: '</ScRiPt><img src=x onerror="alert(1)"> & <script>',
      description: "ação & diagnóstico",
    };
    const serialized = serializeJsonLd(schema);
    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual(schema);
    const html = renderToStaticMarkup(<SafeJsonLd schema={schema} />);
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).not.toContain("<img");
    expect(JSON.parse(html.slice(html.indexOf(">") + 1, html.lastIndexOf("</script>")))).toEqual(schema);
  });
});
