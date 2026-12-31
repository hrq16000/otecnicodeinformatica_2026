import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen, cleanup, fireEvent, waitFor, within } from "@testing-library/react";
import { webcrypto, randomUUID } from "node:crypto";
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

import { toast } from "sonner";
import { OrdensServicoPanel } from "./OrdensServicoPanel";
import { respondToOrder, editOrder, readOrdersPage, readOrderMetricsPage, authorizeOrderSummaryExport } from "@/lib/os/orderAttendance.functions";

const ID = "00000000-0000-4000-8000-000000000001";
const initial = {
  id: ID, protocolo: "OS-QA-SINTETICA", status: "aberta", modalidade: "remoto",
  equipamento: "Notebook", cliente_nome: null, previsao_conclusao: null,
  observacoes_publicas: null, created_at: "2026-11-29T12:00:00+00:00",
  updated_at: "2026-11-29T12:00:01.123456+00:00", sintomas: null,
  city: null, neighborhood_slug: null, marca_modelo: null, etapas: [], valor_cobrado: null, custo_real: null,
};
let row: Record<string, unknown>;
let sequence: number;
let lostWriteAck=false;
let lostReadback=false;
let failNextSingle=false;
const receipts: string[] = [];
const appliedTokens: unknown[] = [];
const selectedFields: string[] = [];
const readProjections: string[] = [];
const updatePatches: Record<string, unknown>[] = [];
let financialWriteError: {code:string;message:string}|null = null;
type PageResult = { data: Record<string, unknown>[] | null; error: { message: string; code?: string } | null; status?: number; count?: number|null };
let nextPage: (() => Promise<PageResult>) | undefined;

function deferPage() {
  const snapshot = { ...row };
  let release!: (value: PageResult) => void;
  const pending = new Promise<PageResult>(resolve => { release = resolve; });
  nextPage = () => pending;
  return () => release({ data: [snapshot], error: null });
}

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
          const page = nextPage;
          nextPage = undefined;
          const result = page ? await page() : { data: [{ ...row }], error: null };
          return { ...result, count: "count" in result ? result.count : result.data?.length ?? 0 };
        },
        eq: () => query,
        single: async () => {if(failNextSingle){failNextSingle=false;return {data:null,error:{message:"timeout"}}}return { data: fields(columns), error: null };},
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
            if(columns.includes("valor_cobrado")&&financialWriteError)return {data:null,error:financialWriteError};
            if (checks.some(([key, value]) => row[key] !== value)) return { data: null, error: null };
            // Model a database which returns canonical UTC with microseconds instead of client ISO milliseconds.
            const receipt = "2026-11-30T00:00:00." + String(++sequence).padStart(6, "0") + "+00:00";
            row = { ...row, ...patch, updated_at: receipt };
            receipts.push(receipt);
            if(lostWriteAck){lostWriteAck=false;failNextSingle=lostReadback;throw new Error("Resposta perdida após commit sintético")}
            return { data: fields(columns), error: null };
          }};
        },
      };
      return query;
    },
  };
}
type TestHandler = (args: {
  data: { id: string; operationId:string; expectedUpdatedAt: string; text: string };
  context: { userId: string; supabase: typeof mocks };
}) => Promise<Record<string, unknown>>;
const invoke = (expectedUpdatedAt: string, text: string, operationId=randomUUID()) =>
  (respondToOrder as unknown as TestHandler)({
    data: { id: ID, expectedUpdatedAt, text, operationId },
    context: { userId: "synthetic-admin", supabase: mocks },
  });

beforeEach(() => {
  vi.stubGlobal("crypto",webcrypto);
  lostWriteAck=false;lostReadback=false;failNextSingle=false;
  row = { ...initial };
  sequence = 0;
  nextPage = undefined;
  receipts.length = appliedTokens.length = selectedFields.length = readProjections.length = updatePatches.length = 0;
  financialWriteError=null;
  mocks.from.mockReset().mockImplementation(mockTable);
  mocks.rpc.mockReset().mockResolvedValue({ data: true, error: null });
});
afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.restoreAllMocks()});

describe("recibo persistido da ordem administrativa (sem rede)", () => {
  it("concilia custo e valor com rascunho, autorização e recibos CAS, sem autosave",async()=>{
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    const valor=screen.getByLabelText("Valor cobrado (R$)");
    const custo=screen.getByLabelText("Custo real (R$)");
    fireEvent.change(valor,{target:{value:"200"}});fireEvent.blur(valor);
    expect(receipts).toHaveLength(0);
    fireEvent.click(screen.getByRole("button",{name:"Salvar valor cobrado (r$)"}));
    await waitFor(()=>expect(receipts).toHaveLength(1));
    await waitFor(()=>expect(screen.queryByRole("button",{name:"Salvar valor cobrado (r$)"})).toBeNull());
    fireEvent.change(custo,{target:{value:"50"}});
    fireEvent.click(screen.getByRole("button",{name:"Salvar custo real (r$)"}));
    await waitFor(()=>expect(receipts).toHaveLength(2));
    expect(row).toMatchObject({valor_cobrado:200,custo_real:50});
    expect(appliedTokens).toEqual([initial.updated_at,receipts[0]]);
    expect(selectedFields.every(columns=>columns.includes("valor_cobrado")&&columns.includes("custo_real"))).toBe(true);
    expect(row.etapas).toHaveLength(2);
    await screen.findByText(/margem 75.0%/);
    mocks.rpc.mockResolvedValue({data:false,error:null});
    fireEvent.change(custo,{target:{value:"55"}});
    fireEvent.click(screen.getByRole("button",{name:"Salvar custo real (r$)"}));
    await waitFor(()=>expect(screen.queryByText("OS-QA-SINTETICA")).toBeNull());
    expect(receipts).toHaveLength(2);
  });
  it.each([{code:"42703",message:"column ordens_servico.valor_cobrado does not exist"},{code:"PGRST204",message:"Could not find the custo_real column in the schema cache"}])("degrada apenas leitura financeira quando $code, preservando operações e autorização",async(error)=>{
    nextPage=async()=>({data:null,error});
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    expect(screen.getByText(/Campos financeiros indisponíveis/)).toBeTruthy();
    expect(readProjections.map(c=>c.includes("valor_cobrado"))).toEqual([true,false]);
    expect(screen.queryByLabelText("Valor cobrado (R$)")).toBeNull();
    const deadline=screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline,{target:{value:"2026-12-05"}});
    fireEvent.click(screen.getByRole("button",{name:"Salvar previsão de conclusão"}));
    await waitFor(()=>expect(receipts).toHaveLength(1));
    expect(selectedFields[0]).not.toContain("valor_cobrado");
    expect(updatePatches[0]).not.toHaveProperty("custo_real");
    fireEvent.click(screen.getByRole("button",{name:"Atender ordem"}));
    fireEvent.change(screen.getByLabelText("Resposta ao cliente (pública na consulta da OS)"),{target:{value:"Resposta operacional sintética"}});
    fireEvent.click(screen.getByRole("button",{name:"Publicar resposta"}));
    await screen.findByText("Resposta operacional sintética",{selector:"p"});
    expect(appliedTokens).toEqual([initial.updated_at,receipts[0]]);
  });
  it("não degrada uma negativa de autorização nem erro de outra coluna",async()=>{
    nextPage=async()=>({data:null,error:{code:"42703",message:"column ordens_servico.status does not exist"}});
    const mounted=render(<OrdensServicoPanel />);
    await screen.findByRole("alert");
    expect(readProjections).toHaveLength(1);
    expect(screen.queryByText("OS-QA-SINTETICA")).toBeNull();
    mounted.unmount();readProjections.length=0;
    nextPage=async()=>({data:null,error:{code:"42501",message:"valor_cobrado access denied"},status:403});
    render(<OrdensServicoPanel />);
    await screen.findByRole("alert");
    expect(readProjections).toHaveLength(1);
    expect(screen.queryByText("OS-QA-SINTETICA")).toBeNull();
  });
  it("preserva a operação antiga quando uma mutação financeira recebe erro definitivo, sem repetir a escrita",async()=>{
    // The fixture dates are historical. Pin the panel's 30-day clock inside
    // that period without faking timers or weakening the date-window filter.
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-01T12:00:00Z"));
    row={...row,valor_cobrado:200,custo_real:50,neighborhood_slug:"Batel"};
    financialWriteError={code:"PGRST204",message:"Could not find the custo_real column"};
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    fireEvent.click(screen.getByRole("button",{name:"Por bairro"}));
    expect(within(screen.getByRole("region",{name:"Custo e lucro"})).getByRole("cell",{name:"Batel"})).toBeTruthy();
    const cost=screen.getByLabelText("Custo real (R$)");
    fireEvent.change(cost,{target:{value:"75"}});
    fireEvent.click(screen.getByRole("button",{name:"Salvar custo real (r$)"}));
    await screen.findByText(/Campos financeiros indisponíveis/);
    expect(updatePatches).toHaveLength(1);expect(receipts).toHaveLength(0);
    expect(updatePatches[0]).toMatchObject({custo_real:75});
    expect(updatePatches[0]).not.toHaveProperty("valor_cobrado");
    const deadline=screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline,{target:{value:"2026-12-05"}});
    fireEvent.click(screen.getByRole("button",{name:"Salvar previsão de conclusão"}));
    await waitFor(()=>expect(receipts).toHaveLength(1));
    expect(updatePatches).toHaveLength(2);
    expect(selectedFields.map(c=>c.includes("valor_cobrado"))).toEqual([true,false]);
  });
  it("exclui OS antigas das métricas de 30 dias sem impedir operações autorizadas",async()=>{
    // The same November fixture is outside the default window at year end.
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-31T12:00:00Z"));
    row={...row,valor_cobrado:200,custo_real:50,neighborhood_slug:"Batel"};
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    const financial=within(screen.getByRole("region",{name:"Custo e lucro"}));
    fireEvent.click(financial.getByRole("button",{name:"Por bairro"}));
    expect(financial.queryByRole("cell",{name:"Batel"})).toBeNull();
    expect(financial.getByText(/0 de 0 ordem\(ns\) criadas no período/)).toBeTruthy();
    expect(financial.getByText("Nenhuma ordem com custo e valor registrados ainda.")).toBeTruthy();
    const deadline=screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline,{target:{value:"2027-01-02"}});
    fireEvent.click(screen.getByRole("button",{name:"Salvar previsão de conclusão"}));
    await waitFor(()=>expect(receipts).toHaveLength(1));
    expect(appliedTokens).toEqual([initial.updated_at]);
    expect(row).toMatchObject({previsao_conclusao:new Date("2027-01-02T12:00:00").toISOString(),valor_cobrado:200,custo_real:50});
    expect((deadline as HTMLInputElement).value).toBe("2027-01-02");
    expect(updatePatches).toHaveLength(1);
    expect(updatePatches[0]).not.toHaveProperty("valor_cobrado");
    expect(updatePatches[0]).not.toHaveProperty("custo_real");
  });
  it("não libera dados parciais nem esconde negativa do fallback",async()=>{
    delete row.custo_real;
    const mounted=render(<OrdensServicoPanel />);
    await screen.findByRole("alert");
    expect(readProjections).toHaveLength(1);
    expect(screen.queryByLabelText("Valor cobrado (R$)")).toBeNull();
    mounted.unmount();readProjections.length=0;
    nextPage=async()=>{nextPage=async()=>({data:null,error:{code:"42501",message:"denied"},status:403});return {data:null,error:{code:"42703",message:"column custo_real does not exist"}}};
    render(<OrdensServicoPanel />);
    await screen.findByRole("alert");
    expect(readProjections.map(c=>c.includes("valor_cobrado"))).toEqual([true,false]);
    expect(screen.queryByText("OS-QA-SINTETICA")).toBeNull();
  });
  it("usa o recibo após editar o prazo e mantém duas respostas sucessivas sem refresh", async () => {
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    const deadline = screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline, { target: { value: "2026-12-05" } });
    fireEvent.blur(deadline);
    expect(receipts).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Salvar previsão de conclusão" }));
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
    expect(row.etapas).toHaveLength(3); // includes the metadata edit receipt
  });

  it("recarrega o prazo persistido e mantém a versão canônica após remontagem", async () => {
    const mounted = render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    const deadline = screen.getByLabelText("Previsão de conclusão");
    fireEvent.change(deadline, { target: { value: "2026-12-05" } });
    fireEvent.blur(deadline);
    expect(receipts).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Salvar previsão de conclusão" }));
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

  it("ignora leitura anterior à resposta e preserva o recibo para a próxima gravação", async () => {
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    fireEvent.click(screen.getByRole("button", { name: "Atender ordem" }));

    const release = deferPage();
    fireEvent.click(screen.getByRole("button", { name: "Atualizar" }));
    await screen.findByText("Carregando ordens…");

    const response = screen.getByLabelText("Resposta ao cliente (pública na consulta da OS)");
    fireEvent.change(response, { target: { value: "Resposta durante leitura" } });
    fireEvent.click(screen.getByRole("button", { name: "Publicar resposta" }));
    await screen.findByText("Resposta durante leitura", { selector: "p" });

    await act(async () => { release(); });
    await waitFor(() => expect(screen.queryByText("Carregando ordens…")).toBeNull());
    expect(screen.getByText("Resposta durante leitura", { selector: "p" })).toBeTruthy();

    fireEvent.change(response, { target: { value: "Resposta após leitura antiga" } });
    fireEvent.click(screen.getByRole("button", { name: "Publicar resposta" }));
    await screen.findByText("Resposta após leitura antiga", { selector: "p" });
    expect(appliedTokens).toEqual([initial.updated_at, receipts[0]]);
    expect(row.etapas).toHaveLength(2);
  });

  it("mantém a lista confirmada quando a atualização não consegue completar a leitura", async () => {
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    nextPage = async () => ({ data: null, error: { message: "Leitura sintética indisponível" } });
    fireEvent.click(screen.getByRole("button", { name: "Atualizar" }));
    await screen.findByRole("alert");
    expect(screen.getByText("OS-QA-SINTETICA")).toBeTruthy();
    expect(screen.queryByText("Nenhuma ordem encontrada com esses filtros.")).toBeNull();
  });

  it("limpa o snapshot quando o servidor nega acesso explicitamente", async () => {
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    nextPage = async () => ({
      data: null,
      error: { message: "Acesso negado", code: "42501" },
      status: 403,
    });
    fireEvent.click(screen.getByRole("button", { name: "Atualizar" }));
    await screen.findByRole("alert");
    expect(screen.queryByText("OS-QA-SINTETICA")).toBeNull();
    expect(screen.queryByText("Nenhuma ordem encontrada com esses filtros.")).toBeNull();
  });

  it("não grava novamente um campo intacto após refresh", async () => {
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    row = { ...row, observacoes_publicas: "Valor confirmado em outra sessão", updated_at: "2026-12-01T00:00:00Z" };
    fireEvent.click(screen.getByRole("button", { name: "Atualizar" }));
    const field = screen.getByLabelText("Observação pública") as HTMLTextAreaElement;
    await waitFor(() => expect(field.value).toBe("Valor confirmado em outra sessão"));
    fireEvent.blur(field);
    expect(receipts).toHaveLength(0);
  });

  it("preserva rascunho e não sobrescreve alteração concorrente do mesmo campo", async () => {
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    const field = screen.getByLabelText("Observação pública") as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: "Rascunho local" } });
    row = { ...row, observacoes_publicas: "Valor concorrente", updated_at: "2026-12-01T00:00:00Z" };
    fireEvent.click(screen.getByRole("button", { name: "Atualizar" }));
    await screen.findByText("O valor foi alterado no servidor.", { exact: false });
    fireEvent.blur(field);
    expect(field.value).toBe("Rascunho local");
    expect(receipts).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Descartar edição de observação pública" }));
    expect(field.value).toBe("Valor concorrente");
  });

  it("mantém o rascunho quando o compare-and-swap falha", async () => {
    render(<OrdensServicoPanel />);
    await screen.findByText("OS-QA-SINTETICA");
    const field = screen.getByLabelText("Observação pública") as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: "Preservar este rascunho" } });
    row = { ...row, updated_at: "2026-12-01T00:00:00Z" };
    fireEvent.click(screen.getByRole("button", { name: "Salvar observação pública" }));
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledTimes(4));
    await waitFor(() => expect(field.disabled).toBe(false));
    expect(appliedTokens).toHaveLength(0); // server rejected stale version before constructing a write
    expect(field.value).toBe("Preservar este rascunho");
    expect(receipts).toHaveLength(0);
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


type GenericHandler = (args:{data: unknown;context:{userId:string;supabase:typeof mocks}})=>Promise<Record<string,any>>;
const call = (handler:unknown,data:unknown) => (handler as GenericHandler)({data:handler===editOrder?{operationId:randomUUID(),...(data as Record<string,unknown>)}:data,context:{userId:"synthetic-admin",supabase:mocks}});

describe("R3 — operação autenticada e rascunhos",()=>{
  it("recusa edição, leitura e exportação sem papel administrativo",async()=>{
    mocks.rpc.mockResolvedValue({data:false,error:null});
    await expect(call(editOrder,{id:ID,expectedUpdatedAt:initial.updated_at,patch:{sintomas:"Sem acesso"}})).rejects.toThrow("Acesso administrativo necessário");
    expect(await call(readOrdersPage,{offset:0})).toEqual({kind:"denied"});
    expect(await call(authorizeOrderSummaryExport,{})).toEqual({authorized:false});
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("não transforma seleção em aprovação/execução; somente confirmação persistida produz transição",async()=>{
    await expect(call(editOrder,{id:ID,expectedUpdatedAt:initial.updated_at,patch:{status:"em_reparo"},confirmed:false})).rejects.toThrow("Confirme");
    expect(receipts).toHaveLength(0);
    const received=await call(editOrder,{id:ID,expectedUpdatedAt:initial.updated_at,patch:{status:"em_reparo"},confirmed:true});
    expect(received.order.status).toBe("em_reparo");
    expect(row.etapas).toEqual([expect.objectContaining({status:"em_reparo",confirmed_by_operator:true}),expect.objectContaining({operation_kind:"edit",operation_id:expect.any(String),intent_sha256:expect.any(String)})]);
    await expect(call(editOrder,{id:ID,expectedUpdatedAt:initial.updated_at,patch:{status:"entregue"},confirmed:true})).rejects.toThrow("Ordem alterada");
    expect(receipts).toHaveLength(1);
  });
  it("preserva rascunho ao filtrar e editar equipamento; grava apenas mediante ação explícita",async()=>{
    render(<OrdensServicoPanel/>);
    await screen.findByText("OS-QA-SINTETICA");
    fireEvent.click(screen.getByRole("button",{name:"Atender ordem"}));
    fireEvent.change(screen.getByLabelText("Marca e modelo"),{target:{value:"Modelo sintético"}});
    const filter=screen.getByLabelText("Buscar ordem (código, equipamento, cidade ou cliente)");
    fireEvent.change(filter,{target:{value:"NAO-EXISTE"}});
    expect(screen.queryByLabelText("Marca e modelo")).toBeNull();
    fireEvent.change(filter,{target:{value:""}});
    expect((screen.getByLabelText("Marca e modelo") as HTMLInputElement).value).toBe("Modelo sintético");
    expect(receipts).toHaveLength(0);
    fireEvent.click(screen.getByRole("button",{name:"Salvar marca e modelo"}));
    await waitFor(()=>expect(row.marca_modelo).toBe("Modelo sintético"));
    expect(appliedTokens).toEqual([initial.updated_at]);
  });
  it("refusa snapshot parcial sem apresentar zeros como resultado confirmado",async()=>{
    nextPage=async()=>({data:[{...row}],error:null,count:2});
    render(<OrdensServicoPanel/>);
    await screen.findByRole("alert");
    expect(screen.queryByText("OS-QA-SINTETICA")).toBeNull();
    expect(screen.queryByText("Nenhuma ordem encontrada com esses filtros.")).toBeNull();
  });
});

describe("R4 — recibo, resposta perdida e revogação",()=>{
  it("confirma a escrita após timeout por readback sem duplicar resposta, e rejeita reuso com outro conteúdo",async()=>{
    const operationId=randomUUID();lostWriteAck=true;
    const first=await invoke(initial.updated_at,"Resposta sintética",operationId);
    expect(first.updated_at).toBe(receipts[0]);
    expect(await invoke(initial.updated_at,"Resposta sintética",operationId)).toMatchObject({updated_at:receipts[0]});
    expect(receipts).toHaveLength(1);
    expect(row.etapas).toHaveLength(1);
    await expect(invoke(initial.updated_at,"Outro conteúdo",operationId)).rejects.toThrow("Identificador de operação incompatível");
    expect(receipts).toHaveLength(1);
  });
  it("preserva rascunho e congela nova escrita quando resposta e leitura de confirmação se perdem",async()=>{
    render(<OrdensServicoPanel/>);
    await screen.findByText("OS-QA-SINTETICA");
    fireEvent.click(screen.getByRole("button",{name:"Atender ordem"}));
    const response=screen.getByLabelText("Resposta ao cliente (pública na consulta da OS)") as HTMLTextAreaElement;
    fireEvent.change(response,{target:{value:"Resposta com confirmação perdida"}});
    lostWriteAck=true;lostReadback=true;
    fireEvent.click(screen.getByRole("button",{name:"Publicar resposta"}));
    await screen.findByText("Resultado da operação desconhecido.");
    expect(response.value).toBe("Resposta com confirmação perdida");
    expect(response.disabled).toBe(true);
    expect(receipts).toHaveLength(1);
    fireEvent.click(screen.getByRole("button",{name:"Conciliar mesma operação"}));
    await waitFor(()=>expect(response.value).toBe(""));
    expect(screen.queryByText("Resultado da operação desconhecido.")).toBeNull();
    expect(receipts).toHaveLength(1);
    expect(row.etapas).toHaveLength(1);
  });
  it("revalida papel depois da leitura e não entrega recibo a administrador revogado",async()=>{
    mocks.rpc.mockResolvedValueOnce({data:true,error:null}).mockResolvedValueOnce({data:false,error:null});
    expect(await call(readOrdersPage,{offset:0})).toEqual({kind:"denied"});
    mocks.rpc.mockResolvedValueOnce({data:true,error:null}).mockResolvedValueOnce({data:false,error:null});
    await expect(invoke(initial.updated_at,"Sem autorização atual")).rejects.toThrow("Acesso administrativo necessário");
    expect(receipts).toHaveLength(0);
  });
});

it("rejeita validação local antes de criar uma operação pendente ou escrever no servidor",async()=>{
  render(<OrdensServicoPanel/>);
  await screen.findByText("OS-QA-SINTETICA");
  fireEvent.click(screen.getByRole("button",{name:"Atender ordem"}));
  const field=screen.getByLabelText("Marca e modelo") as HTMLInputElement;
  fireEvent.change(field,{target:{value:"x".repeat(181)}});
  fireEvent.click(screen.getByRole("button",{name:"Salvar marca e modelo"}));
  await waitFor(()=>expect(toast.error).toHaveBeenCalledWith("Dados inválidos. Revise o formato e os limites dos campos antes de salvar."));
  expect(receipts).toHaveLength(0);
  expect(field.disabled).toBe(false);
  expect(screen.queryByText("Resultado da operação desconhecido.")).toBeNull();
  fireEvent.change(field,{target:{value:"Modelo corrigido"}});
  fireEvent.click(screen.getByRole("button",{name:"Salvar marca e modelo"}));
  await waitFor(()=>expect(row.marca_modelo).toBe("Modelo corrigido"));
});

describe("weekly metrics authorization and minimization", () => {
  const invokeMetrics = () => (readOrderMetricsPage as unknown as (args: {
    data: { offset: number }; context: { userId: string; supabase: typeof mocks };
  }) => Promise<Record<string, unknown>>)({data:{offset:0},context:{userId:"synthetic-admin",supabase:mocks}});

  it("reads only metric columns and returns only timestamps and kinds", async () => {
    row = {...row, cliente_nome:"private-name", etapas:[{at:"2026-11-30T00:00:00Z",metric:"started",detalhe:"private-note"}]};
    const result = await invokeMetrics();
    expect(readProjections).toEqual(["id,created_at,status,etapas"]);
    expect(result).toMatchObject({kind:"ok",count:1,rows:[{id:ID,etapas:[{at:"2026-11-30T00:00:00Z",metric:"started"}]}]});
    expect(JSON.stringify(result)).not.toContain("private");
    expect(JSON.stringify(result)).not.toContain("valor_cobrado");
  });

  it("checks admin before and after each page, including revocation", async () => {
    mocks.rpc.mockResolvedValueOnce({data:false,error:null});
    expect(await invokeMetrics()).toEqual({kind:"denied"});
    expect(mocks.from).not.toHaveBeenCalled();
    mocks.rpc.mockResolvedValueOnce({data:true,error:null}).mockResolvedValueOnce({data:false,error:null});
    expect(await invokeMetrics()).toEqual({kind:"denied"});
  });
});
