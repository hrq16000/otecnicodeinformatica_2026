import { describe, expect, it } from "vitest";
import { geoSuggestion, matchIpMunicipalityToIbge, parseIpGeoResponse, setGeoFromUser } from "./geoContext";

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



  it("suggests city and UF together instead of a city-only value", () => {
    setGeoFromUser({ city: "Curitiba", uf: "PR", region: "Paraná", source: "manual" });
    expect(geoSuggestion()).toBe("Curitiba/PR");
  });

  it("confirms the same municipality/UF pair against the official IBGE list", () => {
    const ibge = [
      { id: 4106902, nome: "Curitiba", microrregiao: { mesorregiao: { UF: { sigla: "PR" } } } },
      { id: 1721000, nome: "Palmas", microrregiao: { mesorregiao: { UF: { sigla: "TO" } } } },
    ];
    expect(matchIpMunicipalityToIbge("Curitiba", "PR", ibge))
      .toEqual({ id: 4106902, city: "Curitiba", uf: "PR" });
    expect(matchIpMunicipalityToIbge("Curitiba", "SP", ibge)).toBeNull();
    expect(matchIpMunicipalityToIbge("Palmas", "RS", ibge)).toBeNull();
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
