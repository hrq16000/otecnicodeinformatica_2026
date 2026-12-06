import { describe, it, expect } from "vitest";
import { publicOrderMetricMilestones, summarizeOrders } from "./orderMetrics";
import { readOperationalPages } from "@/lib/admin/operationalSnapshot";

describe("weekly OS indicators", () => {
  it("projects only recorded metric and timestamp, excluding messages, receipts and identities", () => {
    const at = "2026-12-01T12:00:00Z";
    const milestones = publicOrderMetricMilestones([
      { at, metric: "started", detail: "private", user: "private" },
      { at, metric: "completed", token: "private" },
      { at, metric: "edit", detail: "private" },
      { at: "bad date", metric: "completed" }, null,
    ]);
    expect(milestones).toEqual([{ at, metric: "started" }, { at, metric: "completed" }]);
    expect(summarizeOrders([{ created_at: "2026-12-01T10:00:00Z", status: "pronta", sintomas: null, city: null, neighborhood_slug: null, etapas: milestones }], 7, Date.parse("2026-12-05T12:00:00Z")).weeks).toEqual([["2026-11-30", { started: 1, completed: 1 }]]);
  });
  it("does not report partial, changed or repeated pages as a complete snapshot", async () => {
    await expect(readOperationalPages(async offset => ({ data: [{ id: "same" }], count: offset === 0 ? 2 : 3, error: null }), 1, 3)).rejects.toThrow();
    await expect(readOperationalPages(async () => ({ data: [{ id: "same" }], count: 2, error: null }), 1, 3)).rejects.toThrow();
    await expect(readOperationalPages(async () => ({ data: [], count: 0, error: null }), 1, 3)).resolves.toEqual([]);
  });
});
