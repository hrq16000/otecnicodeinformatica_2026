import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn(),
    order: vi.fn(),
  };
  return { query, from: vi.fn(() => query), createClient: vi.fn() };
});

vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    validator: () => ({ handler: (handler: unknown) => handler }),
    handler: (handler: unknown) => handler,
  }),
}));

import {
  listarPaginasEditoriais,
  obterPaginaEditorial,
} from "./paginasEditoriais.functions";

const origin =
  "https://c--1388dd8a-c086-43a7-9919-08573f7c1e1b-prod.lovable.cloud";
const fixtureKey = "sb_publishable_fixture_only";
const legacyFixtureKey = (role: string, ref: string) =>
  [
    "fixture",
    Buffer.from(JSON.stringify({ role, ref })).toString("base64url"),
    "fixture",
  ].join(".");

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SUPABASE_URL", origin);
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", fixtureKey);
  mocks.createClient.mockReturnValue({ from: mocks.from });
  mocks.query.maybeSingle.mockResolvedValue({ data: null, error: null });
  mocks.query.order.mockResolvedValue({ data: [], error: null });
});
afterEach(() => vi.unstubAllEnvs());

describe("published guide remote boundary", () => {
  it.each([
    ["", fixtureKey],
    [origin, ""],
    ["https://other.supabase.co", fixtureKey],
    ["https://c--another-prod.lovable.cloud", fixtureKey],
    ["https://bwyskhzxvgyvyzshxkbf.supabase.co", fixtureKey],
    [origin + "/rest/v1", fixtureKey],
    [origin, "sb_secret_fixture"],
    [origin, legacyFixtureKey("service_role", "bwyskhzxvgyvyzshxkbf")],
    [origin, legacyFixtureKey("anon", "other")],
  ])(
    "does not initialize SDK for missing, mismatched or privileged config",
    async (url, key) => {
      vi.stubEnv("SUPABASE_URL", url);
      vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", key);
      await expect(
        obterPaginaEditorial({
          data: { slug: "bateria-do-notebook-dura-pouco" },
        }),
      ).rejects.toThrow("Conteúdo editorial indisponível");
      await expect(listarPaginasEditoriais()).rejects.toThrow(
        "Conteúdo editorial indisponível",
      );
      expect(mocks.createClient).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it("retains public-only reads of published rows using the expected project", async () => {
    await expect(
      obterPaginaEditorial({
        data: { slug: "bateria-do-notebook-dura-pouco" },
      }),
    ).resolves.toBeNull();
    await expect(listarPaginasEditoriais()).resolves.toEqual([]);
    expect(mocks.createClient).toHaveBeenCalledTimes(2);
    expect(mocks.createClient).toHaveBeenCalledWith(
      origin,
      fixtureKey,
      expect.objectContaining({
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    );
    expect(mocks.from).toHaveBeenCalledWith("paginas_editoriais");
    expect(mocks.query.eq).toHaveBeenCalledWith(
      "slug",
      "bateria-do-notebook-dura-pouco",
    );
    expect(mocks.query.eq).toHaveBeenCalledWith("publicado", true);
  });

  it("rejects an invalid slug without creating a remote client", async () => {
    await expect(
      obterPaginaEditorial({ data: { slug: "../invalid" } }),
    ).resolves.toBeNull();
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
});
