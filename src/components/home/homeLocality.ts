import type {
  EntryAdapter,
  EntryAssessment,
  EntryRequest,
} from "@/components/ConversationalEntry";
import type {
  ConversationalEntry,
  EntryLocality,
} from "@/lib/funnel/entryContract";
import { parseExplicitLocality, validateEntryLocality } from "@/lib/geoContext";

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

export type HomeLocality = { city: string; uf: string; neighborhood?: string };
export type ConfirmedHomeLocality = {
  value: HomeLocality;
  canonical?: EntryLocality;
  coverage: "local" | "manual";
};

const placeName = (value: unknown) => {
  if (typeof value !== "string") return undefined;
  const name = value.trim().replace(/\s+/g, " ");
  return name.length >= 2 &&
    name.length <= 80 &&
    /^[\p{L}][\p{L} .'-]*$/u.test(name) &&
    !/^(?:rua|avenida|travessa|rodovia|alameda|cep)\s/i.test(name)
    ? name
    : undefined;
};

export function readHomeLocality(value: unknown): HomeLocality | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Partial<HomeLocality>;
  const city = placeName(input.city);
  const uf = typeof input.uf === "string" ? input.uf.trim().toUpperCase() : "";
  if (!city || !BRAZIL_UFS.some((code) => code === uf)) return null;
  const neighborhood = input.neighborhood
    ? placeName(input.neighborhood)
    : undefined;
  if (input.neighborhood && !neighborhood) return null;
  return { city, uf, ...(neighborhood ? { neighborhood } : {}) };
}

/** Only the non-header property supplied by the Worker runtime is eligible.
 * No IP, ASN, coordinates, street, or neighborhood are read or returned. */
export function localityFromEdge(value: unknown): HomeLocality | null {
  if (!value || typeof value !== "object") return null;
  const cf = value as {
    country?: unknown;
    city?: unknown;
    regionCode?: unknown;
  };
  if (cf.country !== "BR") return null;
  return readHomeLocality({ city: cf.city, uf: cf.regionCode });
}

/** Resolve only the native request metadata, never headers or request body.
 * The callback binds the response cache policy in the server runtime. */
export function resolveHomeLocalityRequest(
  request: Request,
  setCacheControl: (value: string) => void,
): HomeLocality | null {
  setCacheControl("private, no-store");
  if (request.method !== "POST") return null;
  return localityFromEdge((request as Request & { cf?: unknown }).cf);
}

/** Confirmation is deliberately separate from approximate detection. The
 * canonical validator alone determines whether structured transfer is allowed. */
export function confirmHomeLocality(
  value: unknown,
): ConfirmedHomeLocality | null {
  const locality = readHomeLocality(value);
  if (!locality) return null;
  const city = parseExplicitLocality(
    `${locality.city}, ${locality.uf}`,
  ).locality;
  const parsed =
    city && locality.neighborhood
      ? parseExplicitLocality(
          `${locality.neighborhood}, ${locality.city}, ${locality.uf}`,
        ).locality
      : city;
  const canonical = validateEntryLocality(parsed);
  return { value: locality, canonical, coverage: city ? "local" : "manual" };
}

type AdapterState = {
  entry: ConversationalEntry;
  messages: { role: "user" | "assistant"; content: string }[];
};
function existingState(assessment?: EntryAssessment): AdapterState | undefined {
  const state = assessment?.state as Partial<AdapterState> | undefined;
  if (state?.entry?.version === 1 && Array.isArray(state.messages))
    return state as AdapterState;
}

/** The canonical adapter owns the AI call, corrections and opening event.
 * Override ONLY the locality slot on an explicitly confirmed selection.
 * Non-catalog selections deliberately remain pending for LocalidadeInput. */
export async function withHomeLocality(
  request: EntryRequest,
  confirmed: ConfirmedHomeLocality,
  explicitlyConfirmed = true,
): Promise<EntryRequest> {
  const previous = existingState(request.previous);
  const entry =
    previous?.entry ??
    (await import("@/lib/funnel/entryExtraction")).resolveEntry(
      request.description,
      {},
      {},
      "local",
      0,
    );
  // A reported or confirmed place always wins over ambient IP inference.
  if (
    !explicitlyConfirmed &&
    (entry.locality || !confirmed.canonical || entry.localityPending)
  )
    return request;
  const provenance = { ...entry.provenance };
  for (const key of Object.keys(provenance))
    if (key.startsWith("locality.")) delete provenance[key];
  const locality = validateEntryLocality(confirmed.canonical);
  if (locality) {
    for (const key of ["city", "uf", "ibge", "neighborhood"] as const) {
      if (locality[key])
        provenance[`locality.${key}`] = {
          source: explicitlyConfirmed ? "confirmed" : "derived",
          confirmed: explicitlyConfirmed,
        };
    }
  }
  const next: ConversationalEntry = {
    ...entry,
    locality,
    localityPending: !locality,
    provenance,
  };
  const assessment: EntryAssessment = {
    summary: request.previous?.summary ?? "Relato organizado para revisão.",
    fields: request.previous?.fields ?? [],
    question: request.previous?.question,
    status: request.previous?.status ?? next.status,
    state: {
      entry: next,
      messages: previous?.messages ?? [
        { role: "user", content: request.description },
      ],
    } satisfies AdapterState,
  };
  return { ...request, previous: assessment };
}

export function createHomeLocalityAdapter(
  base: EntryAdapter,
  getConfirmed: () => ConfirmedHomeLocality | null,
  getSuggested?: () => HomeLocality | null,
): EntryAdapter {
  return {
    // Never append inferred location to the relato or to AI inputs.
    analyze: (request) => base.analyze(request),
    async continue(request) {
      const confirmed = getConfirmed();
      const suggested = !confirmed && getSuggested?.();
      if (!confirmed && !suggested) return base.continue(request);
      const value = confirmed ?? confirmHomeLocality(suggested);
      if (!value) return base.continue(request);
      const prepared = await withHomeLocality(
        request,
        value,
        Boolean(confirmed),
      );
      // An edit made while the deterministic bundle loads invalidates the old confirmation.
      if (getConfirmed() !== confirmed || request.signal.aborted)
        return "unavailable";
      return base.continue(prepared);
    },
  };
}
