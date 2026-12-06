import {
  PublicBackendConfigError,
  requirePublicCredentials,
} from "../../../config/public-backend.mjs";

export { PublicBackendConfigError as SupabasePublicConfigError };

export function resolvePublicSupabaseConfig(
  rawUrl: string | undefined,
  rawKey: string | undefined,
) {
  // Unconfigured is a legitimate state for SSR and public, local-only features.
  if (!rawUrl?.trim() || !rawKey?.trim()) return undefined;
  const { origin, key } = requirePublicCredentials(rawUrl, rawKey);
  return { url: origin, key };
}

type PublicConfig = NonNullable<ReturnType<typeof resolvePublicSupabaseConfig>>;

/** No credentials leave the configured origin, including through redirects. */
export function createPublicSupabaseFetch(config: PublicConfig): typeof fetch {
  const { origin, key } = requirePublicCredentials(config.url, config.key);
  return async (input, init) => {
    const target = new URL(
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url,
    );
    if (target.origin !== origin || target.username || target.password) {
      throw new PublicBackendConfigError("SUPABASE_PROJECT_MISMATCH");
    }
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request
        ? input.headers
        : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, name) =>
        headers.set(name, value),
      );
    }
    // Opaque public API keys are not bearer JWTs; real user tokens are preserved.
    if (
      key.startsWith("sb_publishable_") &&
      headers.get("Authorization") === `Bearer ${key}`
    ) {
      headers.delete("Authorization");
    }
    headers.set("apikey", key);
    const response = await fetch(input, {
      ...init,
      headers,
      redirect: "error",
    });
    if (
      response.redirected ||
      (response.status >= 300 && response.status < 400)
    ) {
      throw new PublicBackendConfigError("SUPABASE_REDIRECT_REJECTED");
    }
    return response;
  };
}
