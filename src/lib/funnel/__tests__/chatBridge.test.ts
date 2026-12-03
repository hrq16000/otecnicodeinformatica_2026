import { describe, expect, it } from "vitest";
import {
  applyChatExtraction, firstMissingStep, prepareFunilForChat, sanitizeChatTranscript,
  type ChatBridgeAnswers,
} from "../chatBridge";
import { EMPTY_ANSWERS } from "../triageConfig";
import { getSteps } from "../triageMachine";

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
