import { afterEach, describe, expect, it, vi } from "vitest";
const { setGeo } = vi.hoisted(() => ({ setGeo: vi.fn() }));
vi.mock("@/lib/geoContext", () => ({ setGeoFromUser: setGeo }));
import { lookupCep } from "./cepLookup";

afterEach(() => vi.unstubAllGlobals());
describe("R3 CEP recovery", () => {
  it("unknown CEP and network failure never prevent manual entry", async () => {
    const fetch = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ erro: true }) }).mockRejectedValueOnce(new Error("offline"));
    vi.stubGlobal("fetch", fetch);
    expect(await lookupCep("00000-000")).toBeNull();
    expect(await lookupCep("00000-001")).toBeNull();
    expect(setGeo).not.toHaveBeenCalled();
  });
  it("a successful lookup and a cache hit are side-effect-free until the current caller accepts them", async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ localidade: "Curitiba", bairro: "Centro", uf: "PR" }) });
    vi.stubGlobal("fetch", fetch);
    expect(await lookupCep("00000-002")).toMatchObject({ city: "Curitiba", neighborhood: "Centro", region: "PR" });
    expect(await lookupCep("00000-002")).toMatchObject({ city: "Curitiba" });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(setGeo).not.toHaveBeenCalled();
  });
  it("invalid response fails closed", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ localidade: ["Curitiba"], uf: "PR" }) }));
    expect(await lookupCep("00000-003")).toBeNull();
  });
});
