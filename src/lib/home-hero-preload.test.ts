import { describe, expect, it } from "vitest";
import { gunzipSync } from "node:zlib";
import { prioritizePublicHomeHero } from "./home-hero-preload";
import { compressPublicHomeResponse } from "./home-response-compression";
import {
  HOME_HERO_MOBILE_MEDIA,
  HOME_PHOTOGRAPHY,
} from "../components/home/homePhotography";

const html = "<!doctype html><html><h1>Home</h1></html>";
const request = (path = "/", headers: HeadersInit = {}, method = "GET") =>
  new Request("https://otecnicodeinformatica.com.br" + path, {
    headers,
    method,
  });
const document = (headers: HeadersInit = {}, status = 200) =>
  new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", ...headers },
  });

const image = HOME_PHOTOGRAPHY.hero.mobileAvif;

describe("HTTP Link para a imagem LCP responsiva da Home", () => {
  it.each(["/", "/?utm_source=qa&utm_medium=cpc"])(
    "antecipa o mesmo AVIF sem alterar conteúdo ou headers em %s",
    async (path) => {
      const result = prioritizePublicHomeHero(
        request(path),
        document({
          link: '</canonical>; rel="canonical"',
          "x-robots-tag": "index, follow",
          etag: '"original"',
        }),
      );
      const link = result.headers.get("link") ?? "";
      expect(link).toContain('</canonical>; rel="canonical"');
      expect(link).toContain(
        `<${image}>; rel=preload; as=image; type="image/avif"; media="${HOME_HERO_MOBILE_MEDIA}"; fetchpriority=high`,
      );
      expect(link.match(/rel=preload/g)).toHaveLength(1);
      expect(result.headers.get("x-robots-tag")).toBe("index, follow");
      expect(result.headers.get("etag")).toBe('"original"');
      expect(await result.text()).toBe(html);
    },
  );

  it("mantém o Link quando a resposta é comprimida", async () => {
    const req = request("/", { "accept-encoding": "gzip" });
    const result = compressPublicHomeResponse(
      req,
      prioritizePublicHomeHero(req, document()),
    );
    expect(result.headers.get("link")).toContain(`<${image}>`);
    expect(result.headers.get("content-encoding")).toBe("gzip");
    expect(gunzipSync(Buffer.from(await result.arrayBuffer())).toString()).toBe(
      html,
    );
  });

  it("não duplica recursos ou modifica respostas privadas, erros e não-Home", () => {
    const examples = [
      [request("/lp4"), document()],
      [request("/", {}, "HEAD"), document()],
      [request("/", { authorization: "Bearer test" }), document()],
      [request("/", { cookie: "test=1" }), document()],
      [request(), document({}, 404)],
      [request(), document({}, 500)],
      [request(), document({ "cache-control": "private, no-store" })],
      [request(), document({ "cache-control": "no-transform" })],
      [request(), document({ "set-cookie": "test=1" })],
      [request(), document({ "content-encoding": "br" })],
      [request(), document({ "content-type": "application/json" })],
      [request(), document({ link: `<${image}>; rel=preload; as=image` })],
    ] as const;
    for (const [req, res] of examples)
      expect(prioritizePublicHomeHero(req, res)).toBe(res);
  });
});
