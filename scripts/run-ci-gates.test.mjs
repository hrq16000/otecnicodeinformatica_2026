import assert from "node:assert/strict";
import { test } from "node:test";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const gate = fileURLToPath(new URL("./run-ci-gates.sh", import.meta.url));
function execute({ verify = 0, deploy = 0, sequential = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), "oti-gates-test-"));
  const workspace = join(root, "workspace");
  const bin = join(root, "bin");
  mkdirSync(join(workspace, "dist"), { recursive: true });
  mkdirSync(join(workspace, "node_modules"));
  mkdirSync(bin);
  writeFileSync(join(workspace, "dist", "marker"), "build\n");
  // Only synthetic npm commands, no app build or external calls.
  writeFileSync(
    join(bin, "npm"),
    `#!/bin/bash
set -eu
case "$2" in
  verify)
    test "$3" = -- && test "$4" = --skip=test && test "$5" = --continue
    [[ "$(cat dist/marker)" == build ]]
    mkdir -p reports
    printf '{"gate":"verify"}' > reports/pipeline-verify.json
    if [[ "$SEQUENTIAL" != 1 ]]; then
      sleep 0.2
      [[ "$(cat dist/marker)" == build ]]
    fi
    exit "$VERIFY_STATUS";;
  deploy:check)
    printf 'snapshot\n' > dist/marker
    mkdir -p reports
    printf '{"gate":"deploy"}' > reports/pipeline-deploy-check.json
    exit "$DEPLOY_STATUS";;
  *) exit 99;;
esac
`,
    { mode: 0o755 },
  );
  if (sequential)
    writeFileSync(join(bin, "timeout"), "#!/bin/sh\nexit 124\n", {
      mode: 0o755,
    });
  try {
    const res = spawnSync("bash", [gate], {
      cwd: workspace,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: bin + ":" + process.env.PATH,
        RUNNER_TEMP: root,
        VERIFY_STATUS: String(verify),
        DEPLOY_STATUS: String(deploy),
        SEQUENTIAL: sequential ? "1" : "0",
      },
      timeout: 10000,
    });
    assert.ifError(res.error);
    assert.equal(
      readFileSync(join(workspace, "dist/marker"), "utf8"),
      "snapshot\n",
    );
    assert.equal(
      JSON.parse(
        readFileSync(join(workspace, "reports/pipeline-verify.json"), "utf8"),
      ).gate,
      "verify",
    );
    assert.equal(
      JSON.parse(
        readFileSync(
          join(workspace, "reports/pipeline-deploy-check.json"),
          "utf8",
        ),
      ).gate,
      "deploy",
    );
    return res;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("paralelismo isola os snapshots e conserva ambos os relatórios", () => {
  const res = execute();
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /diretórios independentes/);
});
test("erro em verify continua bloqueante", () => {
  const res = execute({ verify: 7 });
  assert.equal(res.status, 1);
  assert.match(res.stdout, /verify=7 deploy:check=0/);
});
test("erro em deploy:check continua bloqueante", () => {
  const res = execute({ deploy: 8 });
  assert.equal(res.status, 1);
  assert.match(res.stdout, /verify=0 deploy:check=8/);
});
test("cópia indisponível mantém fallback sequencial e ambos os gates", () => {
  const res = execute({ sequential: true });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /execução sequencial/);
  const failure = execute({ sequential: true, verify: 7, deploy: 8 });
  assert.equal(failure.status, 1);
  assert.match(failure.stdout, /verify=7 deploy:check=8/);
});

test("gate oficial recebe a mesma dupla pública que Security, sem credencial administrativa", () => {
  const ci = readFileSync(
    new URL("../.github/workflows/ci.yml", import.meta.url),
    "utf8",
  );
  const security = readFileSync(
    new URL("../.github/workflows/security.yml", import.meta.url),
    "utf8",
  );
  const recurring = readFileSync(
    new URL("../.github/workflows/security-recurring.yml", import.meta.url),
    "utf8",
  );
  const gate = ci
    .split("- name: verify + deploy:check (gates oficiais)")[1]
    ?.split("\n      - name:")[0];
  assert.ok(gate, "step oficial ausente");
  for (const name of ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"]) {
    const mapping = name + ": $" + "{{ secrets." + name + " }}";
    assert.ok(gate.includes(mapping), name + " ausente no gate central");
    assert.ok(security.includes(mapping), name + " divergente de Security");
    assert.ok(recurring.includes(mapping), name + " divergente de recurring");
  }
  assert.doesNotMatch(
    gate,
    /SUPABASE_SERVICE_ROLE_KEY|SUPABASE_TEST_USER_ACCESS_TOKEN/,
  );
});
