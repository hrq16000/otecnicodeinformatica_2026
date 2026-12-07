import { describe, expect, it, vi } from "vitest";
import { loadDiagnostico360Editor } from "./helpers/diagnostico360-editor";

const api = loadDiagnostico360Editor();
const report = { version: "2.0.0", sections: {} };
const checksum =
  "67941054fa907609c32a462817406f4d8dbbd2f2e28b3623e793a9f928633d46";
const online = {
  location: { protocol: "https:", pathname: "/diagnostico360/v2/laudo.html" },
  navigator: { onLine: true },
  performance,
};

describe("Diagnóstico online R7", () => {
  it("executa amostra real de memória, limpa dado sintético e distingue superfícies ausentes", () => {
    const saved = new Map<string, string>([["preexistente", "preservado"]]);
    const value = api.collectBrowserDiagnostics({
      navigator: { hardwareConcurrency: 8, deviceMemory: 4, onLine: false },
      document: { createElement: () => ({ getContext: () => null }) },
      sessionStorage: {
        getItem: (k: string) => saved.get(k) ?? null,
        setItem: (k: string, v: string) => saved.set(k, v),
        removeItem: (k: string) => saved.delete(k),
      },
    });
    expect(value).toMatchObject({
      memory: "passed",
      canvas: "unavailable",
      webgl: "unavailable",
      storage: "passed",
      threads: 8,
      ramGiB: 4,
      online: false,
    });
    expect([...saved]).toEqual([["preexistente", "preservado"]]);
    expect(
      api.normalizeBrowserDiagnostics({
        version: 1,
        local: value,
        portal: null,
      }),
    ).not.toBeNull();
  });
  it("não converte bloqueio de API, valores inválidos ou pixel divergente em sucesso", () => {
    const value = api.collectBrowserDiagnostics({
      navigator: { hardwareConcurrency: 0, deviceMemory: Infinity },
      document: {
        createElement: () => ({
          getContext: (type: string) =>
            type === "2d"
              ? {
                  fillRect() {},
                  getImageData: () => ({ data: [0, 0, 0, 255] }),
                }
              : null,
        }),
      },
      get sessionStorage() {
        throw new Error("negado");
      },
    });
    expect(value).toMatchObject({
      canvas: "failed",
      webgl: "unavailable",
      storage: "unavailable",
      threads: null,
      ramGiB: null,
      online: null,
    });
  });
  it("mede uma resposta válida com GET restrito, sem cookies nem corpo", async () => {
    const fetcher = vi.fn(
      async (_path: string, _init: RequestInit) =>
        new Response(checksum + "\n"),
    );
    const result = await api.measurePortalResponse({
      ...online,
      fetch: fetcher,
    });
    expect(result.status).toBe("passed");
    expect(result.ms).toBeGreaterThanOrEqual(0);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(
      "/diagnostico360/v2/OTI-Diagnostico360-R2.1-portatil.zip.sha256",
      expect.objectContaining({
        method: "GET",
        credentials: "omit",
        cache: "no-store",
        mode: "same-origin",
        redirect: "error",
        referrerPolicy: "no-referrer",
      }),
    );
    expect(fetcher.mock.calls[0]?.[1]).not.toHaveProperty("body");
  });
  it("recusa fallback HTML, erro HTTP e corpo excessivo; offline não inicia requisição", async () => {
    for (const response of [
      new Response("<html>fallback</html>"),
      new Response("indisponível", { status: 503 }),
      new Response("x".repeat(129)),
    ]) {
      expect(
        await api.measurePortalResponse({
          ...online,
          fetch: async () => response,
        }),
      ).toMatchObject({ status: "failed", ms: null });
    }
    const fetcher = vi.fn();
    expect(
      await api.measurePortalResponse({
        ...online,
        navigator: { onLine: false },
        fetch: fetcher,
      }),
    ).toMatchObject({ status: "unavailable", ms: null });
    expect(
      await api.measurePortalResponse({
        ...online,
        location: { protocol: "file:", pathname: "/laudo.html" },
        fetch: fetcher,
      }),
    ).toMatchObject({ status: "unavailable", ms: null });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("valida a estrutura exportada e rejeita evidência malformada sem aceitar estados inventados", () => {
    const local = api.collectBrowserDiagnostics({});
    const data = {
      version: 1,
      local,
      portal: { at: local.at, status: "passed", ms: 24 },
    };
    expect(
      JSON.parse(api.serializeReport({ ...report, browserDiagnostics: data }))
        .browserDiagnostics,
    ).toEqual(data);
    for (const invalid of [
      { ...data, version: 2 },
      { ...data, local: { ...local, memory: "healthy" } },
      { ...data, local: { ...local, at: "2026-99-99" } },
      { ...data, portal: { ...data.portal, ms: -1 } },
      { ...data, portal: { ...data.portal, status: "failed", ms: 12 } },
      { ...data, portal: { ...data.portal, url: "secret" } },
    ]) {
      expect(() =>
        api.validateReport({ ...report, browserDiagnostics: invalid }),
      ).toThrow("Verificações do navegador");
    }
  });
});
