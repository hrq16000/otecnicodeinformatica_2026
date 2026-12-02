import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TriagemChatOutput } from "@/lib/triagemChat.functions";
import { HomeChatTriagem } from "./HomeChatTriagem";
import { DiagnosticoIa } from "./DiagnosticoIa";
import {
  AI_USER_MESSAGE,
  AI_DIAGNOSTICO_CONCLUIDO,
} from "@/lib/ai-triage-engine.js";

const resultado: TriagemChatOutput = {
  pronto: true,
  proximaPergunta: null,
  extracao: {
    equipment: "pc",
    symptom: "nao-liga-placa",
    tipo: "notebook",
    liga: "liga-nao-inicia",
    urgencia: "alta",
    modalidade: "coleta",
  },
  motivo: "O relato indica possível defeito de placa.",
};
const pergunta: TriagemChatOutput = {
  pronto: false,
  proximaPergunta: "Qual equipamento está apresentando o problema?",
  extracao: {},
  motivo: "Ainda faltam informações para identificar o problema.",
};
const mocks = vi.hoisted(() => ({ sugerir: vi.fn(), chat: vi.fn() }));
vi.mock("@/lib/diagnosticoIa.functions", () => ({
  sugerirServico: mocks.sugerir,
}));
vi.mock("@/lib/triagemChat.functions", () => ({ triagemChat: mocks.chat }));

beforeEach(() => {
  vi.stubEnv("VITE_HOME_CHAT_ENABLED", "false");
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  mocks.sugerir.mockReset();
  mocks.chat.mockReset();
});

describe("Home: chat estruturado, SSR e handoff", () => {
  it("preserva textarea e alternativa guiada no HTML mesmo com o chat habilitado", () => {
    vi.stubEnv("VITE_HOME_CHAT_ENABLED", "true");
    const html = renderToStaticMarkup(<DiagnosticoIa />);
    expect(html).toContain("Conte o que o computador está fazendo");
    expect(html).toContain("textarea");
    expect(html).toContain("Indicar serviço");
    expect(html).toContain("/diagnostico-60s");
    expect(html).not.toContain("Triagem por IA");
  });

  it("sem flag mantém o formulário single-shot e não chama chat", () => {
    render(<DiagnosticoIa />);
    expect(
      screen.getByRole("button", { name: "Indicar serviço" }),
    ).toBeVisible();
    expect(screen.queryByText("Triagem por IA")).not.toBeInTheDocument();
    expect(mocks.chat).not.toHaveBeenCalled();
  });

  it("com flag e seção visível carrega chat sem chamar IA", async () => {
    vi.stubEnv("VITE_HOME_CHAT_ENABLED", "true");
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<DiagnosticoIa />);
    expect(await screen.findByText("Triagem por IA")).toBeVisible();
    expect(mocks.chat).not.toHaveBeenCalled();
    expect(mocks.sugerir).not.toHaveBeenCalled();
  });

  it("pergunta estruturada, orientação local imediata, confirmação de IDs sem relato nem WhatsApp", async () => {
    let complete!: (value: TriagemChatOutput) => void;
    const analisar = vi
      .fn()
      .mockResolvedValueOnce(pergunta)
      .mockImplementationOnce(
        () =>
          new Promise<TriagemChatOutput>((resolve) => {
            complete = resolve;
          }),
      );
    const abrir = vi.fn();
    const popup = vi.spyOn(window, "open").mockReturnValue(null);
    window.addEventListener("wa-funnel:open", abrir);
    try {
      render(<HomeChatTriagem analisar={analisar} onFallback={vi.fn()} />);
      expect(screen.getByRole("log")).toHaveAttribute("aria-live", "polite");
      fireEvent.click(screen.getByRole("button", { name: "Não liga" }));
      await screen.findByText(pergunta.proximaPergunta!);
      const input = screen.getByRole("textbox", {
        name: "Descreva o problema",
      });
      expect(input).toHaveFocus();
      const description = "Notebook liga mas tela preta QA-TRANSCRIPT-CHAT";
      fireEvent.change(input, { target: { value: description } });
      fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
      expect(analisar).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(input, { key: "Enter" });
      expect(analisar).toHaveBeenLastCalledWith({
        mensagens: [
          { role: "user", content: "Não liga" },
          { role: "assistant", content: pergunta.proximaPergunta },
          { role: "user", content: description },
        ],
        known: {},
      });
      expect(screen.getByRole("status")).toHaveTextContent("Digitando…");
      expect(screen.getByText("Orientação local preliminar")).toBeVisible();
      await act(async () => complete(resultado));
      const cta = screen.getByRole("button", {
        name: "Confirmar sugestões e continuar",
      });
      expect(
        screen.getByText("Não liga ou possível defeito de placa"),
      ).toBeVisible();
      expect(cta).toHaveFocus();
      expect(cta).toHaveAttribute("data-wa-funnel", "required");
      expect(abrir).not.toHaveBeenCalled();
      fireEvent.click(cta);
      const detail = (abrir.mock.calls[0][0] as CustomEvent).detail;
      expect(detail).toMatchObject({
        location: "home_diagnostico_ia",
        confirmedChat: {
          equipment: "pc",
          symptom: "nao-liga-placa",
          fields: { tipo: "notebook", liga: "liga-nao-inicia" },
        },
      });
      expect(detail.trigger).toBe(cta);
      const { trigger: _trigger, ...serializable } = detail;
      expect(JSON.stringify(serializable)).not.toContain("QA-TRANSCRIPT-CHAT");
      expect(JSON.stringify(serializable)).not.toContain("urgencia");
      expect(popup).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener("wa-funnel:open", abrir);
    }
  });

  it("publica uma orientação local por turno aceito e recebe o contrato F1 sem expor o relato", async () => {
    const analisar = vi.fn().mockResolvedValue(resultado);
    const diagnostic = vi.fn();
    const incoming = vi.fn();
    const funnel = vi.fn();
    window.addEventListener(AI_DIAGNOSTICO_CONCLUIDO, diagnostic);
    window.addEventListener(AI_USER_MESSAGE, incoming);
    window.addEventListener("wa-funnel:open", funnel);
    try {
      const { unmount } = render(
        <HomeChatTriagem analisar={analisar} onFallback={vi.fn()} />,
      );
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: "notebook quente  QA-RELATO-SINTETICO" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
      expect(diagnostic).toHaveBeenCalledTimes(1);
      expect((diagnostic.mock.calls[0][0] as CustomEvent).detail).toMatchObject(
        {
          serviceId: "manutencao_preventiva",
          priceRange: "A definir após avaliação",
        },
      );
      expect(
        JSON.stringify((diagnostic.mock.calls[0][0] as CustomEvent).detail),
      ).not.toContain("QA-RELATO-SINTETICO");
      expect(incoming).not.toHaveBeenCalled();
      expect(funnel).not.toHaveBeenCalled();
      expect(analisar).toHaveBeenCalledTimes(1);
      await screen.findByRole("button", {
        name: "Confirmar sugestões e continuar",
      });
      window.dispatchEvent(
        new CustomEvent(AI_USER_MESSAGE, { detail: { text: "tela azul" } }),
      );
      expect(diagnostic).toHaveBeenCalledTimes(2);
      expect(analisar).toHaveBeenCalledTimes(1);
      expect(funnel).not.toHaveBeenCalled();
      unmount();
      window.dispatchEvent(
        new CustomEvent(AI_USER_MESSAGE, { detail: { text: "tela azul" } }),
      );
      expect(diagnostic).toHaveBeenCalledTimes(2);
    } finally {
      window.removeEventListener(AI_DIAGNOSTICO_CONCLUIDO, diagnostic);
      window.removeEventListener(AI_USER_MESSAGE, incoming);
      window.removeEventListener("wa-funnel:open", funnel);
    }
  });

  it("terceiro turno encerra mesmo se resposta pedir mais dados", async () => {
    const analisar = vi.fn().mockResolvedValue(pergunta);
    render(<HomeChatTriagem analisar={analisar} onFallback={vi.fn()} />);
    for (let i = 1; i <= 3; i++) {
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: "não sei" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
      await waitFor(() => expect(analisar).toHaveBeenCalledTimes(i));
      if (i < 3)
        await waitFor(() => expect(screen.getByRole("textbox")).toBeEnabled());
    }
    expect(
      await screen.findByRole("button", {
        name: "Continuar com a triagem manual",
      }),
    ).toBeVisible();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(analisar.mock.calls[2][0].mensagens).toHaveLength(5);
  });

  it.each([
    "Muitas consultas agora. Tente novamente em instantes.",
    "Serviço de IA não configurado.",
  ])(
    "falha %s preserva relato e oferece alternativa local sem chamada adicional",
    async (message) => {
      const analisar = vi.fn().mockRejectedValue(new Error(message));
      const onFallback = vi.fn();
      const descricao =
        "O notebook não liga depois que o carregador parou de funcionar.";
      render(<HomeChatTriagem analisar={analisar} onFallback={onFallback} />);
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: descricao },
      });
      fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(message);
      expect(analisar).toHaveBeenCalledExactlyOnceWith({
        mensagens: [{ role: "user", content: descricao }],
        known: {},
      });
      expect(screen.getByText("Orientação local preliminar")).toBeVisible();
      expect(
        screen.getByRole("button", { name: "Continuar com a triagem manual" }),
      ).toBeEnabled();
      fireEvent.click(
        screen.getByRole("button", { name: "Voltar ao formulário" }),
      );
      expect(onFallback).toHaveBeenCalledExactlyOnceWith(descricao);
    },
  );
});
