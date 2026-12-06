import { validatePublicOrigin } from "../../config/public-backend.mjs";

type OsStreamEvent = "ready" | "ping" | "update" | "bye";

/** Existing SSE protocol; do not forward a signed stream token through redirects. */
export async function readOsStream(
  rawOrigin: string,
  token: string,
  signal: AbortSignal,
  onEvent: (event: OsStreamEvent) => void,
) {
  const origin = validatePublicOrigin(rawOrigin);
  const url = new URL("/functions/v1/os-stream", origin);
  url.searchParams.set("t", token);
  const response = await fetch(url, {
    headers: { Accept: "text/event-stream" },
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
    signal,
  });
  if (
    response.redirected ||
    !response.ok ||
    !response.body ||
    !response.headers
      .get("Content-Type")
      ?.toLowerCase()
      .startsWith("text/event-stream")
  )
    throw new Error("OS_STREAM_UNAVAILABLE");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  let event = "";
  let hasData = false;
  try {
    while (!signal.aborted) {
      const { value, done } = await reader.read();
      if (done) return;
      pending += decoder.decode(value, { stream: true });
      // Frames from the managed endpoint are tiny; fail closed on a malformed stream.
      if (pending.length > 64 * 1024)
        throw new Error("OS_STREAM_FRAME_INVALID");
      let newline: number;
      while (!signal.aborted && (newline = pending.indexOf("\n")) !== -1) {
        const line = pending.slice(0, newline).replace(/\r$/, "");
        pending = pending.slice(newline + 1);
        if (line === "") {
          if (
            hasData &&
            (event === "ready" ||
              event === "ping" ||
              event === "update" ||
              event === "bye")
          ) {
            onEvent(event);
            if (event === "bye") return;
          }
          event = "";
          hasData = false;
        } else if (line.startsWith("event:")) {
          event = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          hasData = true;
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
