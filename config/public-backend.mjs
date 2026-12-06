// Canonical public boundary for the existing OTI Lovable Cloud backend.
// The project ref is the legacy anon JWT claim, not a second URL to contact.
export const PUBLIC_BACKEND_ORIGIN =
  "https://c--1388dd8a-c086-43a7-9919-08573f7c1e1b-prod.lovable.cloud";
export const PUBLIC_PROJECT_REF = "bwyskhzxvgyvyzshxkbf";

export class PublicBackendConfigError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

export function validatePublicOrigin(raw) {
  const value = raw?.trim();
  if (!value) throw new PublicBackendConfigError("VITE_SUPABASE_URL_MISSING");
  try {
    new URL(value);
  } catch {
    throw new PublicBackendConfigError("SUPABASE_URL_INVALID");
  }
  // Compare the raw spelling as well as the parsed semantics: URL normalization
  // must not silently accept userinfo, ports, dot segments, query/hash or aliases.
  if (
    value !== PUBLIC_BACKEND_ORIGIN &&
    value !== PUBLIC_BACKEND_ORIGIN + "/"
  ) {
    throw new PublicBackendConfigError("SUPABASE_PROJECT_MISMATCH");
  }
  return PUBLIC_BACKEND_ORIGIN;
}

export function isPublicKey(key, project = PUBLIC_PROJECT_REF) {
  if (project !== PUBLIC_PROJECT_REF || typeof key !== "string") return false;
  // Opaque public keys have no decodable project claim. The exact origin is
  // pinned independently; the backend verifies the credential itself.
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  try {
    const parts = key.split(".");
    if (
      parts.length !== 3 ||
      !parts.every((part) => /^[A-Za-z0-9_-]+$/.test(part))
    )
      return false;
    const bytes = Uint8Array.from(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
      (character) => character.charCodeAt(0),
    );
    const claims = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
    return claims?.role === "anon" && claims.ref === PUBLIC_PROJECT_REF;
  } catch {
    return false;
  }
}

export function requirePublicCredentials(rawUrl, rawKey) {
  if (!rawUrl?.trim())
    throw new PublicBackendConfigError("VITE_SUPABASE_URL_MISSING");
  const key = rawKey?.trim();
  if (!key) {
    throw new PublicBackendConfigError("VITE_SUPABASE_PUBLISHABLE_KEY_MISSING");
  }
  const origin = validatePublicOrigin(rawUrl);
  if (!isPublicKey(key)) {
    throw new PublicBackendConfigError("SUPABASE_PUBLIC_KEY_INVALID");
  }
  return { origin, key };
}
