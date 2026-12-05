#!/usr/bin/env node
/**
 * Servidor SSR local, de propriedade deste processo.
 * --preview usa o artefato SSR compilado (Wrangler local); sem a flag,
 * conserva Vite dev para os gates de desenvolvimento.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

const PORTA = Number(process.env["SSR_PORT"] ?? 8080);
const BASE = `http://127.0.0.1:${PORTA}`;
const TIMEOUT_MS = Number(process.env["SSR_BOOT_TIMEOUT_MS"] ?? 180_000);
const comando = process.argv.slice(2);
const preview = comando[0] === "--preview";
if (preview) comando.shift();

if (
  !Number.isInteger(PORTA) ||
  PORTA < 1 ||
  PORTA > 65535 ||
  !Number.isFinite(TIMEOUT_MS) ||
  TIMEOUT_MS <= 0 ||
  comando.length === 0
) {
  console.error("[with-ssr-server] porta, timeout ou comando inválido.");
  process.exit(2);
}
if (preview && !existsSync("dist/server/wrangler.json")) {
  console.error("[with-ssr-server] artefato SSR ausente. Rode npm run build.");
  process.exit(1);
}

try {
  await new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(PORTA, "127.0.0.1", () => probe.close(resolve));
  });
} catch {
  console.error("[with-ssr-server] porta SSR já ocupada.");
  process.exit(1);
}

const windows = process.platform === "win32";
const vite = fileURLToPath(
  new URL("../node_modules/vite/bin/vite.js", import.meta.url),
);
const servidor = preview
  ? spawn("npm", ["run", "preview", "--", "--port", String(PORTA)], {
      stdio: ["ignore", "inherit", "inherit"],
      shell: windows,
      detached: !windows,
    })
  : spawn(
      process.execPath,
      [
        vite,
        "dev",
        "--port",
        String(PORTA),
        "--strictPort",
        "--host",
        "127.0.0.1",
      ],
      {
        stdio: ["ignore", "inherit", "inherit"],
        detached: !windows,
      },
    );

let erroServidor = null;
servidor.on("error", (error) => {
  erroServidor = error;
});
let encerrado = false;
function derrubar() {
  if (encerrado) return;
  encerrado = true;
  if (servidor.pid) {
    try {
      if (windows) servidor.kill("SIGTERM");
      else process.kill(-servidor.pid, "SIGTERM");
    } catch {
      /* processo já encerrado */
    }
  }
}
process.on("exit", derrubar);
for (const [signal, status] of [
  ["SIGINT", 130],
  ["SIGTERM", 143],
]) {
  process.on(signal, () => {
    derrubar();
    process.exit(status);
  });
}

async function esperarPronto() {
  const limite = Date.now() + TIMEOUT_MS;
  while (Date.now() < limite) {
    if (
      servidor.exitCode !== null ||
      servidor.signalCode !== null ||
      erroServidor
    )
      return false;
    try {
      const r = await fetch(`${BASE}/`, {
        redirect: "manual",
        signal: AbortSignal.timeout(
          Math.max(1, Math.min(5000, limite - Date.now())),
        ),
      });
      if (
        r.ok &&
        !r.headers.has("x-oti-recovery") &&
        r.headers.get("content-type")?.includes("text/html") &&
        (await r.text()).includes("</html>") &&
        servidor.exitCode === null &&
        servidor.signalCode === null &&
        !erroServidor
      )
        return true;
    } catch {
      /* ainda subindo */
    }
    await new Promise((r) =>
      setTimeout(r, Math.min(1000, Math.max(0, limite - Date.now()))),
    );
  }
  return false;
}

if (!(await esperarPronto())) {
  console.error(
    `[with-ssr-server] servidor SSR ${preview ? "preview" : "dev"} indisponível em ${BASE}.`,
    erroServidor?.message ?? "",
  );
  derrubar();
  process.exit(1);
}
console.log(
  `[with-ssr-server] SSR ${preview ? "preview (artefato compilado)" : "dev"} pronto em ${BASE}.`,
);
const filho = spawn(comando[0], comando.slice(1), {
  stdio: "inherit",
  env: { ...process.env, SSR_BASE_URL: BASE, SNAPSHOT_BASE_URL: BASE },
  shell: windows,
});
filho.on("error", () => {
  derrubar();
  process.exitCode = 1;
});
filho.on("exit", (code, signal) => {
  derrubar();
  process.exitCode = signal ? 1 : (code ?? 1);
});
