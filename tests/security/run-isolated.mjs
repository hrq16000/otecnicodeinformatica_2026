import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const read = (name) => readFileSync(resolve(here, name), "utf8");
const mode = process.argv[2] ?? "all";
assert(["all", "sql", "http"].includes(mode), "Unknown security proof mode");
const tag = "oti-r11-" + randomBytes(8).toString("hex");
const db = tag + "-db";
const api = tag + "-api";
const network = tag + "-net";
const socket = "unix:///var/run/docker.sock";
const env = { PATH: process.env.PATH, HOME: process.env.HOME };
function docker(args, input) {
  // Explicit local Unix socket; no remote Docker context or Supabase env.
  return spawnSync("docker", ["--host", socket, ...args], {
    cwd: root,
    env,
    input,
    encoding: "utf8",
    timeout: 180_000,
    maxBuffer: 4 * 1024 * 1024,
  });
}
function checked(result, label) {
  if (result.error || result.status !== 0) {
    throw new Error(
      label +
        ": " +
        (result.error?.message ?? result.stderr ?? "unknown failure"),
    );
  }
  return result.stdout;
}
function psql(sql) {
  return docker(
    [
      "exec",
      "-i",
      db,
      "psql",
      "-X",
      "-q",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "postgres",
      "-d",
      "postgres",
    ],
    sql,
  );
}
function apply(sql, label) {
  const output = checked(psql(sql), label);
  if (output.includes("PASS:")) console.log(output.trim());
}
async function untilReady(fn, label, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    if (await fn()) return;
    await delay(1000);
  }
  throw new Error(label + " not ready");
}
function jwt(secret, subject) {
  const enc = (value) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const body =
    enc({ alg: "HS256", typ: "JWT" }) +
    "." +
    enc({
      role: "authenticated",
      sub: subject,
      exp: Math.floor(Date.now() / 1000) + 300,
    });
  return (
    body + "." + createHmac("sha256", secret).update(body).digest("base64url")
  );
}
async function runHttp() {
  // PostgREST applies JWT role switching and the actual PostgreSQL ACL/RLS.
  // The secret lives only in this runner process / disposable API container.
  const secret = randomBytes(32).toString("hex");
  checked(
    docker([
      "run",
      "-d",
      "--rm",
      "--name",
      api,
      "--network",
      network,
      "-p",
      "127.0.0.1::3000",
      "-e",
      "PGRST_DB_URI=postgres://authenticator@" + db + "/postgres",
      "-e",
      "PGRST_DB_SCHEMAS=public",
      "-e",
      "PGRST_DB_ANON_ROLE=anon",
      "-e",
      "PGRST_JWT_SECRET=" + secret,
      "postgrest/postgrest:v12.2.3",
    ]),
    "start isolated REST",
  );
  const port = checked(
    docker(["port", api, "3000/tcp"]),
    "local REST port",
  ).trim();
  assert.match(port, /^127\.0\.0\.1:\d+$/);
  const base = "http://" + port;
  await untilReady(async () => {
    try {
      return (
        (
          await fetch(base + "/reviews?select=id", {
            signal: AbortSignal.timeout(2000),
          })
        ).status === 200
      );
    } catch {
      return false;
    }
  }, "isolated REST");
  const user = "10000000-0000-0000-0000-000000000001";
  const admin = "10000000-0000-0000-0000-000000000002";
  const token = jwt(secret, user);
  const request = (path, { bearer, body } = {}) =>
    fetch(base + "/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        "Content-Type": "application/json",
        ...(bearer ? { Authorization: "Bearer " + bearer } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
  async function rows(path, options) {
    const res = await request(path, options);
    assert.equal(res.status, 200, path);
    return res.json();
  }
  async function denied(path, options, statuses) {
    const res = await request(path, options);
    assert(
      statuses.includes(res.status),
      path + " expected permission denial, got " + res.status,
    );
    const code = (await res.json()).code;
    // A concealed RPC may be absent from PostgREST schema cache; the SQL proof
    // above independently proves existence and SQLSTATE 42501 for the same roles.
    assert(
      code === "42501" ||
        (path.startsWith("rpc/") && res.status === 404 && code === "PGRST202"),
      path + " must deny SQL privilege",
    );
  }
  assert.equal(
    (await rows("reviews?select=id,author_name,rating,comment,city")).length,
    1,
  );
  await denied("reviews?select=id,client_phone", undefined, [401, 403]);
  await denied("reviews?select=*", undefined, [401, 403]);
  await denied("og_validation_status?select=*", undefined, [401, 403]);
  await denied("os_messages?select=*", undefined, [401, 403]);
  await denied(
    "og_validation_status",
    { body: { url: "fixture" } },
    [401, 403],
  );
  assert.equal(
    await rows("rpc/has_role", {
      bearer: token,
      body: { _user_id: user, _role: "admin" },
    }),
    false,
  );
  assert.equal(
    await rows("rpc/has_role", {
      bearer: token,
      body: { _user_id: user, _role: "user" },
    }),
    true,
  );
  assert.deepEqual(await rows("reviews?select=*", { bearer: token }), []);
  assert.deepEqual(
    await rows("og_validation_status?select=*", { bearer: token }),
    [],
  );
  assert.deepEqual(
    await rows("admin_audit_log?select=*", { bearer: token }),
    [],
  );
  assert.deepEqual(await rows("os_threads?select=*", { bearer: token }), []);
  assert.deepEqual(await rows("os_messages?select=*", { bearer: token }), []);
  assert.deepEqual(
    await rows("os_attachments?select=*", { bearer: token }),
    [],
  );
  const args = {
    _protocolo: "SYNTHETIC-OS",
    _lead_id: "30000000-0000-0000-0000-000000000001",
  };
  await denied("rpc/admin_link_os_lead", { body: args }, [401, 403, 404]);
  await denied(
    "rpc/admin_link_os_lead",
    { body: args, bearer: token },
    [403, 404],
  );
  await denied(
    "rpc/admin_link_os_lead",
    { body: args, bearer: jwt(secret, admin) },
    [403, 404],
  );
  const invalid = await request("reviews?select=id", { bearer: "invalid" });
  assert.equal(invalid.status, 401, "invalid JWT must not authenticate");
  assert.equal(
    (await rows("reviews?select=*", { bearer: jwt(secret, admin) })).length,
    3,
  );
  assert.equal(
    (await rows("os_messages?select=*", { bearer: jwt(secret, admin) })).length,
    1,
  );
  console.log(
    "PASS: isolated REST + signed synthetic JWT, anon/user/admin positive and negative controls",
  );
}
let networkCreated = false,
  dbCreated = false;
try {
  checked(
    docker(["network", "create", network]),
    "create disposable Docker network",
  );
  networkCreated = true;
  checked(
    docker([
      "run",
      "-d",
      "--rm",
      "--name",
      db,
      "--network",
      network,
      "-e",
      "POSTGRES_HOST_AUTH_METHOD=trust",
      "postgres:16",
    ]),
    "start isolated PostgreSQL",
  );
  dbCreated = true;
  // Check TCP readiness (the initialization server only uses Unix sockets).
  await untilReady(
    () =>
      docker(["exec", db, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"])
        .status === 0,
    "PostgreSQL",
  );
  apply(read("r11-setup.sql"), "model managed schema prerequisites");
  const baseline = JSON.parse(read("r11-migrations.json"));
  const paths = new Set(baseline);
  // Never silently ignore later migrations touching these contracts.
  for (const name of readdirSync(resolve(root, "supabase/migrations")).sort()) {
    if (!/^\d{14}_.*\.sql$/.test(name) || name.slice(0, 14) <= "20260827034541")
      continue;
    const path = "supabase/migrations/" + name;
    if (
      /\b(reviews|reviews_public|og_validation_status|ordens_servico|os_verification_codes|admin_audit_log|admin_link_os_lead|admin_list_reviews|admin_list_partners|os_threads|os_messages|os_attachments)\b/i.test(
        readFileSync(resolve(root, path), "utf8"),
      )
    )
      paths.add(path);
  }
  for (const path of [...paths].sort()) {
    console.log("Applying versioned migration: " + path);
    apply(readFileSync(resolve(root, path), "utf8"), path);
  }
  apply(read("r11-seed.sql"), "seed nonempty positive controls");
  apply(read("r11-public.sql"), "effective data exposure");
  apply(read("r11-privileges.sql"), "effective RPC and OS privileges");
  for (const { sql, assertion, expected } of JSON.parse(
    read("r11-mutations.json"),
  )) {
    const result = psql(
      "BEGIN;\n" + sql + "\n" + read(assertion) + "\nROLLBACK;",
    );
    assert(
      !result.error && result.status !== 0 && result.stderr.includes(expected),
      "Mutation was not caught by its expected assertion: " + expected,
    );
    console.log("PASS: negative control detected " + expected);
  }
  if (mode !== "sql") await runHttp();
  if (mode === "all") {
    const result = spawnSync(
      process.execPath,
      [
        "--experimental-strip-types",
        "--test",
        resolve(here, "r11-os-token.test.mjs"),
      ],
      { cwd: root, env, stdio: "inherit", timeout: 60_000 },
    );
    assert(!result.error && result.status === 0, "OS token tests failed");
  }
  console.log(
    "PASS: R11 isolated proof (" + mode + "); no hosted endpoint accessed",
  );
} finally {
  // No credentials, DB ports or fixture data persist after the runner proof.
  if (networkCreated) {
    docker(["rm", "-f", api]);
    if (dbCreated) checked(docker(["rm", "-f", db]), "cleanup PostgreSQL");
    checked(docker(["network", "rm", network]), "cleanup disposable network");
  }
}
