import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  query: {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn(),
  },
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: mocks.from },
}));
import { getPartnerBySlug } from "./partnersApi";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.from.mockReturnValue(mocks.query);
});

describe("limite de leitura pública de perfil", () => {
  it("retorna null apenas para ausência observada", async () => {
    mocks.query.maybeSingle.mockResolvedValue({ data: null, error: null });
    expect(await getPartnerBySlug("fixture")).toBeNull();
    expect(mocks.from).toHaveBeenCalledWith("partners_public");
    expect(mocks.query.eq).toHaveBeenCalledWith("slug", "fixture");
  });

  it("falha de consulta não equivale a perfil ausente e não vaza detalhes do backend", async () => {
    mocks.query.maybeSingle.mockResolvedValue({ data: null, error: { message: "detalhe interno fixture" } });
    await expect(getPartnerBySlug("fixture")).rejects.toThrow("Não foi possível consultar o profissional.");
  });
});
