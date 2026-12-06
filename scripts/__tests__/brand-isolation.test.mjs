import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const gate = fileURLToPath(
  new URL("../check-brand-isolation.mjs", import.meta.url),
);
const contactGate = fileURLToPath(
  new URL("../check-canonical-contact.mjs", import.meta.url),
);
const number = "5541997452053";
const source = "src/lib/config/eutBridge.ts";
const sourceText = `export const config = { triagemWhatsApp: "${number}" };\n`;
const chunk = `const config = {triagemWhatsApp:"${number}"};\n`;

function run(files, officialNumber = "", gatePath = gate) {
  const root = mkdtempSync(join(tmpdir(), "oti-brand-gate-"));
  try {
    for (const [path, content] of Object.entries({
      [source]: sourceText,
      ...files,
    })) {
      const output = join(root, path);
      mkdirSync(dirname(output), { recursive: true });
      writeFileSync(output, content);
    }
    return spawnSync(process.execPath, [gatePath], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, VITE_WHATSAPP_NUMBER: officialNumber },
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
describe("brand isolation: explicit network bridge", () => {
  it("accepts the owner-confirmed official WhatsApp 5541997452053", () => {
    const files = {
      "src/contact.ts": `export const url = "https://wa.me/${number}";`,
      "dist/index.html": `<a href="https://wa.me/${number}?text=teste">Contato</a><script type="application/ld+json">{"telephone":"+${number}"}</script>`,
    };
    expect(run(files, number).status).toBe(0);
    expect(run(files, number, contactGate).status).toBe(0);
  });
  it.each(["", "5541997086380", "5511999999999"])(
    "blocks an unapproved configuration (%s)",
    (configured) => {
      expect(run({}, configured, contactGate).status).toBe(1);
    },
  );
  it("blocks the replaced official contact after the confirmed switch", () => {
    expect(
      run(
        {
          "src/contact.ts": 'export const url = "https://wa.me/5541997086380";',
        },
        number,
        contactGate,
      ).status,
    ).toBe(1);
  });
  it("rejects a different country prefix even with the same subscriber digits", () => {
    expect(
      run(
        {
          "src/contact.ts":
            'export const url = "https://wa.me/15541997452053";',
        },
        number,
        contactGate,
      ).status,
    ).toBe(1);
  });
  it("blocks the retired number in built assets even without a literal wa.me URL", () => {
    expect(
      run(
        { "dist/client/assets/index-abc.js": 'const phone = "5541997086380";' },
        number,
        contactGate,
      ).status,
    ).toBe(1);
  });
  it.each([
    "tecnico.curitiba.br",
    "tecnicocuritiba.com.br",
    "precisodeumtecnico.com",
    "mestredosservicos.com.br",
    "G-B9VPHCZC10",
    "AW-17892118207",
    "hisepaayuwxjrnumbqeq",
  ])(
    "keeps blocking other legacy identifiers with the official contact configured: %s",
    (token) => {
      expect(
        run({ "src/contact.ts": `export const token = "${token}";` }, number)
          .status,
      ).toBe(1);
    },
  );
  it("accepts only the dedicated bridge once per target", () => {
    expect(
      run({
        "dist/client/assets/eutBridge-abc123.js": chunk,
        "dist/server/_ssr/eutBridge-def456.mjs": chunk,
      }).status,
    ).toBe(0);
  });
  it.each([
    "dist/client/assets/Index-abc123.js",
    "dist/client/assets/index-abc123.js",
    "dist/server/_ssr/legacyRouteElements-abc123.mjs",
    "src/components/home/Other.tsx",
  ])("blocks the identifier outside the dedicated bridge: %s", (path) => {
    expect(run({ [path]: chunk }).status).toBe(1);
  });
  it("blocks duplicated contact inside separate bridge chunks and multiple source lines", () => {
    expect(
      run({
        "dist/client/assets/eutBridge-abc123.js": chunk,
        "dist/client/assets/eutBridge-def456.js": chunk,
      }).status,
    ).toBe(1);
    expect(run({ [source]: sourceText + sourceText }).status).toBe(1);
  });
  it("rejects another legacy identifier even in the dedicated chunk", () => {
    expect(
      run({
        "dist/client/assets/eutBridge-abc123.js":
          chunk + "const domain = 'tecnico.curitiba.br';\n",
      }).status,
    ).toBe(1);
  });
});
