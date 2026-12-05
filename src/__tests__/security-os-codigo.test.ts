import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * TESTES DE SEGURANÇA — códigos de verificação de O.S. (SECURITY.md §1).
 *
 * Garantem, de forma automatizada e sem depender de rede, que o código de
 * 6 dígitos nunca é persistido em texto puro: só hash salgado vai ao banco,
 * o valor legível só existe na resposta da emissão sob demanda, e toda
 * emissão gera linha de auditoria administrativa.
 */

const ler = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const FONTE_EDGE = "supabase/functions/os-codigo/index.ts";
const SQL_ISSUE = "supabase/migrations/20261205033000_f1_os_code_atomic.sql";
const ARQUIVOS_VIGIADOS = [
  FONTE_EDGE,
  SQL_ISSUE,
  "src/pages/admin/AdminOsAudit.tsx",
  "src/integrations/supabase/types.ts",
];

const PROIBIDOS = [/code_plain/i, /codigo_texto/i, /plain_?code/i, /codigo_em_texto/i];

describe("os_verification_codes — código nunca em texto puro", () => {
  it.each(ARQUIVOS_VIGIADOS)("%s não referencia coluna/campo de código legível", (arquivo) => {
    const conteudo = ler(arquivo);
    for (const padrao of PROIBIDOS) {
      expect(padrao.test(conteudo), `${arquivo} contém ${padrao}`).toBe(false);
    }
  });

  it("persiste apenas o hash salgado com o id da linha", () => {
    const src = ler(FONTE_EDGE);
    expect(src).toMatch(/hashCode\s*=\s*\(id: string, codigo: string\)\s*=>\s*sha256\(`code:\$\{id\}:\$\{codigo\}`\)/);
    // Only the salted digest crosses the SQL boundary.
    expect(src).toMatch(/p_code_hash: await hashCode\(id, codigo\)/);
    expect(ler(SQL_ISSUE)).toMatch(/SET code_hash=p_code_hash,attempts=0,expires_at=expiry/);
    expect(src).not.toMatch(/insert\([^)]*codigo[^)]*\)/s);
  });

  it("nunca registra o código em log", () => {
    const src = ler(FONTE_EDGE);
    const logs = (src.match(/console\.(log|error|warn|info)\(([^)]*)\)/g) ?? []).map((l) =>
      l.replace(/os-codigo/g, "os-fn"),
    );
    for (const linha of logs) {
      expect(/\bcodigo\b/.test(linha), `log expõe o código: ${linha}`).toBe(false);
    }
  });

  it("emite o código apenas para admin autenticado e devolve uma única vez", () => {
    const src = ler(FONTE_EDGE);
    expect(src).toMatch(/const admin = await requireAdmin\(req\);/);
    expect(src).toMatch(/if \(!admin\) return json\(\{ error: "unauthorized" \}, 401\)/);
    // A única resposta que devolve `codigo` é a da ação issue.
    expect(src.match(/codigo,/g)?.length ?? 0).toBe(1);
  });

  it("apaga o hash ao consumir o código", () => {
    expect(ler(FONTE_EDGE)).toContain('supabase.rpc("consume_os_code_r5"');
    expect(ler(SQL_ISSUE)).toMatch(/SET consumed_at=clock_timestamp\(\),code_hash=NULL/);
    expect(ler(SQL_ISSUE)).toContain("INSERT INTO public.os_public_sessions(id,expires_at)");
  });

  it("registra auditoria administrativa da emissão sem vazar o código", () => {
    const src = ler(FONTE_EDGE);
    const sql = ler(SQL_ISSUE);
    expect(src).toContain('supabase.rpc("issue_os_code_r5"');
    expect(src).toContain("p_actor_id: admin.id");
    expect(src).toContain("p_actor_email: admin.email");
    expect(src).toContain('data.status !== "issued"');
    expect(sql).toContain("public.has_role(p_actor_id,'admin'::public.app_role)");
    const inicio = sql.indexOf("INSERT INTO public.admin_audit_log");
    const fim = sql.indexOf("RETURN QUERY SELECT 'issued'", inicio);
    expect(inicio).toBeGreaterThanOrEqual(0);
    expect(fim).toBeGreaterThan(inicio);
    const bloco = sql.slice(inicio, fim);
    expect(bloco).toContain("p_actor_id,p_actor_email,'os_verification','issue_code'");
    expect(bloco).toContain("'issuedAt',issued_time");
    expect(bloco).not.toMatch(/p_code_hash|\bcodigo\b/);
    expect(sql).toMatch(/REVOKE ALL ON FUNCTION public\.issue_os_code_r5[^;]*FROM PUBLIC, anon, authenticated/);
  });

  it("reserva tentativas e não distingue estados de código antes da prova", () => {
    const src = ler(FONTE_EDGE);
    expect(src).toContain('supabase.rpc("request_os_code_r5"');
    expect(src).toContain('p_action: "verify"');
    expect(src).toContain('result === "conflict" || result === "limited" || result === "mismatch"');
    expect(src).not.toContain("tentativasRestantes");
    expect(src).not.toContain('"code_not_issued"');
    expect(src).not.toContain('"code_expired"');
  });
});
