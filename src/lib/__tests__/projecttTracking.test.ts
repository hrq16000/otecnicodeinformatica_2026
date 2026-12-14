import { describe, expect, it } from "vitest";
import { routeFamilyFromPath } from "@/lib/analyticsContract";
import { cityFromPath, routeTypeFromPath, serviceSlugFromPath } from "@/lib/trackingTaxonomy";

describe("PROJECTT security campaign attribution", () => {
  it("classifies the campaign as a commercial service route", () => {
    expect(routeFamilyFromPath("/seguranca-eletronica")).toBe("service");
    expect(routeTypeFromPath("/seguranca-eletronica")).toBe("servico");
    expect(serviceSlugFromPath("/seguranca-eletronica")).toBe("seguranca_eletronica");
  });
  it("does not infer a city from the campaign route", () => {
    expect(cityFromPath("/seguranca-eletronica")).toBe("nao_definida");
  });
});
