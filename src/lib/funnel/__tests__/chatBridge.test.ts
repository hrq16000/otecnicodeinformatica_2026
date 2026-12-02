import { describe, expect, it } from "vitest";
import { EMPTY_ANSWERS, type TriageAnswers } from "../triageConfig";
import { RESIDENTIAL_STEPS, validateStep } from "../triageMachine";
import {
  applyChatExtraction,
  firstMissingStep,
  prepareFunilForChat,
  type ChatBridgeAnswers,
} from "../chatBridge";

function answers(overrides: Partial<TriageAnswers> = {}): TriageAnswers {
  return {
    ...EMPTY_ANSWERS,
    fields: {},
    business: {},
    termsAccepted: {},
    ...overrides,
  };
}

describe("chatBridge", () => {
  it("aplica extração válida sobre estado vazio e marca origem chat", () => {
    const current = answers();
    const next = applyChatExtraction(current, {
      equipment: "pc",
      symptom: "virus-lentidao",
      urgencia: "semana",
    });
    expect(next.equipment).toBe("pc");
    expect(next.symptom).toBe("virus-lentidao");
    expect(next.urgency).toBe("semana");
    expect(next.triagePreset?.source).toBe("chat_ia");
    expect(next.triagePreset?.fieldOrigins).toMatchObject({
      equipment: "chat",
      symptom: "chat",
      urgency: "chat",
    });
    expect(current.equipment).toBeNull();
  });

  it("aplica extração válida e pula identity/details somente quando completos", () => {
    const current = answers({
      customerType: "residential",
      fields: { nome: "Cliente teste", bairro: "Curitiba" },
    });
    const next = applyChatExtraction(current, {
      equipment: "pc",
      symptom: "impressora-periferico",
      tipo: "desktop",
      liga: "liga-normal",
      urgencia: "semana",
    });

    expect(next).toMatchObject({
      equipment: "pc",
      symptom: "impressora-periferico",
      fields: {
        tipo: "desktop",
        liga: "liga-normal",
        nome: "Cliente teste",
        bairro: "Curitiba",
      },
      urgency: "semana",
      triagePreset: { source: "chat_ia" },
    });
    expect(validateStep(2, next).ok).toBe(true);
    expect(validateStep(3, next).ok).toBe(true);
    expect(RESIDENTIAL_STEPS[firstMissingStep(next)]).toBe("terms");
    expect(current.equipment).toBeNull();
  });

  it("ignora equipamento inválido e respectivos campos", () => {
    const current = answers({ equipment: "tv" });
    expect(
      applyChatExtraction(current, {
        equipment: "tablet-falso",
        urgencia: "72h",
        symptom: "virus-lentidao",
        liga: "liga-normal",
      }),
    ).toEqual(current);
  });

  it("equipamento tv explicitamente confirmado não pode virar pc", () => {
    const current = answers({
      equipment: "tv",
      symptom: "sem-imagem",
      fields: { tipo: "led" },
    });
    expect(
      applyChatExtraction(current, {
        equipment: "pc",
        symptom: "virus-lentidao",
        tipo: "notebook",
        liga: "liga-normal",
      }),
    ).toEqual(current);
  });

  it("preserva escolha explícita com origem user_confirmed sem cast", () => {
    const current: ChatBridgeAnswers = {
      ...answers({ equipment: "tv" }),
      triagePreset: {
        source: "user",
        fieldOrigins: { equipment: "user_confirmed" },
      },
    };
    const next = applyChatExtraction(current, {
      equipment: "pc",
      symptom: "virus-lentidao",
    });
    expect(next).toEqual(current);
    expect(next.equipment).toBe("tv");
    expect(next.triagePreset?.fieldOrigins?.equipment).toBe("user_confirmed");
  });

  it("troca pc provisório da rota por tv e limpa dependências pelo motor", () => {
    const current: ChatBridgeAnswers = {
      ...answers({
        customerType: "residential",
        equipment: "pc",
        symptom: "virus-lentidao",
        urgency: "72h",
        fields: {
          nome: "Cliente teste",
          bairro: "Curitiba",
          tipo: "desktop",
          liga: "liga-normal",
          __event: "antigo",
        },
        termsAccepted: { antigo: true },
      }),
      triagePreset: {
        source: "problema_lento",
        fieldOrigins: {
          equipment: "route",
          symptom: "route",
          tipo: "route",
          liga: "route",
        },
      },
    };

    const next = applyChatExtraction(current, { equipment: "tv" });
    expect(next.equipment).toBe("tv");
    expect(next.symptom).toBeNull();
    expect(next.fields).toEqual({ nome: "Cliente teste", bairro: "Curitiba" });
    expect(next.urgency).toBe("72h");
    expect(next.termsAccepted).toEqual({});
    expect(next.triagePreset?.source).toBe("chat_ia");
    expect(current.equipment).toBe("pc");
  });

  it("promove origem de preset coincidente para chat sem invalidar aceite", () => {
    const current: ChatBridgeAnswers = {
      ...answers({
        equipment: "pc",
        symptom: "virus-lentidao",
        termsAccepted: { exemplo: true },
      }),
      triagePreset: {
        source: "rota",
        fieldOrigins: { equipment: "route", symptom: "route" },
      },
    };
    const next = applyChatExtraction(current, {
      equipment: "pc",
      symptom: "virus-lentidao",
    });
    expect(next.triagePreset).toEqual({
      source: "chat_ia",
      fieldOrigins: { equipment: "chat", symptom: "chat" },
    });
    expect(next.termsAccepted).toEqual(current.termsAccepted);
  });

  it("troca sintoma provisório e remove evento e contexto dependentes", () => {
    const current: ChatBridgeAnswers = {
      ...answers({
        equipment: "pc",
        symptom: "virus-lentidao",
        fields: {
          tipo: "notebook",
          __event: "antigo",
          "arquivos-importantes": "sim",
        },
      }),
      triagePreset: { source: "rota", fieldOrigins: { symptom: "route" } },
    };
    const next = applyChatExtraction(current, {
      equipment: "pc",
      symptom: "windows-sistema",
    });
    expect(next.symptom).toBe("windows-sistema");
    expect(next.fields).toEqual({ tipo: "notebook" });
  });

  it("nunca aplica localidade nem modalidade sugerida a answers", () => {
    const current = answers({ fields: { bairro: "Bairro confirmado" } });
    const next = applyChatExtraction(current, {
      equipment: "pc",
      localidade: "Outro endereço",
      modalidade: "remoto",
    });
    expect(next.fields.bairro).toBe("Bairro confirmado");
    expect(
      applyChatExtraction(answers(), { equipment: "pc", localidade: "Rua X" })
        .fields.bairro,
    ).toBeUndefined();
    expect(next.business).toEqual({});
  });

  it("preserva liga, tipo e urgência explicitamente escolhidos", () => {
    const current = answers({
      equipment: "pc",
      urgency: "semana",
      fields: { liga: "liga-normal", tipo: "desktop" },
    });
    const next = applyChatExtraction(current, {
      equipment: "pc",
      liga: "nao-liga",
      tipo: "notebook",
      urgencia: "72h",
    });
    expect(next).toEqual(current);
  });

  it("prepare preserva PF/PJ e qualificação obrigatórios; não pula o cliente", () => {
    const { answers: next, startStep } = prepareFunilForChat(
      {
        equipment: "pc",
        symptom: "virus-lentidao",
        liga: "liga-normal",
        tipo: "desktop",
        urgencia: "72h",
      },
      "Computador lento ao iniciar.",
    );
    expect(next.customerType).toBeNull();
    expect(startStep).toBe(0);
    expect(next.finalNotes).toBe("Computador lento ao iniciar.");
    expect(firstMissingStep({ ...next, customerType: "residential" })).toBe(2);
  });

  it("não pula detalhes quando evento do sintoma é obrigatório", () => {
    const current = answers({
      customerType: "residential",
      equipment: "pc",
      symptom: "virus-lentidao",
      urgency: "semana",
      fields: {
        nome: "Cliente teste",
        bairro: "Curitiba",
        tipo: "desktop",
        liga: "liga-normal",
      },
    });
    expect(firstMissingStep(current)).toBe(3);
  });

  it("outro recebe resumo técnico no textarea, não um ID inventado", () => {
    const { answers: next } = prepareFunilForChat(
      {
        equipment: "outro",
        symptom: "ID-inexistente",
      },
      "Equipamento apresenta ruído e não responde.",
    );
    expect(next.symptom).toBe("Equipamento apresenta ruído e não responde.");
    expect(next.triagePreset?.source).toBe("chat_ia");
  });

  it("sanitiza PII no transcript para outro usando marcador [email]", () => {
    const { answers: next } = prepareFunilForChat(
      { equipment: "outro" },
      "Email: teste@test.com Tel: 99999-9999",
    );
    expect(next.symptom).not.toContain("teste@test.com");
    expect(next.symptom).not.toContain("99999-9999");
    expect(next.symptom).toContain("[email]");
    expect(next.finalNotes).toBe("");
  });

  it("não deixa identificadores comuns no resumo", () => {
    const { answers: next } = prepareFunilForChat(
      { equipment: "pc" },
      "Falha no sistema. email pessoa@example.com, telefone (41) 99999-9999, CPF 123.456.789-01.",
    );
    expect(next.finalNotes).not.toContain("pessoa@example.com");
    expect(next.finalNotes).not.toContain("99999-9999");
    expect(next.finalNotes).not.toContain("123.456.789-01");
  });

  it("não injeta campos residenciais no ramo empresarial", () => {
    const current = answers({
      customerType: "business",
      business: { "biz-intent": "teste" },
    });
    const next = applyChatExtraction(current, {
      equipment: "pc",
      symptom: "virus-lentidao",
      urgencia: "72h",
    });
    expect(next.equipment).toBeNull();
    expect(next.symptom).toBeNull();
    expect(next.business).toEqual(current.business);
    expect(next.urgency).toBe("72h");
  });
});
