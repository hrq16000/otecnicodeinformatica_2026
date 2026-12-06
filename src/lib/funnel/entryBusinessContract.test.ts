import { describe, expect, it, vi } from "vitest";
vi.hoisted(() => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network disabled in synthetic tests")));
});
vi.mock("@/integrations/supabase/client", () => { throw new Error("No database in contract tests"); });

import { EntryBusinessSchema } from "./entryBusinessContract";
import { resolveEntry } from "./entryExtraction";

describe("R4 RPC business contract", () => {
  it("accepts canonical R3 business context, including multiple environments", () => {
    const entry = resolveEntry("Preciso de manutenção preventiva na empresa, servidor e rede. Quero avaliação para suporte recorrente.", { customerType: "business" });
    expect(entry.technical.business["biz-environment"]).toBe("servidor,rede");
    expect(entry.technical.business["biz-impact"]).toBe("preventiva");
    expect(EntryBusinessSchema.safeParse(entry.technical.business).success).toBe(true);
    expect(EntryBusinessSchema.safeParse({ "biz-modality": "visita" }).success).toBe(true);
  });
  it("rejects invented options, duplicate environments and arbitrary data", () => {
    for (const invalid of [
      { "biz-environment": "servidor,servidor" },
      { "biz-environment": "servidor,privado" },
      { "biz-impact": "emergencia-inventada" },
      { "biz-modality": "garantida" },
      { "biz-intent": "inexistente" },
      { "private": "sintetico" },
    ]) expect(EntryBusinessSchema.safeParse(invalid).success).toBe(false);
  });
});
