import "@testing-library/jest-dom/vitest";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen, cleanup, waitFor, within, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "@/lib/router-compat";
import { WhatsAppFunnel } from "./WhatsAppFunnel";
import { NationalSupportJourney } from "./commercial/NationalSupportJourney";
import { makeSubmissionId, recordSubmission } from "@/lib/funnelSubmission";

// Use the installed SDK's real PostgREST builder (thenable + abortSignal).
// Only its transport is simulated: no requests can reach a real backend.
const transport = vi.hoisted(() => ({
  insert: vi.fn(),
  external: vi.fn().mockRejectedValue(new Error("Network disabled in synthetic integration tests")),
  leadResponse: 201,
}));
vi.mock("@/integrations/supabase/client", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  return {
    supabase: createClient("https://synthetic-funnel.invalid", "synthetic-test-key", {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        fetch: async (input, init) => {
          const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
          if (url.origin !== "https://synthetic-funnel.invalid" || init?.method !== "POST" ||
              !["/rest/v1/click_events", "/rest/v1/funnel_submissions"].includes(url.pathname)) {
            throw new Error("Unexpected synthetic Supabase request");
          }
          const table = url.pathname.split("/").at(-1);
          transport.insert(table, JSON.parse(String(init.body)), init);
          if (table === "funnel_submissions" && transport.leadResponse !== 201) {
            return new Response(JSON.stringify({ code: "23505", message: "Synthetic conflict" }), {
              status: transport.leadResponse,
              headers: { "Content-Type": "application/json" },
            });
          }
          return new Response(null, { status: 201 });
        },
      },
    }),
  };
});

// window.open retorna uma janela "válida" para o fluxo feliz (sem fallback).
const openSpy = vi.fn<(url?: string | URL, target?: string, features?: string) => Window | null>(
  () => ({}) as Window,
);

beforeEach(() => {
  openSpy.mockClear();
  transport.insert.mockClear();
  transport.external.mockClear();
  transport.leadResponse = 201;
  vi.stubGlobal("fetch", transport.external);
  window.history.replaceState(null, "", "/?utm_source=qa-f2-r5&utm_medium=test");
  vi.stubGlobal("open", openSpy);
  (window as unknown as { gtag: (...a: unknown[]) => void }).gtag = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
  document.querySelector("[data-national-test-canonical]")?.remove();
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
  const values = ["Cliente Teste", "Batel, Curitiba"];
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

function leadInserts() {
  return transport.insert.mock.calls.filter(([table]) => table === "funnel_submissions");
}

async function expectRecordedReview(message: string, equipment: string, symptom: string, coleta: boolean) {
  await waitFor(() => expect(leadInserts()).toHaveLength(1));
  const [, row, request] = leadInserts()[0];
  expect(row.id).toMatch(/^[0-9a-f-]{36}$/i);
  expect(row).toMatchObject({
    equipamento: equipment,
    sintoma: symptom,
    requires_coleta: coleta,
    city: "curitiba",
    neighborhood_slug: "batel",
    origin_route: "/",
    utm_source: "qa-f2-r5",
  });
  expect(row.wa_message).toContain(message);
  expect(row.wa_message).toContain("*Bairro/cidade:* Batel, Curitiba");
  expect(row.wa_message).toContain("*Modalidade indicada:*");
  expect(row.wa_message).toMatch(/_Triagem T-/);
  expect(row.wa_message).toContain("minimum_accepted=true");
  expect(request.signal).toBeDefined();
  expect(new Headers(request.headers).get("prefer") || "").not.toContain("return=representation");
  expect(JSON.parse(sessionStorage.getItem("wa-funnel:last-triage")!).persistence).toBe("persisted");
  expect(transport.insert.mock.calls.some(([table]) => table === "click_events")).toBe(true);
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
    await clickText("Agendar agora");

    await waitFor(() => expect(getWaUrl()).not.toBeNull(), { timeout: 3000 });
    expect(getWaUrl()!.pathname).toBe("/5541997452053");
    const text = getWaUrl()!.searchParams.get("text") || "";
    expect(text).toMatch(/PC \/ Notebook/);
    expect(text).toMatch(/Atendimento remoto/i);
    expect(text).toMatch(/72 horas úteis/i);
    await expectRecordedReview(text, "PC / Notebook", "instalar-configurar", false);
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
    await clickText("Agendar agora");

    await waitFor(() => expect(getWaUrl()).not.toBeNull(), { timeout: 3000 });
    expect(getWaUrl()!.pathname).toBe("/5541997452053");
    const text = getWaUrl()!.searchParams.get("text") || "";
    expect(text).toMatch(/Coleta e entrega/i);
    expect(text).toMatch(/R\$ 299,99/);
    await expectRecordedReview(text, "TV", "nao-liga", true);
  });
});

describe("Triagem V5 — guard de submit", () => {
  it("não abre WhatsApp sem completar a triagem", async () => {
    renderFunnel();
    await openFunnel();
    expect(getWaUrl()).toBeNull();
    expect(leadInserts()).toHaveLength(0);
  });

  it("não existe mais a categoria 'Outro / Só o valor' e sim 'Outro'", async () => {
    renderFunnel();
    await openFunnel();
    expect(dialog().textContent).not.toMatch(/Só o valor/i);
    expect(within(dialog()).getByText("Outro")).toBeInTheDocument();
    expect(leadInserts()).toHaveLength(0);
  });
});


describe("CTA contextual de serviço", () => {
  it("preserva o equipamento da rota após a primeira escolha PF", async () => {
    const previous = window.location.pathname;
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    try {
      window.history.replaceState(null, "", "/servicos/conserto-tv");
      canonical.href = window.location.href;
      document.head.append(canonical);
      renderFunnel();
      await act(async () => {
        window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location: "service_cta" } }));
      });
      await screen.findByRole("dialog");
      await clickText(/Para mim ou minha residência/i);
      await waitFor(() => expect(dialog().textContent).not.toMatch(/Qual o equipamento/i));
      expect(dialog().textContent).toMatch(/TV|televisor/i);
      expect(openSpy).not.toHaveBeenCalled();
      expect(leadInserts()).toHaveLength(0);
    } finally {
      canonical.remove();
      window.history.replaceState(null, "", previous);
    }
  });
});

describe("Recibo real do builder, transporte sintético", () => {
  it("não confirma conflito e repete somente o UUID da mesma revisão", async () => {
    const id = makeSubmissionId()!;
    const payload = {
      submissionId: id, sessionId: "qa-f2-r5", equipamento: "PC / Notebook",
      minimumAccepted: true, waMessage: "Relato sintético revisado", originPath: "/",
      reviewedLocality: "Pinhais, PR", utms: { utm_source: "qa-f2-r5" },
    };
    transport.leadResponse = 409;
    expect(await recordSubmission(payload)).toEqual({ status: "unconfirmed" });
    transport.leadResponse = 201;
    expect(await recordSubmission(payload)).toEqual({ status: "persisted", leadId: id });
    expect(await recordSubmission(payload)).toEqual({ status: "persisted", leadId: id });
    expect(leadInserts().map(([, row]) => row.id)).toEqual([id, id]);
    expect(leadInserts()[1][1]).toMatchObject({ city: "pinhais", neighborhood_slug: null });
    expect(openSpy).not.toHaveBeenCalled();
  });
});


describe("Campanha Brasil — consulta contextual pelo único funil", () => {
  it("aproveita cidade e atalho, revisa atendimento de bancada externo e só então abre o contato oficial", { timeout: 20000 }, async () => {
    window.history.replaceState(null, "", "/oferta-suporte-brasil?utm_source=qa-brasil-f3&utm_medium=organic&utm_campaign=qa.brasil&email=qa%40example.invalid");
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = new URL("/oferta-suporte-brasil", window.location.origin).href;
    canonical.dataset.nationalTestCanonical = "true";
    document.head.append(canonical);
    render(<MemoryRouter><NationalSupportJourney /><WhatsAppFunnel /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("Cidade"), { target: { value: "Recife" } });
    fireEvent.change(screen.getByLabelText("UF"), { target: { value: "PE" } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Notebook" })); });
    await screen.findByRole("dialog");
    await clickText(/Para mim ou minha residência/i);
    await waitFor(() => expect(dialog().textContent).toMatch(/principal objetivo/i));
    expect(within(dialog()).getByLabelText(/Cidade e UF/)).toHaveValue("Recife, PE");
    expect(within(dialog()).getByRole("radio", { name: "Notebook" })).toHaveAttribute("aria-checked", "true");
    expect(getWaUrl()).toBeNull();
    fireEvent.change(within(dialog()).getByLabelText(/Seu nome/), { target: { value: "Cliente QA" } });
    // Localidade editada no motor canônico deve prevalecer no resumo e na
    // próxima entrada; não repetir nem reintroduzir o valor anterior.
    fireEvent.change(within(dialog()).getByLabelText(/Cidade e UF/), { target: { value: "Natal, RN" } });
    await clickText("Não liga");
    await clickText("Não liga ou possível defeito de placa");
    await waitFor(() => expect(dialog().textContent).toMatch(/urgência/i));
    await clickText("Hoje");
    await clickText("Sem pressa");
    await waitFor(() => expect(dialog().textContent).toMatch(/Avaliação de bancada — logística a confirmar/i));
    await clickText("Continuar");
    await waitFor(() => expect(dialog().textContent).toMatch(/ciência e aceite/i));
    expect(dialog().textContent).toContain("não uma visita, coleta ou agenda confirmada");
    expect(within(dialog()).queryByLabelText(/Faixa de distância/i)).not.toBeInTheDocument();
    expect(within(dialog()).getByRole("button", { name: "Continuar" })).toHaveAttribute("aria-disabled", "true");
    // jsdom has no scrolling implementation; exercise the real blocked click.
    const scrollDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollIntoView");
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { value: vi.fn(), configurable: true });
    try {
      await clickText("Continuar");
      expect(dialog().textContent).toMatch(/ciência e aceite/i);
    } finally {
      if (scrollDescriptor) Object.defineProperty(HTMLElement.prototype, "scrollIntoView", scrollDescriptor);
      else Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    }
    expect(leadInserts()).toHaveLength(0);
    await checkAllTerms();
    await clickText("Continuar");
    await waitFor(() => expect(dialog().textContent).toMatch(/Triagem completa/i));
    expect(dialog().textContent).toContain("Natal, RN");
    expect(dialog().textContent).toContain("técnico parceiro");
    expect(dialog().textContent).not.toContain("Recife, PE");
    expect(getWaUrl()).toBeNull();
    await clickText("Consultar pelo WhatsApp");
    await waitFor(() => expect(getWaUrl()).not.toBeNull());
    expect(getWaUrl()!.pathname).toBe("/5541997452053");
    const message = getWaUrl()!.searchParams.get("text")!;
    expect(getWaUrl()!.searchParams.get("utm_source")).toBe("qa-brasil-f3");
    expect(getWaUrl()!.searchParams.get("utm_medium")).toBe("organic");
    expect(getWaUrl()!.searchParams.get("utm_campaign")).toBe("qa.brasil");
    expect(getWaUrl()!.searchParams.has("email")).toBe(false);
    expect(message).toContain("*Cidade/UF:* Natal, RN");
    expect(message).toContain("Avaliação de bancada — logística a confirmar");
    expect(message).toContain("técnico parceiro");
    expect(message).not.toContain("*Coleta:*");
    await waitFor(() => expect(leadInserts()).toHaveLength(1));
    expect(leadInserts()[0][1]).toMatchObject({ requires_coleta: false, origin_route: "/oferta-suporte-brasil" });
    expect(leadInserts()[0][1].wa_message).toContain("*Cidade/UF:* Natal, RN");
    expect(JSON.stringify(sessionStorage)).not.toContain("Natal, RN");
  });
});
