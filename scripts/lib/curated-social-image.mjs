// Replace inherited social-image tags only when a curated route opts in.
// The content-hashed filename is used verbatim in both SSR and static HTML.
const escape = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export function applyCuratedSocialImage(html, site, image) {
  const url = `${site}${image.image}`;
  const tags = [
    ["property", "og:image", url],
    ["property", "og:image:secure_url", url],
    ["property", "og:image:width", image.width],
    ["property", "og:image:height", image.height],
    ["property", "og:image:type", image.type],
    ["property", "og:image:alt", image.alt],
    ["name", "twitter:image", url],
    ["name", "twitter:image:alt", image.alt],
  ];
  let result = html;
  for (const [attribute, key] of tags) {
    // Match either attribute order; discard inherited duplicates.
    result = result.replace(
      new RegExp(`<meta\\b(?=[^>]*\\b${attribute}=["']${key}["'])[^>]*>`, "gi"),
      "",
    );
  }
  const markup = tags
    .map(
      ([attribute, key, value]) =>
        `<meta ${attribute}="${key}" content="${escape(value)}">`,
    )
    .join("\n    ");
  return result.replace(/<\/head>/i, `    ${markup}\n  </head>`);
}
