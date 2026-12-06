import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const manifest = JSON.parse(read("../../package.json"));
const npm = JSON.parse(read("../../package-lock.json"));
const bun = JSON.parse(read("../../bun.lock").replace(/,\s*([}\]])/g, "$1"));
const root = npm.packages[""];
const bunRoot = bun.workspaces[""];

function resolveLocked(owner, dependency) {
  let cursor = owner;
  for (;;) {
    const candidate = cursor
      ? `${cursor}/node_modules/${dependency}`
      : `node_modules/${dependency}`;
    if (npm.packages[candidate]) return candidate;
    if (!cursor) throw new Error(`Dependência sem lock: ${dependency} (${owner})`);
    const parent = cursor.lastIndexOf("/node_modules/");
    cursor = parent === -1 ? "" : cursor.slice(0, parent);
  }
}

describe("paridade lockfiles R11", () => {
  it("mantém as declarações de dependências e overrides do manifesto", () => {
    expect(root.dependencies).toEqual(manifest.dependencies);
    expect(root.devDependencies).toEqual(manifest.devDependencies);
    expect(bunRoot.dependencies).toEqual(manifest.dependencies);
    expect(bunRoot.devDependencies).toEqual(manifest.devDependencies);
    expect(bun.overrides).toEqual(manifest.overrides);
  });

  it("fixa a árvore Drizzle/Postgres, inclusive binários opcionais, nas versões e integridades Bun", () => {
    const queue = ["drizzle-kit", "drizzle-orm", "postgres"].map(
      (name) => `node_modules/${name}`,
    );
    const visited = new Set();
    const bunPackages = Object.values(bun.packages);
    while (queue.length) {
      const path = queue.pop();
      if (visited.has(path)) continue;
      visited.add(path);
      const entry = npm.packages[path];
      expect(entry, path).toBeDefined();
      const name = path.split(/(?:^|\/)node_modules\//).at(-1);
      expect(
        bunPackages.some(
          ([spec, , , integrity]) =>
            spec === `${name}@${entry.version}` &&
            integrity === entry.integrity,
        ),
        path,
      ).toBe(true);
      for (const dependency of Object.keys({
        ...entry.dependencies,
        ...entry.optionalDependencies,
      })) {
        queue.push(resolveLocked(path, dependency));
      }
    }
    expect(visited.size).toBeGreaterThan(3);
  });
});
