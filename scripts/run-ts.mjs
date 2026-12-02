#!/usr/bin/env node
import { createJiti } from "jiti";
import { resolve } from "node:path";

const [entrypoint, ...args] = process.argv.slice(2);

if (!entrypoint) {
  console.error("Uso: node scripts/run-ts.mjs <arquivo.ts> [argumentos]");
  process.exit(2);
}

const target = resolve(process.cwd(), entrypoint);
process.argv = [process.argv[0], target, ...args];

const jiti = createJiti(import.meta.url, {
  alias: {
    "@/*": `${resolve(process.cwd(), "src")}/*`,
  },
});

await jiti.import(target);
