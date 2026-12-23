import { describe, expect, it } from "vitest";
import { commercialConfig } from "@/lib/config/commercial";

describe("política comercial — segurança eletrônica F-S1", () => {
  it("centraliza os 13 valores aprovados", () => {
    const items = commercialConfig.electronicSecurity;

    expect(Object.keys(items)).toHaveLength(13);
    expect(items.cameraWifiInternal).toEqual(
      expect.objectContaining({ id: "camera-wifi-interna", priceValue: 597.99, priceLabel: "R$ 597,99" }),
    );
    expect(items.cameraWifiExternal).toEqual(
      expect.objectContaining({ id: "camera-wifi-externa", priceValue: 797.99, priceLabel: "R$ 797,99" }),
    );
    expect(items.kit2Cameras).toEqual(
      expect.objectContaining({ id: "kit-2-cameras", priceValue: 1297.99, priceLabel: "R$ 1.297,99" }),
    );
    expect(items.kit4CamerasFullHd).toEqual(
      expect.objectContaining({ id: "kit-4-cameras-full-hd", priceValue: 1897.99, priceLabel: "R$ 1.897,99" }),
    );
    expect(items.kit8Cameras).toEqual(
      expect.objectContaining({ id: "kit-8-cameras", priceValue: 3297.99, priceLabel: "R$ 3.297,99" }),
    );
    expect(items.kit16Cameras).toEqual(
      expect.objectContaining({ id: "kit-16-cameras", priceValue: 5997.99, priceLabel: "R$ 5.997,99" }),
    );
    expect(items.cftvDiagnosis).toEqual(
      expect.objectContaining({ id: "diagnostico-cftv", priceValue: 149.99, priceLabel: "R$ 149,99" }),
    );
    expect(items.remoteAccessSetup).toEqual(
      expect.objectContaining({ id: "configuracao-acesso-remoto", priceValue: 149.99, priceLabel: "R$ 149,99" }),
    );
    expect(items.internalCameraInstallation).toEqual(
      expect.objectContaining({ id: "instalacao-camera-interna", priceValue: 199.99, priceLabel: "R$ 199,99" }),
    );
    expect(items.externalCameraInstallation).toEqual(
      expect.objectContaining({ id: "instalacao-camera-externa", priceValue: 299.99, priceLabel: "R$ 299,99" }),
    );
    expect(items.reviewUpTo4Cameras).toEqual(
      expect.objectContaining({ id: "revisao-ate-4-cameras", priceValue: 297.99, priceLabel: "R$ 297,99" }),
    );
    expect(items.reviewUpTo8Cameras).toEqual(
      expect.objectContaining({ id: "revisao-ate-8-cameras", priceValue: 497.99, priceLabel: "R$ 497,99" }),
    );
    expect(items.reviewUpTo16Cameras).toEqual(
      expect.objectContaining({ id: "revisao-ate-16-cameras", priceValue: 897.99, priceLabel: "R$ 897,99" }),
    );
  });

  it("mantém o catálogo protegido contra mutação", () => {
    expect(Object.isFrozen(commercialConfig.electronicSecurity)).toBe(true);
    expect(Object.values(commercialConfig.electronicSecurity).every(Object.isFrozen)).toBe(true);
  });
});
