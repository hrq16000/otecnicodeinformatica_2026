import { describe, expect, it } from "vitest";
import { parseIpGeoResponse } from "./geoContext";

describe("OTI coarse GeoIP locality", () => {
  it("accepts a Brazilian city and its canonical UF from one IP response", () => {
    expect(parseIpGeoResponse({
      success: true,
      country_code: "BR",
      city: "São José dos Pinhais",
      region: "Paraná",
      region_code: "PR",
    }, 123)).toEqual({
      city: "São José dos Pinhais",
      region: "Paraná",
      uf: "PR",
      source: "ip",
      at: 123,
    });
  });

  it("rejects foreign, incomplete and invalid city/UF results", () => {
    expect(parseIpGeoResponse({
      success: true, country_code: "US", city: "Los Angeles", region_code: "CA",
    })).toBeNull();
    expect(parseIpGeoResponse({
      success: true, country_code: "BR", city: "Curitiba", region_code: "XX",
    })).toBeNull();
    expect(parseIpGeoResponse({
      success: false, country_code: "BR", city: "Curitiba", region_code: "PR",
    })).toBeNull();
    expect(parseIpGeoResponse({
      success: true, country_code: "BR", city: "<script>", region_code: "PR",
    })).toBeNull();
  });
});
