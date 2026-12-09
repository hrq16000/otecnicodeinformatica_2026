import { describe, expect, it } from "vitest";
import {
  parseSitemap,
  summarizeSitemapInventory,
  compareSitemapUrls,
} from "../lib/sitemap-inventory.mjs";

describe("inventário de sitemap", () => {
  it("separa referências de índices e URLs, inclusive duplicidades", () => {
    const index = parseSitemap(
      "<sitemapindex><sitemap><loc>https://example.test/a.xml</loc></sitemap></sitemapindex>",
    );
    const shard = parseSitemap(
      "<urlset><url><loc>https://example.test/a</loc><image:image><image:loc>https://example.test/a.webp</image:loc></image:image></url></urlset>",
    );
    const empty = parseSitemap("<urlset></urlset>");
    expect(
      summarizeSitemapInventory([index, index, shard, shard, empty]),
    ).toEqual({
      urls: ["https://example.test/a"],
      urlEntries: 2,
      indexReferences: 2,
      duplicates: ["https://example.test/a"],
    });
    expect(parseSitemap("<html>200 não é sitemap</html>")).toBeNull();
  });

  it("distingue inventários mesmo quando ambos têm o mesmo total", () => {
    const local = summarizeSitemapInventory([
      { kind: "urlset", locs: ["https://example.test/a"] },
    ]);
    const remote = summarizeSitemapInventory([
      { kind: "urlset", locs: ["https://example.test/b"] },
    ]);
    expect(compareSitemapUrls(local, remote)).toEqual({
      missing: ["https://example.test/a"],
      extra: ["https://example.test/b"],
      duplicates: [],
    });
  });
});
