import { describe, expect, it } from "vitest";
import { analyzeHomeConversation } from "./homeConversationAdapter";
import type {
  EntryAssessment,
  EntryRequest,
} from "@/components/ConversationalEntry";
import type { ConversationalEntry } from "@/lib/funnel/entryContract";
import {
  applyChatExtraction,
  applyEntryLocation,
  firstMissingStep,
} from "@/lib/funnel/chatBridge";
import { EMPTY_ANSWERS } from "@/lib/funnel/triageConfig";
import { confirmHomeLocality, withHomeLocality } from "./homeLocality";
const signal = new AbortController().signal;
const context = {
  surface: "home",
  route: "/",
  ctaLocation: "home_conversational_entry",
  message: "Triagem",
} as const;
const request = (
  description: string,
  previous?: EntryAssessment,
  reply?: string,
  answer?: string,
): EntryRequest => ({
  context,
  description,
  previous,
  reply,
  edits: answer ? { answer } : {},
  signal,
});
const entry = (assessment: EntryAssessment) =>
  (assessment.state as { entry: ConversationalEntry }).entry;
const texts = (assessment: EntryAssessment) =>
  (
    assessment.state as { messages: { role: string; content: string }[] }
  ).messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n");
describe("Home triage: real catalog → canonical prefill", () => {
  it("router case progresses without repeated questions, preserves the actual equipment and issue", async () => {
    const description = "O Wi-Fi fica caindo durante o uso.";
    let result = await analyzeHomeConversation(request(description));
    expect(result.questionOptions?.some((o) => o.value === "residential")).toBe(
      true,
    );
    result = await analyzeHomeConversation(
      request(
        description,
        result,
        "Para mim ou minha residência",
        "residential",
      ),
    );
    expect(result.question).toMatch(/roteador/i);
    result = await analyzeHomeConversation(
      request(description, result, "roteador"),
    );
    // After two complementary answers, hand off even with missing fields.
    expect(result.question).toBeUndefined();
    expect(entry(result).questionsAsked).toBe(2);
    const applied = applyChatExtraction(EMPTY_ANSWERS, {
      entrada: entry(result),
      description: texts(result),
    }).answers;
    expect(applied.customerType).toBe("residential");
    expect(applied.equipment).toBe("outro");
    expect(applied.fields["equip-nome"]).toBe("roteador");
    expect(applied.fields.liga).toBeUndefined();
    expect(applied.urgency).toBeNull();
    expect(applied.symptom).toContain("Wi-Fi fica caindo");
    expect(firstMissingStep(applied)).toBe(2);
    expect(applied.termsAccepted).toEqual({});
  });
  it("does not ask for already reported data; hands off completed narrative", async () => {
    const description =
      "Meu notebook não liga desde hoje. É para mim em casa. Preciso esta semana.";
    const result = await analyzeHomeConversation(request(description));
    expect(result.question).toBeUndefined();
    expect(entry(result).technical.fields).toMatchObject({
      tipo: "notebook",
      liga: "nao-liga",
    });
    expect(entry(result).technical.customerType).toBe("residential");
    expect(entry(result).technical.urgency).toBe("semana");
  });
  it("never treats an ambiguous off state as definitive no power", async () => {
    const description = "Meu roteador está com problema em casa.";
    const first = await analyzeHomeConversation(request(description));
    expect(first.question).toMatch(/roteador liga/);
    const next = await analyzeHomeConversation(
      request(description, first, "desligado"),
    );
    expect(entry(next).technical.fields.liga).toBeUndefined();
    expect(next.question).not.toBe(first.question);
  });
  it("offers detected city without requiring a click, keeps it editable and never overwrites explicit city", async () => {
    const suggested = confirmHomeLocality({ city: "Curitiba", uf: "PR" })!;
    const report = request("Meu notebook não liga.");
    const detected = await withHomeLocality(report, suggested, false);
    const dto = entry(detected.previous!);
    expect(dto.provenance["locality.city"]).toEqual({
      source: "derived",
      confirmed: false,
    });
    const applied = applyChatExtraction(EMPTY_ANSWERS, {
      entrada: dto,
      description: report.description,
    }).answers;
    const prefilled = applyEntryLocation(applied, {
      entrada: dto,
      description: report.description,
    });
    expect(prefilled.fields.bairro).toBe("Curitiba, PR");
    const explicit = request("Meu notebook não liga. Moro em Pinhais.");
    const explicitAssessment = await analyzeHomeConversation(explicit);
    expect(
      await withHomeLocality(
        { ...explicit, previous: explicitAssessment },
        suggested,
        false,
      ),
    ).toEqual({ ...explicit, previous: explicitAssessment });
  });
});

describe("Fila zero R2 — continuidade em dois turnos", () => {
  it("troca assunto em vez de mesclar sintoma de equipamento antigo", async () => {
    const original = "Meu notebook não liga";
    const first = await analyzeHomeConversation(request(original));
    expect(first.question).toBeDefined();
    const second = await analyzeHomeConversation(request(original, first, "Corrigindo: TV sem som em casa"));
    expect(entry(second).technical).toMatchObject({ equipment: "tv", symptom: "sem-som", customerType: "residential" });
    expect(texts(second)).toContain(original);
    expect(texts(second)).toContain("Corrigindo");
    const final = second.question ? await analyzeHomeConversation(request(original, second, "Não sei")) : second;
    expect(final.question).toBeUndefined();
    expect(entry(final).questionsAsked).toBeLessThanOrEqual(2);
  });
  it("equipamento incerto não é inventado e não repete pergunta", async () => {
    const original = "Preciso de ajuda em casa";
    const first = await analyzeHomeConversation(request(original));
    const second = await analyzeHomeConversation(request(original, first, "Não sei"));
    expect(second.question).not.toBe(first.question);
    const final = second.question ? await analyzeHomeConversation(request(original, second, "Não sei")) : second;
    expect(final.question).toBeUndefined();
    expect(entry(final).technical.equipment).toBeUndefined();
  });
});

describe("R3 short contextual replies", () => {
  it("understands an informal profile reply and does not repeat it", async () => {
    const description = "Meu notbook não carrega";
    const first = await analyzeHomeConversation(request(description));
    const second = await analyzeHomeConversation(request(description, first, "em casa!"));
    expect(entry(second).technical.customerType).toBe("residential");
    expect(entry(second).technical.symptom).toBe("tela-teclado-bateria");
    expect(second.question).not.toBe(first.question);
  });
  it("understands a short negative answer to the actual power question", async () => {
    const description = "Notebook lento em casa";
    const first = await analyzeHomeConversation(request(description));
    expect(first.question).toBe("O equipamento liga?");
    const second = await analyzeHomeConversation(request(description, first, "n"));
    expect(entry(second).technical.fields.liga).toBe("nao-liga");
    expect(entry(second).provenance["fields.liga"]?.confirmed).toBe(true);
  });
});

it("R3 understands a short affirmative answer followed by an exception", async () => {
  const description = "Notebook sem imagem em casa";
  const first = await analyzeHomeConversation(request(description));
  expect(first.question).toBe("O equipamento liga?");
  const second = await analyzeHomeConversation(request(description, first, "sim mas não dá imagem"));
  expect(entry(second).technical.fields.liga).toBe("liga-nao-inicia");
});

describe("R12 — perceived conversational continuity", () => {
  it("acknowledges the actual symptom and gives safe orientation before asking", async () => {
    const result = await analyzeHomeConversation(
      request("Meu notebook não liga."),
    );
    expect(result.summary).toMatch(/PC \/ Notebook/);
    expect(result.summary).toMatch(/Não abra a fonte/);
    expect(result.summary).toMatch(/não confirma defeito/);
    expect(result.question).toMatch(/casa ou empresa/);
    const corrected = await analyzeHomeConversation(
      request(
        "Meu notebook não liga.",
        result,
        "Corrigindo: TV sem som em casa",
      ),
    );
    expect(corrected.summary).toMatch(/TV/);
    expect(corrected.summary).not.toMatch(/Não abra a fonte/);
  });

  it("reuses a natural temporal reply rather than asking the same event in the funnel", async () => {
    const description =
      "Meu notebook liga normalmente. Preciso instalar um programa. É para mim em casa. Preciso esta semana.";
    const first = await analyzeHomeConversation(request(description));
    expect(first.question).toMatch(/Quando começou/);
    const next = await analyzeHomeConversation(
      request(description, first, "Começou ontem"),
    );
    expect(next.question).toBeUndefined();
    expect(entry(next).technical.fields.__event).toBe("poucos-dias");
    expect(entry(next).technical.urgency).toBe("semana");
    expect(entry(next).provenance["fields.__event"]).toEqual({
      source: "confirmed",
      confirmed: true,
    });
    const applied = applyChatExtraction(EMPTY_ANSWERS, {
      entrada: entry(next),
      description: texts(next),
    }).answers;
    expect(applied.fields.__event).toBe("poucos-dias");
  });
});
