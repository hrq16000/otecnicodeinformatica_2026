/** Shared, fail-closed public-data boundary. Never read or log response bodies. */
import { readFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const read = (path) => {
  try {
    return readFileSync(new URL(path, root), "utf8");
  } catch {
    return "";
  }
};
const envValue = (file, key) =>
  file
    .match(new RegExp(`^\\s*(?:export\\s+)?${key}\\s*=\\s*(.*)$`, "m"))?.[1]
    ?.trim()
    .replace(/^["']|["']$/g, "");
const EXPECTED = /^([a-z0-9]{20})$/;
const BLOCKED = new Set([401, 403]);
const configurationError = (code) => Object.assign(new Error(code), { code });

// Only these fixed labels may leave the credential validator.
export function publicConfigurationReason(error) {
  const codes = [
    "PROJECT_ID_INVALID",
    "VITE_SUPABASE_URL_MISSING",
    "VITE_SUPABASE_PUBLISHABLE_KEY_MISSING",
    "SUPABASE_URL_INVALID",
    "SUPABASE_PROJECT_MISMATCH",
    "SUPABASE_PUBLIC_KEY_INVALID",
  ];
  return codes.includes(error?.code)
    ? error.code
    : "PUBLIC_CONFIGURATION_INVALID";
}

export function publicCredentials({
  env = process.env,
  envFile = [".env", ".env.local", ".env.production", ".env.production.local"]
    .map(read)
    .reverse()
    .join("\n"),
  config = read("supabase/config.toml"),
  viteOnly = false,
} = {}) {
  const value = (...keys) => {
    for (const key of keys) {
      const found = env[key] ?? envValue(envFile, key);
      if (found !== undefined && found !== "") return found;
    }
    return undefined;
  };
  const project = config.match(
    /^\s*project_id\s*=\s*["']([a-z0-9]+)["']/m,
  )?.[1];
  const key = viteOnly
    ? value("VITE_SUPABASE_PUBLISHABLE_KEY")
    : value(
        "VITE_SUPABASE_PUBLISHABLE_KEY",
        "SUPABASE_PUBLISHABLE_KEY",
        "SUPABASE_ANON_KEY",
      );
  const raw = viteOnly
    ? value("VITE_SUPABASE_URL")
    : value("VITE_SUPABASE_URL", "SUPABASE_URL");
  if (!project || !EXPECTED.test(project))
    throw configurationError("PROJECT_ID_INVALID");
  if (!raw) throw configurationError("VITE_SUPABASE_URL_MISSING");
  if (!key) throw configurationError("VITE_SUPABASE_PUBLISHABLE_KEY_MISSING");
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw configurationError("SUPABASE_URL_INVALID");
  }
  if (
    url.origin !== `https://${project}.supabase.co` ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw configurationError("SUPABASE_PROJECT_MISMATCH");
  if (!isPublicKey(key, project))
    throw configurationError("SUPABASE_PUBLIC_KEY_INVALID");
  return { origin: url.origin, key };
}

export function isPublicKey(key, project) {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  try {
    const parts = key.split(".");
    if (
      parts.length !== 3 ||
      !parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part))
    )
      return false;
    const claims = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8"),
    );
    return claims.role === "anon" && claims.ref === project;
  } catch {
    return false;
  }
}

const SAFE_COLUMNS =
  "id,author_name,author_photo_url,rating,comment,service_slug,city,neighborhood,source,google_review_url,verified,published,review_date,created_at";
const PROBES = [
  ["R1", "HEAD", `reviews?select=${SAFE_COLUMNS}&limit=1`, "allowed"],
  ["R2", "HEAD", "reviews?select=id,client_phone&limit=1", "blocked"],
  ["R3", "HEAD", "reviews?select=*&limit=1", "blocked"],
  ["O1", "HEAD", "og_validation_status?select=*&limit=1", "blocked"],
  // Required NOT NULL columns deliberately null; no real data, explicit rollback preference.
  ["O2", "POST", "og_validation_status", "blocked"],
];

export async function runPublicDataGate({
  credentials,
  fetcher = fetch,
  log = console,
} = {}) {
  let auth;
  try {
    auth =
      credentials ??
      publicCredentials(
        process.env.GITHUB_ACTIONS === "true"
          ? { envFile: "", viteOnly: true }
          : {},
      );
  } catch (error) {
    log.error(
      `[FAIL] Public Supabase configuration: ${publicConfigurationReason(error)}.`,
    );
    return false;
  }
  let ok = true;
  for (const [id, method, path, expected] of PROBES) {
    try {
      const headers = { apikey: auth.key };
      const init = {
        method,
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      };
      if (method === "POST") {
        headers["Content-Type"] = "application/json";
        headers.Prefer = "tx=rollback,return=minimal";
        init.body = JSON.stringify({ city_slug: null, url: null });
      }
      const response = await fetcher(`${auth.origin}/rest/v1/${path}`, init);
      const status = response.status;
      const valid =
        expected === "allowed" ? status === 200 : BLOCKED.has(status);
      if (!valid) ok = false;
      const message = `[${valid ? "PASS" : "FAIL"}] ${id}: HTTP ${status}; expected ${expected === "allowed" ? "200" : "401/403"}.`;
      (valid ? log.log : log.error)(message);
      // A successful safe read establishes that credentials and API are usable.
      // Without it, a later 401 cannot be interpreted as proof of permission denial.
      if (id === "R1" && !valid) return false;
    } catch {
      log.error(
        `[FAIL] ${id}: network or timeout; security status unverified.`,
      );
      return false;
    }
  }
  return ok;
}
