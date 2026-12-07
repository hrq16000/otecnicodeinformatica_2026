// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NationalSupportJourney } from "./NationalSupportJourney";
import {
  consumeNationalSupportIntent,
  NATIONAL_SUPPORT_PATH,
  nationalLocality,
  syncNationalLocality,
} from "@/lib/funnel/nationalSupport";
import { act } from "@testing-library/react";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  consumeNationalSupportIntent("unused");
});

describe("NationalSupportJourney: consulta e atalhos sem segundo funil", () => {
  it("inicia vazio, distingue consulta local/parceiro e encaminha localidade em memória", () => {
    window.history.replaceState(null, "", NATIONAL_SUPPORT_PATH);
    render(<NationalSupportJourney />);
    const city = screen.getByLabelText("Cidade");
    const uf = screen.getByLabelText("UF");
    const consult = screen.getByRole("button", {
      name: "Consultar atendimento",
    });
    expect(city).toHaveValue("");
    expect(uf).toHaveValue("");
    expect(consult).toBeDisabled();
    fireEvent.change(city, { target: { value: "Curitiba" } });
    expect(consult).toBeDisabled();
    fireEvent.change(uf, { target: { value: "PR" } });
    expect(screen.getByRole("status")).toHaveTextContent("operação própria");
    fireEvent.change(city, { target: { value: "Recife" } });
    fireEvent.change(uf, { target: { value: "PE" } });
    expect(screen.getByRole("status")).toHaveTextContent("técnico parceiro");
    fireEvent.click(screen.getByRole("button", { name: "Wi-Fi" }));
    expect(consumeNationalSupportIntent("oferta_suporte_brasil_wifi")).toEqual({
      shortcut: "wifi",
      locality: { city: "Recife", uf: "PE", label: "Recife, PE" },
    });
    expect(
      consumeNationalSupportIntent("oferta_suporte_brasil_wifi"),
    ).toBeUndefined();
    expect(window.location.search).toBe("");
    expect(sessionStorage.length).toBe(0);
    act(() =>
      syncNationalLocality(nationalLocality({ city: "Natal", uf: "RN" })),
    );
    expect(city).toHaveValue("Natal");
    expect(uf).toHaveValue("RN");
    fireEvent.click(consult);
    expect(
      consumeNationalSupportIntent("oferta_suporte_brasil_consulta")?.locality
        ?.label,
    ).toBe("Natal, RN");
  });
});
