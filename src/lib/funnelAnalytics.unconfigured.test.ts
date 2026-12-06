// @vitest-environment jsdom
import { expect, it, vi } from "vitest";

const { from } = vi.hoisted(() => ({
  from: vi.fn(() => {
    throw new Error("VITE_SUPABASE_URL_MISSING");
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from } }));
import { registrarPageView } from "./funnelAnalytics";

it("does not let unavailable optional telemetry interrupt local page events", () => {
  sessionStorage.setItem("attribution_v1", JSON.stringify({ channel: "seo", source: "google.com", landing_page: "/" }));
  expect(() => registrarPageView()).not.toThrow();
  expect(from).toHaveBeenCalledWith("click_events");
});
