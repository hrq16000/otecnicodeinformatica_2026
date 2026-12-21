// New R3 transitions; R2 fixtures and reports remain the historical baseline.
// node continuity.mjs <checkout> [--assert] (read-only, offline)
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";

const cwd = resolve(process.argv[2] || ".");
const { createJiti } = createRequire(cwd + "/package.json")("jiti");
const jiti = createJiti(cwd + "/package.json", {
  alias: { "@": cwd + "/src" },
});
const imp = (file) => jiti.import(cwd + "/" + file);
const { resolveEntry } = await imp("src/lib/funnel/entryExtraction.ts");
const { sanitizeChatTranscript } = await imp("src/lib/funnel/entryPrivacy.ts");
const { applyChatExtraction, applyEntryLocation, firstMissingStep } = await imp(
  "src/lib/funnel/chatBridge.ts",
);
const { EMPTY_ANSWERS } = await imp("src/lib/funnel/triageConfig.ts");
const {
  getSteps,
  validateStep,
  determineServiceRoute,
  getIdentityFields,
  getDetailsFields,
} = await imp("src/lib/funnel/triageMachine.ts");
const { resolveTriagePreset } = await imp("src/lib/triagePreset.ts");
const fixtures = JSON.parse(
  readFileSync(new URL("../local-r2-f3/fixtures.json", import.meta.url)),
);
const motor = existsSync(cwd + "/src/lib/technicalBudgetTriage.ts")
  ? await imp("src/lib/technicalBudgetTriage.ts")
  : null;
const { commercialConfig } = await imp("src/lib/config/commercial.ts");
const rows = [];
const test = (id, expected, actual, pass) =>
  rows.push({ id, expected, actual, pass });
function integrate(
  description,
  path,
  previous = EMPTY_ANSWERS,
  options = {},
  model = {},
) {
  const preset = resolveTriagePreset(path);
  const entry = resolveEntry(description, {}, model, "local", 0, preset);
  const extraction = { entrada: entry, description };
  const out = applyChatExtraction(previous, extraction, {
    routePreset: preset,
    ...options,
  });
  const answers = applyEntryLocation(out.answers, extraction, {
    ...options,
    provenance: out.provenance,
    suggested: out.suggested,
  });
  return {
    entry,
    answers,
    provenance: out.provenance,
    suggested: out.suggested,
  };
}
const known = {
  ...EMPTY_ANSWERS,
  customerType: "residential",
  equipment: "pc",
  symptom: "nao-liga-placa",
  urgency: "semana",
  fields: {
    nome: "Cliente QA",
    bairro: "São José dos Pinhais, PR",
    tipo: "notebook",
    liga: "nao-liga",
  },
};
const conflicting = integrate(
  "Preciso de ajuda.",
  fixtures[0].path,
  known,
  {},
  {
    equipment: "pc",
    tipo: "desktop",
    liga: "liga-normal",
    symptom: "virus-lentidao",
  },
);
const independent = (a) =>
  a.customerType === known.customerType &&
  a.urgency === known.urgency &&
  a.fields.bairro === known.fields.bairro &&
  a.fields.nome === known.fields.nome;
test(
  "precedencia-confirmado",
  "notebook, não liga, sintoma, nome, cidade e urgência preservados",
  conflicting.answers,
  independent(conflicting.answers) &&
    conflicting.answers.fields.tipo === known.fields.tipo &&
    conflicting.answers.fields.liga === known.fields.liga &&
    conflicting.answers.symptom === known.symptom,
);
const correction = integrate(
  "Corrigindo: meu computador desktop liga e inicia normalmente, mas está lento e travando.",
  fixtures[0].path,
  known,
  { allowExplicitCorrection: true },
);
test(
  "correcao-explicita",
  "desktop, liga-normal e lentidão substituem somente dependências; cidade/urgência/nome preservados",
  correction.answers,
  independent(correction.answers) &&
    correction.answers.fields.tipo === "desktop" &&
    correction.answers.fields.liga === "liga-normal" &&
    correction.answers.symptom === "virus-lentidao",
);
const cityConflict = integrate(
  "Estou em Batel, Curitiba, PR.",
  fixtures[0].path,
  known,
  { allowExplicitCorrection: false },
);
test(
  "localidade-confirmada",
  known.fields.bairro,
  cityConflict.answers.fields.bairro,
  cityConflict.answers.fields.bairro === known.fields.bairro,
);
const filled = {
  ...correction.answers,
  fields: { ...correction.answers.fields },
};
for (const f of [...getIdentityFields(filled), ...getDetailsFields(filled)]) {
  if (
    f.required &&
    f.id !== "symptom" &&
    !filled.fields[f.id] &&
    f.options?.length
  )
    filled.fields[f.id] = f.options[0].value;
}
const steps = getSteps(filled);
const mi = steps.indexOf("modality");
const ready = steps.slice(0, mi).every((_, i) => validateStep(i, filled).ok);
const missing = steps[firstMissingStep(filled)];
test(
  "A-entrada-completa",
  "modality, inclusive quando dados anteriores já estão válidos",
  { ready, missing, initial: filled },
  ready && missing === "modality",
);
const source = readFileSync(cwd + "/src/components/WhatsAppFunnel.tsx", "utf8");
const loop = source.match(
  /while \(target < currentSteps\.length[\s\S]*?\) target\+\+;/,
)?.[0];
const target = loop
  ? new Function(
      "target",
      "currentSteps",
      "current",
      "validateStep",
      loop + "return target;",
    )(mi, steps, filled, validateStep)
  : null;
test("A-avanco-details", "modality", steps[target], target === mi);
const genericVisit = fixtures.find((f) => f.id === "visita");
const visit = integrate(genericVisit.description, genericVisit.path);
test(
  "C-visita-com-equipamento",
  "desktop PC que liga, impressora; pedido de visita não é disponibilidade",
  {
    technical: visit.entry.technical,
    answers: visit.answers,
    sanitized: sanitizeChatTranscript(genericVisit.description),
  },
  visit.answers.equipment === "pc" &&
    visit.answers.fields.tipo === "desktop" &&
    visit.answers.fields.liga === "liga-normal" &&
    visit.answers.symptom === "impressora-periferico",
);
const privateText =
  "Meu endereço: Rua QA Privada, 123; CPF 123.456.789-00; senha QAsecreta; notebook não liga.";
const redacted = sanitizeChatTranscript(privateText);
test(
  "C-controle-privacidade",
  "sem endereço, CPF ou senha; preserva sintoma",
  redacted,
  !/QA Privada|123|456|789|QAsecreta/.test(redacted) &&
    /notebook não liga/.test(redacted),
);
const descriptions = [
  {
    id: "B-rede-multi",
    text: "O Wi-Fi cai em todos os aparelhos da casa, preciso verificar a rede.",
    expected: "rede compartilhada, sem pressupor PC",
  },
  {
    id: "B-rede-unico",
    text: "Só meu notebook não conecta ao Wi-Fi; os outros aparelhos funcionam.",
    expected: "rede de um dispositivo, notebook conhecido",
  },
  {
    id: "D-novo-convencional",
    text: "Quero montar um computador desktop novo, de uso convencional, todas as peças já disponíveis. Ainda não está montado.",
    expected:
      "montagem inicial convencional, peças do cliente, funcionamento não aplicável",
  },
  {
    id: "D-novo-gamer",
    text: "Quero montar um PC gamer do zero, já tenho todas as peças. Ainda não está montado.",
    expected:
      "montagem inicial gamer, peças do cliente, funcionamento não aplicável",
  },
  {
    id: "D-upgrade",
    text: "Quero fazer upgrade de SSD no meu computador desktop que liga e inicia normalmente.",
    expected: "upgrade do PC existente, não montagem inicial",
  },
  {
    id: "D-troca",
    text: "Preciso trocar a fonte do meu computador desktop que não liga.",
    expected: "troca de componente de PC existente, não montagem inicial",
  },
  {
    id: "D-diagnostico",
    text: "Meu computador desktop não liga, preciso de diagnóstico.",
    expected: "diagnóstico, não montagem inicial",
  },
];
const distinctions = {};
for (const item of descriptions) {
  const r = integrate(
    item.text +
      " É para mim em casa. Estou em Batel, Curitiba, PR. Preciso esta semana.",
    fixtures[0].path,
  );
  const adapted = motor?.adaptTriageToBudget(r);
  const quote = motor?.estimateTriageBudget(r);
  const route = determineServiceRoute(r.answers);
  const technical = r.entry.technical;
  if (["D-upgrade", "D-troca", "D-diagnostico"].includes(item.id))
    distinctions[item.id] = {
      purpose: technical.purpose,
      category: technical.category,
      kind: adapted?.input?.kind,
    };
  const isNew = item.id.startsWith("D-novo");
  const powerRequired = getIdentityFields(r.answers).some(
    (f) => f.id === "liga" && f.required,
  );
  const pass = item.id.startsWith("B-")
    ? /rede|wi.fi/i.test(
        [technical.category, technical.problem, technical.purpose].join(" "),
      ) &&
      (item.id.endsWith("multi")
        ? r.entry.provenance.equipment?.source !== "route"
        : technical.fields.tipo === "notebook")
    : isNew
      ? technical.purpose === "montagem-de-pc" &&
        r.answers.symptom !== "trocar-componente" &&
        !powerRequired &&
        route !== "coleta"
      : technical.purpose !== "montagem-de-pc" &&
        adapted?.input?.kind !== "assembly";
  test(
    item.id,
    item.expected,
    {
      technical,
      answers: r.answers,
      provenance: r.entry.provenance,
      powerRequired,
      route,
      adapted,
      quote: quote && {
        kind: quote.kind,
        modality: quote.modality,
        status: quote.status,
        reference: quote.reference,
        facts: quote.facts,
      },
    },
    pass,
  );
}
test(
  "D-intencoes-distintas",
  "upgrade, troca e diagnóstico não podem ter o mesmo propósito comercial",
  distinctions,
  new Set(Object.values(distinctions).map((v) => v.purpose)).size === 3,
);
if (motor) {
  for (const assemblyType of ["conventional", "gamer"]) {
    const description = descriptions.find(
      (d) =>
        d.id ===
        (assemblyType === "gamer" ? "D-novo-gamer" : "D-novo-convencional"),
    ).text;
    const r = integrate(description, fixtures[0].path);
    const quote = motor.estimateTriageBudget({
      ...r,
      confirmed: {
        kind: "assembly",
        serviceId: "montagem-de-pc",
        equipment: "pc",
        assemblyType,
        parts: "customer-supplied",
        modality: "bancada",
        complexity: "simple",
        risk: "ordinary",
        compatibleScopeConfirmed: true,
        coverage: "own-operation",
      },
    });
    const expected = Math.round(
      commercialConfig.assembly[assemblyType].priceValue * 100,
    );
    test(
      "D-preco-confirmado-" + assemblyType,
      { amountCents: expected, modality: "bancada" },
      {
        kind: quote.kind,
        modality: quote.modality,
        reference: quote.reference,
        status: quote.status,
      },
      quote.kind === "assembly" &&
        quote.modality === "bancada" &&
        quote.reference?.amountCents === expected,
    );
  }
}
console.log(JSON.stringify({ rows }, null, 2));
if (process.argv.includes("--assert") && rows.some((r) => !r.pass))
  process.exitCode = 1;
