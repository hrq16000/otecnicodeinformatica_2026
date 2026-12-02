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
import { MemoryRouter } from "@/lib/router-compat";
import { WhatsAppFunnelOnDemand } from "@/components/WhatsAppFunnelOnDemand";
import { DiagnosticoIa } from "./DiagnosticoIa";
import {
  EMPTY_ANSWERS,
  ROUTE_MIN_PRICE,
  STORAGE_KEY,
} from "@/lib/funnel/triageConfig";
import { persist } from "@/lib/funnel/triageMachine";
import type { DiagnosticoIa as Resultado } from "@/lib/diagnosticoIa.functions";

const { sugerirMock, chatMock, recordMock, openMock } = vi.hoisted(() => ({
  sugerirMock: vi.fn(),
  chatMock: vi.fn(),
  recordMock: vi.fn().mockResolvedValue(undefined),
  openMock: vi.fn((_url?: string | URL) => ({}) as Window),
}));

vi.mock("@/lib/diagnosticoIa.functions", () => ({
  sugerirServico: sugerirMock,
}));
vi.mock("@/lib/triagemChat.functions", () => ({ triagemChat: chatMock }));
vi.mock("@/lib/funnelSubmission", () => ({
  getSessionId: () => "qa-synthetic-session",
  recordSubmission: recordMock,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
    }),
    auth: {
      getSession: vi
        .fn()
        .mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
  },
}));

const relato = "Notebook está lento ao abrir programas QA-TRANSCRIPT-527";
const resultado: Resultado = {
  servico: "computador-lento",
  nome: "Computador lento",
  href: "/servicos/computador-lento",
  motivo: "O sintoma pode estar relacionado ao sistema.",
  verificacaoSegura: "Observe quais programas estão abertos.",
  modalidade: "domicilio",
  urgencia: "media",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("VITE_HOME_CHAT_ENABLED", "false");
  chatMock.mockReset();
  sugerirMock.mockReset();
  vi.stubGlobal("open", openMock);
  vi.stubGlobal(
    "fetch",
    vi.fn().mockRejectedValue(new Error("Rede proibida em QA")),
  );
  (window as Window & { __waFunnelQueue?: unknown[] }).__waFunnelQueue = [];
});

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  delete (window as Window & { __waFunnelQueue?: unknown[] }).__waFunnelQueue;
  window.history.replaceState(null, "", "/");
});

function montar() {
  render(
    <MemoryRouter>
      <DiagnosticoIa />
      <WhatsAppFunnelOnDemand />
    </MemoryRouter>,
  );
}

async function enviar() {
  fireEvent.change(
    screen.getByRole("textbox", { name: "Descreva o problema" }),
    { target: { value: relato } },
  );
  fireEvent.click(screen.getByRole("button", { name: "Indicar serviço" }));
}

const dialog = () => within(screen.getByRole("dialog"));
const click = (name: string | RegExp) =>
  act(async () => {
    (
      dialog().queryByRole("radio", { name }) ??
      dialog().getByRole("button", { name })
    ).click();
  });

describe("Home: triagem preliminar e handoff sem dados livres", () => {
  it(
    "confirma o notebook, reaproveita o sintoma, revisa o valor canônico e não envia",
    { timeout: 20000 },
    async () => {
      window.history.replaceState(null, "", "/?utm_source=qa");
      sugerirMock.mockResolvedValue(resultado);
      montar();
      await enviar();
      await screen.findByText("Diagnóstico preliminar");
      expect(screen.getByRole("log")).toHaveAttribute("aria-live", "polite");
      expect(sugerirMock).toHaveBeenCalledWith({ data: { descricao: relato } });
      expect(recordMock).not.toHaveBeenCalled();
      expect(openMock).not.toHaveBeenCalled();
      expect(window.location.href).not.toContain("QA-TRANSCRIPT");
      fireEvent.change(
        screen.getByLabelText("Confirme o equipamento (opcional)"),
        { target: { value: "notebook" } },
      );
      fireEvent.click(
        screen.getByRole("button", { name: "Continuar com este diagnóstico" }),
      );
      await screen.findByRole("dialog");
      expect(
        dialog().getByText(
          /Contexto: atendimento solicitado após a triagem inicial da Home/,
        ),
      ).toBeInTheDocument();
      await click(/Para mim ou minha residência/i);
      await waitFor(() =>
        expect(
          dialog().getByRole("radio", { name: /^Notebook$/ }),
        ).toHaveAttribute("aria-checked", "true"),
      );
      expect(
        dialog().getByRole("radio", { name: /Remover vírus ou lentidão/i }),
      ).toHaveAttribute("aria-checked", "true");
      await click("Liga e inicia normalmente");
      const inputs = screen
        .getByRole("dialog")
        .querySelectorAll<HTMLInputElement>(
          "input[type='text'], input:not([type])",
        );
      for (const [i, value] of ["Cliente QA", "Batel"].entries()) {
        fireEvent.change(inputs[i], { target: { value } });
      }
      await click("Continuar");
      await waitFor(
        () =>
          expect(screen.getByRole("dialog").textContent).toMatch(/urgência/i),
        { timeout: 5000 },
      );
      await click("Há poucos dias");
      await click(/Próximas 72 horas úteis/i);
      await waitFor(
        () =>
          expect(screen.getByRole("dialog").textContent).toMatch(
            /Visita técnica/i,
          ),
        { timeout: 5000 },
      );
      expect(screen.getByRole("dialog").textContent).toContain(
        ROUTE_MIN_PRICE.visita,
      );
      await click("Continuar");
      await waitFor(() =>
        expect(dialog().getAllByRole("checkbox").length).toBeGreaterThan(0),
      );
      for (const box of dialog().getAllByRole("checkbox")) fireEvent.click(box);
      await click("Continuar");
      await dialog().findByText("Triagem completa");
      expect(
        dialog().getByText(/tentamos registrar os dados da solicitação/i),
      ).toBeInTheDocument();
      const preview = dialog().getByRole("button", {
        name: /Prévia da mensagem do WhatsApp/i,
      });
      if (preview.getAttribute("aria-expanded") !== "true")
        fireEvent.click(preview);
      expect(screen.getByRole("dialog").textContent).toContain(
        ROUTE_MIN_PRICE.visita,
      );
      expect(screen.getByRole("dialog").textContent).not.toContain(
        "QA-TRANSCRIPT-527",
      );
      expect(
        dialog().getByRole("button", { name: "Confirmar e abrir WhatsApp" }),
      ).toBeDisabled();
      expect(recordMock).not.toHaveBeenCalled();
      expect(openMock).not.toHaveBeenCalled();
      expect(window.location.search).toBe("?utm_source=qa");
      expect(JSON.stringify(sessionStorage)).not.toContain("QA-TRANSCRIPT-527");
      // Teste de integração: somente um stub de window.open/recordSubmission é acionado.
      fireEvent.click(
        dialog().getByRole("checkbox", {
          name: /Li e revisei a prévia acima/i,
        }),
      );
      await click("Confirmar e abrir WhatsApp");
      await waitFor(() => expect(openMock).toHaveBeenCalledTimes(1));
      const url = new URL(String(openMock.mock.calls[0][0]));
      const message = url.searchParams.get("text") ?? "";
      expect(url.hostname).toBe("wa.me");
      expect(message).toContain(ROUTE_MIN_PRICE.visita);
      expect(message).toMatch(/Visita técnica/i);
      expect(message).not.toContain("QA-TRANSCRIPT-527");
      expect(recordMock).toHaveBeenCalledTimes(1);
      expect(JSON.stringify(recordMock.mock.calls)).not.toContain(
        "QA-TRANSCRIPT-527",
      );
    },
  );

  it("handoff já qualificado mostra modalidade antes dos termos e não abre WhatsApp", async () => {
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
    montar();
    window.dispatchEvent(
      new CustomEvent("wa-funnel:open", {
        detail: {
          location: "home_diagnostico_ia",
          confirmedChat: {
            equipment: "pc",
            symptom: "nao-liga-placa",
            fields: { tipo: "notebook", liga: "nao-liga" },
          },
        },
      }),
    );
    const modal = await screen.findByRole("dialog");
    expect(modal.textContent).toContain(ROUTE_MIN_PRICE.coleta);
    expect(modal.textContent).toMatch(/coleta/i);
    expect(within(modal).queryByRole("checkbox")).not.toBeInTheDocument();
    expect(openMock).not.toHaveBeenCalled();
    expect(recordMock).not.toHaveBeenCalled();
    await click("Continuar");
    await waitFor(() =>
      expect(within(modal).getAllByRole("checkbox").length).toBeGreaterThan(0),
    );
  });

  it(
    "chat estruturado confirma IDs, aplica no modal real e conserva revisão",
    { timeout: 20000 },
    async () => {
      vi.stubEnv("VITE_HOME_CHAT_ENABLED", "true");
      vi.stubGlobal("IntersectionObserver", undefined);
      window.history.replaceState(null, "", "/?utm_source=qa");
      chatMock.mockResolvedValue({
        pronto: true,
        proximaPergunta: null,
        extracao: {
          equipment: "pc",
          symptom: "virus-lentidao",
          tipo: "notebook",
          liga: "liga-normal",
          urgencia: "alta",
          modalidade: "visita",
        },
        motivo: "O relato indica lentidão.",
      });
      montar();
      await screen.findByText("Triagem por IA");
      fireEvent.change(
        screen.getByRole("textbox", { name: "Descreva o problema" }),
        { target: { value: relato } },
      );
      fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
      const cta = await screen.findByRole("button", {
        name: "Confirmar sugestões e continuar",
      });
      expect(openMock).not.toHaveBeenCalled();
      expect(recordMock).not.toHaveBeenCalled();
      fireEvent.click(cta);
      await screen.findByRole("dialog");
      await click(/Para mim ou minha residência/i);
      await waitFor(() =>
        expect(
          dialog().getByRole("radio", { name: /^Notebook$/ }),
        ).toHaveAttribute("aria-checked", "true"),
      );
      expect(
        dialog().getByRole("radio", { name: /Remover vírus ou lentidão/i }),
      ).toHaveAttribute("aria-checked", "true");
      expect(
        dialog().getByRole("radio", { name: /Liga e inicia normalmente/i }),
      ).toHaveAttribute("aria-checked", "true");
      const inputs = screen
        .getByRole("dialog")
        .querySelectorAll<HTMLInputElement>(
          "input[type='text'], input:not([type])",
        );
      for (const [i, value] of ["Cliente QA", "Batel"].entries()) {
        fireEvent.change(inputs[i], { target: { value } });
      }
      await click("Continuar");
      await waitFor(() =>
        expect(screen.getByRole("dialog").textContent).toMatch(/urgência/i),
      );
      await click("Há poucos dias");
      await click(/Próximas 72 horas úteis/i);
      await waitFor(() =>
        expect(screen.getByRole("dialog").textContent).toMatch(
          /Visita técnica/i,
        ),
      );
      expect(screen.getByRole("dialog").textContent).toContain(
        ROUTE_MIN_PRICE.visita,
      );
      await click("Continuar");
      await waitFor(() =>
        expect(dialog().getAllByRole("checkbox").length).toBeGreaterThan(0),
      );
      for (const box of dialog().getAllByRole("checkbox")) fireEvent.click(box);
      await click("Continuar");
      await dialog().findByText("Triagem completa");
      const preview = dialog().getByRole("button", {
        name: /Prévia da mensagem do WhatsApp/i,
      });
      if (preview.getAttribute("aria-expanded") !== "true")
        fireEvent.click(preview);
      expect(screen.getByRole("dialog").textContent).toContain(
        ROUTE_MIN_PRICE.visita,
      );
      expect(
        dialog().getByRole("button", { name: "Confirmar e abrir WhatsApp" }),
      ).toBeDisabled();
      expect(window.location.search).toBe("?utm_source=qa");
      expect(JSON.stringify(sessionStorage)).not.toContain("QA-TRANSCRIPT-527");
      expect(openMock).not.toHaveBeenCalled();
      expect(recordMock).not.toHaveBeenCalled();
      fireEvent.click(
        dialog().getByRole("checkbox", {
          name: /Li e revisei a prévia acima/i,
        }),
      );
      await click("Confirmar e abrir WhatsApp");
      await waitFor(() => expect(openMock).toHaveBeenCalledTimes(1));
      const message =
        new URL(String(openMock.mock.calls[0][0])).searchParams.get("text") ??
        "";
      expect(message).toContain(ROUTE_MIN_PRICE.visita);
      expect(message).not.toContain("QA-TRANSCRIPT-527");
      expect(recordMock).toHaveBeenCalledTimes(1);
      expect(JSON.stringify(recordMock.mock.calls)).not.toContain(
        "QA-TRANSCRIPT-527",
      );
    },
  );

  it.each([
    "Muitas consultas agora. Tente novamente em instantes.",
    "Serviço de IA não configurado.",
  ])(
    "mantém o rascunho editável e oferece triagem manual: %s",
    async (message) => {
      sugerirMock.mockRejectedValue(new Error(message));
      montar();
      await enviar();
      expect(await screen.findByRole("alert")).toHaveTextContent(message);
      expect(
        screen.getByRole("textbox", { name: "Descreva o problema" }),
      ).toHaveValue(relato);
      expect(
        screen.getByRole("button", { name: "Continuar com a triagem manual" }),
      ).toBeEnabled();
      expect(recordMock).not.toHaveBeenCalled();
      expect(openMock).not.toHaveBeenCalled();
    },
  );
});
