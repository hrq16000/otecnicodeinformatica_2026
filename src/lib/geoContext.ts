// ─────────────────────────────────────────────────────────────
// GEO CONTEXTO (uso interno)
// 1) Aproximação por IP (cidade/UF) em segundo plano ou sob demanda.
// 2) Localização precisa somente após ação explicitamente autorizada.
// Regra: se não houver confiança, NÃO exibir nada. Melhor ocultar
// do que errar. O valor é usado apenas para pré-sugerir campos.
// ─────────────────────────────────────────────────────────────

export interface GeoContext {
  city?: string;
  region?: string;
  /** Canonical Brazilian state abbreviation when the source provides it. */
  uf?: string;
  municipalityIbgeId?: number;
  neighborhood?: string;
  /**
   * "ip" = aproximado pela operadora; "cep" = consulta de CEP informado;
   * "precise" = GPS/navegador; "manual" = escolhido pelo próprio visitante.
   */
  source: "ip" | "cep" | "precise" | "manual";
  at: number;
}

/** Precedência de confiança: nunca rebaixa uma origem mais confiável. */
const CONFIANCA: Record<GeoContext["source"], number> = {
  ip: 1,
  cep: 3,
  precise: 3,
  manual: 4,
};

const KEY = "__geo_ctx__";
const TTL = 1000 * 60 * 60 * 6; // 6h
const BR_UFS = new Set("AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" "));

function normalizeIpUf(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const raw = value.trim().toUpperCase();
  const uf = raw.startsWith("BR-") ? raw.slice(3) : raw;
  return BR_UFS.has(uf) ? uf : undefined;
}

/** Pure parser for the coarse IP provider response; never accepts coordinates or raw IP. */
export function parseIpGeoResponse(value: unknown, now = Date.now()): GeoContext | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  const city = typeof data.city === "string" ? data.city.trim().replace(/\s+/g, " ") : "";
  const uf = normalizeIpUf(data.region_code);
  if (data.success !== true || String(data.country_code ?? "").toUpperCase() !== "BR" ||
      !uf || !/^[\p{L}\p{M}0-9 .'-]{2,80}$/u.test(city)) return null;
  return {
    city,
    region: typeof data.region === "string" ? data.region : undefined,
    uf,
    source: "ip",
    at: now,
  };
}

function normalizeMunicipalityName(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/\s+/g, " ").trim();
}

type IbgeMunicipalityRecord = {
  id?: unknown;
  nome?: unknown;
  microrregiao?: { mesorregiao?: { UF?: { sigla?: unknown } | null } | null } | null;
  "regiao-imediata"?: { "regiao-intermediaria"?: { UF?: { sigla?: unknown } | null } | null } | null;
  UF?: { sigla?: unknown } | null;
};

/** Match an IP city against the official IBGE list for the same UF. */
export function matchIpMunicipalityToIbge(
  city: string,
  uf: string,
  value: unknown,
): { id: number; city: string; uf: string } | null {
  const state = normalizeIpUf(uf);
  if (!state || !Array.isArray(value)) return null;
  const wanted = normalizeMunicipalityName(city);
  const matches = value.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const item = raw as IbgeMunicipalityRecord;
    const id = Number(item.id);
    const name = typeof item.nome === "string" ? item.nome.trim() : "";
    const rawUF = item.microrregiao?.mesorregiao?.UF?.sigla ??
      item["regiao-imediata"]?.["regiao-intermediaria"]?.UF?.sigla ??
      item.UF?.sigla;
    const rowUF = normalizeIpUf(rawUF);
    if (!Number.isSafeInteger(id) || id <= 0 || !name || rowUF !== state ||
        normalizeMunicipalityName(name) !== wanted) return [];
    return [{ id, city: name, uf: state }];
  });
  return matches.length === 1 ? matches[0] : null;
}

const ibgeMunicipalityCache = new Map<string, Promise<unknown>>();

async function resolveIpMunicipality(city: string, uf: string) {
  const state = normalizeIpUf(uf);
  if (!state) return null;
  let pending = ibgeMunicipalityCache.get(state);
  if (!pending) {
    pending = (async () => {
      const timeout = withTimeout(3500);
      try {
        const response = await fetch(
          `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${state}/municipios?orderBy=nome`,
          { signal: timeout.signal, cache: "force-cache" },
        );
        if (!response.ok) throw new Error("IBGE catalogue unavailable");
        return await response.json();
      } finally {
        timeout.done();
      }
    })();
    ibgeMunicipalityCache.set(state, pending);
    void pending.catch(() => ibgeMunicipalityCache.delete(state));
  }
  return matchIpMunicipalityToIbge(city, state, await pending);
}

let current: GeoContext | null = null;
const listeners = new Set<(g: GeoContext | null) => void>();

function read(): GeoContext | null {
  if (current && Date.now() - current.at <= TTL) return current;
  current = null;
  try { sessionStorage.removeItem(KEY); } catch { /* unavailable */ }
  return null;
}

function write(next: GeoContext) {
  const prev = read();
  // Nunca rebaixa confiança (ex.: IP não sobrescreve CEP, GPS ou escolha manual).
  if (prev && CONFIANCA[next.source] < CONFIANCA[prev.source]) return;
  current = next;
  // Location remains in memory; do not persist a visitor’s location.
  try { sessionStorage.removeItem(KEY); } catch { /* unavailable */ }
  listeners.forEach((fn) => fn(next));
}

/**
 * Persiste o local informado pelo próprio visitante (campo do funil ou CEP).
 * É a origem de maior confiança: o que ele digitou vale mais do que qualquer
 * inferência automática e passa a alimentar a mensagem do WhatsApp.
 */
export function setGeoFromUser(input: {
  city: string;
  neighborhood?: string;
  region?: string;
  source?: "cep" | "manual";
  uf?: string;
  municipalityIbgeId?: number;
}): GeoContext | null {
  const city = input.city?.trim();
  if (!city) return null;
  const next: GeoContext = {
    city,
    neighborhood: input.neighborhood?.trim() || undefined,
    region: input.region?.trim() || undefined,
    uf: normalizeIpUf(input.uf) ?? normalizeIpUf(input.region),
    municipalityIbgeId: Number.isSafeInteger(input.municipalityIbgeId) && (input.municipalityIbgeId ?? 0) > 0
      ? input.municipalityIbgeId : undefined,
    source: input.source ?? "manual",
    at: Date.now(),
  };
  write(next);
  return next;
}


export function getGeoContext(): GeoContext | null {
  return read();
}

export function subscribeGeo(fn: (g: GeoContext | null) => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

/** Sugestão pronta para pré-preencher "Bairro e cidade". Vazio se incerto. */
export function geoSuggestion(): string {
  const g = read();
  if (!g?.city) return "";
  const city = g.uf ? `${g.city}/${g.uf}` : g.city;
  return g.neighborhood ? `${g.neighborhood}, ${city}` : city;
}

const withTimeout = (ms: number) => {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  return { signal: ctrl.signal, done: () => clearTimeout(id) };
};

/** Aproximação por IP/operadora — silenciosa, sem bloquear render. */
let ipDetectionPromise: Promise<GeoContext | null> | null = null;

/** Aproximação por IP/operadora — deduplicada, silenciosa e sem bloquear render. */
export async function detectByIp(): Promise<GeoContext | null> {
  const existing = read();
  if (existing) return existing;
  if (ipDetectionPromise) return ipDetectionPromise;

  const pending = (async (): Promise<GeoContext | null> => {
    const t = withTimeout(3500);
    try {
      const res = await fetch("https://ipwho.is/?fields=success,country_code,city,region,region_code", { signal: t.signal });
      if (!res.ok) return null;
      const hint = parseIpGeoResponse(await res.json());
      if (!hint || !hint.uf) return null;
      const municipality = await resolveIpMunicipality(hint.city ?? "", hint.uf);
      if (!municipality) return null;
      const next: GeoContext = {
        ...hint,
        city: municipality.city,
        uf: municipality.uf,
        municipalityIbgeId: municipality.id,
        at: Date.now(),
      };
      write(next);
      return next;
    } catch {
      return null;
    } finally {
      t.done();
    }
  })();

  ipDetectionPromise = pending;
  try {
    return await pending;
  } finally {
    if (ipDetectionPromise === pending) ipDetectionPromise = null;
  }
}

/** Reverse geocode sem chave (BigDataCloud) — cidade + bairro/localidade. */
async function reverseGeocode(lat: number, lng: number): Promise<GeoContext | null> {
  const t = withTimeout(4000);
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=pt`;
    const res = await fetch(url, { signal: t.signal });
    if (!res.ok) return null;
    const d = (await res.json()) as {
      city?: string;
      locality?: string;
      principalSubdivisionCode?: string;
      localityInfo?: { administrative?: { name?: string; adminLevel?: number }[] };
    };
    const city = d.city || d.localityInfo?.administrative?.find((a) => a.adminLevel === 8)?.name;
    if (!city) return null;
    const neighborhood = d.locality && d.locality !== city ? d.locality : undefined;
    return {
      city,
      region: d.principalSubdivisionCode?.replace("BR-", ""),
      uf: normalizeIpUf(d.principalSubdivisionCode),
      neighborhood,
      source: "precise",
      at: Date.now(),
    };
  } catch {
    return null;
  } finally {
    t.done();
  }
}

/** Pede localização precisa (só se ainda não houver permissão negada). */
export async function requestPreciseLocation(authorized = false): Promise<GeoContext | null> {
  // Legacy automatic callers must not trigger a browser permission prompt.
  if (!authorized) return null;
  if (typeof navigator === "undefined" || !navigator.geolocation) return null;
  if (read()?.source === "precise") return read();
  try {
    const perm = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
    if (perm?.state === "denied") return null;
  } catch {
    /* Permissions API indisponível: segue e deixa o browser decidir */
  }

  const pos = await new Promise<GeolocationPosition | null>((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (p) => resolve(p),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 1000 * 60 * 30 },
    );
  });
  if (!pos) return null;

  const geo = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
  if (geo) write(geo);
  return geo;
}

// Localidade de atendimento escrita pelo visitante. Não usa IP, GPS,
// busca externa ou inferência do modelo. Cobertura limitada ao catálogo local.
import { FUNCTIONAL_CURITIBA_OPTIONS as CURITIBA_BAIRROS_NOMES, RMC_MUNICIPALITY_IDS, RMC_MUNICIPALITY_NAMES, SJP_MAPPED_LOCALITIES, SJP_CLASSIFICATION_PENDING } from "./territorialCatalog";
import type { EntryLocality, EntryPrivateAddress } from "./funnel/entryContract";
import type { ServiceRoute } from "./funnel/triageConfig";
import { normalizeEntryText } from "./funnel/entryPrivacy";

const municipalityIds = RMC_MUNICIPALITY_IDS;
const cities = RMC_MUNICIPALITY_NAMES;
const UFS = "ac al ap am ba ce df es go ma mt ms mg pa pb pr pe pi rj rn rs ro rr sc sp se to".split(" ");
const localityNormalize = (value: string) => normalizeEntryText(value)
  .replace(/\b(?:em|no|na)\s+/g, " ")
  .replace(/(?:^|[,/])\s*(?:cidade|municipio|estado|uf)\s+/g, " ")
  .replace(/\bbairro\s+(?!alto(?:\s*[,/]|\s+curitiba\b|$))/g, "")
  .replace(/parana/g, "pr").replace(/[,/–-]/g, " ").replace(/\bsjp\b/g, "sao jose dos pinhais").replace(/\s+/g, " ").trim();
const cityByName = (value: string) => cities.find(city => normalizeEntryText(city) === value);
const neighborhoodByName = (value: string) =>
  CURITIBA_BAIRROS_NOMES.find(bairro => normalizeEntryText(bairro) === value);
// These map labels are not yet classified for the EntryLocality contract.
// Recognize qualified mentions as pending, without dropping the neighborhood.
const isQualifiedMappedSjp = (value: string) => SJP_MAPPED_LOCALITIES.some(record =>
  [record.name, ...record.aliases].some(name => {
    const n = localityNormalize(name);
    const c = "sao jose dos pinhais";
    return [n + " " + c, c + " " + n].some(label => value === label || value === label + " pr");
  }),
);

function resolveLocality(city: string, neighborhood?: string): EntryLocality {
  return { city, uf: "PR", ibge: municipalityIds[city], ...(neighborhood ? { neighborhood } : {}),
    label: neighborhood ? `${neighborhood}, ${city}` : `${city}, PR` };
}

/** Strict canonical label adapter used by LocalidadeInput and the bridge. */
export function validateEntryLocality(value: unknown): EntryLocality | undefined {
  if (!value || typeof value !== "object") return;
  const v = value as Partial<EntryLocality>;
  const city = cities.find(item => item === v.city);
  if (!city || v.uf !== "PR" || v.ibge !== municipalityIds[city]) return;
  if (v.neighborhood && (city !== "Curitiba" || !CURITIBA_BAIRROS_NOMES.includes(v.neighborhood))) return;
  return resolveLocality(city, v.neighborhood);
}

export function parseExplicitLocality(text: string): { locality?: EntryLocality; localityPending: boolean } {
  const normalized = normalizeEntryText(text.slice(0, 7200));
  const fragments: string[] = [];
  // A geographic name in a product, provider, route or question is not an assertion.
  const assertion = /(?:^|[.!;\n,]\s*|\bmas\s+)(?:(?:moro|estou|resido|fico|sou|atendimento\s+(?:sera|deve ser))\s+(?:em|no|na|de|do|da)\s+|(?:localidade|bairro|cidade|municipio|uf|estado)\s*:\s*|bairro\s+(?!alto(?:\s*[,/]|\s+curitiba\b|$)))([^.!?;\n]+)(?=$|[.!?;\n])/g;
  for (const m of normalized.matchAll(assertion)) {
    if (normalized[m.index! + m[0].length] === "?") continue;
    const fragment = m[1].split(/\s+(?:mas|e\s+(?:preciso|quero|gostaria|meu|minha|o|a)|para\s+(?:atender|conserto))\b/)[0];
    fragments.push(fragment.split(/,\s*(?:(?:rua|avenida|travessa|alameda|rodovia)\s+|cep\s*:)/)[0]);
  }
  // Standalone canonical answers and address-free "Bairro, Cidade, UF".
  for (const line of normalized.split(/[.!;\n]/)) {
    const v = localityNormalize(line);
    if (cityByName(v) || neighborhoodByName(v) || isQualifiedMappedSjp(v) || cities.some(c => UFS.some(uf => v === normalizeEntryText(c) + " " + uf)) ||
        CURITIBA_BAIRROS_NOMES.some(b => v === normalizeEntryText(b) + " curitiba" || v === normalizeEntryText(b) + " curitiba pr")) {
      fragments.push(line);
    }
  }
  if (!fragments.length) {
    // A service query can mention a place without confirming the customer's
    // location. Flag a bounded catalog match for confirmation, never assign it.
    const serviceMention = /^(?:tecnico|assistencia|conserto|computador|atendimento|wi[ -]?fi|suporte)\b/;
    const candidates = [
      ...cities, ...CURITIBA_BAIRROS_NOMES,
      ...SJP_MAPPED_LOCALITIES.flatMap(record => [record.name, ...record.aliases]),
      ...SJP_CLASSIFICATION_PENDING,
    ].map(localityNormalize);
    const query = localityNormalize(normalized.replace(/[?!.]+$/, ""));
    const suffix = normalized.match(/\b(?:perto\s+d[oa]|em|no|na)\s+([^.!?;\n]+)[.!?]?$/);
    const pending = serviceMention.test(query) && !!suffix && candidates.includes(localityNormalize(suffix[1]));
    return { localityPending: pending };
  }
  if (/\bnao\s+(?:moro|estou|resido|fico|sou)\s+(?:em|no|na|de|do|da)\b/.test(normalized)) return { localityPending: true };
  const foundCities = new Set<string>();
  const foundNeighborhoods = new Set<string>();
  let conflict = false;
  for (const fragment of fragments) {
    let remaining = localityNormalize(fragment);
    const uf = remaining.split(" ").filter(word => UFS.includes(word));
    if (uf.some(code => code !== "pr")) conflict = true;
    remaining = remaining.replace(/\bpr\b/g, "").trim();
    // Consume complete catalog names; prefer the longest match.
    const matchingCities = cities.filter(city => {
      const name = normalizeEntryText(city);
      return remaining === name || remaining.startsWith(name + " ") || remaining.endsWith(" " + name);
    }).sort((a,b) => b.length-a.length);
    const city = matchingCities[0];
    if (city) {
      foundCities.add(city);
      const name = normalizeEntryText(city);
      remaining = remaining.startsWith(name) ? remaining.slice(name.length).trim() : remaining.slice(0, -name.length).trim();
    }
    const neighborhood = neighborhoodByName(remaining);
    if (neighborhood) foundNeighborhoods.add(neighborhood);
    else if (remaining) conflict = true;
  }
  if (conflict || foundCities.size !== 1 || foundNeighborhoods.size > 1) return { localityPending: true };
  const city = [...foundCities][0];
  const neighborhood = [...foundNeighborhoods][0];
  if (neighborhood && city !== "Curitiba") return { localityPending: true };
  return { locality: resolveLocality(city, neighborhood), localityPending: false };
}

/** Only an explicitly written full street/number is eligible, never inferred.
 * No lookup or address enrichment; syntax validation, not deliverability. */
export function parsePrivateAddress(text: string, route?: ServiceRoute): EntryPrivateAddress | undefined {
  if (route !== "visita" && route !== "coleta") return;
  const matches = [...text.slice(0, 7200).matchAll(/\b((?:rua|avenida|travessa|alameda|rodovia)\s+[\p{L}][\p{L} .'-]{1,79}?)\s*,?\s+(?:n[º°o.]?\s*)?(\d{1,6}[a-z]?)(?=\s*[,.;!?\n]|\s*$)/giu)];
  if (matches.length !== 1) return;
  const [, street, number] = matches[0];
  const postalCodes = [...text.matchAll(/\bcep\s*:?\s*(\d{5}-?\d{3})\b/gi)];
  if (postalCodes.length > 1) return;
  const complements = [...text.matchAll(/\bcomplemento\s*:\s*([\p{L}\d][\p{L}\d ./-]{0,39})(?=[,;!?\n]|$)/giu)];
  if (complements.length > 1) return;
  return { street: street.trim(), number,
    ...(postalCodes[0] ? { postalCode: postalCodes[0][1].replace(/^(\d{5})(\d{3})$/, "$1-$2") } : {}),
    ...(complements[0] ? { complement: complements[0][1].trim().replace(/\.$/, "") } : {}),
  };
}
