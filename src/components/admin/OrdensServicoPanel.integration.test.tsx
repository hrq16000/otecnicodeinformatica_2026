import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    middleware: () => ({
      validator: () => ({ handler: (handler: unknown) => handler }),
    }),
  }),
  useServerFn: (handler: (args: unknown) => unknown) =>
    (args: { data: unknown }) => handler({ ...args, context: { userId: "synthetic-admin", supabase: mocks } }),
}));
vi.mock("./OrderResponseChart", () => ({ OrderResponseChart: () => null }));
vi.mock("@/components/ui/select", () => ({
  Select: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SelectTrigger: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SelectItem: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { OrdensServicoPanel } from "./OrdensServicoPanel";
import { respondToOrder } from "@/lib/os/orderAttendance.functions";
import { toast } from "sonner";

const ID = "00000000-0000-4000-8000-000000000001";
const initial = {
  id: ID, protocolo: "OS-QA-SINTETICA", status: "aberta", modalidade: "remoto",
  equipamento: "Notebook", cliente_nome: null, previsao_conclusao: null,
  observacoes_publicas: null, created_at: "2026-11-29T12:00:00+00:00",
  updated_at: "2026-11-29T12:00:01.123456+00:00", sintomas: null,
  city: null, neighborhood_slug: null, marca_modelo: null, etapas: [],
  valor_cobrado: null, custo_real: null,
};
let row: Record<string, unknown>;
let sequence: number;
const receipts: string[] = [];
const appliedTokens: unknown[] = [];
const selectedFields: string[] = [];
const readProjections: string[] = [];
const updatePatches: Record<string, unknown>[] = [];
type MockError = { code: string; message: string };
let financeReadError: MockError | null;
let financeWriteError: MockError | null;
let baseReadError: MockError | null;
const hasFinance = (columns: string) => columns.includes("valor_cobrado") || columns.includes("custo_real");

function fields(columns: string) {
  return Object.fromEntries(columns.split(",").map(key => [key.trim(), row[key.trim()]]));
}
function mockTable() {
  return {
    select: (columns: string) => {
      const query = {
        order: () => query,
        range: async () => {
          readProjections.push(columns);
          const error = hasFinance(columns) ? financeReadError : baseReadError;
          return error ? { data: null, error } : { data: [fields(columns)], error: null };
        },
        eq: () => query,
        single: async () => ({ data: fields(columns), error: null }),
      };
      return query;
    },
    update: (patch: Record<string, unknown>) => {
      updatePatches.push(patch);
      const checks: [string, unknown][] = [];
      const query = {
        eq: (key: string, value: unknown) => { checks.push([key, value]); return query; },
        select: (columns: string) => {
          selectedFields.push(columns);
          return { maybeSingle: async () => {
            appliedTokens.push(checks.find(([key]) => key === "updated_at")?.[1]);
            if (hasFinance(columns) && financeWriteError) return { data: null, error: financeWriteError };
            if (checks.some(([key, value]) => row[key] !== value)) return { data: null, error: null };
            // Model a database which returns canonical UTC with microseconds instead of client ISO milliseconds.
            const receipt = "2026-11-30T00:00:00." + String(++sequence).padStart(6, "0") + "+00:00";
            row = { ...row, ...patch, updated_at: receipt };
            receipts.push(receipt);
            return { data: fields(columns), error: null };
          }};
        },
      };
      return query;
    },
  };
}
type TestHandler = (args: {
  data: { id: string; expectedUpdatedAt: string; text: string };
  context: { userId: string; supabase: typeof mocks };
}) => Promise<Record<string, unknown>>;
const invoke = (expectedUpdatedAt: string, text: string) =>
  (respondToOrder as unknown as TestHandler)({
    data: { id: ID, expectedUpdatedAt, text },
    context: { userId: "synthetic-admin", supabase: mocks },
  });

beforeEach(() => {
  row = { ...initial };
  sequence = 0;
  receipts.length = appliedTokens.length = selectedFields.length = 0;
  readProjections.length = updatePatches.length = 0;
  financeReadError = financeWriteError = baseReadError = null;
  vi.mocked(toast.error).mockClear();
  mocks.from.mockReset().mockImplementation(mockTable);
  mocks.rpc.mockReset().mockResolvedValue({ data: true, error: null });
});
afterEach(cleanup);

describe("recibo persistido da ordem administrativa (sem rede)", () => {
  it("usa o recibo após editar o prazo e mantém duas respostas sucessivas sem refresh", async () => {
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    const deadline = screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline, { target: { value: "2026-12-05" } });
    fireEvent.blur(deadline);
    await waitFor(() => expect(receipts).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Atender ordem" }));
    const response = screen.getByLabelText("Resposta ao cliente (pública na consulta da OS)");
    for (const [index, message] of ["Primeira resposta sintética", "Segunda resposta sintética"].entries()) {
      fireEvent.change(response, { target: { value: message } });
      const publish = screen.getByRole("button", { name: "Publicar resposta" }) as HTMLButtonElement;
      await waitFor(() => expect(publish.disabled).toBe(false));
      fireEvent.click(publish);
      await waitFor(() => expect(receipts).toHaveLength(index + 2));
      await waitFor(() => expect((response as HTMLTextAreaElement).value).toBe(""));
      await screen.findByText(message, { selector: "p" });
    }
    expect(receipts).toHaveLength(3);
    expect(appliedTokens).toEqual([initial.updated_at, receipts[0], receipts[1]]);
    expect(selectedFields.every(columns => columns.includes("updated_at"))).toBe(true);
    expect(row.etapas).toHaveLength(2);
  });

  it("recarrega o prazo persistido e mantém a versão canônica após remontagem", async () => {
    const mounted = render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    const deadline = screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline, { target: { value: "2026-12-05" } });
    fireEvent.blur(deadline);
    await waitFor(() => expect(receipts).toHaveLength(1));

    mounted.unmount();
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    expect((screen.getByLabelText("Previsão de conclusão") as HTMLInputElement).value).toBe("2026-12-05");

    fireEvent.click(screen.getByRole("button", { name: "Atender ordem" }));
    const response = screen.getByLabelText("Resposta ao cliente (pública na consulta da OS)");
    fireEvent.change(response, { target: { value: "Resposta após recarregar" } });
    fireEvent.click(screen.getByRole("button", { name: "Publicar resposta" }));
    await waitFor(() => expect(receipts).toHaveLength(2));
    expect(appliedTokens).toEqual([initial.updated_at, receipts[0]]);
    await screen.findByText("Resposta após recarregar", { selector: "p" });
  });

  it("devolve versão exata e rejeita versões realmente antigas", async () => {
    const saved = await invoke(initial.updated_at, "Primeira resposta sintética");
    expect(saved.updated_at).toBe(receipts[0]);
    await expect(invoke(initial.updated_at, "Versão antiga")).rejects.toThrow("Ordem alterada");
    expect(receipts).toHaveLength(1);
    await expect(invoke(receipts[0], "Segunda resposta sintética")).resolves.toMatchObject({ updated_at: "2026-11-30T00:00:00.000002+00:00" });
    expect(row.etapas).toHaveLength(2);
  });

  it("mantém o bloqueio de usuário não administrador", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: false, error: null });
    await expect(invoke(initial.updated_at, "Sem autorização")).rejects.toThrow("Acesso administrativo necessário");
    expect(mocks.from).not.toHaveBeenCalled();
    expect(receipts).toHaveLength(0);
  });
});


describe("colunas financeiras do painel de OS (fixtures, sem rede)", () => {
  it.each([
    { code: "42703", message: "column ordens_servico.valor_cobrado does not exist" },
    { code: "PGRST204", message: "Could not find the 'custo_real' column of 'ordens_servico' in the schema cache" },
  ])("mantém operações antigas quando o servidor informa $code", async (failure) => {
    financeReadError = failure;
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    expect(await screen.findByText(/Campos financeiros indisponíveis/)).toBeTruthy();
    expect(readProjections.map(hasFinance)).toEqual([true, false]);
    expect(screen.queryByRole("region", { name: "Custo e lucro" })).toBeNull();
    expect(screen.queryByLabelText(/Valor cobrado/)).toBeNull();

    const deadline = screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline, { target: { value: "2026-12-05" } });
    fireEvent.blur(deadline);
    await waitFor(() => expect(receipts).toHaveLength(1));
    expect(selectedFields.map(hasFinance)).toEqual([false]);
    expect(updatePatches[0]).not.toHaveProperty("valor_cobrado");
    expect(updatePatches[0]).not.toHaveProperty("custo_real");

    fireEvent.click(screen.getByRole("button", { name: "Atender ordem" }));
    fireEvent.change(screen.getByLabelText("Resposta ao cliente (pública na consulta da OS)"), {
      target: { value: "Resposta operacional sintética" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Publicar resposta" }));
    await screen.findByText("Resposta operacional sintética", { selector: "p" });
    expect(appliedTokens).toEqual([initial.updated_at, receipts[0]]);
  });

  it.each([
    { code: "42501", message: "permission denied for column valor_cobrado" },
    { code: "42703", message: "column ordens_servico.status does not exist" },
    { code: "PGRST205", message: "Could not find table ordens_servico" },
  ])("não oculta erro real $code nem tenta outra projeção", async (failure) => {
    financeReadError = failure;
    render(<OrdensServicoPanel />);
    expect(await screen.findByRole("alert")).toHaveTextContent(failure.message);
    expect(readProjections.map(hasFinance)).toEqual([true]);
    expect(screen.queryByText(/Campos financeiros indisponíveis no esquema/)).toBeNull();
    expect(screen.queryByLabelText(/Valor cobrado/)).toBeNull();
  });

  it("permite valores financeiros reais, agrupa por bairro e salva somente a alteração", async () => {
    row = { ...row, sintomas: "Rede lenta", neighborhood_slug: "Batel", valor_cobrado: 200, custo_real: 50 };
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    expect(screen.getByRole("region", { name: "Custo e lucro" })).toBeTruthy();
    expect(screen.getByText(/Lucro.*150,00.*75[.,]0%/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Por bairro" }));
    expect(screen.getByRole("cell", { name: "Batel" })).toBeTruthy();
    const cost = screen.getByLabelText(/Custo real \(R\$\)/);
    fireEvent.change(cost, { target: { value: "75" } });
    fireEvent.blur(cost);
    await waitFor(() => expect(receipts).toHaveLength(1));
    await screen.findByText(/Lucro.*125,00.*62[.,]5%/);
    expect(updatePatches).toHaveLength(1);
    expect(updatePatches[0]).toMatchObject({ custo_real: 75 });
    expect(updatePatches[0]).not.toHaveProperty("valor_cobrado");
    expect(selectedFields.map(hasFinance)).toEqual([true]);
  });

  it("não repete uma mutação financeira que falhou e preserva a edição operacional", async () => {
    row = { ...row, valor_cobrado: 200, custo_real: 50 };
    financeWriteError = { code: "PGRST204", message: "Could not find the 'custo_real' column" };
    render(<OrdensServicoPanel />);
    const cost = await screen.findByLabelText(/Custo real \(R\$\)/);
    fireEvent.change(cost, { target: { value: "75" } });
    fireEvent.blur(cost);
    await screen.findByText(/Campos financeiros indisponíveis/);
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining(financeWriteError.message));
    expect(updatePatches).toHaveLength(1);
    expect(receipts).toHaveLength(0);
    expect(screen.queryByLabelText(/Custo real \(R\$\)/)).toBeNull();

    const deadline = screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline, { target: { value: "2026-12-05" } });
    fireEvent.blur(deadline);
    await waitFor(() => expect(receipts).toHaveLength(1));
    expect(updatePatches).toHaveLength(2);
    expect(selectedFields.map(hasFinance)).toEqual([true, false]);
  });

  it("mantém o erro da leitura base quando nem o fallback pode completar", async () => {
    financeReadError = { code: "42703", message: "column custo_real does not exist" };
    baseReadError = { code: "42501", message: "permission denied for ordens_servico" };
    render(<OrdensServicoPanel />);
    expect(await screen.findByRole("alert")).toHaveTextContent(baseReadError.message);
    expect(readProjections.map(hasFinance)).toEqual([true, false]);
    expect(screen.queryByLabelText(/Valor cobrado/)).toBeNull();
  });

  it("não oferece edição ou agregação se o retorno financeiro estiver incompleto", async () => {
    delete row.custo_real;
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    expect(await screen.findByRole("alert")).toHaveTextContent("Resposta financeira incompleta");
    expect(screen.queryByLabelText(/Valor cobrado/)).toBeNull();
    expect(readProjections.map(hasFinance)).toEqual([true]);
  });
});
