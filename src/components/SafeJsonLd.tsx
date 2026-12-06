/** JSON-LD is data, never HTML. Escaping every "<" prevents closing the raw-text script
 * element, including case-insensitive and malformed closing tags, on SSR. */
export function serializeJsonLd(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}

export function SafeJsonLd({ schema }: { schema: Record<string, unknown> }) {
  return <script type="application/ld+json">{serializeJsonLd(schema)}</script>;
}
