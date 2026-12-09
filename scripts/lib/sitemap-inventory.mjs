// Índices enumeram sitemaps, não páginas. Apenas <url><loc> conta como URL.
export function parseSitemap(xml) {
  const index = /<sitemapindex\b/i.test(xml);
  const urlset = /<urlset\b/i.test(xml);
  if (index === urlset) return null;
  const entries = index
    ? /<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/gi
    : /<url\b[^>]*>([\s\S]*?)<\/url>/gi;
  const locs = [];
  for (const [, entry] of xml.matchAll(entries)) {
    const loc = entry.match(/<loc>([^<]+)<\/loc>/i)?.[1].trim();
    if (loc) locs.push(loc);
  }
  return { kind: index ? "index" : "urlset", locs };
}

export function summarizeSitemapInventory(documents) {
  const counts = new Map();
  let indexReferences = 0;
  let urlEntries = 0;
  for (const doc of documents) {
    if (doc.kind === "index") {
      indexReferences += doc.locs.length;
      continue;
    }
    urlEntries += doc.locs.length;
    for (const url of doc.locs) counts.set(url, (counts.get(url) ?? 0) + 1);
  }
  const urls = [...counts.keys()].sort();
  return {
    urls,
    urlEntries,
    indexReferences,
    duplicates: urls.filter((url) => counts.get(url) > 1),
  };
}

export function compareSitemapUrls(local, remote) {
  const localSet = new Set(local.urls);
  const remoteSet = new Set(remote.urls);
  return {
    missing: local.urls.filter((url) => !remoteSet.has(url)),
    extra: remote.urls.filter((url) => !localSet.has(url)),
    duplicates: remote.duplicates,
  };
}
