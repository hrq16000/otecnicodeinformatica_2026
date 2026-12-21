// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { LocalidadeInput } from "./LocalidadeInput";

const { lookup, geo, detect, context } = vi.hoisted(() => ({
  lookup: vi.fn(),
  geo: vi.fn(),
  detect: vi.fn(),
  context: { source: null as "ip" | "manual" | null, suggestion: "" },
}));
vi.mock("@/lib/cepLookup", async importOriginal => ({
  ...(await importOriginal<typeof import("@/lib/cepLookup")>()),
  lookupCep: lookup,
}));
vi.mock("@/lib/geoContext", async importOriginal => ({
  ...(await importOriginal<typeof import("@/lib/geoContext")>()),
  setGeoFromUser: geo,
  detectByIp: detect,
  getGeoContext: () => context.source
    ? { city: "Curitiba", region: "Paraná", uf: "PR", source: context.source, at: 0 }
    : null,
  geoSuggestion: () => context.suggestion || null,
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  context.source = null;
  context.suggestion = "";
});

function Fixture({ initialValue = "" }: { initialValue?: string }) {
  const [value, setValue] = useState(initialValue);
  return <><label htmlFor="localidade">Bairro e cidade</label><LocalidadeInput id="localidade" value={value} onChange={setValue} /></>;
}

describe("R3 locality continuity", () => {
  it("starts a silent IP lookup when the locality field opens without an existing context", () => {
    render(<Fixture />);
    expect(detect).toHaveBeenCalledTimes(1);
  });


  it("does not overwrite a manual choice or geo context with a late CEP response", async () => {
    let resolve!: (value: { city: string; region: string; cep: string }) => void;
    lookup.mockReturnValueOnce(new Promise(r => { resolve = r; }));
    render(<Fixture />);
    fireEvent.change(screen.getByLabelText(/prefere pelo cep/i), { target: { value: "00000000" } });
    fireEvent.change(screen.getByLabelText("Bairro e cidade"), { target: { value: "Batel, Curitiba" } });
    fireEvent.blur(screen.getByLabelText("Bairro e cidade"));
    resolve({ city: "Outra cidade", region: "PR", cep: "00000-000" });
    await waitFor(() => expect(screen.getByLabelText("Bairro e cidade")).toHaveValue("Batel, Curitiba"));
    expect(geo).not.toHaveBeenCalledWith(expect.objectContaining({ city: "Outra cidade" }));
  });

  it("keeps an IP-suggested pair approximate instead of promoting it on blur", () => {
    context.source = "ip";
    context.suggestion = "Curitiba/PR";
    render(<Fixture initialValue="Curitiba/PR" />);
    fireEvent.blur(screen.getByLabelText("Bairro e cidade"));
    expect(geo).not.toHaveBeenCalled();
    expect(screen.getByText(/Região aproximada detectada automaticamente/)).toBeVisible();
  });

  it("promotes a locality only after the visitor edits the field", () => {
    render(<Fixture />);
    const field = screen.getByLabelText("Bairro e cidade");
    fireEvent.change(field, { target: { value: "Batel, Curitiba" } });
    fireEvent.blur(field);
    expect(geo).toHaveBeenCalledWith(expect.objectContaining({ city: "Curitiba" }));
  });

  it("keeps manual input available after an unknown CEP", async () => {
    lookup.mockResolvedValueOnce(null);
    render(<Fixture />);
    fireEvent.change(screen.getByLabelText(/prefere pelo cep/i), { target: { value: "00000000" } });
    expect(await screen.findByText(/CEP não encontrado/)).toBeVisible();
    fireEvent.change(screen.getByLabelText("Bairro e cidade"), { target: { value: "Curitiba" } });
    expect(screen.getByLabelText("Bairro e cidade")).toHaveValue("Curitiba");
  });
});
