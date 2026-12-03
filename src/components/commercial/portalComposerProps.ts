/** Presentation adapter only: route data remains a suggestion, never a confirmed answer. */
import { canonicalEntryAdapter, type ConversationalEntryProps } from "@/components/ConversationalEntry";
import { CONTACT_FALLBACK_URL } from "@/lib/siteConfig";
import type { PortalEntryContext } from "./portalEntryContext";

export function portalComposerProps(entry: PortalEntryContext): ConversationalEntryProps {
  return {
    context: {
      surface: entry.surface === "campaign" ? "campaign" : "commercial",
      route: entry.route,
      ctaLocation: entry.ctaLocation.replace(/_hero$/, "") + "_composer",
      message: entry.message,
    },
    suggestions: entry.examples.map(text => ({ label: text, text })),
    adapter: canonicalEntryAdapter,
    title: entry.audienceHint === "business"
      ? "Descreva o que está afetando a operação"
      : "Conte o que está acontecendo",
    placeholder: entry.examples[0] ? `Ex.: ${entry.examples[0]}` : undefined,
    fallbackHref: CONTACT_FALLBACK_URL,
    fallbackLabel: "Opções de atendimento",
  };
}
