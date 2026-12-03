import { afterEach, describe, expect, it, vi } from "vitest";
import diagnostico, { handleDiagnosis } from "../../api/diagnostico.js";
import { GUIDANCE, type HybridDiagnosis } from "./diagnosticoCatalogo.js";
import { fetchAIDiagnosis } from "./fetchAIDiagnosis.js";
import { diagnosticoLocal, fromHybridDiagnosis } from "./diagnosticoLocal";

const origin = "https://example.test";
const symptom = "Notebook lento ao abrir programas QA-TRANSCRIPT-538";
const response: HybridDiagnosis = {
  serviceName: "Computador lento",
  urgency: "Média",
  cause: GUIDANCE["computador-lento"].cause,
  aiResponse: GUIDANCE["computador-lento"].aiResponse,
};
const env = {
  DIAGNOSTICO_AI_ENABLED: "true",
  DIAGNOSTICO_OPENAI_API_KEY: "fixture-not-a-secret",
};
function request(
  body: unknown = { symptom },
  headers: Record<string, string> = {},
  method = "POST",
  path = "/api/diagnostico",
) {
  return new Request(origin + path, {
    method,
    headers: { "content-type": "application/json", origin, ...headers },
    ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
  });
}
function provider(value: unknown = response) {
  return Response.json({
    choices: [
      { finish_reason: "stop", message: { content: JSON.stringify(value) } },
    ],
  });
}
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("API híbrida serverless — fronteira e schema", () => {
  it("env ausente ou flag desligada: 503 sem tocar no provedor", async () => {
    const fetchImpl = vi.fn();
    for (const config of [
      {},
      { ...env, DIAGNOSTICO_AI_ENABLED: "false" },
      { DIAGNOSTICO_AI_ENABLED: "true" },
    ]) {
      const r = await handleDiagnosis(request(), { env: config, fetchImpl });
      expect(r.status).toBe(503);
      expect(await r.json()).toEqual({
        error: "Serviço de IA não configurado.",
      });
      expect(r.headers.get("cache-control")).toContain("no-store");
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it("POST autorizado: só JSON estrito, confidencial, schema e catálogo", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(provider());
    const r = await handleDiagnosis(request(), { env, fetchImpl });
    expect(r.status).toBe(200);
    expect(r.headers.get("access-control-allow-origin")).toBe(origin);
    expect(r.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(await r.json()).toEqual(response);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [endpoint, opts] = fetchImpl.mock.calls[0];
    expect(endpoint).toBe("https://api.openai.com/v1/chat/completions");
    const body = JSON.parse(opts.body);
    expect(body).toMatchObject({
      model: "gpt-4o-mini",
      store: false,
      response_format: { type: "json_schema", json_schema: { strict: true } },
    });
    expect(body.messages[1]).toEqual({ role: "user", content: symptom });
    expect(opts.redirect).toBe("error");
    expect(endpoint).not.toContain("QA-TRANSCRIPT");
    expect(JSON.stringify(response)).not.toContain("QA-TRANSCRIPT");
  });
  it.each([
    [request({}, {}, "GET"), 405],
    [request({ symptom }, { origin: "https://foreign.test" }), 403],
    [request({ symptom }, { "sec-fetch-site": "cross-site" }), 403],
    [request({ symptom }, {}, "POST", "/api/diagnostico?s=fixture"), 403],
    [request({ symptom }, { "content-type": "text/plain" }), 415],
    [request({ symptom: "curto" }), 400],
    [request({ symptom: "x".repeat(1201) }), 400],
    [request({ symptom, ignored: "extra" }), 400],
    [request({ symptom: "Meu pc com problema email teste@example.test" }), 422],
    [request({ symptom }, { "content-length": "9000" }), 400],
    [request({ symptom: "x".repeat(9000) }), 400],
  ])("rejeita entrada insegura: %s → %s", async (req, status) => {
    const fetchImpl = vi.fn();
    const r = await handleDiagnosis(req, { env, fetchImpl });
    expect(r.status).toBe(status);
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(await r.text()).not.toContain("QA-TRANSCRIPT");
    expect(r.headers.get("access-control-allow-origin")).not.toBe("*");
  });
  it("preflight same-origin e sem CORS para origem externa", async () => {
    const fetchImpl = vi.fn();
    const valid = await handleDiagnosis(request({}, {}, "OPTIONS"), {
      env,
      fetchImpl,
    });
    expect(valid.status).toBe(204);
    expect(valid.headers.get("access-control-allow-methods")).toBe(
      "POST, OPTIONS",
    );
    expect(valid.headers.get("access-control-allow-credentials")).toBeNull();
    const invalid = await handleDiagnosis(
      request({}, { origin: "https://foreign.test" }, "OPTIONS"),
      { env, fetchImpl },
    );
    expect(invalid.status).toBe(403);
    expect(invalid.headers.get("access-control-allow-origin")).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it("risco elétrico explícito nunca aguarda ou transmite ao provedor", async () => {
    const fetchImpl = vi.fn();
    const r = await handleDiagnosis(
      request({ symptom: "Notebook molhou e está com cheiro de queimado" }),
      { env, fetchImpl },
    );
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({
      urgency: "Crítica",
      serviceName: "Conserto de placa",
      aiResponse: GUIDANCE["conserto-placa"].aiResponse,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it.each([
    { ...response, serviceName: "Serviço inexistente" },
    { ...response, aiResponse: "Abra o aparelho" },
    { ...response, cause: "QA-TRANSCRIPT-538" },
    { ...response, extra: "campo proibido" },
    { ...response, urgency: "Inexistente" },
  ])("rejeita saída fora do catálogo/schema: %s", async (value) => {
    const fetchImpl = vi.fn().mockResolvedValue(provider(value));
    const r = await handleDiagnosis(request(), { env, fetchImpl });
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({
      error: "A análise automática está indisponível no momento.",
    });
  });
  it("429 mantém mensagem estática, erro do SDK/provedor nunca é retornado", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const rate = await handleDiagnosis(request(), {
      env,
      fetchImpl: vi
        .fn()
        .mockResolvedValue(new Response("QA-TRANSCRIPT-538", { status: 429 })),
    });
    expect(rate.status).toBe(429);
    expect(await rate.json()).toEqual({
      error: "Muitas consultas agora. Tente novamente em instantes.",
    });
    const failed = await handleDiagnosis(request(), {
      env,
      fetchImpl: vi.fn().mockRejectedValue(new Error("QA-TRANSCRIPT-538")),
    });
    expect(failed.status).toBe(502);
    expect(await failed.text()).not.toContain("QA-TRANSCRIPT");
    expect(errorSpy).not.toHaveBeenCalled();
  });
  it("deadline servidor 1500ms, mesmo com fetch que ignora abort", async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const fetchImpl = vi.fn((_url, init) => {
      signal = init.signal;
      return new Promise<Response>(() => {});
    });
    const p = handleDiagnosis(request(), { env, fetchImpl });
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(1500);
    const r = await p;
    expect(r.status).toBe(504);
    expect(signal?.aborted).toBe(true);
  });
  it("Worker real despacha API sem cair no SSR HTML", async () => {
    vi.stubEnv("DIAGNOSTICO_AI_ENABLED", "false");
    const { default: worker } = await import("../server");
    const res = await worker.fetch(
      request(),
      { DIAGNOSTICO_AI_ENABLED: "false" },
      {},
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error: "Serviço de IA não configurado.",
    });
    expect(res.headers.get("cache-control")).toContain("no-store");
  });
  it("adapter Node req/res responde JSON quando desativado", async () => {
    vi.stubEnv("DIAGNOSTICO_AI_ENABLED", "false");
    const nodeReq = {
      method: "POST",
      url: "/api/diagnostico",
      headers: {
        host: "example.test",
        origin,
        "content-type": "application/json",
      },
      body: { symptom },
    };
    const res = { statusCode: 0, setHeader: vi.fn(), end: vi.fn() };
    await diagnostico(nodeReq as never, res);
    expect(res.statusCode).toBe(503);
    expect(res.setHeader).toHaveBeenCalledWith(
      "cache-control",
      expect.stringContaining("no-store"),
    );
    expect(res.end).toHaveBeenCalledWith(
      JSON.stringify({ error: "Serviço de IA não configurado." }),
    );
  });
  it("adapter Fetch handler retorna resposta sem chave", async () => {
    vi.stubEnv("DIAGNOSTICO_AI_ENABLED", "false");
    expect((await diagnostico(request())).status).toBe(503);
  });
});

describe("Adapter cliente: orçamento rígido e fallback síncrono", () => {
  it("sucesso válido: POST, uma tentativa e sem fallback", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json(response));
    vi.stubGlobal("fetch", fetch);
    const fallback = vi.fn();
    expect(await fetchAIDiagnosis(symptom, fallback)).toEqual(response);
    expect(fallback).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      "/api/diagnostico",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ symptom }),
        cache: "no-store",
        credentials: "omit",
      }),
    );
    expect(fromHybridDiagnosis(response)?.servico).toBe("computador-lento");
  });
  it.each([
    [503, "unconfigured"],
    [429, "rate_limit"],
    [502, "unavailable"],
  ])("status %s → fallback %s", async (status, reason) => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ error: "fixture" }, { status: Number(status) }),
        ),
    );
    const fallback = vi.fn(diagnosticoLocal);
    const result = await fetchAIDiagnosis(symptom, fallback);
    expect(result).toMatchObject({ servico: "computador-lento" });
    expect(fallback).toHaveBeenCalledExactlyOnceWith(symptom, reason);
  });
  it("resposta malformada ou extra nunca chega à UI", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ ...response, extra: "QA-TRANSCRIPT-538" }),
        ),
    );
    const fallback = vi.fn(() => "local");
    expect(await fetchAIDiagnosis(symptom, fallback)).toBe("local");
    expect(fallback).toHaveBeenCalledExactlyOnceWith(symptom, "invalid");
  });
  it.each(["fetch", "json"])(
    "timeout de 1800ms inclui %s, abort e fallback uma vez",
    async (phase) => {
      vi.useFakeTimers();
      let signal: AbortSignal | undefined;
      let finish!: (value: unknown) => void;
      const pending = new Promise((resolve) => {
        finish = resolve;
      });
      const fetch = vi.fn((_url, init) => {
        signal = init.signal;
        return phase === "fetch"
          ? pending
          : Promise.resolve({ ok: true, json: () => pending });
      });
      vi.stubGlobal("fetch", fetch);
      const fallback = vi.fn(() => "local");
      const p = fetchAIDiagnosis(symptom, fallback);
      await vi.advanceTimersByTimeAsync(1799);
      expect(fallback).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(await p).toBe("local");
      expect(signal?.aborted).toBe(true);
      expect(fallback).toHaveBeenCalledExactlyOnceWith(symptom, "timeout");
      finish(phase === "fetch" ? Response.json(response) : response);
      await vi.advanceTimersByTimeAsync(1);
      expect(fallback).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledTimes(1);
    },
  );
  it("falha de rede sem retentativa, callback uma vez", async () => {
    const fetch = vi.fn().mockRejectedValue(new Error("fixture"));
    vi.stubGlobal("fetch", fetch);
    const fallback = vi.fn(() => null);
    expect(await fetchAIDiagnosis(symptom, fallback)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fallback).toHaveBeenCalledExactlyOnceWith(symptom, "unavailable");
  });
});
