/** Presentation adapter only: route data remains a suggestion, never a confirmed answer. */
import { canonicalEntryAdapter, type ConversationalEntryProps, type EntryContext } from "@/components/ConversationalEntry";
import { resolveTriagePresetHint, type TriagePreset } from "@/lib/funnel/routePresetHint";
import { CONTACT_FALLBACK_URL } from "@/lib/siteConfig";
import type { PortalEntryContext } from "./portalEntryContext";

/** Additive, public metadata for the F2 adapter. No confirmed values in route context. */
export type PortalComposerContext = EntryContext & Pick<PortalEntryContext,
  "suggestedArea" | "audienceHint" | "serviceSlug" | "campaignAction" | "coverage" | "intent"> & {
  preset?: TriagePreset;
};

export function portalComposerProps(entry: PortalEntryContext): ConversationalEntryProps & { context: PortalComposerContext } {
  return {
    context: {
      surface: entry.surface === "campaign" ? "campaign" : "commercial",
      route: entry.route,
      ctaLocation: entry.ctaLocation.replace(/_hero$/, "") + "_composer",
      message: entry.message,
      preset: resolveTriagePresetHint(entry.route) ?? undefined,
      suggestedArea: entry.suggestedArea,
      audienceHint: entry.audienceHint,
      serviceSlug: entry.serviceSlug,
      campaignAction: entry.campaignAction,
      coverage: entry.coverage,
      intent: entry.intent,
    },
    suggestions: entry.examples.map(text => ({ label: text, text })),
    adapter: canonicalEntryAdapter,
    title: entry.audienceHint === "business"
      ? "Descreva o que está afetando a operação"
      : entry.suggestedArea
        ? `Atendimento na área de ${[entry.suggestedArea.neighborhood, entry.suggestedArea.city].filter(Boolean).join(", ")}: conte o que está acontecendo`
        : "Conte o que está acontecendo",
    placeholder: entry.examples[0] ? `Ex.: ${entry.examples[0]}` : undefined,
    fallbackHref: CONTACT_FALLBACK_URL,
    fallbackLabel: "Opções de atendimento",
  };
}
