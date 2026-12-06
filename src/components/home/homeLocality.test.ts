// @vitest-environment jsdom
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  canonicalEntryAdapter,
  type EntryRequest,
} from "@/components/ConversationalEntry";
import { applyEntryLocation, consumeChatIntent } from "@/lib/funnel/chatBridge";
import { EMPTY_ANSWERS } from "@/lib/funnel/triageConfig";
import { HomeLocalizedEntry } from "./HomeLocalizedEntry";
import { HomeAttendanceCoverage } from "./HomeAttendanceCoverage";
import { commercialConfig } from "@/lib/config/commercial";
import {
  confirmHomeLocality,
  createHomeLocalityAdapter,
  localityFromEdge,
  readHomeLocality,
  resolveHomeLocalityRequest,
} from "./homeLocality";

const mocked = vi.hoisted(() => ({ suggest: vi.fn(), analyze: vi.fn() }));
vi.mock("./homeLocality.functions", () => ({
  suggestHomeLocality: mocked.suggest,
}));
vi.mock("@/lib/triagemChat.functions", () => ({ triagemChat: mocked.analyze }));

const REQUEST: EntryRequest = {
  context: {
    surface: "home",
    route: "/",
    ctaLocation: "home_conversational_entry",
    message: "Triagem Home",
  },
  description: "Meu notebook não liga, preciso de ajuda nesta semana.",
  edits: {},
  signal: new AbortController().signal,
};

afterEach(() => {
  cleanup();
  consumeChatIntent();
  vi.resetAllMocks();
});

describe("F3 — localidade brasileira sem inferir cobertura ou endereço", () => {
  it("SSR publica conteúdo estático e preços canônicos, sem consulta de rede ou IA", () => {
    const html = renderToString(createElement(HomeLocalizedEntry));
    expect(html).toContain("Onde precisa de atendimento?");
    expect(html).not.toContain("Aracaju");
    expect(mocked.suggest).not.toHaveBeenCalled();
    expect(mocked.analyze).not.toHaveBeenCalled();
    const coverage = renderToString(createElement(HomeAttendanceCoverage));
    expect(coverage).toContain(
      commercialConfig.presentialVisit.startingPriceLabel,
    );
    expect(coverage).toContain(commercialConfig.collection.minimumLabel);
    expect(coverage).toContain("sem prazo garantido");
  });

  it("recebe exclusivamente cidade/UF de metadados nativos brasileiros", () => {
    expect(
      localityFromEdge({
        country: "BR",
        city: "Curitiba",
        regionCode: "PR",
        latitude: "123",
        neighborhood: "Batel",
        asn: 42,
      }),
    ).toEqual({ city: "Curitiba", uf: "PR" });
    expect(
      localityFromEdge({ country: "US", city: "Curitiba", regionCode: "PR" }),
    ).toBeNull();
    expect(localityFromEdge({ country: "BR", city: "Curitiba" })).toBeNull();
    expect(localityFromEdge(undefined)).toBeNull();
    expect(readHomeLocality({ city: "Rua X 123", uf: "PR" })).toBeNull();
  });

  it("usa o Request nativo em POST, ignora cabeçalhos forjados e desabilita cache inclusive sem metadados", () => {
    const request = new Request("https://example.test/_serverFn/locality", {
      method: "POST",
      headers: {
        "CF-IPCity": "Curitiba",
        "CF-Region-Code": "PR",
        "CF-IPCountry": "BR",
        "X-Forwarded-For": "192.0.2.1",
      },
    });
    const setCacheControl = vi.fn();
    expect(resolveHomeLocalityRequest(request, setCacheControl)).toBeNull();
    expect(setCacheControl).toHaveBeenLastCalledWith("private, no-store");
    Object.defineProperty(request, "cf", {
      value: {
        country: "BR",
        city: "Aracaju",
        regionCode: "SE",
        latitude: "1",
        longitude: "2",
        asn: 42,
        ip: "192.0.2.1",
      },
    });
    expect(resolveHomeLocalityRequest(request, setCacheControl)).toEqual({
      city: "Aracaju",
      uf: "SE",
    });
    expect(setCacheControl).toHaveBeenLastCalledWith("private, no-store");
    const get = new Request(request.url);
    Object.defineProperty(get, "cf", {
      value: { country: "BR", city: "Curitiba", regionCode: "PR" },
    });
    expect(resolveHomeLocalityRequest(get, setCacheControl)).toBeNull();
  });

  it("confirma bairro de Curitiba pelo catálogo e não inventa IBGE", () => {
    const local = confirmHomeLocality({
      city: "Curitiba",
      uf: "PR",
      neighborhood: "Rebouças",
    });
    expect(local?.coverage).toBe("local");
    expect(local?.canonical).toMatchObject({
      city: "Curitiba",
      uf: "PR",
      neighborhood: "Rebouças",
      ibge: "4106902",
    });
    expect(
      confirmHomeLocality({
        city: "Curitiba",
        uf: "PR",
        neighborhood: "Inventado",
      })?.canonical,
    ).toBeUndefined();
    expect(
      confirmHomeLocality({ city: "São José dos Pinhais", uf: "PR" })?.canonical
        ?.ibge,
    ).toBe("4125506");
  });

  it("preserva relato e origem no handoff canônico sem análise IA, com local validado", async () => {
    const local = confirmHomeLocality({
      city: "Curitiba",
      uf: "PR",
      neighborhood: "Rebouças",
    });
    const adapter = createHomeLocalityAdapter(
      canonicalEntryAdapter,
      () => local,
    );
    const event = vi.fn();
    window.addEventListener("wa-funnel:open", event);
    try {
      expect(await adapter.continue(REQUEST)).toBe("requested");
      const intent = consumeChatIntent(REQUEST.context.ctaLocation)!;
      expect(intent.entrada?.technical.equipment).toBe("pc");
      expect(intent.entrada?.provenance["locality.city"]).toEqual({
        source: "confirmed",
        confirmed: true,
      });
      expect(applyEntryLocation(EMPTY_ANSWERS, intent).fields.bairro).toBe(
        "Rebouças, Curitiba",
      );
      expect((event.mock.calls[0][0] as CustomEvent).detail).toEqual({
        location: REQUEST.context.ctaLocation,
      });
      expect(mocked.analyze).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener("wa-funnel:open", event);
    }
  });

  it("outra UF não fabrica ID e impede reaproveitamento de localidade errada do relato", async () => {
    const local = confirmHomeLocality({ city: "Aracaju", uf: "SE" });
    expect(local?.coverage).toBe("manual");
    expect(local?.canonical).toBeUndefined();
    const adapter = createHomeLocalityAdapter(
      canonicalEntryAdapter,
      () => local,
    );
    await adapter.continue({
      ...REQUEST,
      description: "Moro em Curitiba, PR. Meu notebook não liga.",
    });
    const intent = consumeChatIntent(REQUEST.context.ctaLocation)!;
    expect(intent.entrada?.locality).toBeUndefined();
    expect(intent.entrada?.localityPending).toBe(true);
    expect(
      applyEntryLocation(EMPTY_ANSWERS, intent).fields.bairro,
    ).toBeUndefined();
    expect(intent.entrada?.technical.equipment).toBe("pc");
  });

  it("confirma uma correção de localidade após análise e conserva as escolhas técnicas", async () => {
    const { resolveEntry } = await import("@/lib/funnel/entryExtraction");
    const entry = resolveEntry(
      "Moro em Curitiba, PR. Meu notebook não liga.",
      {},
      {},
      "local",
      0,
    );
    mocked.analyze.mockResolvedValueOnce({
      entrada: entry,
      extracao: {},
      pronto: true,
      motivo: "Classificação preliminar.",
      proximaPergunta: null,
    });
    const local = confirmHomeLocality({
      city: "Curitiba",
      uf: "PR",
      neighborhood: "Rebouças",
    });
    const adapter = createHomeLocalityAdapter(
      canonicalEntryAdapter,
      () => local,
    );
    const previous = await adapter.analyze(REQUEST);
    await adapter.continue({
      ...REQUEST,
      previous,
      edits: { equipment: "tv" },
    });
    const intent = consumeChatIntent(REQUEST.context.ctaLocation)!;
    expect(intent.entrada?.technical.equipment).toBe("tv");
    expect(intent.entrada?.technical.symptom).toBeUndefined();
    expect(intent.entrada?.locality?.neighborhood).toBe("Rebouças");
  });

  it("sugestão aproximada não é confirmação e não faz consulta IA automaticamente", async () => {
    mocked.suggest.mockResolvedValueOnce({ city: "Curitiba", uf: "PR" });
    render(createElement(HomeLocalizedEntry));
    fireEvent.click(screen.getByRole("button", { name: "Sugerir pela rede" }));
    await waitFor(() =>
      expect(screen.getByLabelText("Cidade")).toHaveValue("Curitiba"),
    );
    expect(screen.getByText(/Sugestão aproximada/)).toBeTruthy();
    expect(mocked.analyze).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Cidade"), {
      target: { value: "Aracaju" },
    });
    fireEvent.change(screen.getByLabelText("UF"), { target: { value: "SE" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar local" }));
    expect(screen.getByText(/parceiro local/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Alterar local" }));
    expect(screen.getByText(/parceiro local/)).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Sugerir pela rede" }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ocultar campos" }));
    expect(screen.getByText(/parceiro local/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Alterar local" }));
    fireEvent.change(screen.getByLabelText("Cidade"), {
      target: { value: "Lagarto" },
    });
    expect(screen.queryByText(/parceiro local/)).toBeNull();
    expect(
      screen.getByRole("button", { name: "Confirmar local" }),
    ).toBeEnabled();
  });

  it("descarta resposta aproximada tardia após confirmação manual", async () => {
    let resolveSuggestion!: (value: unknown) => void;
    mocked.suggest.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveSuggestion = resolve;
      }),
    );
    render(createElement(HomeLocalizedEntry));
    fireEvent.click(screen.getByRole("button", { name: "Sugerir pela rede" }));
    await waitFor(() => expect(mocked.suggest).toHaveBeenCalledOnce());
    fireEvent.change(screen.getByLabelText("Cidade"), {
      target: { value: "Curitiba" },
    });
    fireEvent.change(screen.getByLabelText("UF"), { target: { value: "PR" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar local" }));
    await act(async () => {
      resolveSuggestion({ city: "Aracaju", uf: "SE" });
    });
    expect(
      screen.getByText(/Curitiba, PR: atendimento no endereço/),
    ).toBeTruthy();
    expect(screen.queryByText(/parceiro local/)).toBeNull();
    expect(screen.queryByText(/Sugestão aproximada/)).toBeNull();
  });

  it("falha da rede e da IA não bloqueiam relato e handoff automático", async () => {
    mocked.suggest.mockRejectedValueOnce(new Error("offline"));
    mocked.analyze.mockRejectedValueOnce(new Error("offline"));
    render(createElement(HomeLocalizedEntry));
    fireEvent.click(screen.getByRole("button", { name: "Sugerir pela rede" }));
    await screen.findByText(/Não foi possível sugerir/);
    fireEvent.change(screen.getByLabelText("Cidade"), {
      target: { value: "Curitiba" },
    });
    fireEvent.change(screen.getByLabelText("UF"), { target: { value: "PR" } });
    fireEvent.change(screen.getByLabelText("Bairro (opcional)"), {
      target: { value: "Rebouças" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar local" }));
    const area = screen.getByLabelText("O que está acontecendo?");
    fireEvent.change(area, { target: { value: REQUEST.description } });
    // The RPC failure now resolves locally and opens the canonical funnel
    // automatically. Install the listener BEFORE the analysis, exactly as
    // the real funnel does, and prove that no second click is necessary.
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("data-triage", "1");
    const event = vi.fn((_event: Event) => document.body.append(dialog));
    window.addEventListener("wa-funnel:open", event);
    try {
      fireEvent.click(
        screen.getByRole("button", { name: "Analisar e preparar atendimento" }),
      );
      await waitFor(() => expect(event).toHaveBeenCalledOnce());
      expect(area).toHaveValue(REQUEST.description);
      expect(mocked.analyze).toHaveBeenCalledOnce();
      expect(mocked.analyze).toHaveBeenCalledWith({
        data: {
          mensagens: [{ role: "user", content: REQUEST.description }],
          known: {},
        },
        signal: expect.objectContaining({ aborted: false }),
      });
      const intent = consumeChatIntent(REQUEST.context.ctaLocation)!;
      expect(intent.entrada?.locality?.neighborhood).toBe("Rebouças");
      expect(intent.entrada?.technical.equipment).toBe("pc");
      expect(intent.entrada?.technical.symptom).toBe("nao-liga-placa");
      expect((event.mock.calls[0][0] as CustomEvent).detail).toEqual({
        location: REQUEST.context.ctaLocation,
      });
    } finally {
      window.removeEventListener("wa-funnel:open", event);
      dialog.remove();
    }
  });
});
