// Execute against each pinned checkout with node_modules installed/shared:
// node /path/to/reproduce.mjs /path/to/checkout [--assert]
// This is a read-only contract probe, not a competing triage implementation.
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const cwd = resolve(process.argv[2] || ".");
const require = createRequire(cwd + "/package.json");
const { createJiti } = require("jiti");
const jiti = createJiti(cwd + "/package.json", {
  alias: { "@": cwd + "/src" },
});
const imp = (p) => jiti.import(cwd + "/" + p);
const { technicalPrompt, sanitizeChatTranscript } = await imp(
  "src/lib/funnel/entryPrivacy.ts",
);
const { resolveTriagePreset } = await imp("src/lib/triagePreset.ts");
const { resolveEntry, extractExplicitTechnical } = await imp(
  "src/lib/funnel/entryExtraction.ts",
);
const { applyChatExtraction, applyEntryLocation, firstMissingStep } = await imp(
  "src/lib/funnel/chatBridge.ts",
);
const { EMPTY_ANSWERS } = await imp("src/lib/funnel/triageConfig.ts");
const { getSteps, validateStep, determineServiceRoute } = await imp(
  "src/lib/funnel/triageMachine.ts",
);
const src = readFileSync(cwd + "/src/components/WhatsAppFunnel.tsx", "utf8");
const loop = src.match(
  /while \(target < currentSteps\.length[\s\S]*?\) target\+\+;/,
)?.[0];
// Invoke the exact skip expression extracted from the candidate component
// against its own machine. Browser regression remains in R1 E2E.
const advance = loop
  ? new Function(
      "target",
      "currentSteps",
      "current",
      "validateStep",
      loop + "return target;",
    )
  : null;
const motor = existsSync(cwd + "/src/lib/technicalBudgetTriage.ts")
  ? await imp("src/lib/technicalBudgetTriage.ts")
  : null;
const projection = existsSync(
  cwd + "/src/components/commercial/funnelModalityPresentation.ts",
)
  ? await imp("src/components/commercial/funnelModalityPresentation.ts")
  : null;
const fixtures = JSON.parse(
  readFileSync(fileURLToPath(new URL("./fixtures.json", import.meta.url))),
);
const rows = [];
for (const fixture of fixtures) {
  const explicit = extractExplicitTechnical(fixture.description);
  const directEntry = resolveEntry(fixture.description, {});
  const preset = resolveTriagePreset(fixture.path);
  const entry = resolveEntry(fixture.description, {}, {}, "local", 0, preset);
  const extraction = { entrada: entry, description: fixture.description };
  const applied = applyChatExtraction(EMPTY_ANSWERS, extraction, {
    routePreset: preset,
  });
  const answers = applyEntryLocation(applied.answers, extraction);
  const steps = getSteps(answers),
    modalityIndex = steps.indexOf("modality");
  const target = advance
    ? advance(modalityIndex, steps, answers, validateStep)
    : null;
  const adapted = motor?.adaptTriageToBudget({
    answers,
    entry,
    provenance: applied.provenance,
  });
  const quote = motor?.estimateTriageBudget({
    answers,
    entry,
    provenance: applied.provenance,
  });
  const e = fixture.expected,
    failures = [];
  if (e.equipment && answers.equipment !== e.equipment)
    failures.push("equipment");
  if (e.tipo && answers.fields.tipo !== e.tipo) failures.push("tipo");
  if (e.symptom && answers.symptom !== e.symptom) failures.push("symptom");
  if (answers.fields.bairro !== e.locality) failures.push("locality");
  if (
    e.noInventedPC &&
    answers.equipment === "pc" &&
    entry.provenance.equipment?.source === "route"
  )
    failures.push("wifi-preset-not-explicit");
  if (e.problem && !entry.technical.problem && !entry.technical.category)
    failures.push("wifi-unclassified");
  if (e.purpose && entry.technical.purpose !== e.purpose)
    failures.push("assembly-purpose");
  if (e.notComponentReplacement && answers.symptom === "trocar-componente")
    failures.push("assembly-symptom");
  if (e.noForcedCollection && determineServiceRoute(answers) === "coleta")
    failures.push("assembly-route");
  if (target !== null && target !== modalityIndex)
    failures.push("modality-skip");
  rows.push({
    id: fixture.id,
    technicalPrompt: technicalPrompt(fixture.description),
    redacted: sanitizeChatTranscript(fixture.description),
    explicit,
    directEntry: directEntry.technical,
    preset,
    entry: entry.technical,
    locality: entry.locality,
    entryProvenance: entry.provenance,
    answers,
    mergeProvenance: applied.provenance,
    firstMissing: steps[firstMissingStep(answers)],
    modalityValid: validateStep(modalityIndex, answers).ok,
    transition: {
      from: steps[modalityIndex - 1],
      expected: steps[modalityIndex],
      actual: target === null ? "unresolved" : steps[target],
    },
    route: determineServiceRoute(answers),
    adapted,
    quote,
    projection:
      projection && quote
        ? projection.projectFunnelModality(answers, quote, !!entry.locality)
        : undefined,
    failures,
  });
}
console.log(JSON.stringify({ advanceSource: loop, rows }, null, 2));
if (process.argv.includes("--assert") && rows.some((r) => r.failures.length))
  process.exitCode = 1;
