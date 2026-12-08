import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { webcrypto } from "node:crypto";

const mocks = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn() }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({
  requireSupabaseAuth: {},
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    middleware: () => ({
      validator: (validator: (input: unknown) => unknown) => ({
        handler:
          (handler: (args: unknown) => unknown) =>
          (args: { data: unknown; context: unknown }) =>
            handler({ ...args, data: validator(args.data) }),
      }),
    }),
  }),
  useServerFn:
    (handler: (args: unknown) => unknown) => (args: { data: unknown }) =>
      handler({
        ...args,
        context: { userId: "synthetic-admin", supabase: mocks },
      }),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { CommercialOrderReviewPanel } from "./CommercialOrderReviewPanel";
import { createSeoOrder } from "@/lib/seoJourney.functions";

const ID = "10000000-0000-4000-8000-000000000001";
const OTHER = "10000000-0000-4000-8000-000000000002";
const MESSAGE =
  "Mensagem sintética: preço aprovado R$ 9876,50 (afirmação não verificada)";
type Row = Record<string, unknown>;
type Result = {
  data: Row | null;
  error: { code?: string; message: string } | null;
};
const baseLead: Row = {
  id: ID,
  created_at: "2026-12-01T14:00:00Z",
  session_id: "synthetic-session",
  utm_source: "catalogo",
  utm_medium: null,
  utm_campaign: null,
  journey_id: "synthetic-journey",
  origin_route: "/servicos/formatacao",
  city: "curitiba",
  neighborhood_slug: "centro",
  service_slug: "formatacao",
  equipamento: "notebook",
  marca: "sintética",
  sintoma: "relato sintético",
  requires_coleta: false,
  wa_message: MESSAGE,
};
const baseOrder: Row = {
  id: ID,
  lead_id: ID,
  created_at: "2026-12-01T15:00:00Z",
  updated_at: "2026-12-01T16:00:00Z",
  status: "recebida",
  protocolo: "OS-SINTETICA",
  etapas: [
    {
      status: "recebida",
      confirmed_by_operator: true,
      at: "2026-12-01T15:00:00Z",
    },
  ],
  valor_cobrado: 200,
  custo_real: null,
};
let lead: Row | null;
let order: Row | null;
let lookupError: Result["error"];
let financeMissing: boolean;
let failAck: boolean;
let inserts: Row[];
let reads: {
  table: string;
  columns: string;
  filter: [string, unknown];
  limit: number | null;
}[];
let deferOrder: (() => Promise<void>) | null;
let deferInsert: (() => Promise<void>) | null;
let dropRoleAfterOrder: boolean;
function mockTable(table: string) {
  return {
    select: (columns: string) => {
      let filter: [string, unknown] = ["", null],
        limit: number | null = null;
      const q = {
        eq: (key: string, value: unknown) => {
          filter = [key, value];
          return q;
        },
        limit: (n: number) => {
          limit = n;
          return q;
        },
        maybeSingle: async (): Promise<Result> => {
          reads.push({ table, columns, filter, limit });
          if (table === "funnel_submissions")
            return { data: lead, error: null };
          if (table !== "ordens_servico") throw new Error("Unexpected table");
          if (deferOrder) {
            const wait = deferOrder;
            deferOrder = null;
            await wait();
          }
          if (dropRoleAfterOrder)
            mocks.rpc.mockResolvedValue({ data: false, error: null });
          if (lookupError) return { data: null, error: lookupError };
          if (financeMissing && columns.includes("valor_cobrado"))
            return {
              data: null,
              error: {
                code: "42703",
                message: "column ordens_servico.valor_cobrado does not exist",
              },
            };
          return {
            data: order
              ? Object.fromEntries(
                  columns.split(",").map((k) => [k, order?.[k]]),
                )
              : null,
            error: null,
          };
        },
      };
      return q;
    },
    insert: (patch: Row) => {
      inserts.push(patch);
      return {
        select: () => ({
          single: async () => {
            if (deferInsert) {
              const wait = deferInsert;
              deferInsert = null;
              await wait();
            }
            if (order)
              return {
                data: null,
                error: { code: "23505", message: "duplicate primary key" },
              };
            order = {
              ...baseOrder,
              ...patch,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              valor_cobrado: null,
              custo_real: null,
            };
            if (failAck) throw new Error("ack lost");
            return {
              data: { id: order.id, protocolo: order.protocolo },
              error: null,
            };
          },
        }),
      };
    },
  };
}
function gate() {
  let release!: () => void;
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { wait: () => promise, release };
}
beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
  lead = { ...baseLead };
  order = null;
  lookupError = null;
  financeMissing = false;
  failAck = false;
  dropRoleAfterOrder = false;
  inserts = [];
  reads = [];
  deferOrder = null;
  deferInsert = null;
  mocks.from.mockReset().mockImplementation(mockTable);
  mocks.rpc.mockReset().mockResolvedValue({ data: true, error: null });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const refresh = () =>
  fireEvent.click(
    screen.getByRole("button", { name: "Atualizar contexto comercial" }),
  );
const evaluate = () =>
  fireEvent.click(
    screen.getByRole("button", { name: "Elaborar avaliação de referência" }),
  );
const quote = () =>
  screen.queryByRole("region", { name: "Avaliação técnica local" });
const ready = () => screen.findByText("Confirmada na leitura");
const choose = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
async function fillReference() {
  choose("Serviço confirmado", "formatacao");
  choose("Finalidade", "initial-visit");
  choose("Equipamento confirmado", "notebook");
  choose("Complexidade", "simple");
  choose("Modalidade confirmada", "visita");
  choose("Cobertura confirmada", "own-operation");
  choose("Horário local do atendimento (São Paulo)", "11:00");
  choose("Duração prevista (minutos)", "20");
  choose("Urgência confirmada", "no");
  choose("Feriado ou dia especial", "no");
  choose("Equipamento funciona", "yes");
  choose("Escopo compatível confirmado", "yes");
  choose("Distância rodoviária confirmada (km)", "5");
  choose("Deslocamento padrão confirmado", "yes");
  choose("Risco técnico confirmado", "ordinary");
  choose("Consumíveis", "not-needed");
  choose("Peças", "not-needed");
  choose("Materiais", "not-needed");
}
describe("consumidor administrativo real: leitura e avaliação sem rede", () => {
  it("consulta vínculo pontual autorizado, reutiliza contexto e histórico sem transformar afirmação em valor", async () => {
    render(<CommercialOrderReviewPanel leadId={ID} />);
    await ready();
    expect(screen.getByText(MESSAGE)).toBeInTheDocument();
    expect(screen.getByText("/servicos/formatacao")).toBeInTheDocument();
    expect(screen.getByText("curitiba / centro")).toBeInTheDocument();
    expect(
      screen.getByText("Nenhuma OS vinculada na consulta confirmada"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Sem evidência estruturada no schema atual"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Não comprovável pelo schema atual"),
    ).toBeInTheDocument();
    expect(quote()).toBeNull();
    expect(
      reads.map(({ table, filter, limit }) => ({ table, filter, limit })),
    ).toEqual([
      { table: "funnel_submissions", filter: ["id", ID], limit: null },
      { table: "ordens_servico", filter: ["lead_id", ID], limit: 2 },
    ]);
    expect(mocks.rpc).toHaveBeenCalledTimes(3);
    evaluate();
    await screen.findByRole("region", { name: "Avaliação técnica local" });
    expect(
      within(quote()!).getByText("Avaliação técnica necessária"),
    ).toBeInTheDocument();
    expect(within(quote()!).queryByText(/9876/)).toBeNull();
    expect(inserts).toHaveLength(0);
    await fillReference();
    expect(quote()).toBeNull();
    const g = gate();
    deferOrder = g.wait;
    const before = reads.length;
    evaluate();
    evaluate();
    await waitFor(() => expect(reads.length).toBe(before + 2));
    await act(async () => g.release());
    const region = await screen.findByRole("region", {
      name: "Avaliação técnica local",
    });
    expect(
      within(region).getByText("Referência comercial elaborada"),
    ).toBeInTheDocument();
    expect(
      within(region).getAllByText(/Referência inicial:.*20 min/).length,
    ).toBeGreaterThan(0);
    expect(within(region).queryByText(/9876/)).toBeNull();
    expect(inserts).toHaveLength(0);
    choose("Modalidade confirmada", "remoto");
    expect(quote()).toBeNull();
    expect(screen.getByLabelText("Escopo compatível confirmado")).toHaveValue(
      "",
    );
    expect(screen.getByLabelText("Internet estável confirmada")).toHaveValue(
      "",
    );
  });
  it.each([
    [
      "sem lead",
      () => {
        lead = null;
      },
      "Solicitação não confirmada na leitura.",
    ],
    [
      "QA",
      () => {
        lead = { ...baseLead, utm_source: "qa" };
      },
      "Solicitação de teste",
    ],
    [
      "consulta falha",
      () => {
        lookupError = { message: "timeout" };
      },
      "Consulta de vínculo indisponível",
    ],
    [
      "vínculo duplicado",
      () => {
        lookupError = { code: "PGRST116", message: "multiple rows" };
      },
      "Vínculo de OS conflitante",
    ],
    [
      "vínculo divergente",
      () => {
        order = { ...baseOrder, lead_id: OTHER };
      },
      "Vínculo de OS conflitante",
    ],
    [
      "sessão expirada durante leitura",
      () => {
        dropRoleAfterOrder = true;
      },
      "Leitura não confirmada",
    ],
  ] as const)(
    "bloqueia %s e oculta histórico",
    async (_name, setup, message) => {
      setup();
      render(<CommercialOrderReviewPanel leadId={ID} />);
      expect(await screen.findByRole("alert")).toHaveTextContent(message);
      expect(screen.queryByText(MESSAGE)).toBeNull();
      expect(
        screen.queryByRole("button", { name: "Criar OS deste chamado" }),
      ).toBeNull();
      expect(
        screen.queryByRole("button", {
          name: "Elaborar avaliação de referência",
        }),
      ).toBeNull();
      expect(inserts).toHaveLength(0);
    },
  );
  it("reconcilia OS e custos incompletos, sem atribuir margem, aprovação ou pagamento", async () => {
    order = { ...baseOrder };
    render(<CommercialOrderReviewPanel leadId={ID} expectedOrderId={ID} />);
    await ready();
    expect(screen.getByText("OS-SINTETICA")).toBeInTheDocument();
    expect(screen.getByText("Confirmado no histórico")).toBeInTheDocument();
    expect(screen.getByText("Não calculável")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Criar OS deste chamado" }),
    ).toBeNull();
    order = { ...order, custo_real: 50, updated_at: "2026-12-01T17:00:00Z" };
    refresh();
    await screen.findByText("75%");
    expect(
      screen.getByText("Não comprovável pelo schema atual"),
    ).toBeInTheDocument();
    financeMissing = true;
    refresh();
    await screen.findByText("Não calculável");
    expect(reads.at(-1)?.columns).not.toContain("valor_cobrado");
    expect(screen.getByText("OS-SINTETICA")).toBeInTheDocument();
    expect(inserts).toHaveLength(0);
  });
  it("invalida revisão antiga e não aplica avaliação contra vínculo alterado durante revalidação", async () => {
    render(<CommercialOrderReviewPanel leadId={ID} />);
    await ready();
    evaluate();
    await screen.findByRole("region", { name: "Avaliação técnica local" });
    order = { ...baseOrder };
    evaluate();
    await screen.findByText(/A solicitação ou OS mudou/);
    expect(quote()).toBeNull();
    expect(screen.getByText("OS-SINTETICA")).toBeInTheDocument();
    evaluate();
    await screen.findByRole("region", { name: "Avaliação técnica local" });
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    refresh();
    await screen.findByRole("alert");
    expect(quote()).toBeNull();
    expect(screen.queryByText(MESSAGE)).toBeNull();
  });
  it("rejeita OS ausente quando aberto de uma ordem vinculada e ignora leitura antiga de outro lead", async () => {
    const result = render(
      <CommercialOrderReviewPanel leadId={ID} expectedOrderId={ID} />,
    );
    await screen.findByRole("alert");
    const g = gate();
    deferOrder = g.wait;
    result.rerender(<CommercialOrderReviewPanel leadId={ID} />);
    await waitFor(() => expect(deferOrder).toBeNull());
    lead = {
      ...baseLead,
      id: OTHER,
      wa_message: "Outra solicitação sintética",
    };
    result.rerender(<CommercialOrderReviewPanel leadId={OTHER} />);
    await screen.findByText("Outra solicitação sintética");
    await act(async () => g.release());
    expect(screen.queryByText(MESSAGE)).toBeNull();
    expect(screen.getByText("Outra solicitação sintética")).toBeInTheDocument();
  });
  it("duplo clique e perda do ACK do create real conciliam a mesma OS sem valores de orçamento", async () => {
    render(<CommercialOrderReviewPanel leadId={ID} />);
    await ready();
    evaluate();
    await screen.findByRole("region", { name: "Avaliação técnica local" });
    fireEvent.click(
      screen.getByRole("button", { name: "Criar OS deste chamado" }),
    );
    const dialog = await screen.findByRole("dialog");
    const submit = within(dialog).getByRole("button", {
      name: "Confirmar atendimento e criar OS",
    });
    expect(submit).toBeDisabled();
    fireEvent.change(within(dialog).getByLabelText("Nome do cliente"), {
      target: { value: "Cliente sintético" },
    });
    fireEvent.change(
      within(dialog).getByLabelText("WhatsApp do cliente (com DDD)"),
      { target: { value: "41999999999" } },
    );
    fireEvent.click(within(dialog).getByRole("checkbox"));
    expect(submit).not.toBeDisabled();
    const g = gate();
    deferInsert = g.wait;
    failAck = true;
    fireEvent.click(submit);
    fireEvent.click(submit);
    await waitFor(() => expect(inserts).toHaveLength(1));
    await act(async () => g.release());
    await screen.findByText(/OS-OTI-/);
    expect(quote()).toBeNull();
    expect(inserts).toHaveLength(1);
    expect(inserts[0]).toMatchObject({
      id: ID,
      lead_id: ID,
      status: "recebida",
      city: "curitiba",
      service_slug: "formatacao",
      sintomas: "relato sintético",
    });
    expect(inserts[0]).not.toHaveProperty("valor_cobrado");
    expect(inserts[0]).not.toHaveProperty("custo_real");
    expect(inserts[0]).not.toHaveProperty("wa_message");
    expect(
      screen.queryByRole("button", { name: "Criar OS deste chamado" }),
    ).toBeNull();
  });
  it("duas criações concorrentes pelo handler convergem para a mesma chave persistida", async () => {
    const invoke = (name: string) =>
      (createSeoOrder as unknown as (args: unknown) => Promise<unknown>)({
        data: { leadId: ID, name, phone: "41999999999", confirmed: true },
        context: { userId: "synthetic-admin", supabase: mocks },
      });
    const gateInsert = gate();
    deferInsert = gateInsert.wait;
    const first = invoke("Primeiro operador sintético");
    await waitFor(() => expect(inserts).toHaveLength(1));
    const second = await invoke("Segundo operador sintético");
    gateInsert.release();
    const old = await first;
    expect(inserts.map((p) => p.id)).toEqual([ID, ID]);
    expect(second).toMatchObject({ id: ID, alreadyExists: false });
    expect(old).toMatchObject({
      id: ID,
      protocolo: order?.protocolo,
      alreadyExists: true,
    });
    expect(order?.cliente_nome).toBe("Segundo operador sintético");
    expect(order?.valor_cobrado).toBeNull();
  });
  it("reativa o contrato de autenticação e confirmação no handler de criação", async () => {
    const invoke = (data: unknown) =>
      (createSeoOrder as unknown as (args: unknown) => Promise<unknown>)({
        data,
        context: { userId: "synthetic-admin", supabase: mocks },
      });
    const data = {
      leadId: ID,
      name: "Cliente sintético",
      phone: "41999999999",
      confirmed: true,
    };
    expect(() => invoke({ ...data, confirmed: false })).toThrow();
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    await expect(invoke(data)).rejects.toThrow(/Acesso restrito/);
    expect(inserts).toHaveLength(0);
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    order = { ...baseOrder };
    await expect(invoke(data)).resolves.toMatchObject({
      id: ID,
      alreadyExists: true,
    });
    expect(inserts).toHaveLength(0);
  });
});
