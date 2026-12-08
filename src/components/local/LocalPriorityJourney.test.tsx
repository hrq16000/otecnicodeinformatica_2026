// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { EntryRequest } from "@/components/ConversationalEntry";
import { createPortalEntry } from "@/components/commercial/portalEntryContext";
import { LocalPriorityCta, LocalPriorityJourney } from "./LocalPriorityJourney";

const adapter = vi.hoisted(() => ({
  analyze: vi.fn(),
  continue: vi.fn(),
}));
vi.mock("@/components/ConversationalEntry", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/components/ConversationalEntry")>(),
  canonicalEntryAdapter: adapter,
}));

const paths = ["/tecnico-informatica-curitiba", "/tecnico-informatica-sao-jose-pinhais", "/atendimento-domicilio"];
const entryFor = (route: string) => createPortalEntry({
  surface: "city", route, title: "Local QA", ctaLocation: "local_hero", intent: "triage",
});
const mount = (route = paths[0]) => {
  const entry = entryFor(route);
  render(<><LocalPriorityJourney entry={entry} /><LocalPriorityCta entry={{ ...entry, ctaLocation: "local_final" }}>Triagem guiada</LocalPriorityCta></>);
};
const report = "Meu notebook não liga. Estou em Batel, Curitiba, PR.";
const manual = vi.fn();
beforeEach(() => {
  adapter.analyze.mockReset();
  adapter.continue.mockReset().mockResolvedValue("unavailable");
  manual.mockReset();
  window.addEventListener("wa-funnel:open", manual);
});
afterEach(() => {
  cleanup();
  window.removeEventListener("wa-funnel:open", manual);
});

describe("F3 local — continuidade sem replicar o adaptador", () => {
  it.each(paths)("retoma o relato editado em %s antes e após nova tentativa", async (route) => {
    mount(route);
    const text = screen.getByLabelText("O que está acontecendo?");
    const link = screen.getByRole("link", { name: "Triagem guiada" });
    expect(link.getAttribute("href")).toBe("/funil-indisponivel");
    fireEvent.change(text, { target: { value: report } });
    fireEvent.click(link);
    await waitFor(() => expect(adapter.continue).toHaveBeenCalledTimes(1));
    expect(adapter.continue.mock.calls[0][0]).toMatchObject({ description: report, context: { route, ctaLocation: "local_composer" } });
    await screen.findByRole("alert");
    const corrected = report + " Corrigindo: é um desktop.";
    fireEvent.change(text, { target: { value: corrected } });
    fireEvent.click(link);
    await waitFor(() => expect(adapter.continue).toHaveBeenCalledTimes(2));
    expect(adapter.continue.mock.calls[1][0]).toMatchObject({ description: corrected });
    expect(manual).not.toHaveBeenCalled();
  });

  it("preserva a revisão e resposta pendente do compositor", async () => {
    adapter.analyze.mockResolvedValue({
      summary: "QA", question: "O computador liga?",
      fields: [{ id: "equipment", label: "Equipamento", value: "pc", source: "suggested",
        options: [{ value: "pc", label: "Computador" }, { value: "outro", label: "Outro" }] }],
    });
    mount();
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: report } });
    fireEvent.click(screen.getByRole("button", { name: "Analisar e preparar atendimento" }));
    await screen.findByText("QA");
    fireEvent.change(screen.getByLabelText("Equipamento"), { target: { value: "outro" } });
    fireEvent.change(screen.getByLabelText("O computador liga?"), { target: { value: "Não." } });
    fireEvent.click(screen.getByRole("link", { name: "Triagem guiada" }));
    await waitFor(() => expect(adapter.continue).toHaveBeenCalledOnce());
    const request = adapter.continue.mock.calls[0][0] as EntryRequest;
    expect(request).toMatchObject({ description: report, edits: { equipment: "outro" }, reply: "Não." });
    expect(manual).not.toHaveBeenCalled();
  });

  it("não abre sessão manual durante handoff e mantém alternativa quando não existe relato", async () => {
    mount();
    const link = screen.getByRole("link", { name: "Triagem guiada" });
    fireEvent.click(link);
    expect(manual).toHaveBeenCalledOnce();
    expect(adapter.continue).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("O que está acontecendo?"), { target: { value: report } });
    let finish!: (value: string) => void;
    adapter.continue.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    fireEvent.click(link);
    fireEvent.click(link);
    expect(adapter.continue).toHaveBeenCalledOnce();
    expect(manual).toHaveBeenCalledOnce();
    finish("unavailable");
    await screen.findByRole("alert");
  });
});
