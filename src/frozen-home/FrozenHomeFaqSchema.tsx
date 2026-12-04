import { useMemo } from "react";
import { buildHomeFaqSchema } from "@/lib/homeFaq";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";

export function FrozenHomeFaqSchema() {
  const schema = useMemo(buildHomeFaqSchema, []);
  useJsonLdSlot(SCHEMA_SLOTS.faq, schema, SLOT_PRIORITY.page);
  return null;
}
