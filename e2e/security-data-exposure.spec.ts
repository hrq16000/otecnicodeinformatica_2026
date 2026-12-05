import { test, expect, type APIRequestContext } from "@playwright/test";
import {
  publicCredentials,
  publicConfigurationReason,
} from "../scripts/lib/security-public-data.mjs";

/**
 * E2E — exposição de dados sensíveis (reviews + og_validation_status).
 *
 * Prova, contra o backend real, que:
 *  - anon NÃO lê `reviews.client_phone` nem `select=*`, e NÃO lê og_validation_status;
 *  - anon lê apenas as colunas públicas seguras de reviews;
 *  - (quando credenciais de teste são fornecidas por env) um usuário
 *    AUTENTICADO NÃO-ADMIN não recebe nenhuma review nem `client_phone`,
 *    e não lê og_validation_status.
 *
 * Usa somente a chave publishable/anon (pública). NUNCA usa service_role.
 * Credenciais de teste vêm de variáveis de ambiente e NÃO são versionadas.
 * Falha no CI em caso de regressão (surface privada torna-se acessível).
 */

// Par público do MESMO projeto, injetado pela configuração real do ambiente.
// Falhar explicitamente se ausente, em vez de usar URL e JWT hardcoded divergentes.
const SUPABASE_URL =
  process.env.E2E_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const ANON_KEY =
  process.env.E2E_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// A validação roda na execução, não no carregamento do arquivo: test:list
// deve conseguir descobrir as specs sem precisar de variáveis de ambiente.
function requirePublicConfig() {
  try {
    publicCredentials({
      env: {
        VITE_SUPABASE_URL: SUPABASE_URL,
        VITE_SUPABASE_PUBLISHABLE_KEY: ANON_KEY,
      },
      envFile: "",
      viteOnly: true,
    });
  } catch (error) {
    throw new Error("E2E de segurança: " + publicConfigurationReason(error));
  }
}

const REST = `${(SUPABASE_URL || "").replace(/\/$/, "")}/rest/v1`;
const BLOCKED = [401, 403];

// Credenciais opcionais de um usuário de teste NÃO-ADMIN (só via env).
const NONADMIN_EMAIL = process.env.E2E_NONADMIN_EMAIL;
const NONADMIN_PASSWORD = process.env.E2E_NONADMIN_PASSWORD;

async function anonGet(request: APIRequestContext, path: string) {
  requirePublicConfig();
  return request.get(`${REST}/${path}`, { headers: { apikey: ANON_KEY } });
}

test.describe("Segurança — exposição de dados (anon)", () => {
  test("anon lê apenas colunas públicas seguras de reviews (200)", async ({
    request,
  }) => {
    const res = await anonGet(
      request,
      "reviews?select=id,author_name,rating,comment,city&limit=1",
    );
    expect(res.status(), "colunas públicas devem ser legíveis").toBe(200);
  });

  test("anon NÃO lê reviews.client_phone (bloqueado)", async ({ request }) => {
    const res = await anonGet(
      request,
      "reviews?select=id,client_phone&limit=1",
    );
    expect(BLOCKED, `client_phone retornou ${res.status()}`).toContain(
      res.status(),
    );
  });

  test("anon NÃO consegue select=* em reviews (bloqueado)", async ({
    request,
  }) => {
    const res = await anonGet(request, "reviews?select=*&limit=1");
    expect(BLOCKED, `select=* retornou ${res.status()}`).toContain(
      res.status(),
    );
  });

  test("anon NÃO lê og_validation_status (bloqueado)", async ({ request }) => {
    const res = await anonGet(request, "og_validation_status?select=*&limit=1");
    expect(BLOCKED, `og_validation_status retornou ${res.status()}`).toContain(
      res.status(),
    );
  });

  test("anon NÃO insere em og_validation_status (bloqueado)", async ({
    request,
  }) => {
    requirePublicConfig();
    const res = await request.post(`${REST}/og_validation_status`, {
      headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
      data: {},
    });
    expect(BLOCKED, `insert retornou ${res.status()}`).toContain(res.status());
  });
});

test.describe("Segurança — usuário autenticado NÃO-admin", () => {
  test.skip(
    !NONADMIN_EMAIL || !NONADMIN_PASSWORD,
    "Defina E2E_NONADMIN_EMAIL/E2E_NONADMIN_PASSWORD (segredos de CI) para rodar este bloco.",
  );

  let accessToken = "";

  test.beforeAll(async ({ request }) => {
    requirePublicConfig();
    const res = await request.post(
      `${SUPABASE_URL.replace(/\/$/, "")}/auth/v1/token?grant_type=password`,
      {
        headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
        data: { email: NONADMIN_EMAIL, password: NONADMIN_PASSWORD },
      },
    );
    expect(res.ok(), "login do usuário de teste deve funcionar").toBeTruthy();
    const body = await res.json();
    accessToken = body.access_token;
    expect(accessToken, "deve receber access_token").toBeTruthy();
    const identity = body.user?.id;
    expect(
      typeof identity === "string" && identity.length > 0,
      "sessão deve identificar a fixture",
    ).toBeTruthy();
    const role = await request.post(`${REST}/rpc/has_role`, {
      headers: {
        apikey: ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      data: { _user_id: identity, _role: "admin" },
    });
    expect(role.status(), "sessão válida deve consultar o próprio papel").toBe(
      200,
    );
    expect(await role.json(), "fixture deve ser não administradora").toBe(
      false,
    );
  });

  const authGet = (request: APIRequestContext, path: string) =>
    request.get(`${REST}/${path}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${accessToken}` },
    });

  test("não-admin recebe ZERO reviews e nenhum client_phone", async ({
    request,
  }) => {
    const res = await authGet(request, "reviews?select=*");
    // Sessão já validada: somente 403 ou 200 com array vazio; 401 não é prova.
    if (res.status() === 403) return;
    expect(res.status()).toBe(200);
    const rows = await res.json();
    expect(Array.isArray(rows)).toBeTruthy();
    expect(rows.length, "não-admin não deve ver nenhuma review").toBe(0);
    const leaked = JSON.stringify(rows).includes("client_phone");
    expect(leaked, "client_phone não pode aparecer").toBeFalsy();
  });

  test("não-admin NÃO lê og_validation_status", async ({ request }) => {
    const res = await authGet(request, "og_validation_status?select=*");
    if (res.status() === 403) return;
    expect(res.status()).toBe(200);
    const rows = await res.json();
    expect(
      Array.isArray(rows) && rows.length === 0,
      "deve retornar zero linhas",
    ).toBeTruthy();
  });
});
