import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash, createHmac, webcrypto } from "node:crypto";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";
import { runInNewContext } from "node:vm";
import { confirmOsCode, generateOsCode } from "../../supabase/functions/_shared/osVerification";
import { isCompleteOperationalRead, readOperationalPages, slaCompliance } from "@/lib/admin/operationalSnapshot";
import { normalizeOsHistory, osHistoryProgress } from "@/lib/os/osHistory";
import { isValidOsNumero, normalizeOsNumero } from "@/lib/os/osProtocol";

describe("R2 — confirmação atômica de OS (estado sintético)", () => {
  it("emite uma sessão somente após CAS confirmado, inclusive em duas tentativas simultâneas", async () => {
    let consumed = false;
    const persist = async () => {
      if (consumed) return false;
      consumed = true;
      return true;
    };
    expect((await Promise.all([
      confirmOsCode(true, 0, 5, persist), confirmOsCode(true, 0, 5, persist),
    ])).sort()).toEqual(["accepted", "conflict"]);
    expect(await confirmOsCode(true, 0, 5, async () => { throw Error("offline"); })).toBe("unavailable");
    expect(await confirmOsCode(true, 5, 5, persist)).toBe("limited");
  });
  it("incrementa tentativa inválida apenas com persistência confirmada", async () => {
    expect(await confirmOsCode(false, 4, 5, async (ok, next) => !ok && next === 5)).toBe("mismatch");
    expect(await confirmOsCode(false, 4, 5, async () => false)).toBe("conflict");
    expect(generateOsCode()).toMatch(/^\d{6}$/);
  });
  it("não consulta nem assina stream antes da autorização", () => {
    const source = readFileSync("supabase/functions/os-consulta/index.ts", "utf8");
    const branch = source.slice(source.indexOf("if (!verificado)"), source.indexOf('.from("ordens_servico")'));
    expect(branch).toContain("ordens: [], verificado: false");
    expect(branch).toContain("streamToken: null");
    expect(branch).not.toContain("signOsToken");
    const redemption = readFileSync("supabase/functions/os-codigo/index.ts", "utf8");
    expect(redemption).toContain('.eq("code_hash", registro.code_hash)');
    expect(redemption).toContain('.eq("expires_at", registro.expires_at)');
    expect(redemption).toContain('.is("consumed_at", null)');
    expect(redemption.indexOf('if (result === "conflict")')).toBeLessThan(redemption.indexOf("sessionToken: await signOsToken"));
  });
  it("reconhece o protocolo com data e o UUID histórico sem mudar valores persistidos", () => {
    expect(isValidOsNumero(" OS-OTI-20261204-1234 ")).toBe(true);
    expect(normalizeOsNumero("OS-OTI-CA0F7ABC-0000-4000-8000-ABCDEF012345")).toBe("OS-OTI-ca0f7abc-0000-4000-8000-abcdef012345");
    expect(isValidOsNumero("OS-OTI-ca0f7abc-0000-4000-8000-abcdef012345")).toBe(true);
    expect(isValidOsNumero("OS-OTI-123")).toBe(false);
    expect(readFileSync("src/lib/os/os.functions.ts", "utf8")).not.toContain("observacoes_publicas");
  });
});

describe("indicadores administrativos", () => {
  it("distingue ausência real de registros de erro ou truncamento", () => {
    expect(isCompleteOperationalRead({ data: [], count: 0, error: null })).toBe(true);
    expect(isCompleteOperationalRead({ data: [], count: null, error: null })).toBe(false);
    expect(isCompleteOperationalRead({ data: [], count: 0, error: Error("denied") })).toBe(false);
    expect(isCompleteOperationalRead({ data: [{}], count: 2000, error: null })).toBe(false);
    expect(slaCompliance(0, 0)).toBeNull();
    expect(slaCompliance(4, 1)).toBe(75);
  });
});

describe("Diagnóstico 360° — validação do editor real e pacote congelado", () => {
  const html = readFileSync("public/diagnostico360/v2/laudo.html", "utf8");
  const start = html.indexOf("const record=x=>");
  const end = html.indexOf("function initialize(report)", start);
  const validation = runInNewContext(html.slice(start, end) + "\nvalidateReport") as (input: unknown) => unknown;
  const numericStart = html.indexOf("const valid=x=>");
  const numericEnd = html.indexOf("const num=", numericStart);
  const numeric = runInNewContext(html.slice(numericStart, numericEnd) + "\nvalid") as (input: unknown) => boolean;
  const report = { version: "2.0.0", sections: {} };
  it("rejeita versão incompatível e estrutura de orçamento inválida sem inventar valores", () => {
    expect(validation(report)).toEqual(report);
    expect(() => validation({ ...report, version: "3.0.0" })).toThrow(/Versão/);
    expect(() => validation({ ...report, quote: { items: [null] } })).toThrow(/orçamento/);
    expect(() => validation({ ...report, sections: { ram: { status: "ok", data: [null] } } })).toThrow(/Módulo/);
    expect(numeric(false)).toBe(false);
    expect(numeric(" ")).toBe(false);
    expect(numeric(0)).toBe(true);
    expect(numeric("512")).toBe(true);
  });
  it("confirma SHA-256 do coletor R2.1 sem executar coleta", () => {
    const zip = readFileSync("public/diagnostico360/v2/OTI-Diagnostico360-R2.1-portatil.zip");
    expect(createHash("sha256").update(zip).digest("hex")).toBe("67941054fa907609c32a462817406f4d8dbbd2f2e28b3623e793a9f928633d46");
  });
});

describe("painel operacional paginado e recibo histórico", () => {
  it("lê todas as páginas confirmadas e recusa duplicação ou alteração no total", async () => {
    const rows = [{ id: "qa-a" }, { id: "qa-b" }, { id: "qa-c" }];
    const read = async (from: number, to: number) => ({ data: rows.slice(from, to + 1), count: rows.length, error: null });
    expect(await readOperationalPages(read, 2)).toEqual(rows);
    await expect(readOperationalPages(async (from) => ({ data: from ? [rows[0]] : rows.slice(0,2), count: 3, error: null }), 2)).rejects.toThrow(/inconsistentes/);
    await expect(readOperationalPages(async (from) => ({ data: rows.slice(from, from + 2), count: from ? 4 : 3, error: null }), 2)).rejects.toThrow(/mudaram/);
  });
  it("interpreta os eventos administrativos sem falsificar progresso ou datas", () => {
    const at = "2026-12-04T12:00:00Z";
    const events = normalizeOsHistory([null, { status: "em_reparo", at }, { metric: "responded", at, detalhe: "Resposta QA" }, { status: "inexistente", at }]);
    expect(events).toMatchObject([{ titulo: "Etapa registrada: Em reparo", status: "registrada", em: at }, { titulo: "Resposta do atendimento", nota: "Resposta QA", status: "registrada", em: at }]);
    expect(osHistoryProgress(events)).toBeNull();
    expect(osHistoryProgress([...events, ...normalizeOsHistory([{ titulo: "A", status: "concluida" }, { titulo: "B", status: "pendente" }])])).toBe(50);
  });
});

describe("tokens OS — criptografia e fronteiras de escopo no código edge real", () => {
  it("verifica sessão, autentica stream opaco v2, rejeita legado, adulteração e expiração", async () => {
    const source = readFileSync("supabase/functions/_shared/osToken.ts", "utf8");
    const moduleExports: Record<string, unknown> = {};
    const secret = "synthetic-only-no-production-key";
    const js = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2022 } }).outputText;
    runInNewContext(js, { exports: moduleExports, Deno: { env: { get: () => secret } }, crypto: webcrypto, TextEncoder, TextDecoder, atob, btoa });
    const sign = moduleExports.signOsToken as (tel: string, scope: "stream" | "session", ttl: number) => Promise<string>;
    const verify = moduleExports.verifyOsToken as (token: unknown, scope: "stream" | "session") => Promise<string | null>;
    const phone = "41990000000";
    const stream = await sign(phone, "stream", 30);
    const session = await sign(phone, "session", 30);
    expect(stream).toMatch(/^v2\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    expect(Buffer.from(stream.split(".")[2], "base64url").includes(Buffer.from(phone))).toBe(false);
    expect(await verify(stream, "stream")).toBe(phone);
    expect(await verify(session, "session")).toBe(phone);
    expect(await verify(stream, "session")).toBeNull();
    const legacyBody = Buffer.from(JSON.stringify({ tel: phone, scope: "stream", exp: Date.now() + 30_000 })).toString("base64url");
    const legacy = legacyBody + "." + createHmac("sha256", secret).update(legacyBody).digest("base64url");
    expect(await verify(legacy, "stream")).toBeNull();
    const [version, iv, cipher] = stream.split(".");
    const tampered = version + "." + iv + "." + (cipher[0] === "A" ? "B" : "A") + cipher.slice(1);
    expect(await verify(tampered, "stream")).toBeNull();
    expect(await verify(await sign(phone, "stream", -1), "stream")).toBeNull();
  });
  it("emissão não revela código se a auditoria ou a confirmação de concorrência falham", () => {
    const source = readFileSync("supabase/functions/os-codigo/index.ts", "utf8");
    expect(source).toContain('.eq("expires_at", current.expires_at)');
    expect(source).toContain('issuance.eq("code_hash", current.code_hash)');
    const issue = source.slice(source.indexOf("if (action === \"issue\")"), source.indexOf("const telefone = normalizePhone"));
    expect(issue.indexOf("issue_audit_failed")).toBeGreaterThan(0);
    expect(issue.indexOf("issue_audit_failed")).toBeLessThan(issue.indexOf("codigo,"));
  });
});
