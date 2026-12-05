/**
 * Tokens assinados (HMAC-SHA256) usados pelas funções públicas de OS.
 *
 * Dois usos:
 *  • sessão verificada — libera sintomas e fotos depois da confirmação por código;
 *  • stream — autentica o EventSource do SSE, que não permite cabeçalhos.
 *
 * O segredo nunca sai do servidor e o payload carrega apenas o telefone
 * normalizado e a expiração, o mínimo necessário para reconsultar.
 */

const SECRET = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

export type OsTokenScope = "session" | "stream";

interface Payload {
  tel: string;
  scope: OsTokenScope;
  exp: number;
  sid: string;
}

const enc = new TextEncoder();

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const fromB64url = (value: string) => {
  const pad = value.replace(/-/g, "+").replace(/_/g, "/");
  const str = atob(pad + "=".repeat((4 - (pad.length % 4)) % 4));
  return Uint8Array.from(str, (c) => c.charCodeAt(0));
};

async function key() {
  if (!SECRET) throw new Error("missing_token_secret");
  return await crypto.subtle.importKey(
    "raw",
    enc.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function streamKey() {
  if (!SECRET) throw new Error("missing_token_secret");
  const raw = await crypto.subtle.digest("SHA-256", enc.encode("oti-os-stream:v2:" + SECRET));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function signOsToken(tel: string, scope: OsTokenScope, ttlSeconds: number, sid: string = crypto.randomUUID()) {
  const payload: Payload = { tel, scope, exp: Date.now() + ttlSeconds * 1000, sid };
  if (scope === "stream") {
    // EventSource carries its credential in a URL. Do not put readable PII in it.
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await streamKey(), enc.encode(JSON.stringify(payload)));
    return "v2." + b64url(iv) + "." + b64url(new Uint8Array(cipher));
  }
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await key(), enc.encode(body)));
  return `${body}.${b64url(sig)}`;
}

export async function verifyOsTokenClaims(token: unknown, scope: OsTokenScope): Promise<Payload | null> {
  if (typeof token !== "string" || token.length > 512) return null;
  try {
    let raw: Uint8Array;
    if (scope === "stream") {
      // Reject older stream tokens (they could be issued to unverified callers).
      if (!/^v2\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) return null;
      const [, iv, ciphertext] = token.split(".");
      const nonce = fromB64url(iv);
      if (nonce.length !== 12) return null;
      raw = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, await streamKey(), fromB64url(ciphertext)));
    } else {
      if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) return null;
      const [body, sig] = token.split(".");
      if (!await crypto.subtle.verify("HMAC", await key(), fromB64url(sig), enc.encode(body))) return null;
      raw = fromB64url(body);
    }
    const payload = JSON.parse(new TextDecoder().decode(raw)) as Payload;
    if (!payload || payload.scope !== scope || !Number.isSafeInteger(payload.exp) || payload.exp <= Date.now()) return null;
    if (typeof payload.tel !== "string" || normalizePhone(payload.tel) !== payload.tel) return null;
    // Old stateless tokens are intentionally rejected: they cannot be revoked.
    if (typeof payload.sid !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.sid)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function verifyOsToken(token: unknown, scope: OsTokenScope): Promise<string | null> {
  return (await verifyOsTokenClaims(token, scope))?.tel ?? null;
}

export async function sha256(value: string) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(value));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function normalizePhone(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("55") && d.length > 11) d = d.slice(2);
  if (d.length !== 11) return null;
  if (d[2] !== "9") return null;
  return d;
}
