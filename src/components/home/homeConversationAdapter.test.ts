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
    expect(result.question).toMatch(/roteador liga/i);
    result = await analyzeHomeConversation(
      request(description, result, "Não liga", "nao"),
    );
    expect(result.question).toMatch(/Quando você precisa/);
    result = await analyzeHomeConversation(
      request(description, result, "Esta semana", "semana"),
    );
    expect(result.question).toBeUndefined();
    const applied = applyChatExtraction(EMPTY_ANSWERS, {
      entrada: entry(result),
      description: texts(result),
    }).answers;
    expect(applied.customerType).toBe("residential");
    expect(applied.equipment).toBe("outro");
    expect(applied.fields["equip-nome"]).toBe("roteador");
    expect(applied.fields.liga).toBe("nao");
    expect(applied.urgency).toBe("semana");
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
