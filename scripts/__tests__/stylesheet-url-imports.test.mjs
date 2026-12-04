import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = readFileSync(
  new URL("../../src/routes/__root.tsx", import.meta.url),
  "utf8",
);
const client = readFileSync(
  new URL("../../src/lib/clientInit.ts", import.meta.url),
  "utf8",
);

describe("SSR stylesheet URLs — preview Vite/Tailwind", () => {
  it("uses CSS ?url without the no-inline query that is reprocessed as CSS in dev", () => {
    expect(root).toContain('cinematic.css?url"');
    expect(client).toContain('design-tokens.css?url"');
    expect(client).toContain('accessibility.css?url"');
    expect(root + client).not.toMatch(/\.css\?[^"']*no-inline/);
  });

  it("keeps the cinematic stylesheet linked in the SSR head", () => {
    expect(root).toMatch(/\{ rel: "stylesheet", href: cinematicCss \}/);
  });
});
