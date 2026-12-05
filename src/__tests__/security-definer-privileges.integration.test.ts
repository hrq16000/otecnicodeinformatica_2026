import { describe, expect, it } from "vitest";

/** Remote proof: anonymous denial is distinct from authenticated denial.
 * Never substitute the anonymous key for a missing user session. */
const URL_BASE = process.env.VITE_SUPABASE_URL;
const CHAVE = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const token = process.env.SUPABASE_TEST_USER_ACCESS_TOKEN;
const required = process.env.SUPABASE_REQUIRE_AUTHENTICATED_PROOF === "true";
const rodar = Boolean(URL_BASE && CHAVE);

const chamarRpc = async (nome: string, corpo: unknown, userToken?: string) => {
  const headers: Record<string, string> = {
    apikey: String(CHAVE),
    "Content-Type": "application/json",
  };
  if (userToken) headers.Authorization = `Bearer ${userToken}`;
  else if (CHAVE && !CHAVE.startsWith("sb_publishable_")) headers.Authorization = `Bearer ${CHAVE}`;
  return fetch(`${URL_BASE}/rest/v1/rpc/${nome}`, {
    method: "POST",
    headers,
    body: JSON.stringify(corpo),
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
};
const assertDenied = async (response: Response, authenticated: boolean) => {
  expect(authenticated ? [403, 404] : [401, 403, 404]).toContain(response.status);
  const result = await response.json() as { code?: string };
  expect(["42501", "PGRST202"].includes(result.code ?? ""), "negação de privilégio ou função indisponível esperada").toBe(true);
};
const fixture = {
  _protocolo: "TESTE-SEGURANCA",
  _lead_id: "00000000-0000-0000-0000-000000000000",
};

describe.runIf(required)("configuração explícita da prova remota", () => {
  it("exige credencial pública e sessão de usuário sintético", () => {
    expect(rodar, "VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY ausentes").toBe(true);
    expect(Boolean(token) && token !== CHAVE, "SUPABASE_TEST_USER_ACCESS_TOKEN ausente ou inválido").toBe(true);
  });
});

describe.runIf(rodar)("admin_link_os_lead — somente contexto de servidor", () => {
  it("não é executável com a chave publicável (anon)", async () => {
    const response = await chamarRpc("admin_link_os_lead", fixture);
    await assertDenied(response, false);
  }, 20_000);

  it.runIf(Boolean(token) && token !== CHAVE)("nega operação administrativa com sessão não administrativa válida", async () => {
    const user = await fetch(`${URL_BASE}/auth/v1/user`, {
      headers: { apikey: String(CHAVE), Authorization: `Bearer ${token}` },
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    expect(user.status, "sessão sintética não autenticada").toBe(200);
    const identity = await user.json() as { id?: string };
    expect(typeof identity.id === "string" && identity.id.length > 0).toBe(true);
    const role = await chamarRpc("has_role", { _user_id: identity.id, _role: "admin" }, token);
    expect(role.status, "has_role deve permanecer acessível à sessão válida").toBe(200);
    expect(await role.json() === false, "fixture deve ser usuário não administrador").toBe(true);
    const response = await chamarRpc("admin_link_os_lead", fixture, token);
    // 401 is not evidence of privilege isolation for a valid authenticated user.
    await assertDenied(response, true);
  }, 30_000);
});
