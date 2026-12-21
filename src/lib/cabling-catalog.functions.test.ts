import { afterEach, describe, expect, it, vi } from "vitest";

const { read } = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ handler: (handler: () => unknown) => handler }),
}));
vi.mock("./shared-service-catalog.server", () => ({
  readSharedServiceCatalog: read,
}));

import { getCablingCatalogEntry } from "./cabling-catalog.functions";

afterEach(() => {
  vi.unstubAllEnvs();
  read.mockReset();
});

describe("entrada operacional de cabeamento", () => {
  it("preserva o caminho local quando desativada", async () => {
    vi.stubEnv("OTI_SHARED_CABLING_ENABLED", "false");
    expect(await getCablingCatalogEntry()).toBeNull();
    expect(read).not.toHaveBeenCalled();
  });

  it("usa a identidade server-side do portal e o bypass separado do núcleo", async () => {
    vi.stubEnv("OTI_SHARED_CABLING_ENABLED", "true");
    vi.stubEnv("CORE_API_ORIGIN", "https://ecosistema-servicos-core.vercel.app");
    vi.stubEnv("CORE_PORTAL_TOKEN", "a".repeat(48));
    vi.stubEnv("CORE_API_BYPASS", "b".repeat(32));
    read.mockResolvedValue({
      status: "shared",
      services: [
        { slug: "computador-lento", title: "Computador", version: 2 },
        { slug: "cabeamento-rede", title: "Cabeamento", version: 3 },
      ],
    });
    expect(await getCablingCatalogEntry()).toEqual({ title: "Cabeamento" });
    expect(read).toHaveBeenCalledWith(
      expect.objectContaining({
        expectedMode: "catalog-live",
        origin: "https://ecosistema-servicos-core.vercel.app",
        credential: "a".repeat(48),
        protectionBypass: "b".repeat(32),
      }),
    );
  });

  it("conserva a entrada local quando o motor falha ou não tem o serviço", async () => {
    vi.stubEnv("OTI_SHARED_CABLING_ENABLED", "true");
    read.mockResolvedValueOnce({ status: "local", reason: "unavailable" });
    read.mockResolvedValueOnce({
      status: "shared",
      services: [{ slug: "computador-lento" }],
    });
    expect(await getCablingCatalogEntry()).toBeNull();
    expect(await getCablingCatalogEntry()).toBeNull();
  });
});
