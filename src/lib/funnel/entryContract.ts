import type { EquipmentId, ServiceRoute, CustomerType } from "./triageConfig";

/** Versioned extension to the existing chat DTO; no second engine or session. */
export const ENTRY_VERSION = 1 as const;
export type EntrySource = "confirmed" | "explicit" | "ai" | "route" | "default" | "derived";
export type EntryOrigin = { source: EntrySource; confirmed: boolean };
export type EntryProvenance = Partial<Record<string, EntryOrigin>>;
export type EntryStatus = "local" | "ai" | "unavailable" | "rate-limited" | "quota" | "invalid-response";

/** Validated against the local catalog, never a model suggestion. */
export interface EntryLocality {
  city: string;
  uf: string;
  ibge: string;
  neighborhood?: string;
  label: string;
}

export interface EntryTechnical {
  customerType?: CustomerType;
  equipment?: EquipmentId;
  symptom?: string;
  /** Catalog label of the technical problem and canonical goal (not diagnosis). */
  problem?: string;
  purpose?: string;
  functioning?: string;
  fields: Record<string, string>;
  business: Record<string, string>;
  urgency?: "72h" | "semana" | "sem-pressa";
  estimatedUrgency?: "baixa" | "media" | "alta";
  category?: string;
  modality?: ServiceRoute;
}

/** Address belongs to private, in-memory UI state only. It is not an AI DTO. */
export interface EntryPrivateAddress {
  street: string;
  number: string;
  postalCode?: string;
  complement?: string;
}

export interface ConversationalEntry {
  version: typeof ENTRY_VERSION;
  status: EntryStatus;
  technical: EntryTechnical;
  locality?: EntryLocality;
  localityPending: boolean;
  provenance: EntryProvenance;
  questionsAsked: number;
}
