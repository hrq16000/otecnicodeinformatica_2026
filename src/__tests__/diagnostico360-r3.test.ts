import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { loadDiagnostico360Editor } from "./helpers/diagnostico360-editor";

const api = loadDiagnostico360Editor();
const report = {
  version: "2.0.0",
  sections: { ram: { status: "ok", data: [{ totalKB: 8192 }] } },
};

describe("Diagnóstico 360 R3: importação local", () => {
  it("calcula SHA-256 dos bytes reais sem confiar em metadados importados", async () => {
    const declared = { sha256: "0".repeat(64), bytes: 42 };
    const json = JSON.stringify({ ...report, sourceFileFingerprint: declared });
    const result = await api.readReportFile(new Blob([json]));
    expect(result.sha256).toBe(createHash("sha256").update(json).digest("hex"));
    expect(result.bytes).toBe(Buffer.byteLength(json));
    expect(result.sha256).not.toBe(declared.sha256);
    expect(result.report).toMatchObject({ sourceFileFingerprint: declared });
    const evidence = api.resolveSourceEvidence(
      { sourceFileFingerprint: declared },
      result,
    );
    expect(evidence.sourceEvidence).toEqual(declared);
    expect(evidence.currentEvidence).toEqual({
      sha256: result.sha256,
      bytes: result.bytes,
    });
    expect(evidence.evidenceText).toContain("não verificada nesta abertura");
  });
  it("preserva a origem ao reabrir e rejeita referências malformadas", async () => {
    const original = { sha256: "A".repeat(64), bytes: 123 };
    const evidence = api.resolveSourceEvidence({}, original);
    expect(evidence.sourceEvidence).toEqual({
      sha256: original.sha256.toLowerCase(),
      bytes: 123,
    });
    const reopened = api.resolveSourceEvidence({
      sourceFileFingerprint: evidence.sourceEvidence,
    });
    expect(reopened.sourceEvidence).toEqual(evidence.sourceEvidence);
    expect(reopened.currentEvidence).toBeNull();
    expect(reopened.evidenceText).toContain("não verificada nesta abertura");
    for (const bad of [
      { sha256: "falso" },
      { sha256: "a".repeat(64), bytes: 0 },
      { sha256: null, bytes: 2 * 1024 * 1024 + 1 },
      { sha256: "g".repeat(64), bytes: 10 },
    ]) {
      const json = JSON.stringify({ ...report, sourceFileFingerprint: bad });
      await expect(api.readReportFile(new Blob([json]))).rejects.toThrow(
        "Referência de origem",
      );
    }
  });
  it("rejeita arquivos grandes, JSON inválido e UTF-8 inválido", async () => {
    await expect(
      api.readReportFile(new Blob([new Uint8Array(2 * 1024 * 1024 + 1)])),
    ).rejects.toThrow("2 MiB");
    await expect(api.readReportFile(new Blob(["{"]))).rejects.toThrow(
      "JSON UTF-8",
    );
    await expect(
      api.readReportFile(new Blob([new Uint8Array([0xff])])),
    ).rejects.toThrow("JSON UTF-8");
  });
  it("rejeita metadados falsos e chaves reservadas sem impedir coleta parcial real", () => {
    expect(() => api.validateReport({ ...report, demo: "false" })).toThrow(
      "Metadados",
    );
    expect(() =>
      api.validateReport(
        JSON.parse('{"version":"2.0.0","sections":{},"__proto__":{}}'),
      ),
    ).toThrow("reservada");
    expect(() =>
      api.validateReport({
        ...report,
        sections: { ram: { status: "unavailable" } },
      }),
    ).not.toThrow();
  });
  it("limita quantidade total de elementos mesmo com listas individuais válidas", () => {
    expect(() =>
      api.validateReport({
        ...report,
        extra: Array.from({ length: 110 }, () => Array(500).fill(0)),
      }),
    ).toThrow("elementos");
  });
});
