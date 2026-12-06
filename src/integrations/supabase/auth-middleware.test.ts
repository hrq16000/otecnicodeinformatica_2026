import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocked = vi.hoisted(() => ({
  getRequest: vi.fn(),
  getClaims: vi.fn(),
  createClient: vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({
  createMiddleware: () => ({ server: (handler: unknown) => handler }),
}));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: mocked.getRequest,
}));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocked.createClient }));

import { requireSupabaseAuth } from "./auth-middleware";

const origin =
  "https://c--1388dd8a-c086-43a7-9919-08573f7c1e1b-prod.lovable.cloud";
const key = "sb_publishable_fixture";
const token = "synthetic.user.token";
const handler = requireSupabaseAuth as unknown as (args: {
  next: (value: unknown) => unknown;
}) => Promise<unknown>;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SUPABASE_URL", origin);
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", key);
  mocked.getRequest.mockReturnValue(
    new Request("https://example.invalid", {
      headers: { Authorization: `Bearer ${token}` },
    }),
  );
  mocked.createClient.mockReturnValue({
    auth: { getClaims: mocked.getClaims },
  });
  mocked.getClaims.mockResolvedValue({
    data: { claims: { sub: "synthetic-user" } },
    error: null,
  });
});
afterEach(() => vi.unstubAllEnvs());

describe("protected middleware on managed public backend", () => {
  it("uses only the legitimate origin and verified user claims", async () => {
    const next = vi.fn();
    await handler({ next });
    expect(mocked.createClient).toHaveBeenCalledWith(
      origin,
      key,
      expect.objectContaining({
        global: expect.objectContaining({
          headers: { Authorization: `Bearer ${token}` },
          fetch: expect.any(Function),
        }),
        auth: expect.objectContaining({
          persistSession: false,
          autoRefreshToken: false,
        }),
      }),
    );
    expect(mocked.getClaims).toHaveBeenCalledWith(token);
    expect(next).toHaveBeenCalledWith({
      context: expect.objectContaining({ userId: "synthetic-user" }),
    });
  });
  it.each([
    ["", key],
    [origin, ""],
    ["https://c--other-prod.lovable.cloud", key],
    [origin, "sb_secret_fixture"],
    [origin + "/rest/v1", key],
  ])(
    "fails closed on invalid configuration before initializing SDK",
    async (url, credential) => {
      vi.stubEnv("SUPABASE_URL", url);
      vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", credential);
      const next = vi.fn();
      await expect(handler({ next })).rejects.toThrow();
      expect(mocked.createClient).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    },
  );
  it("does not let missing or unverified user identity through", async () => {
    const next = vi.fn();
    mocked.getRequest.mockReturnValue(new Request("https://example.invalid"));
    await expect(handler({ next })).rejects.toThrow("No authorization header");
    expect(mocked.createClient).not.toHaveBeenCalled();
    mocked.getRequest.mockReturnValue(
      new Request("https://example.invalid", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );
    mocked.getClaims.mockResolvedValueOnce({
      data: null,
      error: new Error("invalid fixture"),
    });
    await expect(handler({ next })).rejects.toThrow("Invalid token");
    mocked.getClaims.mockResolvedValueOnce({
      data: { claims: {} },
      error: null,
    });
    await expect(handler({ next })).rejects.toThrow("No user ID");
    expect(next).not.toHaveBeenCalled();
  });
});
