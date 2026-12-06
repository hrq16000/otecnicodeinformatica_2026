import { buildLocalBusinessSchema } from "@/lib/localBusinessJsonLd";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";

/**
 * Integração institucional viva para LP6/LP7. O rodapé histórico ainda
 * registra tipos legados no slot global; a entidade da fonte canônica tem
 * precedência de página no SSR e no cliente. Não modifica o snapshot
 * arquivado, nem cria uma identidade empresarial por versão histórica.
 */
export function FrozenHomeArchiveSchema() {
  useJsonLdSlot(
    SCHEMA_SLOTS.localBusiness,
    buildLocalBusinessSchema(),
    SLOT_PRIORITY.page,
  );
  return null;
}
