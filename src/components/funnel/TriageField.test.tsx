// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { TriageField } from "./TriageField";

const { geoSuggestion, subscribeGeo } = vi.hoisted(() => ({
  geoSuggestion: vi.fn(),
  subscribeGeo: vi.fn(),
}));

vi.mock("@/lib/geoContext", async importOriginal => ({
  ...(await importOriginal<typeof import("@/lib/geoContext")>()),
  geoSuggestion,
  subscribeGeo,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("TriageField locality suggestion provenance", () => {
  it("routes automatic GeoIP prefill through onSuggestion, not explicit onChange", () => {
    geoSuggestion.mockReturnValue("Curitiba/PR");
    subscribeGeo.mockReturnValue(() => undefined);
    const onChange = vi.fn();
    const onSuggestion = vi.fn();

    render(
      <TriageField
        field={{
          id: "bairro",
          label: "Bairro e cidade",
          type: "text",
          required: true,
          placeholder: "Ex.: Curitiba/PR",
        }}
        value=""
        onChange={onChange}
        onSuggestion={onSuggestion}
      />,
    );

    expect(onSuggestion).toHaveBeenCalledWith("Curitiba/PR");
    expect(onChange).not.toHaveBeenCalled();
  });
});
