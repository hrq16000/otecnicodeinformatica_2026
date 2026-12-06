import type {
  EntryAssessment,
  EntryRequest,
} from "@/components/ConversationalEntry";
import {
  resolveEntry,
  extractNamedDevice,
  reconcileConfirmedCorrection,
  type FlatExtraction,
} from "@/lib/funnel/entryExtraction";
import type { ConversationalEntry } from "@/lib/funnel/entryContract";
import {
  normalizeEntryText,
} from "@/lib/funnel/entryPrivacy";
import {
  CUSTOMER_TYPE_OPTIONS,
  EQUIPMENTS,
  EMPTY_ANSWERS,
  URGENCY_OPTIONS,
  BUSINESS_INTENT_OPTIONS,
  BUSINESS_ENGAGEMENT_OPTIONS,
  getEquipment,
  type FieldOption,
} from "@/lib/funnel/triageConfig";
import { powerReply, technicalOrientation } from "@/lib/funnel/entryReplies";
import { getEventField } from "@/lib/funnel/triageMachine";

type Message = { role: "user" | "assistant"; content: string };
type Question = { key: string; text: string; options: readonly FieldOption[] };
type State = {
  entry: ConversationalEntry;
  messages: Message[];
  known: FlatExtraction;
  selections: Record<string, string>;
  asked: string[];
  question?: Question;
  deviceName?: string;
};
// Keep preliminary triage short; the canonical funnel collects any remaining answers.
const MAX_QUESTIONS = 2;
const deviceName = extractNamedDevice;
const previousQuestionContext = (question: Question): FlatExtraction =>
  question.key.startsWith("business") ? { customerType: "business" } : {};
function answerFor(
  question: Question,
  reply: string,
  selection?: string,
): string | undefined {
  if (
    selection &&
    question.options.some((option) => option.value === selection)
  )
    return selection;
  const text = normalizeEntryText(reply).replace(/[.!?]+$/g, "").trim();
  const exact = question.options.find(
    (option) =>
      normalizeEntryText(option.label) === text || option.value === text,
  );
  if (exact) return exact.value;
  if (
    /^(?:nao sei(?: informar)?|n sei|nn sei|nao lembro|desconheco|sei la)$/.test(
      text,
    )
  )
    return question.options.find((o) => o.value === "nao-sei")?.value;
  // Interpret time expressions only when answering the actual event question.
  if (question.key === "__event") {
    const possible = /^(?:comecou |aconteceu |foi )?ontem$/.test(text)
      ? ["poucos-dias"]
      : /^(?:comecou |aconteceu |foi )?ha (?:dois|tres|2|3) dias$/.test(text)
        ? ["poucos-dias"]
        : [];
    return possible.find((value) =>
      question.options.some((option) => option.value === value),
    );
  }
  if (question.key === "equipment") {
    if (deviceName(reply)) return "outro";
    return resolveEntry(reply, {}).technical.equipment;
  }
  if (question.key === "customerType") {
    if (/^(empresa|minha empresa|na empresa|pj|negocio|organizacao)$/.test(text)) return "business";
    if (/^(casa|em casa|residencia|residencial|pessoa fisica|pf|para mim|pra mim)$/.test(text))
      return "residential";
  }
  if (question.key === "liga") {
    const value = powerReply(reply, /normalmente/i.test(question.text));
    const candidates = value === "liga-normal" ? ["liga-normal", "sim"] :
      value === "nao-liga" ? ["nao-liga", "nao"] :
      value === "liga-nao-inicia" || value === "liga-desliga" ? [value, "sim"] :
      value ? [value] : [];
    return candidates.find(value => question.options.some(option => option.value === value));
  }
  if (question.key === "tipo") {
    const value = resolveEntry(reply, {}, {}, "local").technical.fields.tipo;
    if (value && question.options.some(o => o.value === value)) return value;
  }
  const technical = resolveEntry(reply, previousQuestionContext(question)).technical;
  const extracted = question.key === "urgency" ? technical.urgency :
    question.key === "businessIntent" ? technical.business["biz-intent"] :
    question.key === "businessEngagement" ? technical.business["biz-engagement"] : undefined;
  if (extracted && question.options.some(o => o.value === extracted)) return extracted;
  return undefined;
}

/** Home-only questionnaire. The same catalog and deterministic extraction
 * drive the canonical funnel; no paid gateway is necessary for this path.
 * Each question names a real missing field, and answers are never invented. */
export async function analyzeHomeConversation(
  request: EntryRequest,
): Promise<EntryAssessment> {
  if (request.signal.aborted) throw new Error("cancelled");
  const previous = request.previous?.state as State | undefined;
  let known = { ...previous?.known };
  const selections = { ...previous?.selections };
  const asked = [...(previous?.asked ?? [])];
  const messages: Message[] =
    previous && request.reply && previous.question
      ? [
          ...previous.messages,
          { role: "assistant", content: previous.question.text },
          { role: "user", content: request.reply },
        ]
      : [{ role: "user", content: request.description }];
  if (previous?.question && request.reply) {
    const priorKnown = known;
    known = reconcileConfirmedCorrection(request.reply, known);
    if (priorKnown.equipment !== known.equipment || priorKnown.customerType !== known.customerType ||
        priorKnown.symptom !== known.symptom) delete selections.__event;
    const key = previous.question.key;
    const selected = answerFor(
      previous.question,
      request.reply,
      request.edits.answer,
    );
    if (selected) {
      if (
        [
          "equipment",
          "symptom",
          "liga",
          "tipo",
          "customerType",
          "urgency",
          "businessIntent",
          "businessEngagement",
        ].includes(key)
      ) {
        known[key as keyof FlatExtraction] =
          key === "equipment" && selected.startsWith("outro-")
            ? "outro"
            : selected;
      } else selections[key] = selected;
    }
    asked.push(key);
  }
  const transcript = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n");
  const entry = resolveEntry(
    transcript,
    known,
    {},
    "local",
    Math.min(MAX_QUESTIONS, asked.length),
  );
  // The shared resolver owns device ambiguity and typed corrections.
  const t = entry.technical;
  const other = t.fields["equip-nome"];
  const eq = getEquipment(t.equipment ?? null);
  const event = getEventField({
    ...EMPTY_ANSWERS,
    equipment: t.equipment ?? null,
    symptom: t.symptom ?? null,
    fields: t.fields,
  });
  if (event?.options?.some((o) => o.value === selections.__event)) {
    t.fields.__event = selections.__event;
    entry.provenance["fields.__event"] = {
      source: "confirmed",
      confirmed: true,
    };
  }
  const candidates: Question[] = [];
  const add = (key: string, text: string, options?: readonly FieldOption[]) => {
    if (options?.length && !asked.includes(key))
      candidates.push({ key, text, options });
  };
  if (!t.customerType)
    add(
      "customerType",
      "O atendimento é para sua casa ou empresa?",
      CUSTOMER_TYPE_OPTIONS,
    );
  if (t.customerType === "business") {
    if (!t.business["biz-intent"])
      add(
        "businessIntent",
        "O que sua empresa precisa resolver?",
        BUSINESS_INTENT_OPTIONS,
      );
    if (!t.business["biz-engagement"])
      add(
        "businessEngagement",
        "É um atendimento pontual ou suporte recorrente?",
        BUSINESS_ENGAGEMENT_OPTIONS,
      );
  } else {
    if (!t.equipment)
      add(
        "equipment",
        /wi.?fi|internet|rede/i.test(transcript)
          ? "O problema está no roteador, computador ou outro equipamento?"
          : "Qual equipamento precisa de atendimento?",
        [
          ...EQUIPMENTS.filter((e) => e.id !== "outro").map((e) => ({
            value: e.id,
            label: e.label,
          })),
          { value: "outro-roteador", label: "Roteador" },
          { value: "outro-modem", label: "Modem" },
          { value: "outro", label: "Outro equipamento" },
        ],
      );
    if (eq) {
      if (!t.symptom && eq.symptomField.options)
        add("symptom", eq.symptomField.label, eq.symptomField.options);
      for (const field of eq.identityFields) {
        if (
          field.required &&
          !t.fields[field.id] &&
          ["liga", "tipo"].includes(field.id)
        )
          add(
            field.id,
            t.equipment === "outro" && other && field.id === "liga"
              ? `O ${other} liga quando você tenta ligá-lo?`
              : field.label,
            field.options,
          );
      }
      if (event && !t.fields.__event) add(event.id, event.label, event.options);
    }
  }
  if (!t.urgency)
    add("urgency", "Quando você precisa de atendimento?", URGENCY_OPTIONS);
  const question = asked.length < MAX_QUESTIONS ? candidates[0] : undefined;
  const symptomLabel = eq?.symptomField.options?.find(
    (option) => option.value === t.symptom,
  )?.label;
  const customerLabel = CUSTOMER_TYPE_OPTIONS.find(
    (option) => option.value === t.customerType,
  )?.label;
  const recognized = [eq?.label, symptomLabel, customerLabel]
    .filter(Boolean)
    .join(" · ");
  const guidance = technicalOrientation(t.equipment, t.symptom, t.fields.liga);
  return {
    summary: [
      recognized
        ? `Entendi: ${recognized}.`
        : "Vamos entender o que está acontecendo.",
      guidance,
      !question
        ? "Vou abrir o atendimento com suas respostas já preenchidas."
        : undefined,
    ]
      .filter(Boolean)
      .join(" "),
    fields: [],
    status: "local",
    question: question?.text,
    questionOptions: question?.options,
    state: {
      entry,
      messages,
      known,
      selections,
      asked,
      question,
      deviceName: other,
    } satisfies State,
  };
}
