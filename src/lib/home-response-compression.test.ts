import { describe, expect, it } from "vitest";
import { gunzipSync } from "node:zlib";
import { compressPublicHomeResponse } from "./home-response-compression";

const html = "<!doctype html><html><h1>Qual problema de tecnologia precisamos resolver hoje?</h1>" + "Conteúdo técnico público. ".repeat(500) + "</html>";
const request = (headers: HeadersInit = {}, path = "/", method = "GET") =>
  new Request("https://otecnicodeinformatica.com.br" + path, { headers, method });
const document = (headers: HeadersInit = {}, status = 200) =>
  new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", ...headers } });

describe("compressão negociada da Home pública", () => {
  it.each(["gzip", "br, gzip", "gzip;q=0.5", "gzip;q=1.000"])("entrega gzip íntegro para %s", async (acceptEncoding) => {
    const result = compressPublicHomeResponse(request({ "accept-encoding": acceptEncoding }), document({
      "content-length": String(Buffer.byteLength(html)), etag: '"original"', vary: "Origin", "x-robots-tag": "index, follow",
    }));
    expect(result.status).toBe(200);
    expect(result.headers.get("content-encoding")).toBe("gzip");
    expect(result.headers.get("vary")).toBe("Origin, Accept-Encoding");
    expect(result.headers.get("content-length")).toBeNull();
    expect(result.headers.get("etag")).toBeNull();
    expect(result.headers.get("x-robots-tag")).toBe("index, follow");
    const compressed = Buffer.from(await result.arrayBuffer());
    expect(compressed.length).toBeLessThan(Buffer.byteLength(html) / 2);
    expect(gunzipSync(compressed).toString("utf8")).toBe(html);
  });

  it.each(["", "br", "gzip;q=0", "gzip;q=0.000", "gzip;q=invalid", "gzip;q=0.1234", "gzip;q=0, gzip", "*"])("preserva identidade para %s", async (acceptEncoding) => {
    const result = compressPublicHomeResponse(request({ "accept-encoding": acceptEncoding }), document());
    expect(result.headers.get("content-encoding")).toBeNull();
    expect(result.headers.get("vary")).toBe("Accept-Encoding");
    expect(await result.text()).toBe(html);
  });

  it("não modifica recuperação, páginas congeladas, parâmetros, autenticação ou cabeçalhos de exclusão", () => {
    const tests = [
      [request({ "accept-encoding": "gzip" }, "/lp4"), document()],
      [request({ "accept-encoding": "gzip" }, "/lp5"), document()],
      [request({ "accept-encoding": "gzip" }, "/?utm_source=teste"), document()],
      [request({ "accept-encoding": "gzip" }, "/", "HEAD"), document()],
      [request({ "accept-encoding": "gzip", cookie: "teste=1" }), document()],
      [request({ "accept-encoding": "gzip", authorization: "Bearer test" }), document()],
      [request({ "accept-encoding": "gzip" }), document({}, 500)],
      [request({ "accept-encoding": "gzip" }), document({}, 404)],
      [request({ "accept-encoding": "gzip" }), document({ "content-encoding": "br" })],
      [request({ "accept-encoding": "gzip" }), document({ "cache-control": "no-transform" })],
      [request({ "accept-encoding": "gzip" }), document({ "cache-control": "private" })],
      [request({ "accept-encoding": "gzip" }), document({ "set-cookie": "teste=1" })],
    ] as const;
    for (const [req, res] of tests) expect(compressPublicHomeResponse(req, res)).toBe(res);
  });
});
