// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { ConversationalEntry, type EntryAdapter, type EntryRequest } from "./ConversationalEntry";

const context = { surface: "home", route: "/", ctaLocation: "home_conversational_entry", message: "Triagem da Home" } as const;
const suggestions = [{ label: "Tela preta", text: "Meu notebook está com a tela preta." }];
const props = { context, suggestions, fallbackHref: "/contato" } as const;
afterEach(() => { cleanup(); document.querySelectorAll('[data-triage="1"]').forEach(el => el.remove()); });
const mountFunnel = () => { const el = document.createElement("div"); el.dataset.triage = "1"; document.body.appendChild(el); };

describe("ConversationalEntry / F2", () => {
  it("SSR mantém rótulo, exemplos, fallback HTML e formulário sem serializar o relato", () => {
    const html = renderToStaticMarkup(<ConversationalEntry {...props} />);
    expect(html).toContain("O que está acontecendo?");
    expect(html).toContain("Tela preta");
    expect(html).toContain('href="/contato"');
    expect(html).toContain("<noscript>");
    expect(html).not.toContain('name="description"');
    expect(html).not.toContain("wa.me");
  });

  it("insere sugestão editável, mostra dossiê, preserva correção e delega o handoff", async () => {
    const analyze = vi.fn(async (_request: EntryRequest) => ({
      summary: "Classificação preliminar.",
      question: "Confirme o equipamento.",
      fields: [{ id: "equipment", label: "Equipamento", value: "pc", source: "suggested" as const,
        options: [{ value: "pc", label: "Computador" }, { value: "tv", label: "TV" }] }],
    }));
    const continueFn = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    const adapter: EntryAdapter = { analyze, continue: continueFn };
    render(<ConversationalEntry {...props} adapter={adapter} />);
    fireEvent.click(screen.getByRole("button", { name: "Tela preta" }));
    const text = screen.getByLabelText("O que está acontecendo?") as HTMLTextAreaElement;
    expect(text.value).toBe(suggestions[0].text);
    fireEvent.change(text, { target: { value: "Meu notebook liga, porém sem imagem." } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByText("Classificação preliminar.");
    expect(analyze).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Analisar e preparar atendimento" })).toHaveProperty("disabled", true);
    fireEvent.change(screen.getByLabelText("Equipamento"), { target: { value: "tv" } });
    expect(screen.getByText("Confirmado pelo visitante")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Revisar e continuar" }));
    await waitFor(() => expect(continueFn).toHaveBeenCalledTimes(1));
    expect(continueFn.mock.calls[0][0]).toMatchObject({
      context, description: "Meu notebook liga, porém sem imagem.", edits: { equipment: "tv" },
    });
    expect(sessionStorage.length).toBe(0);
  });

  it("mantém relato e link independente mesmo com falha no servidor", async () => {
    const adapter: EntryAdapter = {
      analyze: async () => { throw new Error("segredo que não pode aparecer"); },
      continue: async () => "unavailable",
    };
    render(<ConversationalEntry {...props} adapter={adapter} />);
    fireEvent.click(screen.getByRole("button", { name: "Tela preta" }));
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByRole("alert");
    expect(screen.getByRole("alert").textContent).not.toContain("segredo");
    expect((screen.getByLabelText("O que está acontecendo?") as HTMLTextAreaElement).value).toBe(suggestions[0].text);
    expect(screen.getByRole("link", { name: "Acessar o atendimento" }).getAttribute("href")).toBe("/contato");
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Não foi possível abrir"));
  });

  it("opens the canonical funnel automatically when no question remains", async () => {
    const analyze = vi.fn(async () => ({ summary: "Pronto para revisar.", fields: [] }));
    const handoff = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze, continue: handoff }} />);
    fireEvent.click(screen.getByRole("button", { name: "Tela preta" }));
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await waitFor(() => expect(handoff).toHaveBeenCalledOnce());
    expect(handoff.mock.calls[0][0].description).toBe(suggestions[0].text);
    expect(handoff.mock.calls[0][0].reply).toBeUndefined();
    expect(document.querySelector('[data-triage="1"]')).toBeTruthy();
  });

  it("exibe pergunta singular, resposta editável e não repete análise sem resposta", async () => {
    const analyze = vi.fn(async (_request: EntryRequest) => ({
      summary: "Ainda falta uma informação.", fields: [], question: "O equipamento liga?",
    }));
    render(<ConversationalEntry {...props} adapter={{ analyze, continue: async () => "requested" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Tela preta" }));
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    const reply = await screen.findByLabelText("O equipamento liga?");
    expect(screen.getByRole("button", { name: "Responder" })).toHaveProperty("disabled", true);
    fireEvent.change(reply, { target: { value: "Sim, liga." } });
    fireEvent.click(screen.getByRole("button", { name: "Responder" }));
    await waitFor(() => expect(analyze).toHaveBeenCalledTimes(2));
    expect(analyze.mock.calls[1][0]).toMatchObject({ reply: "Sim, liga.", previous: { question: "O equipamento liga?" } });
  });
});

describe("R17 — conhecimento opcional e continuidade", () => {
  it.each([
    ["Quero aprender.", "Glossário técnico"],
    ["Como funciona um SSD?", "SSD"],
    ["Como arrumar meu Wi-Fi?", /Wi-Fi caindo/],
    ["Não quero chamar técnico.", "Glossário técnico"],
    ["Já fiz os testes e não resolveu.", "Glossário técnico"],
    ["Quanto custa uma visita?", "Preços e condições oficiais"],
    ["Meu notebook molhou.", "Glossário técnico"],
    ["Quero entender antes de contratar.", "Glossário técnico"],
    ["Meu computador está muito lento.", "Investigar a lentidão"],
  ])("keeps %s in local knowledge unless the visitor requests assistance", async (description, label) => {
    const analyze = vi.fn(async () => ({ summary: "Pronto", fields: [] }));
    const handoff = vi.fn(async () => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze, continue: handoff }} />);
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: description } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByRole("link", { name: label });
    expect(analyze).not.toHaveBeenCalled();
    expect(handoff).not.toHaveBeenCalled();
    expect(document.querySelector('[data-triage="1"]')).toBeNull();
    expect(sessionStorage.length).toBe(0);
    expect(screen.getByRole("button", { name: "Solicitar atendimento (opcional)" })).toBeTruthy();
    if (description === "Como funciona um SSD?" || description === "Meu computador está muito lento.") {
      expect(screen.getByRole("link", { name: "SSD ou RAM: orientação inicial" }).getAttribute("href")).toBe("/ferramentas/ssd-ou-ram");
    }
  });
  it("keeps the unanswered technical question and corrected facts during a knowledge detour", async () => {
    const analyze = vi.fn(async (_request: EntryRequest) => ({
      summary: "Relato preservado", question: "O equipamento liga?",
      fields: [{ id: "equipment", label: "Equipamento", value: "pc", source: "suggested" as const, options: [{ value: "pc", label: "Computador" }, { value: "tv", label: "TV" }] }],
    }));
    const handoff = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze, continue: handoff }} />);
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: "Preciso de atendimento." } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    const reply = await screen.findByLabelText("O equipamento liga?");
    fireEvent.change(screen.getByLabelText("Equipamento"), { target: { value: "tv" } });
    fireEvent.change(reply, { target: { value: "O que é memória RAM?" } });
    fireEvent.click(screen.getByRole("button", { name: "Responder" }));
    await screen.findByRole("link", { name: "Memória RAM" });
    expect(analyze).toHaveBeenCalledTimes(1);
    expect(handoff).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Equipamento")).toHaveProperty("value", "tv");
    expect(screen.getByLabelText("O equipamento liga?")).toHaveProperty("value", "");
    fireEvent.change(screen.getByLabelText("O equipamento liga?"), { target: { value: "Sim, liga." } });
    fireEvent.click(screen.getByRole("button", { name: "Responder" }));
    await waitFor(() => expect(analyze).toHaveBeenCalledTimes(2));
    expect(analyze.mock.calls[1][0]).toMatchObject({ description: "Preciso de atendimento.", reply: "Sim, liga.", edits: { equipment: "tv" } });
  });
});

describe("R18 — resultados declarados e continuidade opcional", () => {
  it("uses the symptom context instead of merely defining the mentioned component", async () => {
    const { knowledgeReply } = await import("@/lib/funnel/entryReplies");
    const answer = await knowledgeReply("Meu computador tem 16 GB de RAM, por que continua lento?");
    expect(answer?.href).toBe("/problemas/computador-lento");
    expect(answer?.summary).toMatch(/capacidade instalada.*não confirma/);
    expect(answer?.summary).toMatch(/processos/);
    if (!answer || !("related" in answer)) throw new Error("A orientação contextual deve incluir ferramentas relacionadas.");
    expect(answer.related.map(link => link.href)).toContain("/ferramentas/ssd-ou-ram");
    expect(answer.related.map(link => link.href)).toContain("/ferramentas/checklist-computador-lento");
  });
  it.each(["Bateria danificada", "Meu HD fazendo barulho", "Disco com ruído", "Alta tensão", "Dados críticos", "Falha elétrica", "Meu notebook molhou"])("stops risky attempts: %s", async (text) => {
    const { knowledgeIntent, knowledgeReply } = await import("@/lib/funnel/entryReplies");
    expect(knowledgeIntent(text)).toBe("safety");
    expect((await knowledgeReply(text))?.summary).toMatch(/Interrompa tentativas invasivas|Não tente ligar/);
  });
  it("preserves the initial report and only declared results until explicit support", async () => {
    const analyze = vi.fn(async () => ({ summary: "Pronto", fields: [] }));
    const handoff = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze, continue: handoff }} />);
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: "Meu computador está muito lento." } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByRole("link", { name: "Investigar a lentidão" });
    const ask = async (value: string, expected: RegExp) => {
      fireEvent.change(screen.getByLabelText("Outra dúvida ou resultado observado"), { target: { value } });
      fireEvent.click(screen.getByRole("button", { name: "Continuar aprendendo" }));
      await screen.findByText(expected);
    };
    await ask("O que é memória RAM?", /Memória de trabalho do computador/);
    await ask("Testei o disco e não resolveu.", /Resultado informado, não verificado/);
    await ask("Resolvi.", /Você informou que resolveu/);
    expect(analyze).not.toHaveBeenCalled();
    expect(handoff).not.toHaveBeenCalled();
    expect(sessionStorage.length).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Solicitar atendimento (opcional)" }));
    await waitFor(() => expect(handoff).toHaveBeenCalledOnce());
    expect(handoff.mock.calls[0][0]).toMatchObject({
      context, description: "Meu computador está muito lento.",
      reportedResults: ["Testei o disco e não resolveu.", "Resolvi."],
    });
    expect(handoff.mock.calls[0][0].description).not.toContain("O que é memória RAM?");
  });
});

describe("R20 F3 — relatos de segurança no handoff privado", () => {
  const cases = [
    "Meu notebook molhou.",
    "Disco com ruído.",
    "Bateria danificada.",
    "Cheiro de queimado.",
  ];

  it("preserva o relato de risco após uma orientação informativa", async () => {
    const handoff = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze: vi.fn(), continue: handoff }} />);
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: "Quero aprender." } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByRole("link", { name: "Glossário técnico" });
    const followup = screen.getByLabelText("Outra dúvida ou resultado observado");
    fireEvent.change(followup, { target: { value: "Meu notebook molhou." } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar aprendendo" }));
    await screen.findByText(/Não tente ligar ou recarregar/);
    fireEvent.click(screen.getByRole("button", { name: "Solicitar atendimento (opcional)" }));
    await waitFor(() => expect(handoff).toHaveBeenCalledOnce());
    expect(handoff.mock.calls[0][0]).toMatchObject({
      description: "Quero aprender.", reportedResults: ["Meu notebook molhou."],
    });
    expect(handoff.mock.calls[0]![0].description).not.toContain("Não tente ligar");
  });

  it("preserva o relato de risco quando ele responde à pergunta de avaliação", async () => {
    const analyze = vi.fn(async (_request: EntryRequest) => ({
      summary: "Relato recebido.", fields: [], question: "O que aconteceu com o equipamento?",
    }));
    const handoff = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze, continue: handoff }} />);
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: "Meu notebook apresenta falha." } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    const answer = await screen.findByLabelText("O que aconteceu com o equipamento?");
    fireEvent.change(answer, { target: { value: "Meu notebook molhou." } });
    fireEvent.click(screen.getByRole("button", { name: "Responder" }));
    await screen.findByText(/Não tente ligar ou recarregar/);
    fireEvent.click(screen.getByRole("button", { name: "Revisar e continuar" }));
    await waitFor(() => expect(handoff).toHaveBeenCalledOnce());
    expect(handoff.mock.calls[0]![0]).toMatchObject({
      description: "Meu notebook apresenta falha.", reportedResults: ["Meu notebook molhou."],
      previous: { question: "O que aconteceu com o equipamento?" },
    });
  });

  it.each(cases)("preserva autoria do relato direto de risco: %s", async (report) => {
    const handoff = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze: vi.fn(), continue: handoff }} />);
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: report } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByRole("link", { name: "Glossário técnico" });
    fireEvent.click(screen.getByRole("button", { name: "Solicitar atendimento (opcional)" }));
    await waitFor(() => expect(handoff).toHaveBeenCalledOnce());
    expect(handoff.mock.calls[0]![0].description).toBe(report);
    expect(handoff.mock.calls[0]![0].reportedResults).toEqual([]);
  });

  it.each([
    "Cheiro de queimado.",
    "Observei cheiro de queimado.",
    "Testei o cabo e observei cheiro de queimado.",
  ])("mantém o quinto relato crítico após quatro resultados observados: %s", async (criticalReport) => {
    const handoff = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze: vi.fn(), continue: handoff }} />);
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: "Quero aprender." } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByRole("link", { name: "Glossário técnico" });
    const report = screen.getByLabelText("Outra dúvida ou resultado observado");
    for (const result of ["Testei o cabo.", "Verifiquei a tomada.", "Observei a luz.", "Medi a tensão."]) {
      fireEvent.change(report, { target: { value: result } });
      fireEvent.click(screen.getByRole("button", { name: "Continuar aprendendo" }));
      await screen.findByText(/Resultado informado, não verificado/);
    }
    fireEvent.change(screen.getByLabelText("Outra dúvida ou resultado observado"), { target: { value: criticalReport } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar aprendendo" }));
    await screen.findByText(/Interrompa tentativas invasivas/);
    fireEvent.click(screen.getByRole("button", { name: "Solicitar atendimento (opcional)" }));
    await waitFor(() => expect(handoff).toHaveBeenCalledOnce());
    expect(handoff.mock.calls[0]![0].reportedResults).toEqual([
      "Testei o cabo.", "Verifiquei a tomada.", "Observei a luz.", "Medi a tensão.", criticalReport,
    ]);
  });

  it("não inclui perguntas conceituais no relato transferido", async () => {
    const handoff = vi.fn(async (_request: EntryRequest) => { mountFunnel(); return "requested" as const; });
    render(<ConversationalEntry {...props} adapter={{ analyze: vi.fn(), continue: handoff }} />);
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: "Quero aprender." } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByRole("link", { name: "Glossário técnico" });
    fireEvent.change(screen.getByLabelText("Outra dúvida ou resultado observado"), { target: { value: "O que é POST?" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar aprendendo" }));
    await screen.findByRole("link", { name: "Glossário técnico" });
    fireEvent.click(screen.getByRole("button", { name: "Solicitar atendimento (opcional)" }));
    await waitFor(() => expect(handoff).toHaveBeenCalledOnce());
    expect(handoff.mock.calls[0]![0].description).toBe("Quero aprender.");
    expect(handoff.mock.calls[0]![0].reportedResults).toEqual([]);
  });
});
