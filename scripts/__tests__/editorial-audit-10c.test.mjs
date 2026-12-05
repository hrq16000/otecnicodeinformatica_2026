import { it } from "vitest";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(
  new URL("../audit-editorial-10c.mjs", import.meta.url),
);

function audit(fixtures) {
  const cwd = mkdtempSync(join(tmpdir(), "oti-audit-10c-"));
  try {
    mkdirSync(join(cwd, "docs"), { recursive: true });
    for (const [path, value] of Object.entries(fixtures)) {
      const file = join(cwd, path);
      mkdirSync(join(file, ".."), { recursive: true });
      writeFileSync(file, JSON.stringify(value));
    }
    execFileSync(process.execPath, [script], { cwd, stdio: "pipe" });
    return JSON.parse(
      readFileSync(join(cwd, "public/editorial-audit-10c.json"), "utf8"),
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

const complete = {
  "public/editorial-waves-status.json": {
    disponivel: true,
    rotas: [{ wave: "10C", google: { status: "INDEXED" } }],
  },
  "public/editorial-indexnow-status.json": { rotas: [] },
  "public/editorial-schema-diff.json": { estado: "UNCHANGED" },
  "public/editorial-assets-status.json": { fail: 0, warn: 0 },
  "reports/editorial/cannibalization.json": { pares: [], teto: 0.4 },
  "reports/orphan-baseline.json": { total: 0 },
  "public/editorial-waves-alerts.json": { alertas: [] },
};

it("mantém SAUDAVEL somente quando todos os KPIs têm dados e passam", () => {
  assert.equal(audit(complete).veredito, "SAUDAVEL");
});
it("não mascara cobertura parcial como SAUDAVEL", () => {
  const result = audit({
    ...complete,
    "public/editorial-waves-status.json": { disponivel: false },
  });
  assert.equal(result.kpis.indexacao.estado, "UNKNOWN");
  assert.equal(result.veredito, "ATENCAO");
});
it("distingue ausência integral de dados", () => {
  assert.equal(audit({}).veredito, "SEM_DADOS");
});
it("regressão comprovada continua bloqueante mesmo com KPIs desconhecidos", () => {
  const result = audit({
    "reports/editorial/cannibalization.json": {
      teto: 0.4,
      pares: [{ sobreposicao: 0.4 }],
    },
  });
  assert.equal(result.kpis.canibalizacao.teto, 0.4);
  assert.equal(result.veredito, "BLOQUEADO");
});
