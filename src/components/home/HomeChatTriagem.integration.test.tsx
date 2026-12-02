import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DiagnosticoIa as Resultado } from "@/lib/diagnosticoIa.functions";
import { HomeChatTriagem } from "./HomeChatTriagem";
import { DiagnosticoIa } from "./DiagnosticoIa";

const resultado: Resultado = {
  servico: "computador-nao-liga",
  nome: "Computador não liga",
  href: "/servicos/computador-nao-liga",
  motivo: "É necessário avaliar a alimentação do equipamento.",
  verificacaoSegura: "Confira a conexão do cabo de alimentação.",
  modalidade: "domicilio",
  urgencia: "media",
};

const mocks = vi.hoisted(() => ({ sugerir: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.sugerir }));
vi.mock("@/lib/diagnosticoIa.functions", () => ({ sugerirServico: vi.fn() }));

beforeEach(() => { vi.stubEnv("VITE_HOME_CHAT_ENABLED", "false"); });
afterEach(() => {
  cleanup();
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
    expect(html).not.toContain("Técnico Virtual Online");
  });

  it("sem flag mantém single-shot e não monta a conversa", () => {
    render(<DiagnosticoIa />);
    expect(screen.getByRole("button", { name: "Indicar serviço" })).toBeVisible();
    expect(screen.queryByRole("log")).not.toBeInTheDocument();
  });

  it("com flag e seção visível carrega chat sem chamar IA", async () => {
    vi.stubEnv("VITE_HOME_CHAT_ENABLED", "true");
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<DiagnosticoIa />);
    expect(await screen.findByRole("log")).toBeVisible();
    expect(mocks.sugerir).not.toHaveBeenCalled();
  });

  it("dois turnos, espera real, teclado, diagnóstico e funil sem WhatsApp direto", async () => {
    let complete!: (value: Resultado) => void;
    const analisar = vi.fn(() => new Promise<Resultado>((resolve) => { complete = resolve; }));
    const abrir = vi.fn();
    const submit = vi.fn();
    const popup = vi.spyOn(window, "open").mockReturnValue(null);
    window.addEventListener("wa-funnel:open", abrir);
    window.addEventListener("chat:user-submit", submit);
    try {
      render(<HomeChatTriagem analisar={analisar} onFallback={vi.fn()} />);
      const log = screen.getByRole("log");
      expect(log).toHaveAttribute("aria-live", "polite");
      expect(screen.getByText("Técnico Virtual Online")).toBeVisible();
      expect(screen.getByText("Olá! Sou o assistente de triagem.", { exact: false })).toBeVisible();
      for (const name of ["Lentidão / Vírus", "Tela Azul / Travando", "Aquecimento / Barulho", "Upgrade de SSD", "Notebook molhou", "Wi-Fi caindo"]) {
        expect(screen.getByRole("button", { name })).toBeVisible();
      }
      fireEvent.click(screen.getByRole("button", { name: "Não liga" }));
      expect(screen.getByText("Quando isso acontece?", { exact: false })).toBeVisible();
      expect(analisar).not.toHaveBeenCalled();
      const input = screen.getByRole("textbox", { name: "Descreva o problema" });
      expect(input).toHaveFocus();
      fireEvent.change(input, { target: { value: "Desde ontem, a luz do carregador não acende." } });
      fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
      expect(analisar).not.toHaveBeenCalled();
      fireEvent.keyDown(input, { key: "Enter" });
      expect(analisar).toHaveBeenCalledExactlyOnceWith("Não liga\nDesde ontem, a luz do carregador não acende.");
      expect(submit).toHaveBeenCalledTimes(2);
      expect((submit.mock.calls[0][0] as CustomEvent).detail).toEqual({ text: "Não liga" });
      expect((submit.mock.calls[1][0] as CustomEvent).detail).toEqual({ text: "Desde ontem, a luz do carregador não acende." });
      expect(screen.getByRole("status")).toHaveTextContent("Digitando…");
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

      await act(async () => complete(resultado));
      const cta = screen.getByRole("button", { name: "Avançar com este diagnóstico" });
      expect(screen.getByText(resultado.nome)).toBeVisible();
      expect(screen.getByText("Atenção", { exact: true })).toBeVisible();
      expect(cta).toHaveAttribute("id", "btn-chat-continue");
      expect(cta).toHaveFocus();
      expect(cta).toHaveAttribute("data-wa-funnel", "required");
      fireEvent.click(cta);
      expect(abrir).toHaveBeenCalledTimes(1);
      const event = abrir.mock.calls[0][0] as CustomEvent<{ location: string; message: string }>;
      expect(event.detail.location).toBe("home_diagnostico_ia");
      expect(event.detail.message).toContain("Desde ontem, a luz do carregador não acende.");
      expect(event.detail.message).toContain(resultado.nome);
      expect(popup).not.toHaveBeenCalled();
      expect(analisar).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener("wa-funnel:open", abrir);
      window.removeEventListener("chat:user-submit", submit);
    }
  });

  it("descrição completa usa uma única chamada e oferece retorno preservando texto", async () => {
    const analisar = vi.fn().mockRejectedValue(new Error("IA não configurada"));
    const onFallback = vi.fn();
    const descricao = "O notebook não liga depois que o carregador parou de funcionar.";
    render(<HomeChatTriagem analisar={analisar} onFallback={onFallback} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: descricao } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeVisible());
    expect(analisar).toHaveBeenCalledExactlyOnceWith(descricao);
    expect(screen.queryByRole("button", { name: "Avançar com este diagnóstico" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao formulário" }));
    expect(onFallback).toHaveBeenCalledExactlyOnceWith(descricao);
  });
});
