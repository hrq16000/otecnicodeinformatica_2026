// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const read = vi.hoisted(() => vi.fn());
vi.mock("./osStreamTransport", () => ({ readOsStream: read }));
import { useOsLiveUpdates } from "./useOsLiveUpdates";

const origin =
  "https://c--1388dd8a-c086-43a7-9919-08573f7c1e1b-prod.lovable.cloud";
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  vi.stubEnv("VITE_SUPABASE_URL", origin);
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_fixture");
  vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
  read.mockImplementation(() => new Promise(() => {}));
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("preserves the existing live stream and fallback to polling after close", () => {
  const onUpdate = vi.fn();
  const { result } = renderHook(() =>
    useOsLiveUpdates({
      streamToken: "synthetic-token",
      ativo: true,
      onUpdate,
    }),
  );
  expect(read).toHaveBeenCalledWith(
    origin,
    "synthetic-token",
    expect.anything(),
    expect.any(Function),
  );
  const onEvent = read.mock.calls[0][3];
  act(() => onEvent("ready"));
  expect(result.current).toBe("sse");
  act(() => onEvent("update"));
  expect(onUpdate).toHaveBeenCalledTimes(1);
  act(() => onEvent("bye"));
  expect(result.current).toBe("polling");
  expect(read.mock.calls[0][2].aborted).toBe(true);
  act(() => vi.advanceTimersByTime(45_000));
  expect(onUpdate).toHaveBeenCalledTimes(2);
});
it("never opens a connection for a mismatched or missing public configuration", () => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://c--other-prod.lovable.cloud");
  const { result } = renderHook(() =>
    useOsLiveUpdates({
      streamToken: "synthetic-token",
      ativo: true,
      onUpdate: vi.fn(),
    }),
  );
  expect(read).not.toHaveBeenCalled();
  expect(result.current).toBe("polling");
});
