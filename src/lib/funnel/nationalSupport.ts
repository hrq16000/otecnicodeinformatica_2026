/** National campaign: explicit, manually supplied locality (not an IBGE lookup or coverage guarantee). */
import { CIDADES_RMC_NOMES, CURITIBA_BAIRROS_NOMES } from "@/lib/bairrosSelect";

export const NATIONAL_SUPPORT_PATH = "/oferta-suporte-brasil";
export const BRAZIL_UFS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;
type UF = (typeof BRAZIL_UFS)[number];
export type NationalLocationDraft = { city: string; uf: string };
export type NationalLocality = { city: string; uf: UF; label: string };
export type NationalCoverage = "own" | "partners";
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const ownCities = ["Curitiba", ...CIDADES_RMC_NOMES];
const ownByName = new Map(ownCities.map((city) => [normalize(city), city]));

// Syntax only; do not claim municipality existence, lead coverage or partner availability.
export function nationalLocality(
  draft: NationalLocationDraft,
): NationalLocality | undefined {
  const city = draft.city.trim().replace(/ +/g, " ");
  const uf = draft.uf.trim().toUpperCase() as UF;
  if (
    city.length < 2 ||
    city.length > 80 ||
    !/^\p{L}+(?:[ '\u2019-]\p{L}+)*$/u.test(city) ||
    !BRAZIL_UFS.includes(uf)
  )
    return;
  const label = uf === "PR" ? (ownByName.get(normalize(city)) ?? city) : city;
  return { city: label, uf, label: `${label}, ${uf}` };
}

export function parseNationalLocality(
  value: string,
): NationalLocality | undefined {
  const match = /^([^,]+),\s*([A-Za-z]{2})$/.exec(value.trim());
  if (match) return nationalLocality({ city: match[1], uf: match[2] });
  // Preserve a confirmed label supplied by the existing Curitiba catalogue.
  // The explicit, recognized neighbourhood + municipality identifies PR;
  // a standalone city without UF still remains incomplete.
  const regional = /^([^,]+),\s*Curitiba(?:,\s*PR)?$/i.exec(value.trim());
  const bairro =
    regional &&
    CURITIBA_BAIRROS_NOMES.find(
      (name) => normalize(name) === normalize(regional[1].trim()),
    );
  return bairro
    ? { city: "Curitiba", uf: "PR", label: `${bairro}, Curitiba, PR` }
    : undefined;
}

export function nationalCoverage(locality: NationalLocality): NationalCoverage {
  return locality.uf === "PR" && ownByName.has(normalize(locality.city))
    ? "own"
    : "partners";
}

export const NATIONAL_COVERAGE_MESSAGES = {
  own: "Curitiba/RMC: consulta à operação própria, mediante confirmação de endereço, especialidade, agenda e deslocamento.",
  partners:
    "Demais localidades: consulta a um técnico parceiro da cidade ou região, conforme disponibilidade. Não há visita confirmada.",
} as const;

export const NATIONAL_SHORTCUTS = [
  { id: "computador", label: "Computador (desktop)" },
  { id: "notebook", label: "Notebook" },
  { id: "windows", label: "Windows" },
  { id: "impressora", label: "Impressora" },
  { id: "internet", label: "Internet" },
  { id: "wifi", label: "Wi-Fi" },
] as const;
export type NationalShortcut = (typeof NATIONAL_SHORTCUTS)[number]["id"];
export type NationalSupportIntent = {
  locality?: NationalLocality;
  shortcut?: NationalShortcut;
};
export const nationalCtaLocation = (shortcut?: NationalShortcut) =>
  `oferta_suporte_brasil_${shortcut ?? "consulta"}`;

const validShortcut = (v: unknown): v is NationalShortcut =>
  NATIONAL_SHORTCUTS.some((x) => x.id === v);
let pending:
  { location: string; intent: NationalSupportIntent; at: number } | undefined;

/** One-shot, browser-memory handoff to the EXISTING lazy modal. No query params,
 * network request, storage or second dialog. CTA contains static IDs only. */
export function openNationalSupport(
  intent: NationalSupportIntent = {},
): boolean {
  if (
    typeof window === "undefined" ||
    window.location.pathname !== NATIONAL_SUPPORT_PATH ||
    document.body.hasAttribute("data-f4-funnel-pending") ||
    document.body.hasAttribute("data-triage-open") ||
    document.querySelector(
      '[role="dialog"][aria-modal="true"], [role="dialog"][data-state="open"], dialog[open]',
    )
  )
    return false;
  const locality = intent.locality
    ? nationalLocality(intent.locality)
    : undefined;
  if (
    (intent.locality && !locality) ||
    (intent.shortcut !== undefined && !validShortcut(intent.shortcut))
  )
    return false;
  const location = nationalCtaLocation(intent.shortcut);
  pending = {
    location,
    intent: { locality, shortcut: intent.shortcut },
    at: Date.now(),
  };
  window.dispatchEvent(
    new CustomEvent("wa-funnel:open", { detail: { location } }),
  );
  return true;
}

export function consumeNationalSupportIntent(
  location: string,
): NationalSupportIntent | undefined {
  if (
    typeof window === "undefined" ||
    window.location.pathname !== NATIONAL_SUPPORT_PATH
  ) {
    pending = undefined;
    return;
  }
  if (!pending || pending.location !== location) return;
  const current = pending;
  pending = undefined;
  if (Date.now() - current.at > 30_000 || Date.now() < current.at) return;
  return current.intent;
}

// Notify the mounted page only when the user edits the canonical form.
// No browser storage, location APIs, URL, analytics or external requests.
const localityListeners = new Set<(locality?: NationalLocality) => void>();
export function subscribeNationalLocality(
  listener: (locality?: NationalLocality) => void,
) {
  localityListeners.add(listener);
  return () => {
    localityListeners.delete(listener);
  };
}
export function syncNationalLocality(locality?: NationalLocality) {
  if (
    typeof window === "undefined" ||
    window.location.pathname !== NATIONAL_SUPPORT_PATH
  )
    return;
  for (const listener of localityListeners) listener(locality);
}
