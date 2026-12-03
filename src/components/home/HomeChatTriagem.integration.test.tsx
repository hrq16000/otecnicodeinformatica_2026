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
import type { TriagemChatOutput as Resultado } from "@/lib/triagemChat.functions";
import { consumeChatIntent } from "@/lib/funnel/chatBridge";
import { commercialConfig } from "@/lib/config/commercial";
import { HomeChatTriagem } from "./HomeChatTriagem";
import { DiagnosticoIa } from "./DiagnosticoIa";

const resultado: Resultado = {
  pronto: true,
  proximaPergunta: null,
  extracao: {
    equipment: "pc",
    symptom: "nao-liga-placa",
    tipo: "notebook",
    liga: "nao-liga",
    servicoSlug: "computador-nao-liga",
    modalidade: "coleta",
    urgencia: "media",
  },
  motivo:
    "O sintoma informado corresponde a uma opção do catálogo. A classificação é preliminar.",
};
const pergunta: Resultado = {
  pronto: false,
  proximaPergunta: "Qual equipamento está apresentando o problema?",
  extracao: {},
  motivo: "Ainda faltam informações para identificar o problema.",
};
const mocks = vi.hoisted(() => ({
  sugerir: vi.fn(),
  available: vi.fn(),
  chat: vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.sugerir }));
vi.mock("@/lib/diagnosticoIa.functions", () => ({
  sugerirServico: vi.fn(),
  SERVICOS_IA: { "computador-nao-liga": "Computador não liga" },
}));
vi.mock("@/lib/triagemChat.functions", () => ({
  triagemChatDisponivel: mocks.available,
  triagemChat: mocks.chat,
}));

beforeEach(() => {
  sessionStorage.clear();
  vi.stubEnv("VITE_HOME_CHAT_ENABLED", "false");
  mocks.available.mockReset().mockResolvedValue(true);
  mocks.chat.mockReset();
});
afterEach(() => {
  cleanup();
  consumeChatIntent();
  sessionStorage.clear();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  mocks.sugerir.mockReset();
});

describe("Home: conversa curta, SSR e handoff", () => {
  it("preserva texto, textarea e botão no HTML mesmo com o chat habilitado", () => {
    vi.stubEnv("VITE_HOME_CHAT_ENABLED", "true");
    const html = renderToStaticMarkup(<DiagnosticoIa />);
    expect(html).toContain("Conte o que o computador está fazendo");
    expect(html).toContain("Descreva o sintoma com suas palavras.");
    expect(html).toContain("textarea");
    expect(html).toContain("Indicar serviço");
    expect(html).not.toContain("Técnico Virtual IA");
  });

  it("sem flag mantém single-shot e não monta a conversa", () => {
    render(<DiagnosticoIa />);
    expect(
      screen.getByRole("button", { name: "Indicar serviço" }),
    ).toBeVisible();
    expect(screen.queryByRole("log")).not.toBeInTheDocument();
  });

  it("com flag e seção visível carrega chat sem chamar IA", async () => {
    vi.stubEnv("VITE_HOME_CHAT_ENABLED", "true");
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<DiagnosticoIa />);
    expect(await screen.findByRole("log")).toBeVisible();
    expect(mocks.sugerir).not.toHaveBeenCalled();
    expect(mocks.chat).not.toHaveBeenCalled();
    expect(mocks.available).toHaveBeenCalledOnce();
  });

  it("sem chave no servidor preserva fallback, mesmo com flag ativa", async () => {
    vi.stubEnv("VITE_HOME_CHAT_ENABLED", "true");
    vi.stubGlobal("IntersectionObserver", undefined);
    mocks.available.mockResolvedValue(false);
    render(<DiagnosticoIa />);
    await waitFor(() => expect(mocks.available).toHaveBeenCalledOnce());
    expect(
      screen.getByRole("button", { name: "Indicar serviço" }),
    ).toBeVisible();
    expect(screen.queryByRole("log")).not.toBeInTheDocument();
  });

  it("dois turnos, espera real, teclado, diagnóstico e funil sem WhatsApp direto", async () => {
    let complete!: (value: Resultado) => void;
    const analisar = vi
      .fn()
      .mockResolvedValueOnce(pergunta)
      .mockImplementationOnce(
        () =>
          new Promise<Resultado>((resolve) => {
            complete = resolve;
          }),
      );
    const abrir = vi.fn();
    const submit = vi.fn();
    const aiSubmit = vi.fn();
    const completed = vi.fn();
    const popup = vi.spyOn(window, "open").mockReturnValue(null);
    window.addEventListener("wa-funnel:open", abrir);
    window.addEventListener("chat:user-submit", submit);
    window.addEventListener("ai:user-message", aiSubmit);
    window.addEventListener("ai:diagnostico-concluido", completed);
    try {
      render(<HomeChatTriagem analisar={analisar} onFallback={vi.fn()} />);
      const log = screen.getByRole("log");
      expect(log).toHaveAttribute("aria-live", "polite");
      expect(screen.getByText("Técnico Virtual IA")).toBeVisible();
      expect(screen.getByText("Online agora")).toBeVisible();
      expect(
        screen.getByText("Olá! Descreva o que está acontecendo", {
          exact: false,
        }),
      ).toBeVisible();
      for (const name of [
        "Lentidão/Vírus",
        "Tela Azul",
        "Superaquecendo",
        "Upgrade SSD",
        "Notebook molhou",
        "Wi-Fi caindo",
      ]) {
        expect(screen.getByRole("button", { name })).toBeVisible();
      }
      fireEvent.click(screen.getByRole("button", { name: "Não liga" }));
      expect(await screen.findByText(pergunta.proximaPergunta!)).toBeVisible();
      expect(analisar).toHaveBeenCalledTimes(1);
      const input = screen.getByRole("textbox", {
        name: "Descreva o problema",
      });
      expect(input).toHaveFocus();
      fireEvent.change(input, {
        target: { value: "Desde ontem, a luz do carregador não acende." },
      });
      fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
      expect(analisar).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(input, { key: "Enter" });
      expect(analisar).toHaveBeenLastCalledWith({
        mensagens: [
          { role: "user", content: "Não liga" },
          { role: "assistant", content: pergunta.proximaPergunta },
          {
            role: "user",
            content: "Desde ontem, a luz do carregador não acende.",
          },
        ],
        known: {},
      });
      expect(submit).toHaveBeenCalledTimes(2);
      expect((submit.mock.calls[0][0] as CustomEvent).detail).toEqual({
        source: "chat_ia",
      });
      expect((submit.mock.calls[1][0] as CustomEvent).detail).toEqual({
        source: "chat_ia",
      });
      expect(screen.getByRole("status")).toHaveTextContent("Digitando…");
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

      expect(aiSubmit).toHaveBeenCalledTimes(2);
      expect((aiSubmit.mock.calls[0][0] as CustomEvent).detail).toEqual({
        source: "chat_ia",
      });
      expect(completed).not.toHaveBeenCalled();
      await act(async () => complete(resultado));
      expect(completed).toHaveBeenCalledOnce();
      expect((completed.mock.calls[0][0] as CustomEvent).detail).toEqual({
        source: "chat_ia",
        servicoId: "computador-nao-liga",
        servico: "Computador não liga",
        urgencia: "media",
        modalidade: "coleta",
        precoEstimado: `A partir de ${commercialConfig.collection.minimumLabel}`,
        resumo: "Diagnóstico preliminar. Confirme os dados no funil.",
      });
      expect(
        screen.getByText(
          `A partir de ${commercialConfig.collection.minimumLabel}`,
        ),
      ).toBeVisible();
      expect(
        screen.getByRole("article", { name: "Diagnóstico preliminar" }),
      ).toBeVisible();
      const cta = screen.getByRole("button", {
        name: "Continuar Atendimento com este Diagnóstico",
      });
      expect(screen.getByText("Computador não liga")).toBeVisible();
      expect(screen.getByText("Atenção", { exact: true })).toBeVisible();
      expect(cta).toHaveAttribute("id", "btn-continuar-funil");
      expect(cta).toHaveFocus();
      expect(cta).toHaveAttribute("data-wa-funnel", "required");
      fireEvent.click(cta);
      expect(abrir).toHaveBeenCalledTimes(1);
      const event = abrir.mock.calls[0][0] as CustomEvent<{
        location: string;
        message: string;
      }>;
      expect(event.detail.location).toBe("home_diagnostico_ia");
      expect(event.detail).toEqual({ location: "home_diagnostico_ia" });
      expect(consumeChatIntent()).toMatchObject({
        equipment: "pc",
        symptom: "nao-liga-placa",
        fields: { tipo: "notebook", liga: "nao-liga" },
        description: "Não liga\nDesde ontem, a luz do carregador não acende.",
        estimatedUrgency: "media",
      });
      expect(popup).not.toHaveBeenCalled();
      expect(analisar).toHaveBeenCalledTimes(2);
    } finally {
      window.removeEventListener("wa-funnel:open", abrir);
      window.removeEventListener("chat:user-submit", submit);
      window.removeEventListener("ai:user-message", aiSubmit);
      window.removeEventListener("ai:diagnostico-concluido", completed);
    }
  });

  it("exibe e publica a referência comercial da modalidade canônica visita", async () => {
    const analisar = vi.fn().mockResolvedValue({
      ...resultado,
      extracao: { ...resultado.extracao, modalidade: "visita" },
    });
    const completed = vi.fn();
    window.addEventListener("ai:diagnostico-concluido", completed);
    try {
      render(<HomeChatTriagem analisar={analisar} onFallback={vi.fn()} />);
      fireEvent.click(screen.getByRole("button", { name: "Não liga" }));
      const label = `A partir de ${commercialConfig.presentialVisit.startingPriceLabel}`;
      expect(await screen.findByText(label)).toBeVisible();
      expect(
        screen.getByText("Modalidade sugerida: Visita técnica"),
      ).toBeVisible();
      expect(
        screen.getByText(
          `Até ${commercialConfig.presentialVisit.startingTimeLabel} de atendimento inicial`,
          { exact: false },
        ),
      ).toBeVisible();
      expect(completed).toHaveBeenCalledOnce();
      expect((completed.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
        modalidade: "visita",
        precoEstimado: label,
      });
    } finally {
      window.removeEventListener("ai:diagnostico-concluido", completed);
    }
  });

  it("ignora evento de conclusão externo sem uma resposta viva", () => {
    render(<HomeChatTriagem analisar={vi.fn()} onFallback={vi.fn()} />);
    act(() =>
      window.dispatchEvent(
        new CustomEvent("ai:diagnostico-concluido", {
          detail: {
            source: "chat_ia",
            servico: "Falso diagnóstico",
            precoEstimado: "R$ 1",
          },
        }),
      ),
    );
    expect(
      screen.queryByRole("article", { name: "Diagnóstico preliminar" }),
    ).not.toBeInTheDocument();
    expect(consumeChatIntent()).toBeNull();
  });

  it.each([
    ["Notebook não liga. Moro no Batel, Curitiba.", "Batel, Curitiba"],
    ["Notebook não liga.", undefined],
    ["Notebook não liga. Não moro no Batel, Curitiba.", undefined],
    [
      "Notebook não liga. Moro no Batel, Curitiba. Estou no Hauer, Curitiba.",
      undefined,
    ],
  ])(
    "só reaproveita localidade inequivocamente informada: %s",
    async (descricao, bairro) => {
      const analisar = vi.fn().mockResolvedValue({
        ...resultado,
        extracao: { ...resultado.extracao, localidade: "Batel, Curitiba" },
      });
      render(<HomeChatTriagem analisar={analisar} onFallback={vi.fn()} />);
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: descricao },
      });
      fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
      fireEvent.click(
        await screen.findByRole("button", {
          name: "Continuar Atendimento com este Diagnóstico",
        }),
      );
      expect(consumeChatIntent()?.fields?.bairro).toBe(bairro);
    },
  );

  it("descrição completa usa uma única chamada e oferece retorno preservando texto", async () => {
    const analisar = vi.fn().mockRejectedValue(new Error("IA não configurada"));
    const onFallback = vi.fn();
    const descricao =
      "O notebook não liga depois que o carregador parou de funcionar.";
    render(<HomeChatTriagem analisar={analisar} onFallback={onFallback} />);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: descricao },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeVisible());
    expect(analisar).toHaveBeenCalledExactlyOnceWith({
      mensagens: [{ role: "user", content: descricao }],
      known: {},
    });
    expect(
      screen.queryByRole("button", {
        name: "Continuar Atendimento com este Diagnóstico",
      }),
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Voltar ao formulário" }),
    );
    expect(onFallback).toHaveBeenCalledExactlyOnceWith(descricao);
  });
});
