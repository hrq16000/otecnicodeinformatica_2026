import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WhatsAppFunnelOnDemand } from "@/components/WhatsAppFunnelOnDemand";
import { MemoryRouter } from "@/lib/router-compat";
import {
  CHAT_LOCATION,
  CHAT_RESULT_KEY,
  CHAT_SESSION_KEY,
  consumeChatIntent,
  clearChatResult,
  readChatResult,
  openFunilComChat,
} from "@/lib/funnel/chatBridge";
import { EMPTY_ANSWERS, STORAGE_KEY } from "@/lib/funnel/triageConfig";
import { loadPersisted, persist } from "@/lib/funnel/triageMachine";
import { DiagnosticoIa } from "./DiagnosticoIa";
import { HomeChatTriagem } from "./HomeChatTriagem";
import type { TriagemChatOutput } from "@/lib/triagemChat.functions";

const mock = vi.hoisted(() => ({
  server: vi.fn(),
  record: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mock.server }));
vi.mock("@/lib/diagnosticoIa.functions", () => ({
  sugerirServico: vi.fn(),
  SERVICOS_IA: { "computador-nao-liga": "Computador não liga" },
}));
vi.mock("@/lib/funnelSubmission", () => ({
  getSessionId: () => "qa-chat-bridge",
  makeSubmissionId: () => "00000000-0000-4000-8000-000000000001",
  recordSubmission: mock.record,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: vi.fn().mockResolvedValue({ error: null, data: null }),
    }),
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
  },
}));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({
      to,
      children,
      ...rest
    }: {
      to: string;
      children: React.ReactNode;
    }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
  };
});

const relato = "notebook não liga e cheira queimado";
const result = {
  servico: "computador-nao-liga",
  nome: "Computador não liga",
  href: "/servicos/computador-nao-liga",
  motivo: "Possível falha elétrica",
  verificacaoSegura: "Não energizar",
  modalidade: "coleta",
  urgencia: "alta",
};
const openSpy = vi.fn();

beforeEach(() => {
  vi.stubEnv("VITE_HOME_CHAT_ENABLED", "false");
  sessionStorage.clear();
  mock.server.mockReset().mockResolvedValue(result);
  mock.record.mockClear();
  openSpy.mockClear();
  vi.stubGlobal("open", openSpy);
  vi.stubGlobal("gtag", vi.fn());
  window.history.replaceState(null, "", "/?utm_source=qa-chat&utm_medium=test");
});

afterEach(() => {
  cleanup();
  clearChatResult();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  window.history.replaceState(null, "", "/");
});

async function runDiagnostic() {
  render(
    <MemoryRouter>
      <DiagnosticoIa />
      <WhatsAppFunnelOnDemand />
    </MemoryRouter>,
  );
  fireEvent.change(
    screen.getByRole("textbox", { name: "Descreva o problema" }),
    { target: { value: relato } },
  );
  fireEvent.click(screen.getByRole("button", { name: "Indicar serviço" }));
  const next = await screen.findByRole("button", {
    name: "Continuar para agendamento",
  });
  await waitFor(() =>
    expect(
      readChatResult(),
    ).toMatchObject({
      description: relato,
      diagnosis: result.nome,
      category: result.servico,
    }),
  );
  expect(JSON.parse(sessionStorage.getItem(CHAT_RESULT_KEY) ?? "null")).toEqual({ version: 1, state: "memory-only" });
  expect(sessionStorage.getItem(CHAT_RESULT_KEY)).not.toContain(relato);
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(next);
  return screen.findByRole("dialog", {}, { timeout: 5000 });
}

describe("Diagnóstico IA → modal canônico", () => {
  it("chat estruturado abre modal real com campos válidos, sem lead nem WhatsApp antes da revisão", async () => {
    const structured: TriagemChatOutput = {
      pronto: true,
      proximaPergunta: null,
      extracao: {
        equipment: "pc",
        symptom: "nao-liga-placa",
        tipo: "notebook",
        liga: "nao-liga",
        servicoSlug: "computador-nao-liga",
        urgencia: "alta",
        modalidade: "coleta",
      },
      motivo: "A classificação é preliminar.",
    };
    const analisar = vi.fn().mockResolvedValue(structured);
    const url = window.location.href;
    render(
      <MemoryRouter>
        <HomeChatTriagem analisar={analisar} onFallback={vi.fn()} />
        <WhatsAppFunnelOnDemand />
      </MemoryRouter>,
    );
    fireEvent.change(
      screen.getByRole("textbox", { name: "Descreva o problema" }),
      { target: { value: relato } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
    const cta = await screen.findByRole("button", {
      name: "Continuar Atendimento com este Diagnóstico",
    });
    expect(mock.record).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
    fireEvent.click(cta);
    await screen.findByRole("dialog", {}, { timeout: 5000 });
    expect(loadPersisted(STORAGE_KEY)).toMatchObject({
      customerType: null,
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: { tipo: "notebook", liga: "nao-liga" },
      urgency: null,
    });
    expect(analisar).toHaveBeenCalledTimes(1);
    expect(window.location.href).toBe(url);
    expect(mock.record).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("continua sem nova chamada, preserva URL e exige confirmação real do ramo/localidade", async () => {
    const original = window.location.href;
    const dialog = await runDiagnostic();
    expect(mock.server).toHaveBeenCalledTimes(1);
    expect(window.location.href).toBe(original);
    expect(openSpy).not.toHaveBeenCalled();
    expect(mock.record).not.toHaveBeenCalled();
    expect(loadPersisted(STORAGE_KEY)).toMatchObject({
      customerType: null,
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: { tipo: "notebook", liga: "nao-liga" },
      urgency: null,
    });
    expect(loadPersisted(STORAGE_KEY)?.fields).not.toHaveProperty("bairro");
    await act(async () => {
      fireEvent.click(
        within(dialog).getByRole("radio", {
          name: /Para mim ou minha residência/i,
        }),
      );
    });
    await waitFor(() =>
      expect(dialog.textContent).toMatch(/principal objetivo/i),
    );
    expect(dialog.textContent).not.toMatch(/Qual o equipamento\?/i);
    expect(loadPersisted(STORAGE_KEY)?.fields).toMatchObject({
      tipo: "notebook",
      liga: "nao-liga",
    });
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("com opções técnicas restauradas exige qualificação privada e mantém gate de coleta, sem WhatsApp", { timeout: 15000 }, async () => {
    persist(STORAGE_KEY, {
      ...EMPTY_ANSWERS,
      customerType: "residential",
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: {
        nome: "Cliente QA",
        bairro: "Batel, Curitiba",
        tipo: "notebook",
        liga: "nao-liga",
        __event: "hoje",
      },
      urgency: "72h",
    });
    expect(loadPersisted(STORAGE_KEY)?.fields).not.toHaveProperty("nome");
    expect(loadPersisted(STORAGE_KEY)?.fields).not.toHaveProperty("bairro");
    const dialog = await runDiagnostic();
    fireEvent.change(within(dialog).getByLabelText(/Seu nome/i), { target: { value: "Cliente QA" } });
    fireEvent.change(within(dialog).getByLabelText(/Bairro e cidade/i), { target: { value: "Batel, Curitiba" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Continuar" }));
    // Restored technical options do not restore legal/modality acceptance.
    const modality = await within(dialog).findByRole("region", { name: "Referência do atendimento" });
    expect(within(modality).getByText("Coleta e entrega", { exact: true })).toBeVisible();
    expect(dialog.textContent).not.toMatch(/ciência e aceite/i);
    expect(openSpy).not.toHaveBeenCalled();
    expect(mock.record).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Continuar" }));
    await waitFor(() => expect(dialog.textContent).toMatch(/ciência e aceite/i), { timeout: 3000 });
    expect(dialog.textContent).toMatch(/diagnóstico, escopo do reparo/i);
    expect(dialog.textContent).toMatch(/pré-requisitos/i);
    expect(
      within(dialog).getByRole("button", { name: "Continuar" }),
    ).toHaveAttribute("aria-disabled", "true");
    expect(openSpy).not.toHaveBeenCalled();
    expect(loadPersisted(STORAGE_KEY)?.finalNotes).toBe("");
    expect(sessionStorage.getItem(STORAGE_KEY)).not.toContain("Cliente QA");
    expect(sessionStorage.getItem(STORAGE_KEY)).not.toContain("Batel");
    expect(sessionStorage.getItem(STORAGE_KEY)).not.toContain(relato);
    expect(sessionStorage.getItem(CHAT_SESSION_KEY)).toBeNull();
    expect(
      readChatResult(),
    ).toMatchObject({ description: relato });
    expect(sessionStorage.getItem(CHAT_RESULT_KEY)).not.toContain(relato);
    expect(JSON.stringify(vi.mocked(window.gtag).mock.calls)).not.toContain(
      relato,
    );

    fireEvent.change(within(dialog).getByLabelText(/Faixa de distância/i), {
      target: { value: "f1" },
    });
    for (const box of within(dialog).getAllByRole("checkbox")) {
      await act(async () => {
        fireEvent.click(box);
      });
    }
    fireEvent.click(within(dialog).getByRole("button", { name: "Continuar" }));
    await waitFor(
      () => expect(dialog.textContent).toMatch(/Triagem completa/i),
      { timeout: 3000 },
    );
    expect(dialog.textContent).toContain(relato);
    expect(openSpy).not.toHaveBeenCalled();
    mock.record.mockClear();
    fireEvent.click(within(dialog).getByRole("checkbox", { name: /Conferi os dados/ }));
    fireEvent.click(
      within(dialog).getByRole("button", { name: /Agendar agora/i }),
    );
    await waitFor(() => expect(openSpy).toHaveBeenCalledTimes(1));
    const url = new URL(String(openSpy.mock.calls[0][0]));
    const message = url.searchParams.get("text");
    expect(url.hostname).toBe("wa.me");
    expect(message).toContain(relato);
    expect(message).toContain("Orçamento sujeito à avaliação");
    expect(message).toContain("Serviço sugerido (preliminar)");
    expect(mock.record).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(vi.mocked(window.gtag).mock.calls)).not.toContain(
      relato,
    );
  });

  it("recupera diagnóstico em memória após remount sem repetir IA ou registro e mantém revisão obrigatória", async () => {
    const first = render(
      <MemoryRouter>
        <DiagnosticoIa />
      </MemoryRouter>,
    );
    fireEvent.change(
      screen.getByRole("textbox", { name: "Descreva o problema" }),
      { target: { value: relato } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Indicar serviço" }));
    await screen.findByRole("button", { name: "Continuar para agendamento" });
    first.unmount();
    render(
      <MemoryRouter>
        <DiagnosticoIa />
        <WhatsAppFunnelOnDemand />
      </MemoryRouter>,
    );
    const next = await screen.findByRole("button", {
      name: "Continuar para agendamento",
    });
    expect(
      screen.getByRole("textbox", { name: "Descreva o problema" }),
    ).toHaveValue(relato);
    expect(mock.server).toHaveBeenCalledTimes(1);
    expect(mock.record).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(next);
    await screen.findByRole("dialog");
    expect(loadPersisted(STORAGE_KEY)?.symptom).toBe("nao-liga-placa");
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("intenção guarda relato apenas em memória, sem transcript no evento, storage ou URL", () => {
    const listen = vi.fn();
    window.addEventListener("wa-funnel:open", listen);
    try {
      const before = window.location.href;
      openFunilComChat(
        { equipment: "pc", diagnosis: result.nome, category: result.servico },
        relato,
      );
      expect(sessionStorage.getItem(CHAT_SESSION_KEY)).toBeNull();
      expect(JSON.stringify(sessionStorage)).not.toContain(relato);
      expect(listen.mock.calls[0][0].detail).toEqual({
        location: CHAT_LOCATION,
      });
      expect(window.location.href).toBe(before);
      expect(consumeChatIntent()).toMatchObject({
        equipment: "pc", description: relato, diagnosis: result.nome, category: result.servico,
      });
      expect(consumeChatIntent()).toBeNull();
      expect(openSpy).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener("wa-funnel:open", listen);
    }
  });
});
