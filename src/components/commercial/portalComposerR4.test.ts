import { describe, expect, it, vi } from "vitest";
vi.hoisted(() => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network disabled in synthetic tests")));
});
vi.mock("@/lib/funnel/triageConfig", () => { throw new Error("Heavy catalogue loaded before interaction"); });
vi.mock("@/integrations/supabase/client", () => { throw new Error("Database loaded before interaction"); });
import { portalComposerProps } from "./portalComposerProps";
import { createPortalEntry } from "./portalEntryContext";

describe("R4 commercial composer cold path", () => {
  it("computes the preventive public context without loading the funnel catalogue or the provider", () => {
    const props = portalComposerProps(createPortalEntry({
      surface: "service", route: "/servicos/manutencao-preventiva-empresas",
      title: "Manutenção preventiva empresarial", ctaLocation: "preventiva_hero",
      intent: "business", audienceHint: "business",
    }));
    expect(props.context.preset).toEqual({ businessImpact: "preventiva", source: "servico_pj_preventiva" });
    expect(props.context).not.toHaveProperty("customerType");
    expect(props.adapter).toBeDefined();
  });
});
