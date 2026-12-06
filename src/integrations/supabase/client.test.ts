import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

const mocked = vi.hoisted(() => {
  const auth = { getSession: vi.fn() };
  const client = {
    auth,
    from: vi.fn(function (this: unknown, table: string) {
      return { client: this, table };
    }),
  };
  return {
    client,
    createClient: vi.fn(
      (
        _url: string,
        _key: string,
        _options: { global: { fetch: typeof fetch } },
      ) => client,
    ),
    attach: vi.fn(),
  };
});
vi.mock("@supabase/supabase-js", () => ({ createClient: mocked.createClient }));
vi.mock("./previewAuthStorage", () => ({ brokeredPreviewStorage: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  createMiddleware: () => ({
    client: (handler: unknown) => {
      mocked.attach(handler);
      return handler;
    },
  }),
}));

const origin =
  "https://c--1388dd8a-c086-43a7-9919-08573f7c1e1b-prod.lovable.cloud";
function fixtureKey(role: string, ref = "bwyskhzxvgyvyzshxkbf") {
  return [
    "fixture",
    Buffer.from(JSON.stringify({ role, ref })).toString("base64url"),
    "fixture",
  ].join(".");
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.stubEnv("VITE_SUPABASE_URL", "");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("lazy public Supabase boundary", () => {
  it("imports without configuration or SDK initialization; actual reads fail closed", async () => {
    const { supabase, getOptionalSupabaseClient } = await import("./client");
    expect(mocked.createClient).not.toHaveBeenCalled();
    expect(getOptionalSupabaseClient()).toBeUndefined();
    expect(() => supabase.from("reviews")).toThrow("VITE_SUPABASE_URL_MISSING");
    vi.stubEnv("VITE_SUPABASE_URL", origin);
    expect(() => supabase.auth).toThrow(
      "VITE_SUPABASE_PUBLISHABLE_KEY_MISSING",
    );
    expect(mocked.createClient).not.toHaveBeenCalled();
  });
  it("does not invent a token for an unconfigured public RPC", async () => {
    await import("./auth-attacher");
    const handler = mocked.attach.mock.calls[0][0] as (arg: {
      next: (arg: unknown) => unknown;
    }) => Promise<unknown>;
    const next = vi.fn();
    await handler({ next });
    expect(next).toHaveBeenCalledWith({ headers: {} });
    expect(mocked.createClient).not.toHaveBeenCalled();
    expect(mocked.client.auth.getSession).not.toHaveBeenCalled();
  });
  it("lets a local RPC proceed without contacting a mismatched project", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://different.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", fixtureKey("anon"));
    await import("./auth-attacher");
    const handler = mocked.attach.mock.calls[0][0] as (arg: {
      next: (arg: unknown) => unknown;
    }) => Promise<unknown>;
    const next = vi.fn();
    await handler({ next });
    expect(next).toHaveBeenCalledWith({ headers: {} });
    expect(mocked.createClient).not.toHaveBeenCalled();
    const { supabase } = await import("./client");
    expect(() => supabase.auth).toThrow("SUPABASE_PROJECT_MISMATCH");
  });
  it("keeps synchronous method binding, a single instance and isolated SSR auth", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", origin);
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", fixtureKey("anon"));
    const { supabase } = await import("./client");
    expect(mocked.createClient).not.toHaveBeenCalled();
    expect(supabase.from("reviews")).toEqual({
      client: mocked.client,
      table: "reviews",
    });
    expect(supabase.from).toBe(supabase.from);
    expect(mocked.createClient).toHaveBeenCalledTimes(1);
    expect(mocked.createClient).toHaveBeenCalledWith(
      origin,
      fixtureKey("anon"),
      expect.objectContaining({
        auth: expect.objectContaining({
          persistSession: false,
          autoRefreshToken: false,
        }),
      }),
    );
    expect(
      readFileSync(
        new URL("../../../supabase/config.toml", import.meta.url),
        "utf8",
      ),
    ).toMatch(/project_id\s*=\s*"bwyskhzxvgyvyzshxkbf"/);
  });
  it("preserves session attachment in a configured browser", async () => {
    vi.stubGlobal("window", {});
    vi.stubEnv("VITE_SUPABASE_URL", origin);
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", fixtureKey("anon"));
    mocked.client.auth.getSession.mockResolvedValue({
      data: { session: { access_token: "synthetic-session" } },
    });
    await import("./auth-attacher");
    const handler = mocked.attach.mock.calls[0][0] as (arg: {
      next: (arg: unknown) => unknown;
    }) => Promise<unknown>;
    const next = vi.fn();
    await handler({ next });
    expect(next).toHaveBeenCalledWith({
      headers: { Authorization: "Bearer synthetic-session" },
    });
    expect(mocked.createClient).toHaveBeenCalledWith(
      origin,
      fixtureKey("anon"),
      expect.objectContaining({
        auth: expect.objectContaining({
          persistSession: true,
          autoRefreshToken: true,
        }),
      }),
    );
  });
  it.each([
    [
      "https://other.supabase.co",
      fixtureKey("anon"),
      "SUPABASE_PROJECT_MISMATCH",
    ],
    [
      "https://bwyskhzxvgyvyzshxkbf.supabase.co",
      fixtureKey("anon"),
      "SUPABASE_PROJECT_MISMATCH",
    ],
    [
      "https://c--another-prod.lovable.cloud",
      fixtureKey("anon"),
      "SUPABASE_PROJECT_MISMATCH",
    ],
    [
      origin + ".example.invalid",
      fixtureKey("anon"),
      "SUPABASE_PROJECT_MISMATCH",
    ],
    [origin + ":443", fixtureKey("anon"), "SUPABASE_PROJECT_MISMATCH"],
    [origin + "/./", fixtureKey("anon"), "SUPABASE_PROJECT_MISMATCH"],
    [origin + "/rest/v1", fixtureKey("anon"), "SUPABASE_PROJECT_MISMATCH"],
    [origin + "?", fixtureKey("anon"), "SUPABASE_PROJECT_MISMATCH"],
    [origin + "#", fixtureKey("anon"), "SUPABASE_PROJECT_MISMATCH"],
    [
      origin.replace("https://", "https://fixture@"),
      fixtureKey("anon"),
      "SUPABASE_PROJECT_MISMATCH",
    ],
    [
      origin.replace("https:", "http:"),
      fixtureKey("anon"),
      "SUPABASE_PROJECT_MISMATCH",
    ],
    ["not-a-url", fixtureKey("anon"), "SUPABASE_URL_INVALID"],
    [origin, fixtureKey("service_role"), "SUPABASE_PUBLIC_KEY_INVALID"],
    [origin, fixtureKey("anon", "other"), "SUPABASE_PUBLIC_KEY_INVALID"],
    [origin, "sb_secret_fixture", "SUPABASE_PUBLIC_KEY_INVALID"],
  ])(
    "rejects mismatched or privileged config before creating a client",
    async (url, key, code) => {
      vi.stubEnv("VITE_SUPABASE_URL", url);
      vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", key);
      const { supabase } = await import("./client");
      expect(() => supabase.auth).toThrow(code);
      expect(mocked.createClient).not.toHaveBeenCalled();
    },
  );
});

describe("origin-pinned transport", () => {
  it("accepts the versioned Lovable origin with an opaque public fixture; preserves user tokens and rejects redirects", async () => {
    const key = "sb_publishable_fixture";
    vi.stubEnv("VITE_SUPABASE_URL", origin + "/");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", key);
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    const { supabase } = await import("./client");
    expect(supabase.from("reviews")).toBeDefined();
    expect(mocked.createClient).toHaveBeenCalledWith(
      origin,
      key,
      expect.anything(),
    );
    const transport = mocked.createClient.mock.calls[0][2].global.fetch;
    const endpoint = origin + "/rest/v1/reviews";
    await transport(
      new Request(endpoint, {
        headers: { Authorization: `Bearer ${key}`, "X-Client-Info": "fixture" },
      }),
      { redirect: "follow" },
    );
    const first = new Headers(fetcher.mock.calls[0][1]?.headers);
    expect(first.get("apikey")).toBe(key);
    expect(first.get("Authorization")).toBeNull();
    expect(first.get("X-Client-Info")).toBe("fixture");
    expect(fetcher.mock.calls[0][1]?.redirect).toBe("error");
    await transport(endpoint, {
      headers: { Authorization: "Bearer synthetic-session" },
    });
    expect(
      new Headers(fetcher.mock.calls[1][1]?.headers).get("Authorization"),
    ).toBe("Bearer synthetic-session");
    for (const wrong of [
      origin + ".example.invalid/rest/v1/reviews",
      "https://c--other-prod.lovable.cloud/rest/v1/reviews",
      endpoint.replace("https:", "http:"),
      endpoint.replace("https://", "https://fixture@"),
    ]) {
      await expect(transport(wrong)).rejects.toThrow(
        "SUPABASE_PROJECT_MISMATCH",
      );
    }
    expect(fetcher).toHaveBeenCalledTimes(2);
    fetcher.mockResolvedValueOnce(new Response(null, { status: 307 }));
    await expect(transport(endpoint)).rejects.toThrow(
      "SUPABASE_REDIRECT_REJECTED",
    );
    fetcher.mockResolvedValueOnce({
      status: 200,
      redirected: true,
    } as Response);
    await expect(transport(endpoint)).rejects.toThrow(
      "SUPABASE_REDIRECT_REJECTED",
    );
  });

  it("keeps the canonical origin and reference aligned with the repository configuration", () => {
    const env = readFileSync(new URL("../../../.env", import.meta.url), "utf8");
    const configuredOrigin = env.match(
      /^VITE_SUPABASE_URL=["']?([^"'\r\n]+)["']?$/m,
    )?.[1];
    expect(configuredOrigin).toBe(origin);
    expect(
      readFileSync(
        new URL("../../../supabase/config.toml", import.meta.url),
        "utf8",
      ),
    ).toMatch(/project_id\s*=\s*"bwyskhzxvgyvyzshxkbf"/);
  });
});
