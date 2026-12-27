import {
  HOME_HERO_MOBILE_MEDIA,
  HOME_PHOTOGRAPHY,
} from "../components/home/homePhotography";

const image = HOME_PHOTOGRAPHY.hero.mobileAvif;
const mobileHeroLink = `<${image}>; rel=preload; as=image; type="image/avif"; media="${HOME_HERO_MOBILE_MEDIA}"; fetchpriority=high`;

/** Advertise the same responsive LCP image before the HTML parser encounters
 * the styles and modulepreloads. Keep the original picture and HTML preload;
 * browsers without HTTP Link support continue to discover it normally.
 * No body buffering, URL parameters, cookies or changes to other routes. */
export function prioritizePublicHomeHero(
  request: Request,
  response: Response,
): Response {
  const url = new URL(request.url);
  if (
    url.pathname !== "/" ||
    request.method !== "GET" ||
    request.headers.has("authorization") ||
    request.headers.has("cookie") ||
    response.status !== 200 ||
    !response.body ||
    !/^text\/html(?:;|$)/i.test(response.headers.get("content-type") ?? "") ||
    response.headers.has("set-cookie") ||
    response.headers.has("content-encoding") ||
    /(?:^|,)\s*(?:private|no-transform)\b/i.test(
      response.headers.get("cache-control") ?? "",
    ) ||
    response.headers.get("link")?.includes(`<${image}>`)
  )
    return response;

  const headers = new Headers(response.headers);
  headers.append("link", mobileHeroLink);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
