import { describe, expect, it, vi } from "vitest";
import { generateWhatsAppLink } from "./funnel/chatBridge";
import { buildSubmissionRow, createSubmissionRecorder, makeSubmissionId, receiptFromInsert, reviewMessageFits, type SubmissionPayload } from "./funnelSubmissionCore";

const payload = (): SubmissionPayload & { submissionId: string } => ({
  submissionId: makeSubmissionId()!, sessionId: "qa-r4", equipamento: "PC / Notebook",
  sintoma: "instalar-configurar", waMessage: "Teste sintético revisado. _Triagem T-QA-123_",
  minimumAccepted: true, ctaLocation: "qa_r4", originPath: "/servicos/formatacao",
  utms: { utm_source: "qa-r4", utm_medium: "test" },
});

describe("R4 receipt and authorized lead identity (pure, no providers)", () => {
  it("acknowledges only a successful INSERT and deduplicates a pending or confirmed review", async () => {
    const insert = vi.fn(async (data: SubmissionPayload & { submissionId: string }) => receiptFromInsert({ error: null }, data.submissionId));
    const record = createSubmissionRecorder(insert);
    const data = payload();
    const first = record(data);
    expect(record(data)).toBe(first);
    expect(await first).toEqual({ status: "persisted", leadId: data.submissionId });
    expect(await record(data)).toEqual({ status: "persisted", leadId: data.submissionId });
    expect(insert).toHaveBeenCalledOnce();
  });
  it("retries with the identical ID; duplicate conflict does not prove persistence", async () => {
    const data = payload();
    const insert = vi.fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(receiptFromInsert({ error: { code: "23505" } }, data.submissionId))
      .mockResolvedValueOnce(receiptFromInsert({ error: null }, data.submissionId));
    const record = createSubmissionRecorder(insert);
    expect(await record(data)).toEqual({ status: "unconfirmed" });
    expect(await record(data)).toEqual({ status: "unconfirmed" });
    expect(await record(data)).toEqual({ status: "persisted", leadId: data.submissionId });
    expect(insert.mock.calls.map(([row]) => row.submissionId)).toEqual(Array(3).fill(data.submissionId));
  });
  it("keeps distinct authorized requests separate and does not persist before acceptance", async () => {
    const insert = vi.fn(async (data: SubmissionPayload & { submissionId: string }) => receiptFromInsert({ error: null }, data.submissionId));
    const record = createSubmissionRecorder(insert);
    const data = payload();
    expect(await record({ ...data, minimumAccepted: false })).toEqual({ status: "unconfirmed" });
    expect(insert).not.toHaveBeenCalled();
    const second = payload();
    await Promise.all([record(data), record(second)]);
    expect(insert).toHaveBeenCalledTimes(2);
    expect(data.submissionId).not.toBe(second.submissionId);
  });
  it("separates reviewed locality from acquisition route and does not infer an unknown city", () => {
    const data = payload();
    const context = { route: "/bairros/batel", route_family: "neighborhood", city: "curitiba", neighborhood_slug: "batel" };
    const attribution = { journeyId: "qa-journey" };
    expect(buildSubmissionRow({ ...data, reviewedLocality: "Pinhais, PR" }, context, attribution)).toMatchObject({
      city: "pinhais", neighborhood_slug: null, origin_route: "/bairros/batel",
    });
    expect(buildSubmissionRow({ ...data, reviewedLocality: "Água Verde, Curitiba" }, context, attribution)).toMatchObject({
      city: "curitiba", neighborhood_slug: "agua_verde", origin_route: "/bairros/batel",
    });
    for (const reviewedLocality of [undefined, "Batel", "Localidade externa, SP"]) {
      expect(buildSubmissionRow({ ...data, reviewedLocality }, context, attribution)).toMatchObject({
        city: null, neighborhood_slug: null, origin_route: "/bairros/batel",
      });
    }
  });
  it("preserves R4 attribution privacy while storing the explicitly reviewed dossier", () => {
    const data = { ...payload(), ctaLocation: "qa_41999999999", waMessage: "Reviewed synthetic message" };
    const row = buildSubmissionRow(data, { route: "/admin/private-reference", route_family: "unknown" }, {
      journeyId: "qa-journey", landingRoute: "/status/private-protocol?ref=fixture",
    });
    expect(row.origin_route).toBe("/admin");
    expect(row.landing_route).toBe("/status");
    expect(row.wa_message).toContain("cta_location=unknown");
    expect(row.wa_message).not.toContain("41999999999");
    expect(row.wa_message).toContain("Reviewed synthetic message");
  });
  it("preserves origin, UUID, technical reference, authorized reviewed text and bounded tracking", () => {
    const data = { ...payload(), waMessage: "Relato com acentuação: avaliação, três equipamentos, coleta e logística. ".repeat(40) + "_Triagem T-QA-456_" };
    const row = buildSubmissionRow(data, { route: data.originPath!, route_family: "service", service_slug: "formatacao" }, { journeyId: "qa-journey" });
    expect(row).toMatchObject({
      id: data.submissionId, equipamento: data.equipamento, sintoma: data.sintoma,
      origin_route: "/servicos/formatacao", utm_source: "qa-r4",
    });
    expect(row.wa_message.length).toBeLessThanOrEqual(4000);
    expect(row.wa_message.startsWith(data.waMessage + "\n\n[tracking]")).toBe(true);
    expect(row.wa_message).toContain("T-QA-456");
    expect(row.wa_message).toContain("minimum_accepted=true");
  });
  it("rejects oversized CRM dossiers instead of splitting reviewed fields or falsely confirming persistence", async () => {
    const data = {...payload(), waMessage: "Avaliação de três equipamentos, riscos e coleta. 📋 ".repeat(150) + "_Triagem T-QA-456_"};
    expect(reviewMessageFits(data.waMessage, data.ctaLocation)).toBe(false);
    expect(() => buildSubmissionRow(data, {route:"/servicos/formatacao", route_family:"service"}, {journeyId:"qa-journey"})).toThrow(/INSERT limit/);
    const insert = vi.fn(async () => receiptFromInsert({error:null},data.submissionId));
    expect(await createSubmissionRecorder(insert)(data)).toEqual({status:"unconfirmed"});
    expect(insert).not.toHaveBeenCalled();
    expect(generateWhatsAppLink({message:data.waMessage, reviewConfirmed:true}, "5541997452053").searchParams.get("text")).toBe(data.waMessage);
  });
});
