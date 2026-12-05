import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  invoke: vi.fn(),
  live: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/router-compat", () => ({ Link: ({ children }: { children: ReactNode }) => <span>{children}</span> }));
vi.mock("@/hooks/useOsLiveUpdates", () => ({
  useOsLiveUpdates: (config: unknown) => { mocks.live(config); return "polling"; },
}));
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));
vi.mock("@/lib/funnelAnalytics", () => ({ track: vi.fn(), trackWaClick: vi.fn() }));
vi.mock("@/lib/osPdf", () => ({ baixarPdfOs: vi.fn() }));
vi.mock("@/lib/siteConfig", () => ({ whatsappLink: () => "/contato" }));
import { ConsultaOsPorCelular } from "./ConsultaOsPorCelular";

const response = (protocolo: string) => ({
  data: {
    ordens: [{
      protocolo, status: "Em andamento", fotos: [], etapas: [],
      created_at: "2026-12-04T12:00:00Z", updated_at: "2026-12-04T12:00:00Z",
    }],
    verificado: true,
    streamToken: "synthetic-stream-token",
  },
  error: null,
});
const phone = () => screen.getByLabelText("Celular com DDD");
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Consultar minhas OS" }));
beforeEach(() => {
  mocks.invoke.mockReset();
  mocks.live.mockReset();
});
afterEach(cleanup);

describe("consulta por celular — isolamento do contexto local", () => {
  it("não reapresenta resultado atrasado após revogação do consentimento", async () => {
    let resolve!: (value: unknown) => void;
    mocks.invoke.mockReturnValue(new Promise((done) => { resolve = done; }));
    render(<ConsultaOsPorCelular />);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.change(phone(), { target: { value: "41990000000" } });
    submit();
    expect(mocks.invoke).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("checkbox"));
    await act(async () => { resolve(response("OS-QA-SINTETICA")); });
    expect(screen.queryByText("OS-QA-SINTETICA")).toBeNull();
    const live = mocks.live.mock.calls.at(-1)?.[0] as { ativo: boolean; onUpdate: () => void };
    expect(live.ativo).toBe(false);
    act(() => live.onUpdate());
    expect(mocks.invoke).toHaveBeenCalledOnce();
  });

  it("descarta leitura de outro celular e não reaproveita o stream antigo", async () => {
    let resolve!: (value: unknown) => void;
    mocks.invoke.mockReturnValueOnce(new Promise((done) => { resolve = done; }))
      .mockResolvedValueOnce(response("OS-QA-NOVA"));
    render(<ConsultaOsPorCelular />);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.change(phone(), { target: { value: "41990000000" } });
    submit();
    fireEvent.change(phone(), { target: { value: "41990000001" } });
    submit();
    await screen.findByText("OS-QA-NOVA");
    await act(async () => { resolve(response("OS-QA-ANTIGA")); });
    expect(screen.queryByText("OS-QA-ANTIGA")).toBeNull();
    expect(screen.getByText("OS-QA-NOVA")).toBeTruthy();
    expect(mocks.invoke.mock.calls[1][1].body.sessionToken).toBeNull();
  });
});

it("solicita confirmação sem revelar existência, detalhes ou stream antes do código", async () => {
  mocks.invoke.mockResolvedValueOnce({ ...response("OS-NAO-AUTORIZADA"), data: { ...response("OS-NAO-AUTORIZADA").data, verificado: false } })
    .mockResolvedValueOnce({ data: { ok: true }, error: null });
  render(<ConsultaOsPorCelular />);
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.change(phone(), { target: { value: "41990000000" } });
  submit();
  const request = await screen.findByRole("button", { name: "Solicitar código no WhatsApp" });
  expect(screen.queryByText("OS-NAO-AUTORIZADA")).toBeNull();
  expect(screen.queryByText(/Nenhuma ordem localizada/)).toBeNull();
  expect(mocks.live.mock.calls.at(-1)?.[0]).toMatchObject({ ativo: false, streamToken: null });
  fireEvent.click(request);
  await screen.findByLabelText("Código de 6 dígitos");
  expect(mocks.invoke.mock.calls.at(-1)?.[1].body.action).toBe("request");
});

it("rejeita token de sessão malformado sem iniciar consulta autenticada", async () => {
  mocks.invoke
    .mockResolvedValueOnce({ data: { ordens: [], verificado: false, streamToken: null }, error: null })
    .mockResolvedValueOnce({ data: { ok: true }, error: null })
    .mockResolvedValueOnce({ data: { ok: true, sessionToken: 12345 }, error: null });
  render(<ConsultaOsPorCelular />);
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.change(phone(), { target: { value: "41990000000" } });
  submit();
  fireEvent.click(await screen.findByRole("button", { name: "Solicitar código no WhatsApp" }));
  fireEvent.change(await screen.findByLabelText("Código de 6 dígitos"), { target: { value: "123456" } });
  fireEvent.click(screen.getByRole("button", { name: "Confirmar código" }));
  await screen.findByText("Código não confirmado. Tente novamente.");
  expect(mocks.invoke).toHaveBeenCalledTimes(3);
  expect(mocks.live.mock.calls.at(-1)?.[0]).toMatchObject({ ativo: false, streamToken: null });
});
