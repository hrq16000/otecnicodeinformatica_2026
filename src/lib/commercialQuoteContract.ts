/** Canonical R2 domain boundary. References are not totals, approval or payment. */
import { z } from "zod";

export const BUDGET_CONTRACT_VERSION = 1 as const;
export const MAX_REFERENCE_CENTS = 9_999_999_999;
export const BUDGET_KINDS = [
  "initial-visit",
  "diagnosis",
  "maintenance",
  "assembly",
  "specialized",
  "infrastructure",
  "cabling",
  "collection",
  "recurring",
  "custom",
] as const;
export const BUDGET_EQUIPMENT = [
  "pc",
  "notebook",
  "impressora",
  "rede",
  "impressora-3d",
  "tv",
  "monitor",
  "placa",
  "celular",
  "surface",
  "som",
  "videogame",
  "outro",
] as const;
export const BUDGET_MODALITIES = [
  "remoto",
  "visita",
  "coleta",
  "bancada",
] as const;
export const BUDGET_ITEM_KINDS = [
  "labor",
  "travel",
  "parts",
  "materials",
  "consumables",
  "logistics",
  "complexity",
  "risk",
] as const;
export type BudgetKind = (typeof BUDGET_KINDS)[number];
export type BudgetEquipment = (typeof BUDGET_EQUIPMENT)[number];
export type BudgetModality = (typeof BUDGET_MODALITIES)[number];
export type BudgetItemKind = (typeof BUDGET_ITEM_KINDS)[number];
export type SupplyStatus = "not-needed" | "customer-supplied" | "needed";
export const BUDGET_REASONS = {
  service: "Identificar o serviço no catálogo existente.",
  kind: "Confirmar a finalidade do orçamento.",
  equipment: "Confirmar o equipamento e sua compatibilidade.",
  complexity: "Avaliar a complexidade e o risco técnico.",
  modality: "Confirmar a modalidade adequada ao serviço.",
  coverage:
    "Confirmar cobertura e aplicação da política comercial local; parceiros exigem avaliação própria.",
  time: "Confirmar o horário local do atendimento.",
  urgency: "Confirmar a urgência expressamente.",
  unpricedWindow: "A faixa informada não tem tarifa ordinária definida.",
  specialDay: "Não há tarifa específica aprovada para dia especial ou feriado.",
  scheduleBoundary:
    "O atendimento previsto atravessa uma mudança de faixa; confirmar a proposta sem combinar tarifas.",
  incompatible:
    "O escopo ou o estado do equipamento não confirma atendimento inicial compatível.",
  internet: "Confirmar conexão estável para o suporte remoto.",
  duration: "Confirmar o tempo técnico necessário.",
  normalContinuation:
    "Tempo acima do limite inicial exige nova proposta; não há tarifa automática de continuidade.",
  hourlyApproval:
    "Confirmar duração e valor antes da execução; não há regra automática de fracionamento de hora.",
  overnightRate: "Definir tecnicamente a tarifa dentro da faixa da madrugada.",
  diagnostic:
    "Confirmar diagnóstico, escopo do reparo e eventual abatimento; não somar mínimos automaticamente.",
  assembly:
    "Confirmar configuração, compatibilidade, montagem e escopo; a referência não é preço fechado.",
  assemblyType: "Confirmar se a montagem é convencional ou gamer.",
  specialized: "Avaliar o serviço especializado e seu escopo real.",
  custom: "Elaborar orçamento personalizado após avaliação técnica.",
  nonAttendanceSchedule:
    "Confirmar horário e urgência do serviço; não aplicar tarifas horárias de visita automaticamente.",
  travel:
    "Confirmar distância, cobertura e condições de deslocamento antes de informar adicional.",
  collection: "Confirmar disponibilidade e logística de coleta e entrega.",
  parts:
    "Identificar peças e compatibilidade; definir valores separadamente quando necessário.",
  materials:
    "Identificar materiais e licenças; definir valores separadamente quando necessário.",
  consumables:
    "Identificar consumíveis e respectivos valores quando necessários.",
  risk: "Avaliar procedimento delicado ou risco técnico; não há adicional tarifado automaticamente.",
  maintenance: "Confirmar manutenção e mão de obra após avaliação.",
  infrastructure: "Dimensionar infraestrutura, equipamentos e instalação.",
  cabling:
    "Dimensionar pontos, percurso, materiais e mão de obra do cabeamento.",
  recurring:
    "Definir escopo, recorrência e condições empresariais após avaliação.",
  evidence:
    "Resolver evidências conflitantes ou inválidas antes de informar referências.",
} as const;

export type BudgetReasonCode = keyof typeof BUDGET_REASONS;
const reasonCodes = Object.keys(BUDGET_REASONS) as [
  BudgetReasonCode,
  ...BudgetReasonCode[],
];
const cents = z.number().int().nonnegative().max(MAX_REFERENCE_CENTS);
const minutes = z.number().int().positive().max(1440);
const amount = z
  .object({
    kind: z.enum(["starting", "minimum", "diagnosis", "travel"]),
    amountCents: cents,
  })
  .strict();
const hourly = z
  .object({
    kind: z.enum(["initial-window", "hourly"]),
    amountCents: cents,
    unitMinutes: minutes,
  })
  .strict();
const range = z
  .object({
    kind: z.literal("hourly-range"),
    minAmountCents: cents,
    maxAmountCents: cents,
    unitMinutes: minutes,
  })
  .strict()
  .refine((r) => r.minAmountCents <= r.maxAmountCents, "Faixa invertida");
export const priceReferenceSchema = z.union([amount, hourly, range]);
export type PriceReference = z.infer<typeof priceReferenceSchema>;
const itemSchema = z
  .object({
    kind: z.enum(BUDGET_ITEM_KINDS),
    label: z.string().min(1).max(200),
    status: z.enum([
      "reference",
      "manual",
      "included",
      "not-applicable",
      "customer-supplied",
    ]),
    reference: priceReferenceSchema.nullable(),
    condition: z.string().min(1).max(2000),
  })
  .strict()
  .refine((i) => (i.status === "reference") === (i.reference !== null));
export type BudgetItem = z.infer<typeof itemSchema>;
const quoteShape = {
  version: z.literal(BUDGET_CONTRACT_VERSION),
  status: z.enum(["reference", "manual-assessment"]),
  kind: z.enum(BUDGET_KINDS).nullable(),
  serviceSlug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(100)
    .nullable(),
  equipment: z.enum(BUDGET_EQUIPMENT).nullable(),
  modality: z.enum(BUDGET_MODALITIES).nullable(),
  complexity: z.enum(["simple", "complex"]).nullable(),
  facts: z
    .object({
      requestedUrgency: z.enum(["72h", "semana", "sem-pressa"]).nullable(),
      coverage: z.enum(["own-operation", "partner"]).nullable(),
      localMinute: z.number().int().min(0).max(1439).nullable(),
      emergency: z.boolean().nullable(),
      plannedMinutes: z
        .number()
        .int()
        .positive()
        .max(Number.MAX_SAFE_INTEGER)
        .nullable(),
      risk: z.enum(["ordinary", "delicate"]).nullable(),
      assemblyType: z.enum(["conventional", "gamer"]).nullable(),
    })
    .strict(),
  currency: z.literal("BRL"),
  timezone: z.literal("America/Sao_Paulo"),
  reference: priceReferenceSchema.nullable(),
  items: z.array(itemSchema).length(BUDGET_ITEM_KINDS.length),
  conditions: z.array(z.string().min(1).max(2000)).max(30),
  manualReasons: z
    .array(
      z
        .object({
          code: z.enum(reasonCodes),
          message: z.string().min(1).max(2000),
        })
        .strict(),
    )
    .max(reasonCodes.length),
  requiresApproval: z.literal(true),
};
const baseQuote = z.object(quoteShape).strict();
export type TechnicalBudget = z.infer<typeof baseQuote>;
function consistentQuote(q: TechnicalBudget): boolean {
  const labor = q.items.find((i) => i.kind === "labor");
  return (
    new Set(q.items.map((i) => i.kind)).size === BUDGET_ITEM_KINDS.length &&
    JSON.stringify(labor?.reference) === JSON.stringify(q.reference) &&
    q.items.every(
      (i) => i.kind === "labor" || i.kind === "travel" || i.reference === null,
    ) &&
    (q.status === "reference"
      ? q.reference !== null && q.manualReasons.length === 0
      : q.manualReasons.length > 0)
  );
}
export const technicalBudgetSchema = baseQuote.refine(
  consistentQuote,
  "Referência comercial inconsistente",
);
const uuid = z.string().uuid();
/** IDs must come from authorized lead/revision reads. Parsing is not authorization. */
export const commercialQuoteHandoffSchema = z
  .object({
    ...quoteShape,
    leadId: uuid,
    revisionId: uuid,
  })
  .strict()
  .refine(consistentQuote, "Referência comercial inconsistente");
export type CommercialQuoteHandoff = z.infer<
  typeof commercialQuoteHandoffSchema
>;
export function createCommercialQuoteHandoff(
  quote: TechnicalBudget,
  binding: { leadId: string; revisionId: string },
): CommercialQuoteHandoff {
  return commercialQuoteHandoffSchema.parse({
    ...quote,
    leadId: binding.leadId,
    revisionId: binding.revisionId,
  });
}
/** Independently verified approval; never constructed from a quote reference. */
export const commercialApprovalEvidenceSchema = z
  .object({
    leadId: uuid,
    revisionId: uuid,
    evidenceId: uuid,
    amountCents: cents,
  })
  .strict();
export type CommercialApprovalEvidence = z.infer<
  typeof commercialApprovalEvidenceSchema
>;
/** Persisted charge from an authorized operational read, never from a quote. */
export const commercialChargeEvidenceSchema = z
  .object({
    orderId: uuid,
    amountCents: cents,
    currency: z.literal("BRL"),
  })
  .strict();
export type CommercialChargeEvidence = z.infer<
  typeof commercialChargeEvidenceSchema
>;
