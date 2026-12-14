// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

const { detectByIp } = vi.hoisted(() => ({ detectByIp: vi.fn() }));
vi.mock("@/lib/geoContext", () => ({ detectByIp }));

import { GeoAutoDetect } from "./GeoAutoDetect";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe("GeoAutoDetect scheduling", () => {
  it("defers the background GeoIP request until after the initial render", () => {
    vi.useFakeTimers();
    render(<GeoAutoDetect />);

    expect(detectByIp).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(4999); });
    expect(detectByIp).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(detectByIp).toHaveBeenCalledTimes(1);
  });
});
