import { forwardRef, useEffect, useState, type AnchorHTMLAttributes } from "react";
import { CONTACT_FALLBACK_URL } from "@/lib/siteConfig";
import { ConversationalEntry } from "@/components/ConversationalEntry";
import { portalComposerProps } from "@/components/commercial/portalComposerProps";
import { portalCta, type PortalEntryContext } from "@/components/commercial/portalEntryContext";
import { Link } from "@/lib/router-compat";
import { commercialConfig } from "@/lib/config/commercial";

const suggestions = [
  { label: "Computador lento", text: "Meu computador está lento e travando." },
  { label: "Notebook não liga", text: "Meu notebook não liga." },
  { label: "Impressora offline", text: "Minha impressora está offline e não imprime." },
  { label: "Wi-Fi instável", text: "Minha conexão Wi-Fi cai ou fica instável." },
  { label: "Montar PC do zero", text: "Quero montar um computador novo, ainda não montado." },
  { label: "Solicitar visita", text: "Preciso de uma visita técnica. Quero explicar o equipamento e o problema." },
] as const;

/** Local presentation only. All analysis and transitions stay in the canonical entry. */
export function LocalPriorityJourney({ entry, title = "Conte o que está acontecendo" }: { entry: PortalEntryContext; title?: string }) {
  return (
    <div data-local-priority-entry data-local-priority-route={entry.route} className="min-w-0">
      <ConversationalEntry
        key={entry.route}
        {...portalComposerProps(entry)}
        title={title}
        placeholder="Ex.: meu notebook não liga desde ontem"
        suggestions={suggestions}
      />
    </div>
  );
}

export function LocalPriorityConditions({ business = true }: { business?: boolean }) {
  const { presentialVisit, attendanceRates } = commercialConfig;
  return (
    <div className="mt-5 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
      <p>
        <strong className="text-foreground">Visita técnica:</strong>{" "}
        a partir de {presentialVisit.startingPriceLabel} por até {presentialVisit.startingTimeLabel},
        no horário normal ({attendanceRates.normal.windowLabel}). O valor remunera o tempo técnico,
        não garante a solução. Deslocamento e adicionais são informados antes da aprovação.{" "}
        <Link to="/precos-e-politicas" className="font-semibold text-accent underline underline-offset-2">
          Preços e condições
        </Link>
      </p>
      <p className="mt-3">
        Se já escreveu um relato, os botões desta página retomam essa descrição. Em problemas de
        Wi-Fi, informe se um ou vários aparelhos são afetados. Para um PC novo, diga se já possui
        as peças e se o uso será convencional ou gamer. Solicitar visita não confirma a modalidade.
      </p>
      {business && (
        <p className="mt-3">
          <strong className="text-foreground">Para empresas:</strong> informe quantos equipamentos
          foram afetados, o impacto na operação e a necessidade de atendimento. A modalidade e o
          escopo serão confirmados na triagem.
        </p>
      )}
    </div>
  );
}

/** Reuse the canonical composer action, including its current edits/reply.
 * A local CTA must not open a competing manual session over a pending report.
 * Never read the report beyond the presence check or build a new extraction. */
function resumeLocalReport(route: string): boolean {
  const composer = Array.from(document.querySelectorAll<HTMLElement>("[data-local-priority-entry]"))
    .find((element) => element.dataset.localPriorityRoute === route);
  const draft = composer?.querySelector<HTMLTextAreaElement>("textarea");
  if (!draft?.value.trim()) return false;
  const next = composer?.querySelector<HTMLButtonElement>('.oti-entry__footer button[data-wa-funnel="required"]');
  if (next && !next.disabled) {
    next.click();
  } else {
    // Analysis/handoff already running: do not start a second session.
    composer?.scrollIntoView?.({ block: "nearest" });
  }
  return true;
}

/** A real neutral fallback link before hydration and without JS. The existing
 * editorial-ready contract buffers taps until the canonical modal is ready. */
export const LocalPriorityCta = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & {
  entry: PortalEntryContext;
}>(({ entry, children, onClick, ...props }, ref) => {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <a
      {...props}
      {...portalCta(entry, CONTACT_FALLBACK_URL)}
      ref={ref}
      data-wa-editorial-ready={ready ? "1" : "0"}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (resumeLocalReport(entry.route)) return;
        window.dispatchEvent(new CustomEvent("wa-funnel:open", {
          detail: { location: entry.ctaLocation, message: entry.message },
        }));
      }}
    >
      {children}
    </a>
  );
});
LocalPriorityCta.displayName = "LocalPriorityCta";
