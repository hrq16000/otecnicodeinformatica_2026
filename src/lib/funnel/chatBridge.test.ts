import { describe, expect, it } from "vitest";
import type { DiagnosticoIa } from "@/lib/diagnosticoIa.functions";
import {
  applyChatExtraction,
  applyConfirmedChat,
  catalogSymptom,
  extractDiagnosticChat,
  firstMissingStep,
  generateWhatsAppLink,
  prepareFunilForChat,
  type ChatBridgeAnswers,
} from "./chatBridge";
import { EMPTY_ANSWERS, PRICING, type TriageAnswers } from "./triageConfig";
import {
  buildTriageSummary,
  buildWhatsAppMessage,
  getPricingRules,
  getSteps,
  getTermsForAnswers,
} from "./triageMachine";

const reported = "notebook não liga e cheira queimado";
const ai: DiagnosticoIa = {
  servico: "computador-nao-liga",
  nome: "Computador não liga",
  href: "/servicos/computador-nao-liga",
  motivo: "Possível falha elétrica",
  verificacaoSegura: "Não energizar",
  modalidade: "coleta",
  urgencia: "alta",
};
const diagnostic = extractDiagnosticChat(ai, reported);
const known = {
  customerType: "residential",
  fields: { nome: "Cliente QA", bairro: "Batel, Curitiba", __event: "hoje" },
  urgency: "72h",
} as const;
const stage = (a: TriageAnswers) => getSteps(a)[firstMissingStep(a)];

describe("chatBridge — contrato canônico", () => {
  it("aproveita diagnóstico completo, pula somente etapas válidas e usa preço oficial", () => {
    const { answers, triagePreset } = applyChatExtraction(EMPTY_ANSWERS, {
      ...diagnostic,
      ...known,
      fields: { ...diagnostic.fields, ...known.fields },
    });
    expect(answers.equipment).toBe("pc");
    expect(answers.fields).toMatchObject({
      tipo: "notebook",
      liga: "nao-liga",
    });
    expect(answers.symptom).toBe("nao-liga-placa");
    expect(stage(answers)).toBe("modality");
    expect(triagePreset).toEqual({
      equipment: "pc",
      symptom: "nao-liga-placa",
      source: "chat_ia",
    });
    expect(getPricingRules(answers)).toMatchObject({
      route: "coleta",
      minPrice: PRICING.coletaMin,
    });
    expect(PRICING.coletaMin).toBe("R$ 299,99");
    expect(JSON.stringify(buildTriageSummary(answers))).toContain(
      PRICING.coletaMin,
    );
    expect(answers.finalNotes).toContain(reported);
    const accepted = {
      ...answers,
      termsAccepted: Object.fromEntries(
        getTermsForAnswers(answers).map((t) => [t.id, true]),
      ),
    };
    expect(stage(accepted)).toBe("modality");
    const message = buildWhatsAppMessage(accepted, "QA-CHAT");
    expect(message).toContain("Diagnóstico provável (IA): Computador não liga");
    expect(message).toContain(PRICING.coletaMin);
    expect(message).toContain("Nível de urgência estimado (IA): alta");
  });

  it("não inventa bairro, nome, ramo, evento ou urgência de agenda", () => {
    const { answers } = applyChatExtraction(EMPTY_ANSWERS, diagnostic);
    expect(answers.customerType).toBeNull();
    expect(answers.urgency).toBeNull();
    expect(answers.fields).not.toHaveProperty("bairro");
    expect(answers.fields).not.toHaveProperty("nome");
    expect(answers.fields).not.toHaveProperty("__event");
    expect(stage(answers)).toBe("customer");
    expect(stage({ ...answers, customerType: "residential" })).toBe("identity");
  });

  it("ignora equipamento, sintomas, urgência e opções inexistentes", () => {
    const invalid = applyChatExtraction(EMPTY_ANSWERS, {
      equipment: "inexistente",
      symptom: "inexistente",
      urgency: "agora",
      customerType: "fantasma",
      fields: {
        liga: "inexistente",
        bairro: "",
        nome: "A",
        __event: "inventado",
      },
    }).answers;
    expect(invalid).toEqual(EMPTY_ANSWERS);
    const pc = applyChatExtraction(EMPTY_ANSWERS, {
      equipment: "pc",
      symptom: "inexistente",
      fields: { tipo: "inexistente", liga: true, __event: "hoje" },
    }).answers;
    expect(pc).toMatchObject({ equipment: "pc", symptom: null, fields: {} });
  });

  it("resposta explícita vence chat e preset; não cruza catálogos", () => {
    const explicit: TriageAnswers = {
      ...EMPTY_ANSWERS,
      customerType: "residential",
      equipment: "tv",
      symptom: "nao-liga",
      fields: { tipo: "led", nome: "Visitante", bairro: "Centro" },
      urgency: "sem-pressa",
    };
    const { answers } = applyChatExtraction(
      explicit,
      {
        ...diagnostic,
        ...known,
        fields: { ...known.fields, ...diagnostic.fields },
      },
      { routePreset: { source: "rota", equipment: "pc" } },
    );
    expect(answers).toMatchObject({
      equipment: "tv",
      symptom: "nao-liga",
      fields: explicit.fields,
      urgency: "sem-pressa",
    });
    expect(answers.fields).not.toHaveProperty("liga");
    expect(answers.fields).not.toHaveProperty("__event");
  });

  it("chat substitui preset comprovado e limpa campos dependentes", () => {
    const prior = {
      ...EMPTY_ANSWERS,
      equipment: "tv" as const,
      symptom: "nao-liga",
      fields: { tipo: "led", __event: "hoje", nome: "QA", bairro: "Centro" },
      termsAccepted: { x: true },
    };
    const { answers } = applyChatExtraction(prior, diagnostic, {
      suggested: { equipment: "tv", symptom: "nao-liga" },
      routePreset: { source: "rota", equipment: "tv", symptom: "nao-liga" },
    });
    expect(answers).toMatchObject({
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: {
        tipo: "notebook",
        liga: "nao-liga",
        nome: "QA",
        bairro: "Centro",
      },
      termsAccepted: {},
    });
    expect(answers.fields).not.toHaveProperty("__event");
  });

  it("troca de sintoma sugerido elimina evento e contexto anteriores", () => {
    const prior = {
      ...EMPTY_ANSWERS,
      equipment: "pc" as const,
      symptom: "virus-lentidao",
      fields: {
        tipo: "notebook",
        __event: "meses",
        "arquivos-importantes": "sim",
      },
    };
    const { answers } = applyChatExtraction(prior, diagnostic, {
      suggested: { symptom: "virus-lentidao" },
    });
    expect(answers.symptom).toBe("nao-liga-placa");
    expect(answers.fields).toEqual({ tipo: "notebook", liga: "nao-liga" });
  });

  it("aceita preset de rota apenas como fallback e preserva ramo PJ", () => {
    const preset = {
      source: "rota",
      equipment: "tv" as const,
      symptom: "nao-liga",
    };
    expect(
      applyChatExtraction(EMPTY_ANSWERS, diagnostic, { routePreset: preset })
        .answers.equipment,
    ).toBe("pc");
    expect(
      applyChatExtraction(EMPTY_ANSWERS, {}, { routePreset: preset }).answers
        .equipment,
    ).toBe("tv");
    const business = {
      ...EMPTY_ANSWERS,
      customerType: "business" as const,
      business: { "biz-intent": "suporte" },
    };
    expect(applyChatExtraction(business, diagnostic).answers).toMatchObject({
      customerType: "business",
      equipment: null,
      business: business.business,
    });
  });

  it("outro usa descrição livre sem expô-la em dimensões de telemetria", () => {
    const extraction = {
      equipment: "outro",
      description: "Sintoma com texto pessoal",
      diagnosis: "Avaliar",
    };
    const { answers } = applyChatExtraction(EMPTY_ANSWERS, extraction);
    expect(answers.symptom).toBe(extraction.description);
    expect(catalogSymptom(answers)).toBe("outro");
    expect(answers.finalNotes).not.toContain(extraction.description);
    expect(applyChatExtraction(answers, extraction).answers.finalNotes).toBe(
      answers.finalNotes,
    );
  });

  it("não deduz estado de energia para descrição ambígua", () => {
    expect(
      extractDiagnosticChat(
        ai,
        "notebook não liga às vezes, mas depois volta a ligar",
      ).fields,
    ).not.toHaveProperty("liga");
    expect(
      extractDiagnosticChat(ai, "computador não liga a tela").fields,
    ).not.toHaveProperty("liga");
  });

  it("aceita DTO plano, valida as opções, não presume localidade/modalidade e marca origem", () => {
    const { answers, startStep } = prepareFunilForChat(
      {
        equipment: "pc",
        symptom: "nao-liga-placa",
        tipo: "notebook",
        liga: "nao-liga",
        urgencia: "72h",
        modalidade: "remoto",
        localidade: "Curitiba",
        servicoSlug: "inventado",
      },
      "Notebook não liga",
    );
    expect(answers).toMatchObject({
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: { tipo: "notebook", liga: "nao-liga" },
      urgency: "72h",
      finalNotes: "Notebook não liga",
      termsAccepted: {},
      triagePreset: {
        source: "chat_ia",
        fieldOrigins: {
          equipment: "chat",
          symptom: "chat",
          tipo: "chat",
          liga: "chat",
          urgency: "chat",
        },
      },
    });
    expect(answers.fields).not.toHaveProperty("bairro");
    expect(getPricingRules(answers).route).toBe("coleta");
    expect(getSteps(answers)[startStep]).toBe("customer");
  });

  it("preserva valores sem origem e user_confirmed; preenche campos ausentes do mesmo equipamento", () => {
    const prior: ChatBridgeAnswers = {
      ...EMPTY_ANSWERS,
      customerType: "residential",
      equipment: "pc",
      fields: { tipo: "desktop" },
      urgency: "sem-pressa",
      triagePreset: {
        source: "chat_ia",
        fieldOrigins: { equipment: "user_confirmed", tipo: "user_confirmed" },
      },
    };
    const { answers } = applyChatExtraction(prior, {
      equipment: "pc",
      symptom: "nao-liga-placa",
      tipo: "notebook",
      liga: "nao-liga",
      urgencia: "72h",
    });
    expect(answers).toMatchObject({
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: { tipo: "desktop", liga: "nao-liga" },
      urgency: "sem-pressa",
      triagePreset: {
        fieldOrigins: {
          equipment: "user_confirmed",
          tipo: "user_confirmed",
          symptom: "chat",
          liga: "chat",
        },
      },
    });
  });

  it("troca somente sugestões de origem conhecida e remove metadados dependentes", () => {
    const prior: ChatBridgeAnswers = {
      ...EMPTY_ANSWERS,
      equipment: "tv",
      symptom: "nao-liga",
      fields: { tipo: "led", __event: "hoje", bairro: "Centro" },
      triagePreset: {
        source: "chat_ia",
        fieldOrigins: {
          equipment: "chat",
          symptom: "chat",
          tipo: "chat",
          __event: "chat",
        },
      },
    };
    const { answers } = applyChatExtraction(prior, {
      equipment: "pc",
      symptom: "nao-liga-placa",
      tipo: "notebook",
      liga: "nao-liga",
    });
    expect(answers).toMatchObject({
      equipment: "pc",
      fields: { tipo: "notebook", liga: "nao-liga", bairro: "Centro" },
    });
    expect(answers.triagePreset?.fieldOrigins).not.toHaveProperty("__event");
    expect(answers.fields).not.toHaveProperty("__event");
    expect(prior.equipment).toBe("tv");
  });

  it("relato técnico limitado e dados típicos removidos também para equipamento outro", () => {
    const transcript =
      "Não inicia. teste@example.invalid, https://example.invalid/x, 123.456.789-00, (41) 99999-9999. " +
      "x".repeat(700);
    const { answers } = prepareFunilForChat({ equipment: "outro" }, transcript);
    expect(answers.symptom).toContain("Não inicia");
    expect(answers.symptom).toContain("[email]");
    expect(answers.symptom).toContain("[link]");
    expect(answers.symptom).toContain("[doc]");
    expect(answers.symptom).toContain("[telefone]");
    expect(answers.symptom?.length).toBeLessThanOrEqual(600);
    expect(answers.finalNotes).toBe("");
    expect(catalogSymptom(answers)).toBe("outro");
    expect(
      prepareFunilForChat(
        { equipment: "pc", liga: "ficticio", urgencia: "alta" },
        "",
      ).answers,
    ).toMatchObject({ equipment: "pc", fields: {}, urgency: null });
  });

  it("hand-off confirmado não persiste metadados substituíveis nem sobrescreve edição de energia", () => {
    const selected = applyConfirmedChat(
      { ...EMPTY_ANSWERS, customerType: "residential" },
      {
        equipment: "pc",
        symptom: "nao-liga-placa",
        tipo: "notebook",
        liga: "nao-liga",
      },
    );
    expect(selected.fields.liga).toBe("nao-liga");
    expect(selected).not.toHaveProperty("triagePreset");
    const edited = {
      ...selected,
      fields: { ...selected.fields, liga: "liga-normal" },
    };
    const next = applyConfirmedChat(edited, {
      equipment: "pc",
      symptom: "nao-liga-placa",
      liga: "nao-liga",
    });
    expect(next.fields.liga).toBe("liga-normal");
  });

  it("gera somente URL codificada da mensagem revisada sem abertura automática", () => {
    const phone = "55" + "0".repeat(11);
    const message = "Olá! Fiz a triagem & solicito revisão.";
    expect(
      generateWhatsAppLink(
        { message, reviewConfirmed: true },
        phone,
      ).searchParams.get("text"),
    ).toBe(message);
    expect(() =>
      generateWhatsAppLink({ message, reviewConfirmed: false as true }, phone),
    ).toThrow(/Revisão/);
    expect(() =>
      generateWhatsAppLink({ message, reviewConfirmed: true }, "invalid"),
    ).toThrow(/Número/);
  });
});

describe("handoff confirmado da conversa estruturada", () => {
  it("reutiliza somente ids canônicos, sem texto livre, bairro, horário ou preço", async () => {
    const { confirmedChatContext, applyConfirmedChat } =
      await import("./chatBridge");
    const raw = {
      equipment: "pc",
      symptom: "nao-liga-placa",
      tipo: "notebook",
      liga: "liga-nao-inicia",
      localidade: "Batel",
      urgencia: "alta",
      description: "QA-PII",
    };
    expect(confirmedChatContext(raw)).toEqual({
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: { tipo: "notebook", liga: "liga-nao-inicia" },
    });
    const answers = applyConfirmedChat(
      { ...EMPTY_ANSWERS, customerType: "residential" },
      raw,
    );
    expect(answers).toMatchObject({
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: { tipo: "notebook", liga: "liga-nao-inicia" },
      urgency: null,
      finalNotes: "",
    });
    expect(answers.fields).not.toHaveProperty("bairro");
    expect(getPricingRules(answers)).toMatchObject({
      route: "coleta",
      minPrice: PRICING.coletaMin,
    });
    expect(
      confirmedChatContext({
        equipment: "tv",
        symptom: "windows-sistema",
        tipo: "notebook",
        liga: "arbitrario",
      }),
    ).toEqual({ equipment: "tv", fields: {} });
  });

  it("preserva escolha anterior e nunca força ramo residencial", async () => {
    const { applyConfirmedChat } = await import("./chatBridge");
    const raw = {
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: { tipo: "notebook", liga: "liga-nao-inicia" },
    };
    const prior = {
      ...EMPTY_ANSWERS,
      equipment: "pc" as const,
      customerType: "residential" as const,
      fields: { tipo: "desktop" },
    };
    expect(applyConfirmedChat(prior, raw)).toBe(prior);
    expect(applyConfirmedChat(EMPTY_ANSWERS, raw)).toBe(EMPTY_ANSWERS);
    const business = { ...EMPTY_ANSWERS, customerType: "business" as const };
    expect(applyConfirmedChat(business, raw)).toBe(business);
  });
});
