#!/usr/bin/env node
/**
 * ALERTAS DE SEO/PERFORMANCE — Slack (Incoming Webhook) e/ou e-mail (Resend).
 *
 * Lê os artefatos já produzidos pelo job semanal e dispara alerta quando:
 *   - Core Web Vitals (LCP/INP/CLS) regridem ou estouram o orçamento
 *     → reports/web-vitals.json (campo `alerts`)
 *   - o rank WoW piora nas consultas locais monitoradas
 *     → reports/rank-tracking.json (quedas de posição)
 *   - uma URL prioritária perde indexação → reports/gsc-indexing.json
 *
 * Variáveis de ambiente:
 *   SLACK_WEBHOOK_URL      opcional — canal de alerta
 *   ALERT_EMAIL_TO         opcional — destinatário do alerta por e-mail
 *   RESEND_API_KEY         obrigatório junto com ALERT_EMAIL_TO
 *   ALERT_EMAIL_FROM       remetente verificado (padrão: alertas@o domínio configurado)
 *
 * Nunca falha o build: o bloqueio é responsabilidade dos gates.
 * Uso: node scripts/notify-seo-alerts.mjs [--always] [--rank-drop=3]
 */
import { readFileSync, existsSync } from "node:fs";
import { SITE_DOMAIN } from "./lib/site-env.mjs";

const args = process.argv.slice(2);
const ALWAYS = args.includes("--always");
const RANK_DROP = Number(
  args.find((a) => a.startsWith("--rank-drop="))?.split("=")[1] ?? 3,
);

const read = (file) => {
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

const vitals = read("reports/web-vitals.json");
const rank = read("reports/rank-tracking.json");
const indexing = read("reports/gsc-indexing.json");

const alerts = [];
const unknown = [];
const rows = (value) => (Array.isArray(value) ? value : []);
const finite = (value) => typeof value === "number" && Number.isFinite(value);

const vitalResults = rows(vitals?.results);
if (
  !vitalResults.length ||
  vitalResults.some(
    (r) =>
      r?.error ||
      !finite(r?.field?.INP) ||
      !finite(r?.field?.LCP ?? r?.lab?.LCP) ||
      !finite(r?.field?.CLS ?? r?.lab?.CLS),
  )
) {
  unknown.push("Core Web Vitals (métricas ausentes ou incompletas)");
}
for (const a of rows(vitals?.alerts)) {
  if (typeof a === "string")
    alerts.push({ kind: "Core Web Vitals", detail: a });
}

const rankRows = rows(rank?.rows);
if (
  rank?.status !== "OBSERVED" ||
  !rankRows.length ||
  rows(rank?.missingTargets).length ||
  rankRows.some((r) => !finite(r?.positionWow))
) {
  unknown.push("Rank WoW (comparação ou consultas indisponíveis)");
}
for (const r of rankRows) {
  if (rank?.status !== "OBSERVED" || !finite(r?.positionWow)) continue;
  // positionWow positivo = ganho; negativo = queda de posição.
  if (r.positionWow <= -RANK_DROP) {
    alerts.push({
      kind: "Rank WoW",
      detail: `"${r.query}"${r.url ? ` (${r.url})` : ""} caiu ${Math.abs(r.positionWow)} posições (agora ${r.position ?? "—"})`,
    });
  }
}

const indexResults = rows(indexing?.results);
if (
  indexing?.gscStatus !== "OBSERVED" ||
  !indexResults.length ||
  indexResults.some((r) => typeof r?.indexed !== "boolean")
) {
  unknown.push("Indexação (inspeções GSC ausentes ou incompletas)");
}
for (const u of indexResults) {
  if (u?.indexed === false) {
    alerts.push({
      kind: "Indexação",
      detail: `${u.path ?? u.url} não indexada no Search Console`,
    });
  }
}

const repo = process.env.GITHUB_REPOSITORY ?? SITE_DOMAIN;
const runUrl =
  process.env.GITHUB_SERVER_URL && process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${repo}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : null;
const runbookUrl = process.env.GITHUB_SERVER_URL
  ? `${process.env.GITHUB_SERVER_URL}/${repo}/blob/main/docs/runbook-deploy.md`
  : "docs/runbook-deploy.md";
const artifactsLine =
  (runUrl
    ? `Artefatos do relatório: ${runUrl}#artifacts (web-vitals.md, rank-tracking.md, gsc-indexing.md, semanal-*.md)`
    : "Artefatos locais em reports/ e docs/relatorios/semanal-*.md.") +
  `\nRunbook de deploy/rollback: ${runbookUrl}`;

if (!alerts.length && !ALWAYS && !unknown.length) {
  console.log(
    "[alertas] nenhuma regressão observada de Web Vitals, rank ou indexação — nada a notificar.",
  );
  process.exit(0);
}

const title = alerts.length
  ? `🚨 ${alerts.length} alerta(s) de SEO/performance — ${repo}`
  : unknown.length
    ? `⚠️ Observação SEO/performance incompleta — ${repo}`
    : `✅ Sem regressões observadas de SEO/performance — ${repo}`;
const body = [
  alerts.length
    ? alerts.map((a) => `• [${a.kind}] ${a.detail}`).join("\n")
    : "Nenhuma regressão nas métricas efetivamente observadas.",
  ...(unknown.length
    ? [
        `UNKNOWN/PARTIAL — ${unknown.join("; ")}. Ausência de dados não comprova saúde.`,
      ]
    : []),
].join("\n");

console.log(title);
console.log(body);

// Indisponibilidade é registrada, mas não habilita um novo tipo de envio
// externo: preservar a política de entrega (regressões ou --always manual).
if (!alerts.length && !ALWAYS) {
  console.log("[alertas] observação incompleta registrada; sem envio externo.");
  process.exit(0);
}

let delivered = 0;

const webhook = process.env.SLACK_WEBHOOK_URL;
if (webhook) {
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: title,
        blocks: [
          {
            type: "header",
            text: { type: "plain_text", text: title.slice(0, 150) },
          },
          {
            type: "section",
            text: { type: "mrkdwn", text: body.slice(0, 2800) },
          },
          {
            type: "context",
            elements: [{ type: "mrkdwn", text: artifactsLine }],
          },
        ],
      }),
    });
    if (!res.ok)
      console.error(
        `[slack] falhou [${res.status}]: ${(await res.text()).slice(0, 300)}`,
      );
    else delivered += 1;
  } catch (e) {
    console.error(`[slack] erro de rede: ${e.message}`);
  }
} else {
  console.log("[slack] SLACK_WEBHOOK_URL não configurado — pulando.");
}

const to = process.env.ALERT_EMAIL_TO;
const resendKey = process.env.RESEND_API_KEY;
if (to && resendKey) {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.ALERT_EMAIL_FROM ?? `alertas@${SITE_DOMAIN}`,
        to: to.split(",").map((s) => s.trim()),
        subject: title,
        text: `${body}\n\n${artifactsLine}`,
      }),
    });
    if (!res.ok)
      console.error(
        `[email] falhou [${res.status}]: ${(await res.text()).slice(0, 300)}`,
      );
    else delivered += 1;
  } catch (e) {
    console.error(`[email] erro de rede: ${e.message}`);
  }
} else if (to && !resendKey) {
  console.log("[email] ALERT_EMAIL_TO definido sem RESEND_API_KEY — pulando.");
}

console.log(`[alertas] ${delivered} canal(is) notificado(s).`);
