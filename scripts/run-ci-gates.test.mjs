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

test("gate oficial exige prova isolada de segurança sem credenciais externas", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const ci = read("../.github/workflows/ci.yml");
  const security = read("../.github/workflows/security.yml");
  const recurring = read("../.github/workflows/security-recurring.yml");
  const scripts = JSON.parse(read("../package.json")).scripts;
  const pipeline = read("./pipelines.config.mjs");
  const gate = ci
    .split("- name: verify + deploy:check (gates oficiais)")[1]
    ?.split("\n      - name:")[0];
  assert.ok(gate, "step oficial ausente");
  assert.match(gate, /run: bash scripts\/run-ci-gates\.sh/);
  assert.match(pipeline, /script: "check:security"/);
  assert.equal(
    scripts["check:security"],
    "npm run check:security-regressions && npm run check:security:isolated",
  );
  assert.equal(
    scripts["check:security:isolated"],
    "node tests/security/run-isolated.mjs all",
  );
  assert.match(security, /run: node tests\/security\/run-isolated\.mjs all/);
  assert.match(security, /needs: isolated/);
  assert.match(security, /run: test "\$ISOLATED_RESULT" = success/);
  assert.match(
    recurring,
    /vitest run --project integration src\/__tests__\/security-definer-privileges\.integration\.test\.ts/,
  );
  assert.match(
    recurring,
    /playwright test --config=playwright\.security\.config\.ts/,
  );
  assert.match(ci, /needs: \[unit, e2e-functional, e2e-security\]/);
  assert.match(
    ci,
    /SECURITY_RESULT: \$\{\{ needs\.e2e-security\.result \}\}/,
  );
  assert.match(ci, /\|\| "\$SECURITY_RESULT" != "success"/);
  for (const source of [gate, security, recurring]) {
    assert.doesNotMatch(
      source,
      /secrets\.(?:VITE_SUPABASE_(?:URL|PUBLISHABLE_KEY)|SUPABASE_SERVICE_ROLE_KEY|SUPABASE_TEST_USER_ACCESS_TOKEN)/,
    );
  }
  assert.equal(
    scripts["check:public-data-exposure"],
    "node scripts/check-public-data-exposure.mjs",
  );
  assert.equal(
    scripts["check:security-findings"],
    "node scripts/check-security-findings-baseline.mjs",
  );
});
