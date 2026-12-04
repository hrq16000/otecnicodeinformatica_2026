// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  HomeEliteEquipment,
  HomeElitePricing,
  HomeEliteLogistics,
  HomeEliteTopbar,
  HomeEliteBusiness,
} from "./HomeEliteSections";
import { commercialConfig } from "@/lib/config/commercial";
import { GARANTIA } from "@/lib/politicaComercial";

afterEach(cleanup);
describe("Home Elite: contratos comerciais", () => {
  it("expõe as modalidades oficiais e o contrato do funil em todos os novos CTAs", () => {
    const { container } = render(
      <>
        <HomeEliteTopbar />
        <HomeElitePricing />
        <HomeEliteLogistics />
        <HomeEliteBusiness />
      </>,
    );
    const pricing = screen.getByRole("region", {
      name: "Saiba o valor de entrada antes de solicitar.",
    });
    expect(
      within(pricing).getAllByText(commercialConfig.remoteSupport.priceLabel, {
        exact: true,
      }).length,
    ).toBeGreaterThan(0);
    expect(pricing.textContent).toContain(
      commercialConfig.collection.minimumLabel,
    );
    expect(pricing.textContent).toContain(
      commercialConfig.remoteSupport.billingRule,
    );
    expect(container.textContent).toContain(GARANTIA.servicoLabel);
    const ctas = container.querySelectorAll("a.elite-cta");
    expect(ctas.length).toBe(6);
    for (const cta of ctas) {
      expect(cta.getAttribute("data-wa-funnel")).toBe("required");
      expect(cta.getAttribute("data-cta-location")).toMatch(/^home_elite_/);
      expect(cta.getAttribute("data-wa-message")).toBeTruthy();
    }
  });

  it("preserva seis categorias com links explícitos", () => {
    render(<HomeEliteEquipment />);
    const region = screen.getByRole("region");
    expect(within(region).getAllByRole("listitem")).toHaveLength(6);
    expect(within(region).getAllByRole("link")).toHaveLength(6);
  });
});
