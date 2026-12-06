import { z } from "zod";
import {
  BUSINESS_ENGAGEMENT_OPTIONS,
  BUSINESS_ENVIRONMENT_OPTIONS,
  BUSINESS_IMPACT_OPTIONS,
  BUSINESS_INTENT_OPTIONS,
  BUSINESS_MODALITY_OPTIONS,
} from "./triageConfig";

const values = (options: { value: string }[]) =>
  options.map(option => option.value) as [string, ...string[]];
const environment = new Set(values(BUSINESS_ENVIRONMENT_OPTIONS));

// The deterministic R3 extraction already emits these five fields. The
// public RPC must validate all of them, not reject valid business entries.
export const EntryBusinessSchema = z.object({
  "biz-intent": z.enum(values(BUSINESS_INTENT_OPTIONS)).optional(),
  "biz-engagement": z.enum(values(BUSINESS_ENGAGEMENT_OPTIONS)).optional(),
  "biz-environment": z.string().max(100).refine(value => {
    const items = value.split(",");
    return new Set(items).size === items.length &&
      items.every(item => environment.has(item));
  }).optional(),
  "biz-impact": z.enum(values(BUSINESS_IMPACT_OPTIONS)).optional(),
  "biz-modality": z.enum(values(Object.values(BUSINESS_MODALITY_OPTIONS))).optional(),
}).strict();
