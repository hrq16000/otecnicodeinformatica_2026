// Shared by the root Vite recovery and the optional PROJECTT import.
// Merely registering a capture listener on window cannot preempt an
// earlier listener at that same target in Chromium. Use explicit ownership.
let pendingImports = 0;
export function beginProjecttFunnelPreload() {
  pendingImports += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    pendingImports -= 1;
  };
}

export function isLocallyOwnedProjecttPreloadError(event: Event): boolean {
  if (pendingImports === 0) return false;
  const payload = (event as Event & { payload?: unknown }).payload;
  const message = payload instanceof Error
    ? payload.message
    : typeof payload === "string" ? payload : "";
  return /\/(?:assets\/ProjecttFunnel-[^/\s]+\.js|src\/components\/ProjecttFunnel\.tsx)(?:\?[^\s]*)?(?:$|\s)/.test(message);
}
