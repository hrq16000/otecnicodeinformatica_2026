/**
 * Compress only the public, anonymous Home document. Keep the SSR stream,
 * status and SEO headers; never transform error, authenticated, query-driven,
 * already encoded or explicitly non-transformable responses.
 */
export function compressPublicHomeResponse(request: Request, response: Response): Response {
  const url = new URL(request.url);
  if (
    url.pathname !== "/" ||
    url.search ||
    request.method !== "GET" ||
    request.headers.has("cookie") ||
    request.headers.has("authorization") ||
    response.status !== 200 ||
    !response.body ||
    !/^text\/html(?:;|$)/i.test(response.headers.get("content-type") ?? "") ||
    response.headers.has("set-cookie") ||
    response.headers.has("content-encoding") ||
    /(?:^|,)\s*(?:private|no-transform)\b/i.test(response.headers.get("cache-control") ?? "") ||
    typeof CompressionStream === "undefined"
  ) return response;

  // Do not inflect an identity response for clients that reject gzip. Negotiate
  // an explicit encoding only (no wildcard or invalid quality values).
  const encodings = (request.headers.get("accept-encoding") ?? "").split(",");
  const gzip = encodings.filter((entry) => /^\s*gzip\s*(?:;|$)/i.test(entry));
  const match = gzip.length === 1
    ? /^\s*gzip(?:\s*;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?\s*$/i.exec(gzip[0])
    : null;
  const acceptsGzip = match !== null && (match[1] === undefined || Number(match[1]) > 0);

  const headers = new Headers(response.headers);
  const vary = (headers.get("vary") ?? "").split(",").map((entry) => entry.trim().toLowerCase());
  if (!vary.includes("*") && !vary.includes("accept-encoding")) headers.append("vary", "Accept-Encoding");

  if (!acceptsGzip) return new Response(response.body, {
    status: response.status, statusText: response.statusText, headers,
  });

  headers.set("content-encoding", "gzip");
  for (const name of ["content-length", "etag", "content-md5", "digest", "content-digest", "repr-digest"]) {
    headers.delete(name);
  }
  // Workers must not encode our already-compressed stream a second time.
  // Other Fetch runtimes ignore this Workers-specific ResponseInit extension.
  const init: ResponseInit & { encodeBody: "manual" } = {
    status: response.status, statusText: response.statusText, headers, encodeBody: "manual",
  };
  return new Response(response.body.pipeThrough(new CompressionStream("gzip")), init);
}
