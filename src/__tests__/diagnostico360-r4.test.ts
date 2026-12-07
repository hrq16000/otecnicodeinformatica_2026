import { describe, it, expect } from "vitest";
import { loadDiagnostico360Editor } from "./helpers/diagnostico360-editor";
const api = loadDiagnostico360Editor();
describe("Diagnóstico R4", () => {
  it("exporta JSON reimportável e não gera arquivo que viola o limite", async () => {
    const v = {
      version: "2.0.0",
      sections: { events: { status: "ok", data: [{ events: [] }] } },
    };
    const json = api.serializeReport(v);
    expect((await api.readReportFile(new Blob([json]))).report).toEqual(v);
    expect(() =>
      api.serializeReport({
        ...v,
        extra: Array.from({ length: 250 }, () => "x".repeat(9000)),
      }),
    ).toThrow("2 MiB");
  });
  it("não interpreta ausência, item malformado, booleano ou contador negativo como medição válida", () => {
    expect(api.completeRecordList([])).toBe(true);
    for (const x of [null, undefined, [null], ["malformado"], "texto"])
      expect(api.completeRecordList(x)).toBe(false);
    expect(api.completeRecordList({ id: 1 })).toBe(true);
    for (const x of [null, false, true, -1, 0.5, "", undefined])
      expect(api.validCounter(x)).toBe(false);
    expect(api.validCounter(0)).toBe(true);
    expect(api.validCounter("12")).toBe(true);
  });
});
