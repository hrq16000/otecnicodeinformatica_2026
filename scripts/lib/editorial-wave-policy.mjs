/**
 * Autorização editorial por coorte explícita, independente do registro.
 * Sem capacidade sobressalente: cada slug deve pertencer à coorte autorizada.
 * Revisões posteriores podem repetir um slug já homologado, mas nunca
 * aumentam a contagem de URLs elegíveis por si só.
 */
import { readEditorialRegistrySource } from "./editorial-registry-source.mjs";

function equalMembers(a, b) {
  return (
    a.length === b.length &&
    new Set(a).size === a.length &&
    new Set(b).size === b.length &&
    a.every((value) => b.includes(value))
  );
}

export function validateEditorialWavePolicy(source, buildSlugs, policy) {
  const errors = [];
  const fail = (message) => errors.push(message);
  const inventory = readEditorialRegistrySource(source);
  if (
    !inventory.mapFound ||
    inventory.unused.length ||
    inventory.undeclared.length ||
    inventory.duplicateWaves.length
  ) {
    fail("registro editorial contém ondas inválidas, órfãs ou duplicadas");
  }
  if (policy?.version !== 1 || !Array.isArray(policy.cohorts)) {
    return { errors: ["política de ondas ausente ou inválida"], unique: 0 };
  }
  const first = source.match(/FIRST_WAVE_SLUGS\s*=\s*\[([\s\S]*?)\]/);
  const blocks = [
    ...source.matchAll(
      /\bconst\s+(WAVE_[A-Z0-9_]+):\s*EditorialApproval\[\]\s*=\s*\[([\s\S]*?)\n\];/g,
    ),
  ];
  const actual = new Map([
    ...(first
      ? [
          [
            "FIRST_WAVE_SLUGS",
            [...first[1].matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]),
          ],
        ]
      : []),
    ...blocks.map((block) => [
      block[1],
      [...block[2].matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]),
    ]),
  ]);
  const mapSource =
    source.match(
      /APPROVED_EDITORIAL_CONTENT\s*=\s*new Map[^\n]*\(\[([\s\S]*?)\n\]\);/,
    )?.[1] ?? "";
  const refs = [
    ...mapSource.matchAll(/\.\.\.(WAVE_[A-Z0-9_]+|FIRST_WAVE_SLUGS)\.map\(/g),
  ].map((m) => m[1]);
  if (!equalMembers(refs, [...actual.keys()])) {
    fail("cada coorte deve participar do Map exatamente uma vez");
  }

  const authorized = new Map();
  const historical = new Set();
  let historicalClosed = false;
  for (const cohort of policy.cohorts) {
    if (
      !cohort ||
      typeof cohort.id !== "string" ||
      typeof cohort.evidence !== "string" ||
      !cohort.evidence.trim() ||
      !Array.isArray(cohort.slugs) ||
      cohort.slugs.length === 0 ||
      cohort.slugs.some((slug) => !/^[a-z0-9-]+$/.test(slug)) ||
      new Set(cohort.slugs).size !== cohort.slugs.length ||
      authorized.has(cohort.id)
    ) {
      fail("coorte de autorização inválida ou duplicada");
      continue;
    }
    authorized.set(cohort.id, cohort.slugs);
    if (!historicalClosed) {
      for (const slug of cohort.slugs) historical.add(slug);
      if (cohort.id === policy.historical?.through) historicalClosed = true;
    }
    const slugs = actual.get(cohort.id);
    if (!slugs || !equalMembers(cohort.slugs, slugs)) {
      fail(`coorte ${cohort.id}: registro diverge da autorização individual`);
    }
  }
  for (const name of actual.keys()) {
    if (!authorized.has(name)) fail(`coorte sem autorização: ${name}`);
  }
  const round3O = [
    "organizacao-de-ti-para-pequenos-escritorios",
    "como-escolher-uma-workstation",
  ];
  if (
    !historicalClosed ||
    policy.historical?.maxUnique !== 78 ||
    historical.size !== 78 ||
    !Array.isArray(policy.historical?.round3O) ||
    !equalMembers(policy.historical.round3O, round3O) ||
    !round3O.every((slug) => historical.has(slug))
  ) {
    fail("histórico 3O/11G: escopo de dois artigos ou teto de 78 alterado");
  }
  const approved = [...new Set([...authorized.values()].flat())];
  if (
    !equalMembers(inventory.registered, approved) ||
    !equalMembers(buildSlugs, approved)
  ) {
    fail("paridade quebrada entre autorização, registro e onda de build");
  }
  return { errors, unique: approved.length, historical: historical.size };
}
