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
import { ROUTE_MIN_PRICE } from "@/lib/funnel/triageConfig";
import { GUIDANCE, type HybridDiagnosis } from "@/lib/diagnosticoCatalogo.js";

const { fetchMock, recordMock, openMock } = vi.hoisted(() => ({
  fetchMock: vi.fn(),
  recordMock: vi.fn().mockResolvedValue(undefined),
  openMock: vi.fn((_url?: string | URL) => ({}) as Window),
}));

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
const resultado: HybridDiagnosis = {
  serviceName: "Computador lento",
  urgency: "Média",
  cause: GUIDANCE["computador-lento"].cause,
  aiResponse: GUIDANCE["computador-lento"].aiResponse,
};

beforeEach(() => {
  vi.clearAllMocks();
  fetchMock.mockReset();
  vi.stubGlobal("open", openMock);
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    url === "/api/diagnostico"
      ? fetchMock(url, init)
      : Promise.reject(new Error("Rede proibida em QA")),
  );
  (window as Window & { __waFunnelQueue?: unknown[] }).__waFunnelQueue = [];
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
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

async function enviar(value = relato) {
  fireEvent.change(
    screen.getByRole("textbox", { name: "Descreva o problema" }),
    { target: { value } },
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
      fetchMock.mockResolvedValue(Response.json(resultado));
      montar();
      await enviar();
      await screen.findByText("Diagnóstico preliminar");
      expect(screen.getByRole("log")).toHaveAttribute("aria-live", "polite");
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/diagnostico",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ symptom: relato }),
          credentials: "omit",
        }),
      );
      const lead = JSON.parse(sessionStorage.getItem("triage_lead")!);
      expect(lead.servicoId).toBe("computador-lento");
      expect(lead.urgencia).toBe("Média");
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
      expect((dialog().getByRole("textbox", { name: "Observação adicional" }) as HTMLTextAreaElement).value).toContain("Sugestão preliminar: Computador lento");
      expect(dialog().getByText(/Solicitação de Atendimento - O Técnico de Informática/)).toBeInTheDocument();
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
      expect(message).toContain("*Diagnóstico IA:* Computador lento");
      expect(message).toContain("#" + lead.timestamp);
      expect(message).toContain("Gostaria de agendar o diagnóstico presencial.");
      expect(sessionStorage.getItem("triage_lead")).toBeNull();
      expect(message).toMatch(/Visita técnica/i);
      expect(message).not.toContain("QA-TRANSCRIPT-527");
      expect(recordMock).toHaveBeenCalledTimes(1);
      expect(JSON.stringify(recordMock.mock.calls)).not.toContain(
        "QA-TRANSCRIPT-527",
      );
    },
  );

  it("restaura somente a sugestão válida após reload, sem relato nem rede", async () => {
    sessionStorage.setItem("triage_lead", JSON.stringify({
      version: 1, servicoId: "computador-lento", urgencia: "Média", source: "ia",
      timestamp: Date.now(), originPath: "/",
    }));
    montar();
    await screen.findByText("Diagnóstico preliminar");
    expect(screen.getByRole("textbox", { name: "Descreva o problema" })).toHaveValue("");
    expect(screen.getByRole("button", { name: "Continuar com este diagnóstico" })).toBeEnabled();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(recordMock).not.toHaveBeenCalled();
    expect(openMock).not.toHaveBeenCalled();
  });

  it.each([429, 503])(
    "fallback local sem perder rascunho: HTTP %s",
    async (status) => {
      fetchMock.mockResolvedValue(
        Response.json({ error: "fixture" }, { status }),
      );
      montar();
      await enviar();
      expect(
        await screen.findByText(/Análise local, sem IA/),
      ).toBeInTheDocument();
      if (status === 429)
        expect(screen.getByRole("alert")).toHaveTextContent(
          "Muitas consultas agora. Tente novamente em instantes.",
        );
      expect(
        screen.getByRole("textbox", { name: "Descreva o problema" }),
      ).toHaveValue(relato);
      expect(
        screen.getByRole("button", { name: "Continuar com este diagnóstico" }),
      ).toBeEnabled();
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(recordMock).not.toHaveBeenCalled();
      expect(openMock).not.toHaveBeenCalled();
    },
  );

  it("sem chave e sintoma ambíguo: triagem manual sem diagnóstico inventado", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: "fixture" }, { status: 503 }),
    );
    montar();
    const ambiguous = "Uma situação estranha sem detalhes";
    await enviar(ambiguous);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Serviço de IA não configurado.",
    );
    expect(
      screen.getByRole("textbox", { name: "Descreva o problema" }),
    ).toHaveValue(ambiguous);
    expect(
      screen.getByRole("button", { name: "Continuar com a triagem manual" }),
    ).toBeEnabled();
    expect(recordMock).not.toHaveBeenCalled();
    expect(openMock).not.toHaveBeenCalled();
  });
});
