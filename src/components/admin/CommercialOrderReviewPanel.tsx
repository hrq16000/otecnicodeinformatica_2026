import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { readSeoJourney } from "@/lib/seoJourney.functions";
import {
  estimateTechnicalBudget,
  type PriceReference,
  type TechnicalBudgetInput,
} from "@/lib/technicalBudget";
import {
  createCommercialQuoteHandoff,
  BUDGET_KINDS,
  BUDGET_EQUIPMENT,
} from "@/lib/commercialQuoteContract";
import { SERVICOS_CORE_ORDER } from "@/lib/servicosCore";
import {
  applyCommercialQuote,
  type CommercialReview,
} from "@/lib/os/commercialOrderAdapter";
import { knownOsStatus } from "@/lib/os/osStatus";
import { CreateOrderFromLead } from "./CreateOrderFromLead";

type CommercialPayload = Extract<
  Awaited<ReturnType<typeof readSeoJourney>>,
  { kind: "commercial" }
>;
type Snapshot = { review: CommercialReview; history: string | null };
const brl = (cents: number | null) =>
  cents === null
    ? "Não registrado"
    : (cents / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
const unknown = (value: string | null) => value || "Não informado";
const reasons: Record<
  Extract<CommercialPayload["review"], { status: "blocked" }>["reason"],
  string
> = {
  lead_unconfirmed: "Solicitação não confirmada na leitura.",
  invalid_lead: "Identidade da solicitação incompatível.",
  qa_lead: "Solicitação de teste: avaliação comercial indisponível.",
  order_link_unknown:
    "Consulta de vínculo indisponível; ausência de OS não comprovada.",
  order_link_conflict: "Vínculo de OS conflitante; revise antes de operar.",
  invalid_quote: "Referência comercial inválida.",
  quote_lead_mismatch: "Orçamento pertence a outra solicitação.",
  invalid_approval: "Evidência de aprovação inválida.",
  approval_quote_mismatch: "A aprovação não corresponde à revisão.",
};

export function formatCommercialReference(
  reference: PriceReference | null,
): string {
  if (!reference) return "Sujeito à avaliação técnica";
  switch (reference.kind) {
    case "initial-window":
      return `Referência inicial: ${brl(reference.amountCents)} · até ${reference.unitMinutes} min`;
    case "hourly":
      return `Tarifa de referência: ${brl(reference.amountCents)} / ${reference.unitMinutes} min`;
    case "hourly-range":
      return `Faixa de referência: ${brl(reference.minAmountCents)} a ${brl(reference.maxAmountCents)} / ${reference.unitMinutes} min`;
    case "minimum":
      return `Mínimo de referência: ${brl(reference.amountCents)}`;
    case "starting":
      return `A partir de ${brl(reference.amountCents)}`;
    case "diagnosis":
      return `Diagnóstico: ${brl(reference.amountCents)}`;
    case "travel":
      return `Referência de deslocamento: ${brl(reference.amountCents)}`;
  }
}

const itemsStatus = {
  reference: "Referência",
  manual: "Avaliar",
  included: "Incluído na referência",
  "not-applicable": "Não aplicável",
  "customer-supplied": "Fornecido pelo cliente (confirmar)",
} as const;
const equipmentOptions = BUDGET_EQUIPMENT;
const kindLabels: Record<(typeof BUDGET_KINDS)[number], string> = {
  "initial-visit": "Atendimento inicial",
  diagnosis: "Diagnóstico",
  maintenance: "Manutenção",
  assembly: "Montagem",
  specialized: "Serviço especializado",
  infrastructure: "Infraestrutura",
  cabling: "Cabeamento",
  collection: "Coleta",
  recurring: "Recorrente",
  custom: "Personalizado",
};
const serviceOptions = [
  ...new Set([...SERVICOS_CORE_ORDER, "cabeamento-rede"]),
];
const supplyOptions = [
  ["not-needed", "Não necessário"],
  ["customer-supplied", "Fornecido pelo cliente"],
  ["needed", "Necessário"],
] as const;
type Option<T extends string> = readonly [T, string];

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | undefined;
  options: readonly Option<T>[];
  onChange: (v: T | undefined) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      {label}
      <select
        className="w-full min-w-0 rounded border border-border bg-background p-2"
        value={value ?? ""}
        onChange={(e) =>
          onChange(options.find(([id]) => id === e.target.value)?.[0])
        }
      >
        <option value="">Não confirmado</option>
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
function BooleanChoice({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | undefined;
  onChange: (v: boolean | undefined) => void;
}) {
  return (
    <Choice
      label={label}
      value={value === undefined ? undefined : value ? "yes" : "no"}
      options={[
        ["yes", "Sim"],
        ["no", "Não"],
      ]}
      onChange={(v) => onChange(v === undefined ? undefined : v === "yes")}
    />
  );
}
function sameSnapshot(a: Snapshot, b: Snapshot) {
  // In-memory comparison only; never log, hash, store or expose the customer message.
  return (
    a.history === b.history &&
    JSON.stringify(a.review) === JSON.stringify(b.review)
  );
}

/** Mounted only from private admin surfaces. No public funnel, payment or writes
 * except the existing explicitly confirmed CreateOrderFromLead dialog. */
export function CommercialOrderReviewPanel({
  leadId,
  expectedOrderId,
  orderVersion,
  onOrderChanged,
}: {
  leadId: string;
  expectedOrderId?: string;
  orderVersion?: string;
  onOrderChanged?: () => void;
}) {
  const read = useServerFn(readSeoJourney);
  const readRef = useRef(read);
  readRef.current = read;
  const generation = useRef(0);
  const active = useRef<number | null>(null);
  const dialogOpen = useRef(false);
  const snapshotRef = useRef<Snapshot | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [evaluation, setEvaluation] = useState<CommercialReview | null>(null);
  const [draft, setDraft] = useState<TechnicalBudgetInput>({});
  const [localTime, setLocalTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verify = useCallback(
    async (input?: TechnicalBudgetInput) => {
      if (active.current !== null || dialogOpen.current) return;
      const id = ++generation.current;
      active.current = id;
      setBusy(true);
      setError(null);
      setNotice(null);
      if (input) setEvaluation(null);
      try {
        const response = await readRef.current({
          data: { commercialLeadId: leadId },
        });
        if (id !== generation.current) return;
        if (response.kind !== "commercial")
          throw new Error("Consulta incompatível.");
        if (response.review.status === "blocked") {
          snapshotRef.current = null;
          setSnapshot(null);
          setEvaluation(null);
          setError(reasons[response.review.reason]);
          return;
        }
        const next: Snapshot = {
          review: response.review,
          history: response.history,
        };
        if (
          next.review.leadId !== leadId ||
          (expectedOrderId &&
            (next.review.orderLink.status !== "linked" ||
              next.review.orderLink.orderId !== expectedOrderId))
        )
          throw new Error("Vínculo incompatível.");
        const previous = snapshotRef.current;
        const changed = previous !== null && !sameSnapshot(previous, next);
        snapshotRef.current = next;
        setSnapshot(next);
        if (changed) {
          setEvaluation(null);
          setNotice(
            "A solicitação ou OS mudou. Revise as entradas antes de elaborar outra avaliação.",
          );
          return;
        }
        if (input) {
          // Input/contract failures must not be confused with loss of authorization.
          try {
            const result = applyCommercialQuote(
              next.review,
              createCommercialQuoteHandoff(estimateTechnicalBudget(input), {
                leadId,
                revisionId: crypto.randomUUID(),
              }),
              null,
            );
            if (result.status === "blocked") {
              setError(reasons[result.reason]);
              return;
            }
            setEvaluation(result);
          } catch {
            setError(
              "Avaliação inválida para o contrato comercial vigente. Revise as entradas.",
            );
          }
        }
      } catch {
        if (id === generation.current) {
          snapshotRef.current = null;
          setSnapshot(null);
          setEvaluation(null);
          // Never retain private context after a failed/denied/expired read.
          setError(
            "Leitura não confirmada ou acesso administrativo indisponível. Atualize antes de operar.",
          );
        }
      } finally {
        if (active.current === id) {
          active.current = null;
          setBusy(false);
        }
      }
    },
    [leadId, expectedOrderId],
  );

  useEffect(() => {
    snapshotRef.current = null;
    setSnapshot(null);
    setEvaluation(null);
    setDraft({});
    setLocalTime("");
    setNotice(null);
    void verify();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void verify();
    }, 30_000);
    const focused = () => {
      if (document.visibilityState === "visible") void verify();
    };
    window.addEventListener("focus", focused);
    document.addEventListener("visibilitychange", focused);
    return () => {
      ++generation.current;
      active.current = null;
      dialogOpen.current = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", focused);
      document.removeEventListener("visibilitychange", focused);
    };
  }, [verify]);
  // Existing order CAS receipts trigger an immediate refresh without dropping
  // explicitly entered draft fields. Never apply an old evaluation to a new version.
  const versionRef = useRef(orderVersion);
  useEffect(() => {
    if (versionRef.current !== orderVersion) {
      versionRef.current = orderVersion;
      setEvaluation(null);
      ++generation.current;
      active.current = null;
      void verify();
    }
  }, [orderVersion, verify]);

  function change<K extends keyof TechnicalBudgetInput>(
    key: K,
    value: TechnicalBudgetInput[K],
  ) {
    setDraft((prev) => {
      if (prev[key] === value) return prev;
      const next = { ...prev, [key]: value };
      if (key === "modality") {
        delete next.stableInternet;
        delete next.distanceKm;
        delete next.standardTravelConfirmed;
        delete next.collectionScopeConfirmed;
      }
      if (key === "kind") {
        delete next.assemblyType;
        delete next.collectionScopeConfirmed;
      }
      if (
        key === "serviceId" ||
        key === "equipment" ||
        key === "kind" ||
        key === "modality"
      )
        delete next.compatibleScopeConfirmed;
      if (key === "serviceId" || key === "complexity")
        delete next.plannedMinutes;
      return next;
    });
    setEvaluation(null);
  }
  function evaluate(event: FormEvent) {
    event.preventDefault();
    if (!snapshotRef.current || active.current !== null || dialogOpen.current)
      return;
    const mins = localTime
      ? Number(localTime.split(":")[0]) * 60 + Number(localTime.split(":")[1])
      : undefined;
    void verify({ ...draft, localMinute: mins });
  }
  function reconciled() {
    dialogOpen.current = false;
    setEvaluation(null);
    ++generation.current;
    active.current = null;
    snapshotRef.current = null;
    setSnapshot(null);
    void verify();
    onOrderChanged?.();
  }

  const review = snapshot?.review;
  const budget = evaluation?.quote;
  const facts = review?.lifecycle;
  const suggestion = serviceOptions.find(
    (slug) => slug === review?.context.serviceSlug,
  );
  return (
    <section
      className="min-w-0 space-y-4 rounded border border-border p-3"
      aria-label="Revisão comercial administrativa"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Contexto e avaliação comercial</h3>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void verify()}
          disabled={busy}
        >
          Atualizar contexto comercial
        </Button>
      </div>
      {busy && <p role="status">Confirmando leitura autorizada…</p>}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {review && (
        <>
          <dl className="grid gap-2 break-words sm:grid-cols-2 text-sm">
            <div>
              <dt>Origem registrada</dt>
              <dd>{unknown(review.context.originRoute)}</dd>
            </div>
            <div>
              <dt>Serviço no contexto</dt>
              <dd>{unknown(review.context.serviceSlug)}</dd>
            </div>
            <div>
              <dt>Equipamento / marca</dt>
              <dd>
                {unknown(review.context.equipment)} ·{" "}
                {unknown(review.context.brand)}
              </dd>
            </div>
            <div>
              <dt>Localidade informada</dt>
              <dd>
                {unknown(review.context.city)} /{" "}
                {unknown(review.context.neighborhoodSlug)}
              </dd>
            </div>
            <div>
              <dt>Relato</dt>
              <dd>{unknown(review.context.symptom)}</dd>
            </div>
            <div>
              <dt>Coleta na triagem</dt>
              <dd>
                {review.context.requiresCollection
                  ? "Indicada"
                  : "Não indicada"}
              </dd>
            </div>
            <div>
              <dt>Vínculo OS</dt>
              <dd>
                {review.orderLink.status === "linked"
                  ? review.orderLink.protocol
                  : "Nenhuma OS vinculada na consulta confirmada"}
              </dd>
            </div>
            <div>
              <dt>Etapa registrada da OS</dt>
              <dd>
                {review.orderLink.status === "linked"
                  ? (knownOsStatus(review.orderLink.orderStatus)?.label ??
                    "Etapa não reconhecida")
                  : "Sem OS"}
              </dd>
            </div>
          </dl>
          <h4 className="font-semibold text-sm">Fatos do ciclo operacional</h4>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt>Solicitação registrada</dt>
              <dd>Confirmada na leitura</dd>
            </div>
            <div>
              <dt>Recebimento pelo operador</dt>
              <dd>
                {facts?.receiptConfirmed
                  ? "Confirmado no histórico"
                  : "Sem confirmação no histórico da OS"}
              </dd>
            </div>
            <div>
              <dt>Avaliação técnica</dt>
              <dd>
                {facts?.evaluationStarted
                  ? "Início registrado"
                  : "Sem início confirmado"}
              </dd>
            </div>
            <div>
              <dt>Proposta</dt>
              <dd>
                {facts?.proposalPresented
                  ? "Apresentação atestada pelo operador; valor não recuperável"
                  : "Sem apresentação confirmada"}
                {budget ? " · nova avaliação local elaborada" : ""}
              </dd>
            </div>
            <div>
              <dt>Preço aprovado</dt>
              <dd>Sem evidência estruturada no schema atual</dd>
            </div>
            <div>
              <dt>Serviço executado</dt>
              <dd>
                {facts?.executionConfirmed
                  ? "Conclusão atestada pelo operador"
                  : "Sem conclusão confirmada"}
              </dd>
            </div>
            <div>
              <dt>Cobrança registrada</dt>
              <dd>{brl(review.financial.chargedCents)}</dd>
            </div>
            <div>
              <dt>Pagamento recebido</dt>
              <dd>Não comprovável pelo schema atual</dd>
            </div>
          </dl>
          <div className="rounded border border-border p-3 text-sm">
            <h4 className="font-semibold">
              Financeiro da OS — registros existentes
            </h4>
            <dl className="mt-2 grid gap-2 sm:grid-cols-2">
              <div>
                <dt>Receita cobrada</dt>
                <dd>{brl(review.financial.chargedCents)}</dd>
              </div>
              <div>
                <dt>Custo operacional real</dt>
                <dd>{brl(review.financial.actualCostCents)}</dd>
              </div>
              <div>
                <dt>Resultado sobre cobrança</dt>
                <dd>{brl(review.financial.profitCents)}</dd>
              </div>
              <div>
                <dt>Margem sobre cobrança</dt>
                <dd>
                  {review.financial.marginRatio === null
                    ? "Não calculável"
                    : `${(review.financial.marginRatio * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`}
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-muted-foreground">
              Custo real agregado; mão de obra, deslocamento e materiais
              realizados não têm campos separados. Cobrança não confirma
              pagamento.
            </p>
          </div>
          <details className="rounded border border-border p-3 text-sm">
            <summary className="cursor-pointer font-medium">
              Histórico da solicitação (WhatsApp)
            </summary>
            <p className="my-2 text-muted-foreground">
              Resumo persistido ao revisar a solicitação. Não comprova mensagem
              enviada, recebimento, proposta aprovada ou valor cobrado.
            </p>
            <pre className="max-h-60 overflow-y-auto whitespace-pre-wrap break-words text-xs">
              {snapshot.history || "Sem histórico de mensagem"}
            </pre>
          </details>
          {review.orderLink.status === "absent" && !expectedOrderId && (
            <CreateOrderFromLead
              leadId={leadId}
              disabled={busy}
              onDialogActivityChange={(open) => {
                dialogOpen.current = open;
              }}
              onCreated={reconciled}
            />
          )}
          <form onSubmit={evaluate} className="space-y-3">
            <h4 className="font-semibold">
              Nova avaliação técnica (não salva)
            </h4>
            <p className="text-sm text-muted-foreground">
              Nenhum orçamento estruturado pode ser recuperado do schema atual.
              Use informações verificadas; a origem da página não confirma
              serviço, cobertura ou urgência. O resultado é referência, não
              aprovação.
            </p>
            <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
              {suggestion && (
                <div className="sm:col-span-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => change("serviceId", suggestion)}
                  >
                    Usar serviço do contexto após confirmar: {suggestion}
                  </Button>
                </div>
              )}
              <Choice
                label="Serviço confirmado"
                value={draft.serviceId}
                options={serviceOptions.map(
                  (slug) => [slug, slug.replace(/-/g, " ")] as const,
                )}
                onChange={(v) => change("serviceId", v)}
              />
              <Choice
                label="Finalidade"
                value={draft.kind}
                options={BUDGET_KINDS.map(
                  (kind) => [kind, kindLabels[kind]] as const,
                )}
                onChange={(v) => change("kind", v)}
              />
              <Choice
                label="Equipamento confirmado"
                value={draft.equipment}
                options={equipmentOptions.map((id) => [id, id] as const)}
                onChange={(v) => change("equipment", v)}
              />
              <Choice
                label="Complexidade"
                value={draft.complexity}
                options={[
                  ["simple", "Simples"],
                  ["complex", "Complexa"],
                ]}
                onChange={(v) => change("complexity", v)}
              />
              <Choice
                label="Modalidade confirmada"
                value={draft.modality}
                options={[
                  ["remoto", "Remoto"],
                  ["visita", "Visita"],
                  ["coleta", "Coleta"],
                  ["bancada", "Bancada"],
                ]}
                onChange={(v) => change("modality", v)}
              />
              <Choice
                label="Cobertura confirmada"
                value={draft.coverage}
                options={[
                  ["own-operation", "Operação própria"],
                  ["partner", "Parceiro"],
                ]}
                onChange={(v) => change("coverage", v)}
              />
              <label className="grid gap-1 text-sm">
                Horário local do atendimento (São Paulo)
                <input
                  type="time"
                  className="rounded border border-border bg-background p-2"
                  value={localTime}
                  onChange={(e) => {
                    setLocalTime(e.target.value);
                    setEvaluation(null);
                  }}
                />
              </label>
              <label className="grid gap-1 text-sm">
                Duração prevista (minutos)
                <input
                  type="number"
                  min="1"
                  step="1"
                  className="rounded border border-border bg-background p-2"
                  value={draft.plannedMinutes ?? ""}
                  onChange={(e) =>
                    change(
                      "plannedMinutes",
                      e.target.value === ""
                        ? undefined
                        : e.target.valueAsNumber,
                    )
                  }
                />
              </label>
              <Choice
                label="Prazo de atendimento solicitado"
                value={draft.requestedUrgency}
                options={[
                  ["72h", "72 horas"],
                  ["semana", "Esta semana"],
                  ["sem-pressa", "Sem pressa"],
                ]}
                onChange={(v) => change("requestedUrgency", v)}
              />
              <Choice
                label="Risco técnico confirmado"
                value={draft.risk}
                options={[
                  ["ordinary", "Ordinário"],
                  ["delicate", "Delicado"],
                ]}
                onChange={(v) => change("risk", v)}
              />
              <BooleanChoice
                label="Urgência confirmada"
                value={draft.emergency}
                onChange={(v) => change("emergency", v)}
              />
              <BooleanChoice
                label="Feriado ou dia especial"
                value={draft.specialDay}
                onChange={(v) => change("specialDay", v)}
              />
              <BooleanChoice
                label="Equipamento funciona"
                value={draft.equipmentWorks}
                onChange={(v) => change("equipmentWorks", v)}
              />
              <BooleanChoice
                label="Escopo compatível confirmado"
                value={draft.compatibleScopeConfirmed}
                onChange={(v) => change("compatibleScopeConfirmed", v)}
              />
              {draft.modality === "remoto" && (
                <BooleanChoice
                  label="Internet estável confirmada"
                  value={draft.stableInternet}
                  onChange={(v) => change("stableInternet", v)}
                />
              )}
              {draft.kind === "assembly" && (
                <Choice
                  label="Tipo de montagem"
                  value={draft.assemblyType}
                  options={[
                    ["conventional", "Convencional"],
                    ["gamer", "Gamer"],
                  ]}
                  onChange={(v) => change("assemblyType", v)}
                />
              )}
              {draft.modality === "visita" && (
                <>
                  <label className="grid gap-1 text-sm">
                    Distância rodoviária confirmada (km)
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className="rounded border border-border bg-background p-2"
                      value={draft.distanceKm ?? ""}
                      onChange={(e) =>
                        change(
                          "distanceKm",
                          e.target.value === ""
                            ? undefined
                            : e.target.valueAsNumber,
                        )
                      }
                    />
                  </label>
                  <BooleanChoice
                    label="Deslocamento padrão confirmado"
                    value={draft.standardTravelConfirmed}
                    onChange={(v) => change("standardTravelConfirmed", v)}
                  />
                </>
              )}
              {draft.modality === "coleta" && (
                <BooleanChoice
                  label="Escopo de coleta confirmado"
                  value={draft.collectionScopeConfirmed}
                  onChange={(v) => change("collectionScopeConfirmed", v)}
                />
              )}
              <Choice
                label="Consumíveis"
                value={draft.consumables}
                options={supplyOptions}
                onChange={(v) => change("consumables", v)}
              />
              <Choice
                label="Peças"
                value={draft.parts}
                options={supplyOptions}
                onChange={(v) => change("parts", v)}
              />
              <Choice
                label="Materiais"
                value={draft.materials}
                options={supplyOptions}
                onChange={(v) => change("materials", v)}
              />
            </fieldset>
            <Button type="submit" disabled={busy}>
              Elaborar avaliação de referência
            </Button>
          </form>
          {budget && (
            <section
              aria-label="Avaliação técnica local"
              className="space-y-2 rounded border border-border p-3 text-sm"
            >
              <h4 className="font-semibold">
                {budget.status === "manual-assessment"
                  ? "Avaliação técnica necessária"
                  : "Referência comercial elaborada"}
              </h4>
              <p>{formatCommercialReference(budget.reference)}</p>
              <p>
                Itens independentes; não somar referências, faixas ou mínimos.
                Revisão local não persistida nem aprovada.
              </p>
              <ul className="space-y-2">
                {budget.items.map((item) => (
                  <li key={item.kind} className="border-t border-border pt-2">
                    <strong>{item.label}</strong> · {itemsStatus[item.status]}
                    {item.reference ? (
                      <> · {formatCommercialReference(item.reference)}</>
                    ) : null}
                    <p>{item.condition}</p>
                  </li>
                ))}
              </ul>
              {budget.manualReasons.length > 0 && (
                <>
                  <h5 className="font-medium">
                    Informações pendentes / avaliação manual
                  </h5>
                  <ul className="list-disc pl-5">
                    {budget.manualReasons.map((reason) => (
                      <li key={reason.code}>{reason.message}</li>
                    ))}
                  </ul>
                </>
              )}
              <h5 className="font-medium">Condições</h5>
              <ul className="list-disc pl-5">
                {budget.conditions.map((condition) => (
                  <li key={condition}>{condition}</li>
                ))}
              </ul>
              <p className="font-medium">
                Sujeito à aprovação comprovada; não é cobrança nem ordem
                confirmada.
              </p>
            </section>
          )}
        </>
      )}
    </section>
  );
}
