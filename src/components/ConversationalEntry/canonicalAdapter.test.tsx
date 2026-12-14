// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import type { ConversationalEntry as CanonicalEntry } from "@/lib/funnel/entryContract";
import type { EntryRequest } from "./ConversationalEntry";
import { canonicalEntryAdapter as adapter } from "./canonicalAdapter";
import { requiresManualScopeAssessment } from "@/lib/funnel/entryExtraction";

const mocks = vi.hoisted(() => ({
  analyze: vi.fn(),
  open: vi.fn(),
}));
vi.mock("@/lib/triagemChat.functions", () => ({ triagemChat: mocks.analyze }));
vi.mock("@/lib/funnel/chatBridge", () => ({ openFunilComChat: mocks.open }));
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
  it("uses the existing triagemChat DTO and transfers the v1 entry and private transcript with contextual origin", async () => {
    mocks.analyze.mockResolvedValueOnce({ entrada: entry, extracao: {}, pronto: true,
      proximaPergunta: null, motivo: "Classificação preliminar." });
    const result = await adapter.analyze(request);
    expect(mocks.analyze).toHaveBeenCalledWith({ data: { mensagens: [{ role: "user", content: request.description }], known: {} }, signal: expect.any(AbortSignal) });
    expect(result.fields.find((field) => field.id === "equipment")?.source).toBe("reported");
    expect(await adapter.continue({ ...request, previous: result, edits: { equipment: "tv" } })).toBe("requested");
    const [extraction, transcript, location] = mocks.open.mock.calls.at(-1)!;
    expect(extraction.entrada.technical.equipment).toBe("tv");
    expect(extraction.entrada.technical.symptom).toBeUndefined();
    expect(extraction.entrada.provenance.equipment).toEqual({ source: "confirmed", confirmed: true });
    expect(transcript).toBe(request.description);
    expect(location).toBe(request.context.ctaLocation);
    expect(result.status).toBe("local");
    expect(JSON.stringify(extraction)).not.toContain(request.description);
  });

  it("keeps the user's locality evidence when proceeding without analysis", async () => {
    const description = "Notebook não liga em Curitiba, PR.";
    const context = { ...request.context, surface: "error" as const, ctaLocation: "recovery_not_found_entry" };
    expect(await adapter.continue({ ...request, context, description })).toBe("requested");
    expect(mocks.open).toHaveBeenLastCalledWith({}, description, "recovery_not_found_entry");
  });

  it("hands off the exact later safety report with the assessment transcript", async () => {
    const previous: EntryRequest["previous"] = {
      summary: "Pergunta pendente.", question: "O que aconteceu depois?", fields: [],
      state: { entry, messages: [{ role: "user", content: request.description }] },
    };
    const safetyReport = "Meu notebook molhou.";
    expect(await adapter.continue({ ...request, previous, reportedResults: [safetyReport] })).toBe("requested");
    const [, transcript] = mocks.open.mock.calls.at(-1)!;
    expect(transcript).toBe(request.description + "\n" + safetyReport);
    expect(transcript).toContain(safetyReport);
    expect(requiresManualScopeAssessment(transcript)).toBe(true);
    expect(JSON.stringify(mocks.open.mock.calls.at(-1))).not.toContain("Interrompa tentativas invasivas");
  });

  it("retains a visitor's uncertain wording without converting it into a confirmed field", async () => {
    const hypothesis = "Acho que a bateria está danificada.";
    expect(await adapter.continue({ ...request, description: hypothesis })).toBe("requested");
    const [, transcript] = mocks.open.mock.calls.at(-1)!;
    expect(transcript).toBe(hypothesis);
    expect(mocks.open.mock.calls.at(-1)?.[0]).toEqual({});
  });

  it("uses the F3 commercial route only as a preset and retains its dynamic CTA after analysis", async () => {
    const context = {
      surface: "commercial" as const,
      route: "/servicos/conserto-tv",
      ctaLocation: "servico_tv_composer",
      message: "Contexto público de conserto de TV",
    };
    mocks.analyze.mockResolvedValueOnce({ entrada: entry, extracao: {}, pronto: true,
      proximaPergunta: null, motivo: "Classificação preliminar." });
    const result = await adapter.analyze({ ...request, context });
    expect(mocks.analyze).toHaveBeenLastCalledWith({ data: {
      mensagens: [{ role: "user", content: request.description }],
      known: {}, preset: { equipment: "tv", symptom: undefined, source: "servico_tv" },
    }, signal: expect.any(AbortSignal) });
    expect(await adapter.continue({ ...request, context, previous: result })).toBe("requested");
    expect(mocks.open).toHaveBeenLastCalledWith({ entrada: entry }, request.description, context.ctaLocation);
  });

  it("keeps public commercial attribution on an empty manual entry", async () => {
    const context = {
      surface: "commercial" as const, route: "/servicos/conserto-tv",
      ctaLocation: "servico_tv_composer", message: "Contexto público de conserto de TV",
    };
    const listener = vi.fn();
    window.addEventListener("wa-funnel:open", listener);
    try {
      expect(await adapter.continue({ ...request, context, description: "" })).toBe("requested");
      expect(listener).toHaveBeenCalledOnce();
      expect(listener.mock.calls[0][0].detail).toEqual({ location: context.ctaLocation, message: context.message });
    } finally { window.removeEventListener("wa-funnel:open", listener); }
  });

  it("uses a local dossier when the v1 extension is missing", async () => {
    mocks.analyze.mockResolvedValueOnce({ extracao: {}, pronto: true, proximaPergunta: null, motivo: "resultado legado" });
    const result = await adapter.analyze(request);
    expect(result.status).toBe("unavailable");
    expect(result.question).toBeUndefined();
    expect((result.state as { entry: CanonicalEntry }).entry.technical).toMatchObject({
      equipment: "pc", symptom: "virus-lentidao",
    });
  });

  it("preserves the second answer when the transport fails and never retries", async () => {
    mocks.analyze.mockResolvedValueOnce({ entrada: entry, extracao: {}, pronto: false,
      proximaPergunta: "O computador liga normalmente?", motivo: "Classificação preliminar." });
    const first = await adapter.analyze(request);
    mocks.analyze.mockRejectedValueOnce(new Error("private provider details"));
    const result = await adapter.analyze({ ...request, previous: first, reply: "Liga normalmente, preciso esta semana." });
    expect(result.status).toBe("unavailable");
    expect(result.question).toBeUndefined();
    expect((result.state as { entry: CanonicalEntry }).entry.technical).toMatchObject({
      equipment: "pc", fields: { liga: "liga-normal" }, urgency: "semana",
    });
    expect(result.summary).not.toContain("private");
    await adapter.continue({ ...request, previous: result });
    expect(mocks.open.mock.calls.at(-1)?.[1]).toBe(request.description + "\nLiga normalmente, preciso esta semana.");
  });

  it("bounds a stalled request and produces a usable local result", async () => {
    mocks.analyze.mockImplementationOnce(() => new Promise(() => {}));
    const result = await adapter.analyze(request);
    expect(result.status).toBe("unavailable");
    expect(result.question).toBeUndefined();
  }, 5000);

  it("keeps a real error independent from an unavailable bridge", async () => {
    expect(await adapter.continue({ ...request, context: { ...request.context, surface: "error" } })).toBe("unavailable");
  });
});

describe("Fila zero R2 — respostas concorrentes", () => {
  it("cancela transporte antigo; resposta tardia não entrega um handoff", async () => {
    let resolveOld!: (value: unknown) => void;
    mocks.analyze.mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve; }));
    const controller = new AbortController();
    const old = adapter.analyze({ ...request, signal: controller.signal });
    const rejection = expect(old).rejects.toThrow("cancelled");
    await vi.waitFor(() => expect(resolveOld).toBeTypeOf("function"));
    controller.abort();
    await rejection;
    mocks.analyze.mockResolvedValueOnce({
      entrada: { ...entry, technical: { equipment: "tv", symptom: "sem-som", fields: {}, business: {} } },
      motivo: "Relato atualizado", proximaPergunta: null,
    });
    const fresh = await adapter.analyze({ ...request, description: "TV sem som" });
    resolveOld({ entrada: entry, motivo: "Relato antigo", proximaPergunta: null });
    expect(fresh.fields.find(f => f.id === "equipment")?.value).toBe("tv");
    expect(await adapter.continue({ ...request, previous: fresh, description: "TV sem som" })).toBe("requested");
    expect(mocks.open.mock.calls.at(-1)?.[1]).toBe("TV sem som");
  });
  it("rejeita v1 malformado sem expor erro do provedor", async () => {
    mocks.analyze.mockResolvedValueOnce({
      entrada: { ...entry, technical: { fields: [], business: {} } },
      motivo: "internal details",
    });
    const result = await adapter.analyze(request);
    expect(result.status).toBe("unavailable");
    expect(result.summary).not.toContain("internal");
    expect(result.fields.find(f => f.id === "equipment")?.value).toBe("pc");
  });
});

it("R3 complete report skips the redundant RPC, while preserving the local entry", async () => {
  mocks.analyze.mockClear();
  const complete = { ...request, description: "Meu notebook liga mas não dá imagem. É para uso pessoal em casa. Preciso esta semana." };
  const result = await adapter.analyze(complete);
  expect(mocks.analyze).not.toHaveBeenCalled();
  expect(result.status).toBe("local");
  expect(result.question).toBeUndefined();
  expect(result.fields.find(f => f.id === "fields.liga")?.value).toBe("liga-nao-inicia");
});
