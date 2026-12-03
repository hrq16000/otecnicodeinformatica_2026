import { describe, expect, it } from "vitest";
import {
  applyChatExtraction, catalogSymptom, firstMissingStep, prepareFunilForChat, sanitizeChatTranscript,
  type ChatBridgeAnswers, type ChatExtraction,
} from "../chatBridge";
import { EMPTY_ANSWERS, PRICING, getEquipment, type TriageAnswers } from "../triageConfig";
import { getPricingRules, getSteps, getTermsForAnswers, validateStep } from "../triageMachine";

describe("chatBridge — contrato F2 puro", () => {
  it("aceita DTO plano, valida catálogo e descarta localidade e severidade de agenda", () => {
    const { answers, startStep } = prepareFunilForChat({
      equipment: "pc", symptom: "nao-liga-placa", liga: "nao-liga",
      tipo: "notebook", localidade: "Batel, Curitiba", modalidade: "coleta", urgencia: "alta",
    }, "Notebook não liga.");
    expect(answers).toMatchObject({
      equipment: "pc", symptom: "nao-liga-placa",
      fields: { tipo: "notebook", liga: "nao-liga" }, urgency: null,
      triagePreset: { source: "chat_ia", fieldOrigins: { equipment: "chat", symptom: "chat", tipo: "chat", liga: "chat" } },
    });
    expect(answers.fields).not.toHaveProperty("bairro");
    expect(answers.fields).not.toHaveProperty("localidade");
    expect(startStep).toBe(firstMissingStep(answers));
    expect(getSteps(answers)[startStep]).toBe("customer");
  });

  it("não aplica bairro nem via campos legados; preserva o bairro manual", () => {
    const extraction = { equipment: "pc", fields: { bairro: "Batel", localidade: "Curitiba", liga: "invalid" } };
    expect(applyChatExtraction(EMPTY_ANSWERS, extraction).answers.fields).toEqual({});
    const current: ChatBridgeAnswers = { ...EMPTY_ANSWERS, fields: { bairro: "Hauer, Curitiba" } };
    expect(applyChatExtraction(current, extraction).answers.fields.bairro).toBe("Hauer, Curitiba");
  });

  it("chat vence rota comprovada e limpa dependências; edição explícita vence chat", () => {
    const route = { source: "rota", equipment: "tv" as const, symptom: "nao-liga" };
    const preset = applyChatExtraction(EMPTY_ANSWERS, {}, { routePreset: route }).answers;
    const suggested = applyChatExtraction(
      { ...preset, fields: { tipo: "led", __event: "hoje" } },
      { equipment: "pc", symptom: "nao-liga-placa", tipo: "notebook", liga: "nao-liga" },
    ).answers;
    expect(suggested).toMatchObject({
      equipment: "pc", symptom: "nao-liga-placa", fields: { tipo: "notebook", liga: "nao-liga" },
      triagePreset: { fieldOrigins: { equipment: "chat", symptom: "chat" } },
    });
    expect(suggested.fields).not.toHaveProperty("__event");
    const edited: ChatBridgeAnswers = { ...suggested, fields: { ...suggested.fields, tipo: "desktop" } };
    const after = applyChatExtraction(edited, { equipment: "pc", tipo: "notebook" }).answers;
    expect(after.fields.tipo).toBe("desktop");
    expect(after.triagePreset?.fieldOrigins.tipo).toBe("user_confirmed");
  });

  it("redige e-mail, telefone, CPF e URL antes de notes e textarea", () => {
    const transcript = "A placa parou. qa@example.test +55 (41) 99999-1234 123.456.789-00 https://example.test/a?token=abc";
    const clean = sanitizeChatTranscript(transcript);
    expect(clean).toBe("A placa parou.");
    const normal = prepareFunilForChat({ equipment: "pc" }, transcript).answers;
    expect(normal.finalNotes).toContain(clean);
    const other = prepareFunilForChat({ equipment: "outro" }, transcript).answers;
    expect(other.symptom).toBe(clean);
    for (const value of [normal.finalNotes, other.symptom ?? "", other.finalNotes]) {
      expect(value).not.toContain("qa@example.test");
      expect(value).not.toContain("99999");
      expect(value).not.toContain("123.456");
      expect(value).not.toContain("https://");
    }
  });

  it("ignora opções de outro catálogo e não infere urgência de agendamento", () => {
    const { answers } = prepareFunilForChat({ equipment: "pc", symptom: "invalido", liga: "invalido", tipo: "invalido", urgencia: "alta" }, "");
    expect(answers.symptom).toBeNull();
    expect(answers.fields).toEqual({});
    expect(answers.urgency).toBeNull();
  });
});

// Fixtures strictly synthetic. No session, network, gateway, analytics or WhatsApp.
const fresh = (): TriageAnswers => structuredClone(EMPTY_ANSWERS);
const confirmed = (): TriageAnswers => ({
  ...fresh(),
  customerType: "residential",
  fields: { nome: "Cliente QA", bairro: "Bairro QA" },
  urgency: "72h",
});
const pcExtraction: ChatExtraction = {
  equipment: "pc",
  symptom: "nao-liga-placa",
  fields: { tipo: "notebook", liga: "nao-liga", __event: "hoje" },
};
const completePc = (): TriageAnswers =>
  applyChatExtraction(confirmed(), pcExtraction).answers;

describe("F3 — contrato unitário de chatBridge", () => {
  it("01: extração válida atualiza answers e pula identity/details completos, sem pular aceites", () => {
    const initial = confirmed();
    const before = structuredClone(initial);
    const { answers, triagePreset } = applyChatExtraction(initial, pcExtraction);

    expect(initial).toEqual(before);
    expect(answers).toMatchObject({
      customerType: "residential",
      equipment: "pc",
      symptom: "nao-liga-placa",
      fields: {
        nome: "Cliente QA",
        bairro: "Bairro QA",
        tipo: "notebook",
        liga: "nao-liga",
        __event: "hoje",
      },
      urgency: "72h",
      termsAccepted: {},
    });
    expect(triagePreset).toMatchObject({ equipment: "pc", symptom: "nao-liga-placa", source: "chat_ia" });
    const steps = getSteps(answers);
    const startStep = firstMissingStep(answers);
    expect(validateStep(steps.indexOf("identity"), answers).ok).toBe(true);
    expect(validateStep(steps.indexOf("details"), answers).ok).toBe(true);
    expect(startStep).toBeGreaterThan(steps.indexOf("details"));
    expect(steps[startStep]).toBe("terms");
    expect(getPricingRules(answers)).toMatchObject({ route: "coleta", minPrice: PRICING.coletaMin });
    const accepted = {
      ...answers,
      termsAccepted: Object.fromEntries(getTermsForAnswers(answers).map(({ id }) => [id, true])),
    };
    expect(getSteps(accepted)[firstMissingStep(accepted)]).toBe("review");
  });

  it("02: tablet-falso é ignorado completamente, inclusive em um rascunho confirmado", () => {
    const initial = fresh();
    const invalid = { equipment: "tablet-falso" };
    expect(applyChatExtraction(initial, invalid).answers).toEqual(initial);

    const draft = completePc();
    const reviewed = {
      ...draft,
      termsAccepted: Object.fromEntries(getTermsForAnswers(draft).map(({ id }) => [id, true])),
      finalNotes: "Observação técnica já revisada",
    };
    const before = structuredClone(reviewed);
    expect(applyChatExtraction(reviewed, invalid).answers).toEqual(before);
    expect(reviewed).toEqual(before);
  });

  it("03: fieldOrigins user_confirmed preserva TV contra extração PC", () => {
    const previous: ChatBridgeAnswers = {
      ...confirmed(),
      equipment: "tv",
      symptom: "nao-liga",
      fields: { ...confirmed().fields, tipo: "led" },
      triagePreset: { source: "chat_ia", fieldOrigins: { equipment: "user_confirmed", symptom: "user_confirmed", tipo: "user_confirmed" } },
    };
    // A proveniência explícita e a ausência de suggested protegem a edição.
    const { answers, suggested } = applyChatExtraction(previous, pcExtraction, {
      suggested: {},
      routePreset: { equipment: "pc", source: "rota" },
    });
    expect(answers).toMatchObject(previous);
    expect(answers.fields).toEqual(previous.fields);
    expect(answers.triagePreset?.fieldOrigins.equipment).toBe("user_confirmed");
    expect(suggested.equipment).toBeUndefined();
    expect(answers.fields).not.toHaveProperty("liga");
  });

  it("04: troca PC sugerido por TV reseta symptom, campos dependentes e aceites", () => {
    const previous = {
      ...completePc(),
      termsAccepted: { "qa-aceite": true },
      finalNotes: "Nota independente do equipamento",
    };
    const { answers, suggested } = applyChatExtraction(previous, { equipment: "tv" }, {
      suggested: { equipment: "pc", symptom: "nao-liga-placa" },
    });
    expect(answers).toMatchObject({
      customerType: "residential",
      equipment: "tv",
      symptom: null,
      fields: { nome: "Cliente QA", bairro: "Bairro QA" },
      urgency: "72h",
      termsAccepted: {},
      finalNotes: previous.finalNotes,
    });
    expect(answers.fields).toEqual({ nome: "Cliente QA", bairro: "Bairro QA" });
    expect(suggested.equipment).toBe("tv");
  });

  it("05: localidade da extração nunca preenche bairro; preserva apenas a confirmação anterior", () => {
    const extraction: ChatExtraction & { localidade: string } = {
      ...pcExtraction,
      localidade: "Localidade QA não confirmada",
      fields: { ...pcExtraction.fields, bairro: "Bairro QA inferido" },
    };
    const withoutLocation = applyChatExtraction(fresh(), extraction).answers;
    expect.soft(withoutLocation.fields).not.toHaveProperty("bairro");
    expect(applyChatExtraction(confirmed(), extraction).answers.fields.bairro).toBe("Bairro QA");
  });

  it("06: ramo empresarial não recebe equipamento, sintoma ou campos residenciais", () => {
    const previous: TriageAnswers = {
      ...fresh(),
      customerType: "business",
      business: { "biz-intent": "pontual", "biz-engagement": "one_off" },
      fields: { nome: "Cliente QA" },
    };
    const { answers } = applyChatExtraction(previous, {
      ...pcExtraction,
      customerType: "residential",
    });
    expect(answers).toMatchObject(previous);
    expect(answers.fields).toEqual(previous.fields);
    expect(answers.business).toEqual(previous.business);
    expect(answers.equipment).toBeNull();
    expect(answers.symptom).toBeNull();
    expect(answers.fields).not.toHaveProperty("tipo");
    expect(answers.fields).not.toHaveProperty("liga");
    expect(answers.fields).not.toHaveProperty("__event");
  });

  it("07: sanitiza e-mail e telefone sintéticos em finalNotes sem apagar o resumo técnico", () => {
    const mail = "email@test.com";
    const phone = "99999-9999";
    const description = `Notebook não liga. Contato: ${mail} / ${phone}.`;
    const { answers } = applyChatExtraction(fresh(), {
      ...pcExtraction,
      description,
      diagnosis: `Possível falha elétrica. Contato: ${mail} / ${phone}.`,
    });
    expect(answers.finalNotes).toContain("Notebook não liga");
    expect(answers.finalNotes).toContain("Possível falha elétrica");
    // Não despejar o conteúdo do transcript nas mensagens de falha.
    expect.soft(answers.finalNotes.toLowerCase().includes(mail)).toBe(false);
    expect(answers.finalNotes.replace(/\D/g, "").includes(phone.replace(/\D/g, ""))).toBe(false);
  });

  it("08: Outro usa resumo textual no textarea, não enum/ID inventado", () => {
    const summary = "Impressora 3D interrompe a impressão após alguns minutos.";
    const { answers, triagePreset } = applyChatExtraction(fresh(), {
      equipment: "outro",
      description: summary,
      diagnosis: "Necessita avaliação técnica",
      fields: { "equip-nome": "Impressora 3D", marca: "Marca QA", liga: "liga-normal" },
    });
    expect(getEquipment(answers.equipment)?.symptomField.type).toBe("textarea");
    expect(answers.symptom).toBe(summary);
    expect(catalogSymptom(answers)).toBe("outro");
    expect(triagePreset.symptom).toBe("outro");
    expect(answers.finalNotes).not.toContain(summary);
  });
});

describe("F4 — regressões explícitas solicitadas", () => {
  it("aplica PC, lentidão e janela comercial explícita; marca origem chat", () => {
    const next = applyChatExtraction(fresh(), {
      equipment: "pc", symptom: "virus-lentidao", urgency: "semana",
    });
    expect(next.answers).toMatchObject({ equipment: "pc", symptom: "virus-lentidao", urgency: "semana" });
    expect(next.triagePreset.source).toBe("chat_ia");
    expect(next.answers.triagePreset?.fieldOrigins).toMatchObject({ equipment: "chat", symptom: "chat", urgency: "chat" });
  });

  it("ignora tablet-falso e conserva o equipamento TV confirmado", () => {
    const current: ChatBridgeAnswers = {
      ...fresh(), equipment: "tv",
      triagePreset: { source: "chat_ia", fieldOrigins: { equipment: "user_confirmed" } },
    };
    const next = applyChatExtraction(current, { equipment: "tablet-falso" });
    expect(next.answers.equipment).toBe("tv");
    expect(next.answers.triagePreset?.fieldOrigins.equipment).toBe("user_confirmed");
    expect(next.suggested.equipment).toBeUndefined();
  });

  it("remove e-mail e telefone local do resumo Outro, preservando o texto técnico", () => {
    const { answers, startStep } = prepareFunilForChat(
      { equipment: "outro" },
      "Impressora falha após alguns minutos. Email: qa@example.test Tel: 99999-9999",
    );
    expect(answers.symptom).toContain("Impressora falha após alguns minutos");
    expect(answers.symptom).not.toContain("qa@example.test");
    expect(answers.symptom).not.toContain("99999-9999");
    expect(answers.finalNotes).not.toContain("qa@example.test");
    expect(answers.finalNotes).not.toContain("99999-9999");
    expect(catalogSymptom(answers)).toBe("outro");
    expect(getSteps(answers)[startStep]).toBe("customer");
  });
});
