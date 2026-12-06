import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import { runInNewContext } from "node:vm";

type Fingerprint = { sha256: string | null; bytes: number };

interface EditorApi {
  validateReport: (input: unknown) => unknown;
  readReportFile: (
    file: Blob,
  ) => Promise<{ report: unknown; sha256: string | null; bytes: number }>;
  serializeReport: (input: unknown) => string;
  completeRecordList: (input: unknown) => boolean;
  validCounter: (input: unknown) => boolean;
  valid: (input: unknown) => boolean;
  resolveSourceEvidence: (
    report: { sourceFileFingerprint?: unknown },
    importedEvidence?: unknown,
  ) => {
    currentEvidence: Fingerprint | null;
    sourceEvidence: Fingerprint | null;
    evidenceText: string;
  };
}

// O laudo é autônomo/offline. Exercitar as funções reais sem DOM nem cópias
// das regras; fronteiras por nome, independentes dos parâmetros da função.
export function loadDiagnostico360Editor(): EditorApi {
  const html = readFileSync("public/diagnostico360/v2/laudo.html", "utf8");
  function between(startMarker: string, endMarker: string): string {
    const start = html.indexOf(startMarker);
    const end = html.indexOf(endMarker, start + startMarker.length);
    if (start < 0 || end <= start) {
      throw new Error(`Bloco do editor ausente: ${startMarker} → ${endMarker}`);
    }
    return html.slice(start, end);
  }
  const utilities = between("const list=", "const pristineMain=");
  const rules = between("const record=", "function initialize(");
  return runInNewContext(
    utilities +
      rules +
      "\n;({validateReport,readReportFile,serializeReport,completeRecordList,validCounter,valid,resolveSourceEvidence})",
    { crypto: webcrypto, TextDecoder, TextEncoder },
  ) as EditorApi;
}
