#!/usr/bin/env node
/**
 * Gera public/build-version.json com o SHA e o horário do build.
 * A página /status compara este manifesto (servido sem cache) com a versão
 * embutida no bundle carregado pelo navegador — se divergirem, a produção
 * está servindo um bundle diferente do DEPLOY_HEAD (cache velho ou deploy
 * parcial). Fail-open: sem git disponível, grava "dev".
 */
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, relative, resolve } from "node:path";

const out = resolve(process.cwd(), "public/build-version.json");

function sourceFingerprint() {
  const hash = createHash("sha256");
  const roots = [
    "src",
    "scripts",
    "config",
    "package.json",
    "package-lock.json",
    "vite.config.ts",
  ];
  const visit = (entry) => {
    const absolute = resolve(process.cwd(), entry);
    const stat = statSync(absolute);
    if (stat.isDirectory()) {
      for (const child of readdirSync(absolute).sort())
        visit(resolve(absolute, child));
      return;
    }
    hash.update(relative(process.cwd(), absolute).replaceAll("\\", "/"));
    hash.update("\0");
    hash.update(readFileSync(absolute));
    hash.update("\0");
  };
  for (const root of roots) visit(root);
  return hash.digest("hex").slice(0, 7);
}

const sha = (() => {
  const env =
    process.env.VITE_APP_VERSION ||
    process.env.CF_PAGES_COMMIT_SHA ||
    process.env.GITHUB_SHA ||
    process.env.LOVABLE_GIT_COMMIT_SHA ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.RENDER_GIT_COMMIT ||
    process.env.SOURCE_VERSION ||
    "";
  if (env) return env.slice(0, 7);
  try {
    return execSync("git rev-parse --short=7 HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    // Lovable e outros builders podem materializar somente os arquivos, sem
    // o diretório .git. Nesse caso a versão continua rastreável e muda com o
    // conteúdo, em vez de publicar o marcador ambíguo "dev".
    try {
      return sourceFingerprint();
    } catch {
      return "dev";
    }
  }
})();

mkdirSync(dirname(out), { recursive: true });
writeFileSync(
  out,
  `${JSON.stringify({ version: sha, buildTime: new Date().toISOString() }, null, 2)}\n`,
);
console.log(`[build-version] ${sha}`);
