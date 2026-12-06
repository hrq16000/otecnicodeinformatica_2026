import { afterEach, expect, it, vi } from "vitest";
import { readOsStream } from "./osStreamTransport";

const origin =
  "https://c--1388dd8a-c086-43a7-9919-08573f7c1e1b-prod.lovable.cloud";
const fakeToken = "synthetic stream token";
afterEach(() => vi.unstubAllGlobals());

it("reads existing SSE frames across chunks without following redirects", async () => {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) {
      for (const fragment of [
        "event: rea",
        "dy\ndata: {}\n\nevent: ping\r\ndata: {}\r\n\r\n",
        "event: update\ndata: {}\n\nevent: bye\ndata: {}\n\n",
      ]) {
        controller.enqueue(encoder.encode(fragment));
      }
      controller.close();
    },
  });
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
    new Response(body, {
      headers: { "Content-Type": "text/event-stream; charset=utf-8" },
    }),
  );
  vi.stubGlobal("fetch", fetcher);
  const onEvent = vi.fn();
  await readOsStream(origin, fakeToken, new AbortController().signal, onEvent);
  expect(onEvent.mock.calls).toEqual([
    ["ready"],
    ["ping"],
    ["update"],
    ["bye"],
  ]);
  const [url, init] = fetcher.mock.calls[0];
  expect(String(url)).toBe(
    origin + "/functions/v1/os-stream?t=synthetic+stream+token",
  );
  expect(init).toEqual(
    expect.objectContaining({ redirect: "error", credentials: "omit" }),
  );
});

it("rejects alternate origins or redirected responses without emitting stream events", async () => {
  const fetcher = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetcher);
  const onEvent = vi.fn();
  const signal = new AbortController().signal;
  await expect(
    readOsStream("https://other.lovable.cloud", fakeToken, signal, onEvent),
  ).rejects.toThrow("SUPABASE_PROJECT_MISMATCH");
  expect(fetcher).not.toHaveBeenCalled();
  fetcher.mockResolvedValueOnce(new Response(null, { status: 307 }));
  await expect(
    readOsStream(origin, fakeToken, signal, onEvent),
  ).rejects.toThrow("OS_STREAM_UNAVAILABLE");
  expect(onEvent).not.toHaveBeenCalled();
});
