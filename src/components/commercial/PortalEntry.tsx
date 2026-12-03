import { ConversationalEntry } from "@/components/ConversationalEntry";
import { portalComposerProps } from "./portalComposerProps";
import type { PortalEntryContext } from "./portalEntryContext";

export function PortalEntry({ entry }: { entry: PortalEntryContext }) {
  return (
    <div data-portal-composer={entry.surface} className="mt-6 mb-6 min-w-0 max-w-3xl text-left">
      <ConversationalEntry key={entry.route} {...portalComposerProps(entry)} />
    </div>
  );
}
