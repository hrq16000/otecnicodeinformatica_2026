import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ consultar: vi.fn(), find: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.consultar }));
vi.mock("@/lib/os/os.functions", () => ({ consultarOsPorProtocolo: vi.fn() }));
vi.mock("@/lib/osRegistry", () => ({
  normalizeOsNumero: (value: string) => value.trim(),
  isValidOsNumero: (value: string) => /^OS-OTI-\d{8}-\d{4}$/.test(value),
  findOsRecord: mocks.find,
}));
import { ConsultaOsPorCodigo } from "./ConsultaOsPorCodigo";

const code = "OS-OTI-20261204-0001";
beforeEach(() => {
  mocks.consultar.mockReset();
  mocks.find.mockReset();
});
afterEach(cleanup);

describe("consulta por protocolo (sem rede)", () => {
  it("não fica carregando nem publica resultado obsoleto após código inválido", async () => {
    let release!: (value: unknown) => void;
    mocks.consultar.mockReturnValue(new Promise((resolve) => { release = resolve; }));
    render(<ConsultaOsPorCodigo />);
    const input = screen.getByLabelText("Código único da O.S");
    fireEvent.change(input, { target: { value: code } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    expect(screen.getByRole("button", { name: "Consultando…" })).toBeTruthy();
    fireEvent.change(input, { target: { value: "inválido" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText(/Código fora do formato/)).toBeTruthy();
    expect((screen.getByRole("button", { name: "Consultar" }) as HTMLButtonElement).disabled).toBe(false);
    await act(async () => { release({ encontrada: true, os: { protocolo: code, status: "recebida" } }); });
    expect(screen.queryByTestId("os-status-resultado")).toBeNull();
  });

  it("não apresenta um rascunho neste navegador como OS recebida", async () => {
    mocks.consultar.mockResolvedValue({ encontrada: false, motivo: "nao-encontrada" });
    mocks.find.mockReturnValue({ protocolo: code, criadoEm: 1767225600000, servico: "Notebook QA" });
    render(<ConsultaOsPorCodigo />);
    fireEvent.change(screen.getByLabelText("Código único da O.S"), { target: { value: code } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar" }));
    const result = await screen.findByTestId("os-status-resultado");
    expect(result.getAttribute("data-status")).toBe("rascunho-local");
    expect(screen.getByText("Registro local — confirmação pendente")).toBeTruthy();
    expect(screen.getByText("A confirmar pelo atendimento")).toBeTruthy();
    expect(result.querySelector("ol")).toBeNull();
  });
});
