import { describe, expect, it, vi } from "vitest";
import { createRetryableLoader } from "./retryable-loader";

describe("initialization recovery", () => {
  it("shares concurrent requests and retries a rejected initialization on the next request", async () => {
    const handler = { fetch: vi.fn() };
    const load = vi.fn<() => Promise<typeof handler>>()
      .mockRejectedValueOnce(new Error("transient initialization"))
      .mockResolvedValueOnce(handler);
    const get = createRetryableLoader(load);
    const a = get();
    const b = get();
    expect(a).toBe(b);
    await expect(Promise.allSettled([a, b])).resolves.toEqual([
      { status: "rejected", reason: expect.any(Error) },
      { status: "rejected", reason: expect.any(Error) },
    ]);
    expect(load).toHaveBeenCalledTimes(1);
    await expect(get()).resolves.toBe(handler);
    await expect(get()).resolves.toBe(handler);
    expect(load).toHaveBeenCalledTimes(2);
  });
  it("handles a synchronous loader throw without retaining failure", async () => {
    const load = vi.fn<() => Promise<number>>().mockImplementationOnce(() => { throw new Error("sync"); }).mockResolvedValueOnce(42);
    const get = createRetryableLoader(load);
    await expect(get()).rejects.toThrow("sync");
    await expect(get()).resolves.toBe(42);
  });
});
