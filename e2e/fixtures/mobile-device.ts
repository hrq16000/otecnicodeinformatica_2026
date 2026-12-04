import { devices } from "@playwright/test";

// Keep the original 390px mobile layout while using the engine of the CI shard.
// Firefox cannot emulate isMobile; exercise the same narrow viewport without it.
const browser = process.env.PW_BROWSER || "chromium";
const { viewport, screen } = devices["iPhone 13"];

export const mobileDevice =
  browser === "webkit"
    ? devices["iPhone 13"]
    : browser === "firefox"
      ? { ...devices["Desktop Firefox"], viewport, screen }
      : { ...devices["Pixel 7"], viewport, screen };
