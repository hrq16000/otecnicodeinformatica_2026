/** Contract shared by the isolated public OS Edge implementation and its callers.
 * Response is still untrusted at runtime; the UI retains its context/consent guards.
 * No service credential or database privilege is exported.
 */
import type { Tables } from "../../integrations/supabase/types.ts";

export type OsLookupRequest = {
  telefone: string;
  sessionToken: string | null;
  path?: string | null;
};

type PublicProjection = Pick<Tables<"ordens_servico">,
  | "protocolo" | "equipamento" | "marca_modelo" | "sintomas"
  | "modalidade" | "status" | "etapas" | "previsao_conclusao"
  | "observacoes_publicas" | "created_at" | "updated_at"
>;
export type OsPublicOrder = PublicProjection & {
  fotos: string[];
  fotos_count: number;
  tem_sintomas: boolean;
};

export type OsLookupResponse =
  | { ordens: []; verificado: false; consultadoEm: string; streamToken: null }
  | { ordens: OsPublicOrder[]; verificado: true; consultadoEm: string; streamToken: string };

export type OsCodeRequest =
  | { action: "request"; telefone: string }
  | { action: "issue"; id: string }
  | { action: "verify"; telefone: string; codigo: string }
  | { action: "revoke"; sessionToken: string };

export type OsCodeRequested = { ok: true; expiraEmMinutos: number; telefoneMascarado: string; entrega: "whatsapp_manual" };
export type OsCodeIssued = { ok: true; codigo: string; telefoneMascarado: string | null; expiraEm: string; registradoEm: string };
export type OsCodeVerified = { ok: true; sessionToken: string; expiraEmMinutos: number };
export type OsCodeRevoked = { ok: true };
