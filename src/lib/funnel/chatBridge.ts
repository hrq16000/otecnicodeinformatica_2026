import {
  EMPTY_ANSWERS,
  EQUIPMENTS,
  URGENCY_OPTIONS,
  type TriageAnswers,
} from "./triageConfig";
import {
  getSteps,
  resetForEquipment,
  resetForSymptom,
  validateStep,
} from "./triageMachine";

/** Contrato estrutural; não importa a server fn nem o SDK de IA. */
export interface ExtracaoDoChat {
  equipment?: string;
  symptom?: string;
  liga?: string;
  tipo?: string;
  urgencia?: "72h" | "semana" | "sem-pressa";
  modalidade?: "remoto" | "domicilio" | "coleta";
  localidade?: string;
  servicoSlug?: string;
}

type Campo = "equipment" | "symptom" | "liga" | "tipo" | "urgency";
type Origem = "route" | "chat" | "user_confirmed";

/**
 * Metadado transitório. Sem marca de origem, um valor preenchido é
 * considerado confirmado pelo visitante. A confirmação explícita pode
 * remover a marca provisória ou registrá-la como "user_confirmed".
 */
export type ChatBridgeAnswers = TriageAnswers & {
  triagePreset?: {
    source: string;
    fieldOrigins?: Partial<Record<Campo, Origem>>;
  };
};

function valido(value: string | undefined, options?: { value: string }[]) {
  return options?.some((option) => option.value === value) ? value : undefined;
}

export function applyChatExtraction(
  currentAnswers: TriageAnswers,
  extracao: ExtracaoDoChat,
): ChatBridgeAnswers {
  const equipment = EQUIPMENTS.find((eq) => eq.id === extracao.equipment);
  // Uma extração que declara um equipamento inexistente não fornece
  // contexto confiável para alterar o estado.
  if (extracao.equipment !== undefined && !equipment) return currentAnswers;

  let next = currentAnswers;
  const prior = (currentAnswers as ChatBridgeAnswers).triagePreset;
  const origins = { ...prior?.fieldOrigins };
  let changed = false;
  let originChanged = false;

  const podePreencher = (field: Campo, current?: string | null) =>
    origins[field] !== "user_confirmed" &&
    (!current?.trim() ||
      origins[field] === "route" ||
      origins[field] === "chat");

  const marcar = (field: Campo, valueChanged: boolean) => {
    origins[field] = "chat";
    originChanged = true;
    if (valueChanged) changed = true;
  };

  // O ramo empresarial tem suas próprias etapas e não recebe dados residenciais.
  if (next.customerType !== "business") {
    if (equipment && podePreencher("equipment", next.equipment)) {
      if (equipment.id !== next.equipment) {
        next = resetForEquipment(next, equipment.id);
        delete origins.symptom;
        delete origins.liga;
        delete origins.tipo;
        marcar("equipment", true);
      } else if (origins.equipment === "route") {
        marcar("equipment", false);
      }
    }

    const eq = EQUIPMENTS.find((e) => e.id === next.equipment);
    // Não transplantar sintoma/campos de um equipamento rejeitado ou diferente.
    if (eq && (!extracao.equipment || extracao.equipment === eq.id)) {
      const symptom = valido(extracao.symptom, eq.symptomField.options);
      if (symptom && podePreencher("symptom", next.symptom)) {
        if (symptom !== next.symptom) {
          next = resetForSymptom(next, symptom);
          marcar("symptom", true);
        } else if (origins.symptom === "route") {
          marcar("symptom", false);
        }
      }

      for (const field of ["liga", "tipo"] as const) {
        const config = eq.identityFields.find((f) => f.id === field);
        const value = valido(extracao[field], config?.options);
        if (value && podePreencher(field, next.fields[field])) {
          if (value !== next.fields[field]) {
            next = { ...next, fields: { ...next.fields, [field]: value } };
            marcar(field, true);
          } else if (origins[field] === "route") {
            marcar(field, false);
          }
        }
      }
    }
  }

  const urgency = valido(extracao.urgencia, URGENCY_OPTIONS);
  if (urgency && podePreencher("urgency", next.urgency)) {
    if (urgency !== next.urgency) {
      next = { ...next, urgency };
      marcar("urgency", true);
    } else if (origins.urgency === "route") {
      marcar("urgency", false);
    }
  }

  // Cidade/bairro, modalidade, serviço, termos e PF/PJ nunca são inferidos.
  // Mudança técnica invalida o aceite anterior: deve haver revisão explícita.
  if (!originChanged) return currentAnswers;
  return {
    ...next,
    termsAccepted: changed ? {} : next.termsAccepted,
    triagePreset: { source: "chat_ia", fieldOrigins: origins },
  };
}

/** Primeira etapa incompleta segundo o motor; revisão se todas estão válidas. */
export function firstMissingStep(answers: TriageAnswers): number {
  const steps = getSteps(answers);
  for (let i = 0; i < steps.length; i++) {
    if (!validateStep(i, answers).ok) {
      return i;
    }
  }
  return steps.length - 1;
}

/**
 * Recebe SOMENTE resumo técnico sem PII (nunca transcrição bruta).
 * Defesa adicional para identificadores comuns; não é um detector de PII.
 */
function limparResumo(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, "[link removido]")
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, "[email]")
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[documento removido]")
    .replace(
      /(?:\+55\s*)?(?:\(\d{2}\)\s*|\b\d{2}\s*)?\d{4,5}[-\s]?\d{4}\b/g,
      "[telefone removido]",
    )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 600);
}

export function prepareFunilForChat(
  extracao: ExtracaoDoChat,
  transcriptResumido: string,
): { answers: ChatBridgeAnswers; startStep: number } {
  let answers = applyChatExtraction(EMPTY_ANSWERS, extracao);
  const resumo = limparResumo(transcriptResumido);
  if (resumo) {
    if (
      answers.equipment === "outro" &&
      !answers.symptom &&
      resumo.length >= 6
    ) {
      answers = resetForSymptom(answers, resumo);
    } else {
      answers = { ...answers, finalNotes: resumo };
    }
  }
  answers = {
    ...answers,
    triagePreset: {
      source: "chat_ia",
      fieldOrigins: {
        ...answers.triagePreset?.fieldOrigins,
        ...(answers.equipment === "outro" &&
        answers.symptom === resumo &&
        resumo
          ? { symptom: "chat" as const }
          : {}),
      },
    },
  };
  return { answers, startStep: firstMissingStep(answers) };
}
