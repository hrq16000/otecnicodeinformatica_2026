import { describe, it, expect } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const gate = fileURLToPath(new URL("../check-brand-isolation.mjs", import.meta.url));
const approved = "5541997452053";
const source = 'export const bridge = {triagemWhatsApp: "' + approved + '"};';
function check(files) {
  const dir = mkdtempSync(join(tmpdir(), "oti-brand-gate-"));
  try {
    for (const [name, content] of Object.entries(files)) {
      const location = join(dir, name);
      mkdirSync(dirname(location), { recursive: true });
      writeFileSync(location, content);
    }
    const result = spawnSync(process.execPath, [gate], { cwd: dir, encoding: "utf8" });
    expect(result.error).toBeUndefined();
    return result.status;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const bridge = "src/lib/config/eutBridge.ts";
const compiled = 'const x="' + approved + '";';
describe("isolamento de marca após code splitting F0", () => {
  it("aceita a única ponte na Home cliente e SSR, nos nomes novos observados no build", () => {
    expect(check({ [bridge]: source, "dist/client/assets/Index-CbRDUg1P.js": compiled,
      "dist/server/_ssr/Index-BFKiiNjd.mjs": compiled })).toBe(0);
  });
  it("preserva a forma antiga de bundle", () => {
    expect(check({ [bridge]: source, "dist/client/assets/index-legacy.js": compiled,
      "dist/server/_ssr/legacyRouteElements-old.mjs": compiled })).toBe(0);
  });
  it("reprova chunk não autorizado e duplicação na mesma família", () => {
    expect(check({ [bridge]: source, "dist/client/assets/Outro.js": compiled })).toBe(1);
    expect(check({ [bridge]: source, "dist/client/assets/Index-one.js": compiled,
      "dist/client/assets/index-two.js": compiled })).toBe(1);
  });
  it("reprova duplicações no próprio código da ponte e literal fora dela", () => {
    expect(check({ [bridge]: source + "\n" + compiled, "dist/client/assets/Index-one.js": compiled })).toBe(1);
    expect(check({ [bridge]: source, "src/pages/Nova.tsx": compiled })).toBe(1);
  });
  it("reprova literal no chunk sem fonte autorizada", () => {
    expect(check({ "dist/client/assets/Index-one.js": compiled })).toBe(1);
  });
});
