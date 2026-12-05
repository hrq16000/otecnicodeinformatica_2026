import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash, webcrypto } from "node:crypto";
import { runInNewContext } from "node:vm";

const html = readFileSync("public/diagnostico360/v2/laudo.html", "utf8");
const code = html.slice(html.indexOf("const record=x=>"), html.indexOf("function initialize(report)"));
const api = runInNewContext(code + "\n;({validateReport,readReportFile})", { crypto: webcrypto, TextDecoder }) as {
  validateReport: (input: unknown)=>unknown;
  readReportFile: (file: Blob)=>Promise<{report: unknown;sha256: string|null;bytes: number}>;
};
const report = {version:"2.0.0",sections:{ram:{status:"ok",data:[{totalKB:8192}]}}};

describe("Diagnóstico 360 R3: importação local", () => {
  it("calcula SHA-256 dos bytes reais sem confiar em metadados importados", async () => {
    const json = JSON.stringify({...report,sourceFileFingerprint:{sha256:"falso"}});
    const result = await api.readReportFile(new Blob([json]));
    expect(result.sha256).toBe(createHash("sha256").update(json).digest("hex"));
    expect(result.bytes).toBe(Buffer.byteLength(json));
  });
  it("rejeita arquivos grandes, JSON inválido e UTF-8 inválido", async () => {
    await expect(api.readReportFile(new Blob([new Uint8Array(2*1024*1024+1)]))).rejects.toThrow("2 MiB");
    await expect(api.readReportFile(new Blob(["{"]))).rejects.toThrow("JSON UTF-8");
    await expect(api.readReportFile(new Blob([new Uint8Array([0xff])]))).rejects.toThrow("JSON UTF-8");
  });
  it("rejeita metadados falsos e chaves reservadas sem impedir coleta parcial real", () => {
    expect(()=>api.validateReport({...report,demo:"false"})).toThrow("Metadados");
    expect(()=>api.validateReport(JSON.parse('{"version":"2.0.0","sections":{},"__proto__":{}}'))).toThrow("reservada");
    expect(()=>api.validateReport({...report,sections:{ram:{status:"unavailable"}}})).not.toThrow();
  });
  it("limita quantidade total de elementos mesmo com listas individuais válidas", () => {
    expect(()=>api.validateReport({...report,extra:Array.from({length:110},()=>Array(500).fill(0))})).toThrow("elementos");
  });
});
