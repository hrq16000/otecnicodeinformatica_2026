// The route owns only its optional funnel chunk. Do not prevent the event:
// Vite must reject the import promise so the caller can recover locally.
export function claimProjecttFunnelPreloadError(event: Event) {
  const payload = (event as Event & { payload?: unknown }).payload;
  const message = payload instanceof Error
    ? payload.message
    : typeof payload === "string" ? payload : "";
  if (/\/(?:assets\/ProjecttFunnel-[^/\s]+\.js|src\/components\/ProjecttFunnel\.tsx)(?:\?[^\s]*)?(?:$|\s)/.test(message)) {
    event.stopImmediatePropagation();
  }
}
