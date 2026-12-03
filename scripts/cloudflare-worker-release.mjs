#!/usr/bin/env node
// Read the active deployment, preserve a precise rollback point, and only
// allow recovery of the immediately preceding 100% version. No delete/force.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const WORKER = "otecnicodeinformatica-route-guard";
const CONFIG = "cloudflare/wrangler.toml";
const RECORD = "reports/cloudflare-worker-release.json";
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function deployment(entry) {
  if (
    !UUID.test(entry?.id ?? "") ||
    entry.strategy !== "percentage" ||
    entry.versions?.length !== 1 ||
    entry.versions[0].percentage !== 100 ||
    !UUID.test(entry.versions[0].version_id ?? "")
  ) throw new Error("Deploy ausente, inválido ou gradual; recuperação automática proibida.");
  return { deploymentId: entry.id, versionId: entry.versions[0].version_id };
}

export function validateRollback(history, expectedDeployment, target, confirmation) {
  if (confirmation !== "ROLLBACK WORKER") throw new Error("Confirmação explícita exigida.");
  const active = deployment(history[0]);
  const previous = deployment(history[1]);
  if (active.deploymentId !== expectedDeployment) throw new Error("Deploy ativo mudou; encerre sem escrever.");
  if (previous.versionId !== target || target === active.versionId) {
    throw new Error("O alvo não é a versão anterior exata, ou já está ativo.");
  }
  return { active, previous };
}

async function history() {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? "";
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim() ?? "";
  const name = readFileSync(CONFIG, "utf8").match(/^name\s*=\s*"([^"]+)"\s*$/m)?.[1];
  if (!/^[0-9a-f]{32}$/i.test(account) || !token || name !== WORKER) {
    throw new Error("Conta, token ou Worker canônico não configurado.");
  }
  const url = `https://api.cloudflare.com/client/v4/accounts/${account}/workers/scripts/${WORKER}/deployments?per_page=2`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(15_000),
    redirect: "error",
  });
  const json = await response.json();
  if (!response.ok || json.success !== true || !Array.isArray(json.result?.deployments)) {
    throw new Error(`Consulta Cloudflare recusada (HTTP ${response.status}); sem alteração.`);
  }
  return json.result.deployments;
}

function evidence(data) {
  mkdirSync("reports", { recursive: true });
  writeFileSync(RECORD, JSON.stringify({ worker: WORKER, ...data }, null, 2) + "\n");
  console.log(JSON.stringify({ worker: WORKER, ...data }, null, 2));
}

async function waitForVersion(versionId, differentDeployment) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const active = deployment((await history())[0]);
    if (active.deploymentId !== differentDeployment && (!versionId || active.versionId === versionId)) return active;
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  throw new Error("Novo deployment não confirmado pela API; verificar manualmente.");
}

async function main(mode) {
  if (mode === "capture") {
    evidence({ before: deployment((await history())[0]), sha: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim() });
    return;
  }
  if (mode === "record") {
    const record = JSON.parse(readFileSync(RECORD, "utf8"));
    if (record.worker !== WORKER) throw new Error("Checkpoint de outro Worker.");
    const after = await waitForVersion(null, record.before.deploymentId);
    const [active, prior] = (await history()).map(deployment);
    if (active.deploymentId !== after.deploymentId ||
        prior.deploymentId !== record.before.deploymentId ||
        prior.versionId !== record.before.versionId) {
      throw new Error("Histórico mudou durante publicação; não autorizar recuperação.");
    }
    evidence({ ...record, after });
    return;
  }
  if (mode === "rollback") {
    if (process.env.GITHUB_EVENT_NAME !== "workflow_dispatch" || process.env.GITHUB_REF !== "refs/heads/main") {
      throw new Error("Rollback permitido somente por workflow_dispatch da main.");
    }
    const plan = validateRollback(await history(), process.env.CF_EXPECTED_DEPLOYMENT, process.env.CF_TARGET_VERSION, process.env.CF_ROLLBACK_CONFIRM);
    evidence({ rollback: plan, state: "validated" });
    // Wrangler --message intentionally disables interactive confirmation; the
    // protected workflow and the explicit checks above are the approval boundary.
    execFileSync("npx", ["--yes", "wrangler@4.169.0", "rollback", plan.previous.versionId,
      "--config", CONFIG, "--message", "OTI: rollback aprovado e validado pelo CI"], { stdio: "inherit" });
    const after = await waitForVersion(plan.previous.versionId, plan.active.deploymentId);
    evidence({ rollback: plan, after, state: "version-confirmed" });
    return;
  }
  throw new Error("Modo esperado: capture, record ou rollback.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error => {
    console.error("[cloudflare-worker-release]", error.message);
    process.exitCode = 1;
  });
}
