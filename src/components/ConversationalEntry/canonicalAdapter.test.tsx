import { describe, expect, it, vi } from "vitest";
import type { ConversationalEntry as CanonicalEntry } from "@/lib/funnel/entryContract";
import type { EntryRequest } from "./ConversationalEntry";
import { canonicalEntryAdapter as adapter } from "./canonicalAdapter";

const mocks = vi.hoisted(() => ({
  analyze: vi.fn(),
  open: vi.fn(),
}));
vi.mock("@/lib/triagemChat.functions", () => ({ triagemChat: mocks.analyze }));
vi.mock("@/lib/funnel/chatBridge", () => ({ openFunilComChat: mocks.open }));
vi.mock("@/lib/funnel/triageConfig", () => ({
  CUSTOMER_TYPE_OPTIONS: [],
  EQUIPMENTS: [{ id: "pc", label: "Computador" }, { id: "tv", label: "TV" }],
  getEquipment: (id: string) => id === "pc" ? {
    symptomField: { options: [{ value: "virus-lentidao", label: "Lentidão" }] }, identityFields: [],
  } : undefined,
  BUSINESS_FIELDS: {},
  URGENCY_OPTIONS: [],
  ROUTE_LABEL: { remoto: "Remoto" },
}));
const entry: CanonicalEntry = {
  version: 1, status: "local", localityPending: false, questionsAsked: 0,
  technical: { equipment: "pc", symptom: "virus-lentidao", fields: {}, business: {}, modality: "remoto" },
  provenance: { equipment: { source: "explicit", confirmed: false }, symptom: { source: "ai", confirmed: false } },
};
const request: EntryRequest = {
  context: { surface: "home", ctaLocation: "home_conversational_entry", message: "Triagem Home", route: "/" },
  description: "Meu computador está lento.", edits: {}, signal: new AbortController().signal,
};

describe("canonicalEntryAdapter / F1 extension", () => {
  it("uses the existing triagemChat DTO and transfers only the structured v1 entry", async () => {
    mocks.analyze.mockResolvedValueOnce({ entrada: entry, extracao: {}, pronto: true,
      proximaPergunta: null, motivo: "Classificação preliminar." });
    const result = await adapter.analyze(request);
    expect(mocks.analyze).toHaveBeenCalledWith({ data: { mensagens: [{ role: "user", content: request.description }], known: {} } });
    expect(result.fields.find((field) => field.id === "equipment")?.source).toBe("reported");
    expect(await adapter.continue({ ...request, previous: result, edits: { equipment: "tv" } })).toBe("requested");
    const [extraction, transcript] = mocks.open.mock.calls.at(-1)!;
    expect(extraction.entrada.technical.equipment).toBe("tv");
    expect(extraction.entrada.technical.symptom).toBeUndefined();
    expect(extraction.entrada.provenance.equipment).toEqual({ source: "confirmed", confirmed: true });
    expect(transcript).toBe("");
    expect(JSON.stringify(extraction)).not.toContain(request.description);
  });

  it("fails closed when the v1 extension has not yet been deployed", async () => {
    mocks.analyze.mockResolvedValueOnce({ extracao: {}, pronto: true, proximaPergunta: null, motivo: "resultado legado" });
    await expect(adapter.analyze(request)).rejects.toThrow("F1 contract unavailable");
  });

  it("keeps a real error independent from an unavailable bridge", async () => {
    expect(await adapter.continue({ ...request, context: { ...request.context, surface: "error" } })).toBe("unavailable");
  });
});
