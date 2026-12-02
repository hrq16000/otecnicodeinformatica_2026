import "@testing-library/jest-dom/vitest";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen, cleanup, waitFor, within, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "@/lib/router-compat";
import { TransparencyNote, WhatsAppFunnel } from "./WhatsAppFunnel";
import { commercialConfig } from "@/lib/config/commercial";
import { WhatsAppFunnelOnDemand } from "./WhatsAppFunnelOnDemand";
import { EMPTY_ANSWERS, STORAGE_KEY } from "@/lib/funnel/triageConfig";
import { persist } from "@/lib/funnel/triageMachine";

// Mock Supabase para o funil não bater na rede.
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ insert: vi.fn().mockResolvedValue({ data: null, error: null }) }),
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
  },
}));

// window.open retorna uma janela "válida" para o fluxo feliz (sem fallback).
const openSpy = vi.fn<(url?: string | URL, target?: string, features?: string) => Window | null>(
  () => ({}) as Window,
);

beforeEach(() => {
  openSpy.mockClear();
  vi.stubGlobal("open", openSpy);
  (window as unknown as { gtag: (...a: unknown[]) => void }).gtag = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

function renderFunnel() {
  return render(
    <MemoryRouter>
      <WhatsAppFunnel />
    </MemoryRouter>,
  );
}

async function openFunnel() {
  await act(async () => {
    window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: "test" } }));
  });
  await screen.findByRole("dialog", {}, { timeout: 3000 });
  // Etapa 0 (PF × PJ): os cenários residenciais seguem pelo ramo PF.
  await clickText(/Para mim ou minha residência/i);
  await waitFor(() => expect(dialog().textContent).toMatch(/Qual o equipamento/i), { timeout: 3000 });
}

function dialog() {
  return screen.getByRole("dialog");
}

async function clickText(label: string | RegExp) {
  const d = dialog();
  const buttons = Array.from(d.querySelectorAll<HTMLButtonElement>("button"));
  const matches = (t: string) => (typeof label === "string" ? t === label : label.test(t));
  const btn = buttons.find((b) => matches((b.textContent || "").trim()));
  if (!btn) throw new Error(`Botão "${label}" não encontrado. Disponíveis: ${buttons.map((b) => b.textContent).join(" | ")}`);
  await act(async () => { btn.click(); });
}

/** Preenche a qualificação obrigatória (nome + bairro) da etapa de identidade. */
async function fillQualification() {
  const d = dialog();
  const inputs = Array.from(d.querySelectorAll<HTMLInputElement>("input[type='text'], input:not([type])"));
  const values = ["Cliente Teste", "Batel"];
  for (let i = 0; i < inputs.length && i < values.length; i += 1) {
    await act(async () => {
      fireEvent.change(inputs[i], { target: { value: values[i] } });
    });
  }
}

function getWaUrl(): URL | null {
  for (let i = openSpy.mock.calls.length - 1; i >= 0; i -= 1) {
    const arg = openSpy.mock.calls[i][0];
    const href = typeof arg === "string" ? arg : arg?.toString();
    if (href && href.includes("wa.me")) return new URL(href);
  }
  return null;
}

async function checkAllTerms() {
  const boxes = within(dialog()).getAllByRole("checkbox");
  for (const b of boxes) {
    await act(async () => { (b as HTMLElement).click(); });
  }
}

describe("Triagem V5 — PC funcionando + instalação → REMOTO", () => {
  it("roteia para atendimento remoto e gera mensagem com a modalidade correta", { timeout: 20000 }, async () => {
    renderFunnel();
    await openFunnel();

    await clickText("PC / Notebook");
    await waitFor(() => expect(dialog().textContent).toMatch(/principal objetivo/i), { timeout: 3000 });

    await clickText("Notebook");
    await clickText("Liga e inicia normalmente");
    await fillQualification();
    await clickText("Instalar ou configurar programa");

    // auto-advance → detalhes
    await waitFor(() => expect(dialog().textContent).toMatch(/urgência/i), { timeout: 3000 });
    await clickText("Há poucos dias");
    await clickText(/Próximas 72 horas úteis/i);

    // auto-advance → modalidade
    await waitFor(() => expect(dialog().textContent).toMatch(/Atendimento remoto/i), { timeout: 3000 });
    expect(dialog().textContent).not.toMatch(/Coleta e entrega/i);
    await clickText("Continuar");

    // termos
    await waitFor(() => expect(dialog().textContent).toMatch(/ciência e aceite/i), { timeout: 3000 });
    await checkAllTerms();
    await clickText("Continuar");

    // revisão
    await waitFor(() => expect(dialog().textContent).toMatch(/Triagem completa/i), { timeout: 3000 });
    await within(dialog()).getByRole("checkbox", { name: /Li e revisei a prévia acima/i }).click();
    await clickText("Confirmar e abrir WhatsApp");

    await waitFor(() => expect(getWaUrl()).not.toBeNull(), { timeout: 3000 });
    const text = getWaUrl()!.searchParams.get("text") || "";
    expect(text).toMatch(/PC \/ Notebook/);
    expect(text).toMatch(/Atendimento remoto/i);
    expect(text).toMatch(/72 horas úteis/i);
    expect(text).toContain("*CTA de origem:* test");
  });
});

describe("Triagem V5 — TV não liga → COLETA", () => {
  it("exige aceites de coleta e gera mensagem com R$ 299,99", { timeout: 20000 }, async () => {
    renderFunnel();
    await openFunnel();

    await clickText("TV");
    await waitFor(() => expect(dialog().textContent).toMatch(/O que aconteceu/i), { timeout: 3000 });

    await clickText("LED");
    await fillQualification();
    await clickText("Não liga");

    await waitFor(() => expect(dialog().textContent).toMatch(/urgência/i), { timeout: 3000 });
    // TV "não liga" pergunta "quando aconteceu?" e NUNCA frequência
    expect(dialog().textContent).toMatch(/quando aconteceu/i);
    expect(dialog().textContent).not.toMatch(/frequência/i);
    await clickText("Hoje");
    await clickText("Sem pressa");

    await waitFor(() => expect(dialog().textContent).toMatch(/Coleta e entrega/i), { timeout: 3000 });
    expect(dialog().textContent).toMatch(/R\$ 299,99/);
    await clickText("Continuar");

    // termos (coleta = 4) + ciência dos critérios (3X) + 5 pré-requisitos do gate de coleta
    await waitFor(() => expect(dialog().textContent).toMatch(/ciência e aceite/i), { timeout: 3000 });
    const boxes = within(dialog()).getAllByRole("checkbox");
    expect(boxes.length).toBe(10);
    expect(dialog().textContent).toMatch(/pré-requisitos/i);

    // gate fail-closed: faixa logística obrigatória antes de agendar
    const faixaSelect = within(dialog()).getByLabelText(/Faixa de distância/i) as HTMLSelectElement;
    fireEvent.change(faixaSelect, { target: { value: "f1" } });

    // sem aceitar tudo, não abre WhatsApp (Continuar desabilitado)
    await checkAllTerms();
    await clickText("Continuar");


    await waitFor(() => expect(dialog().textContent).toMatch(/Triagem completa/i), { timeout: 3000 });
    await within(dialog()).getByRole("checkbox", { name: /Li e revisei a prévia acima/i }).click();
    await clickText("Confirmar e abrir WhatsApp");

    await waitFor(() => expect(getWaUrl()).not.toBeNull(), { timeout: 3000 });
    const text = getWaUrl()!.searchParams.get("text") || "";
    expect(text).toMatch(/Coleta e entrega/i);
    expect(text).toMatch(/R\$ 299,99/);
  });
});

describe("Triagem V5 — guard de submit", () => {
  it("não abre WhatsApp sem completar a triagem", async () => {
    renderFunnel();
    await openFunnel();
    expect(getWaUrl()).toBeNull();
  });

  it("não existe mais a categoria 'Outro / Só o valor' e sim 'Outro'", async () => {
    renderFunnel();
    await openFunnel();
    expect(dialog().textContent).not.toMatch(/Só o valor/i);
    expect(within(dialog()).getByText("Outro")).toBeInTheDocument();
  });
});

describe("CTA contextual — rota e intenção", () => {
  it("exibe prazo e valor de visita alinhados à política comercial", () => {
    render(<TransparencyNote />);
    const note = screen.getByText(/Visita técnica inicial para PC\/Notebook/);
    expect(note).toHaveTextContent(commercialConfig.presentialVisit.startingPriceLabel);
    expect(note).toHaveTextContent(commercialConfig.presentialVisit.startingTimeLabel);
    expect(note).toHaveTextContent(commercialConfig.collection.minimumLabel);
    expect(note).not.toHaveTextContent("30 min");
  });

  it.each([false, true])("intercepta clique do meio do CTA antes do WhatsApp (carregado=%s)", async (loaded) => {
    const preset = "Quero avaliar o conserto da minha TV.";
    render(
      <MemoryRouter>
        <a href="https://wa.me/5500000000000" data-cta-location="tv_hero" data-wa-message={preset}>Avaliar TV</a>
        {loaded ? <WhatsAppFunnel /> : <WhatsAppFunnelOnDemand />}
      </MemoryRouter>,
    );
    const event = new MouseEvent("auxclick", { bubbles: true, cancelable: true, button: 1 });
    await act(async () => { screen.getByRole("link", { name: "Avaliar TV" }).dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(true);
    await screen.findByRole("dialog");
    expect(within(dialog()).getByText(preset)).toBeInTheDocument();
    expect(getWaUrl()).toBeNull();
  });

  it("preserva o CTA e aproveita o equipamento inequívoco da rota sem repetir a pergunta", async () => {
    window.history.replaceState(null, "", "/servicos/conserto-tv?utm_source=qa");
    renderFunnel();
    await act(async () => {
      window.dispatchEvent(new CustomEvent("wa-funnel:open", {
        detail: { location: "tv_hero", message: "Quero avaliar o conserto da minha TV." },
      }));
    });
    await screen.findByRole("dialog");
    expect(within(dialog()).getByText("Quero avaliar o conserto da minha TV.")).toBeInTheDocument();
    await clickText(/Para mim ou minha residência/i);
    await waitFor(() => expect(dialog().textContent).toMatch(/O que aconteceu/i));
    expect(dialog().textContent).not.toMatch(/Qual o equipamento\?/i);
    expect(getWaUrl()).toBeNull();
  });

  it("mantém o equipamento e a identificação já escolhidos mesmo em outra rota", async () => {
    window.history.replaceState(null, "", "/servicos/conserto-tv");
    persist(STORAGE_KEY, { ...EMPTY_ANSWERS, customerType: "residential", equipment: "pc", fields: { nome: "QA Cliente", bairro: "Batel" } });
    renderFunnel();
    await act(async () => {
      window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: "header" } }));
    });
    await screen.findByRole("dialog");
    expect(dialog().textContent).toMatch(/principal objetivo/i);
    expect(within(dialog()).getByDisplayValue("QA Cliente")).toBeInTheDocument();
    expect(within(dialog()).getByText(/Contexto: serviço de informática: conserto tv/i)).toBeInTheDocument();
    expect(getWaUrl()).toBeNull();
  });

  it("não presume atendimento residencial nem equipamento para o ramo empresarial", async () => {
    window.history.replaceState(null, "", "/servicos/conserto-tv");
    renderFunnel();
    await act(async () => {
      window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: "tv_empresa" } }));
    });
    await screen.findByRole("dialog");
    await clickText(/Para uma empresa ou organização/i);
    await waitFor(() => expect(dialog().textContent).toMatch(/Atendimento para empresa/i));
    expect(dialog().textContent).not.toMatch(/O que aconteceu\?/i);
    expect(getWaUrl()).toBeNull();
  });

  it("reaproveita tipo e sintoma explícitos do assistente mesmo na primeira montagem, sem dados de outro equipamento", async () => {
    persist(STORAGE_KEY, {
      ...EMPTY_ANSWERS, customerType: "residential", equipment: "tv", symptom: "nao-liga",
      fields: { nome: "QA Cliente", bairro: "Batel", tipo: "led", modelo: "TV antiga" },
    });
    const appWindow = window as unknown as { __waFunnelQueue?: unknown[] };
    appWindow.__waFunnelQueue = [{
      location: "chatbot_whatsapp_tela",
      message: "Escolhi Notebook e tela quebrada.",
      confirmedPc: { kind: "notebook", symptom: "tela-teclado-bateria" },
    }];
    renderFunnel();
    await screen.findByRole("dialog");
    expect(within(dialog()).getByRole("radio", { name: /^Notebook$/ })).toHaveAttribute("aria-checked", "true");
    expect(within(dialog()).getByRole("radio", { name: /Problema de tela, teclado ou bateria/i })).toHaveAttribute("aria-checked", "true");
    expect(within(dialog()).getByDisplayValue("QA Cliente")).toBeInTheDocument();
    expect(within(dialog()).queryByDisplayValue("TV antiga")).not.toBeInTheDocument();
    expect(getWaUrl()).toBeNull();
  });
});
