import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";

export const operationIdSchema = z.string().uuid();
export const UNKNOWN_ORDER_RESULT = "Resultado da operação desconhecido. Verifique ou repita a mesma operação; não crie outra.";
export type OperationKind = "edit" | "reply";
export type OperationMarker = { operation_id: string; operation_kind: OperationKind; intent_sha256: string; at: string };

export function canonicalIntent(value: Record<string, unknown>): string {
  return JSON.stringify(Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,item])=>[
    key,item && typeof item==="object" && !Array.isArray(item) ? JSON.parse(canonicalIntent(item as Record<string,unknown>)) : item,
  ])));
}

/** Random operation id salts the hash; do not store another copy of the customer payload. Not a signature. */
export async function makeOperationMarker(id: string, kind: OperationKind, actor: string, intent: Record<string, unknown>, at: string): Promise<OperationMarker> {
  const bytes=new TextEncoder().encode(canonicalIntent({id,kind,actor,intent}));
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  return {operation_id:id,operation_kind:kind,intent_sha256:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join(""),at};
}

/** A marker is written atomically with the order changes in the existing timeline. */
export function matchOperation(history: Json, marker: OperationMarker): "absent" | "confirmed" | "conflict" {
  if(!Array.isArray(history)) return "conflict";
  const matching=history.filter(event=>event && typeof event==="object" && !Array.isArray(event) && event.operation_id===marker.operation_id);
  if(!matching.length)return "absent";
  if(matching.length!==1)return "conflict";
  const event=matching[0] as Record<string,Json|undefined>;
  return event.operation_kind===marker.operation_kind && event.intent_sha256===marker.intent_sha256 ? "confirmed" : "conflict";
}

export function isDeniedOrderError(message: string) {
  return /Unauthorized|Acesso administrativo necessário|Acesso restrito à administração/i.test(message);
}
export function isDefinitiveOrderError(message: string) {
  return isDeniedOrderError(message) || /^(Ordem alterada;|Identificador de operação incompatível|Histórico incompatível|Confirme o fato operacional)/.test(message);
}
