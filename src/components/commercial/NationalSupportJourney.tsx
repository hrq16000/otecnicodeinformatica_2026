import { useEffect, useId, useState } from "react";
import {
  BRAZIL_UFS,
  NATIONAL_COVERAGE_MESSAGES,
  NATIONAL_SHORTCUTS,
  NATIONAL_SUPPORT_PATH,
  nationalCoverage,
  nationalCtaLocation,
  nationalLocality,
  openNationalSupport,
  subscribeNationalLocality,
  type NationalLocationDraft,
  type NationalShortcut,
  type NationalSupportIntent,
} from "@/lib/funnel/nationalSupport";

type JourneyProps = {
  value: NationalLocationDraft;
  onChange: (value: NationalLocationDraft) => void;
  className?: string;
};

const controlClass =
  "min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const actionClass =
  "min-h-11 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60";

/** Controlled so F2 can position both pieces independently with the same draft.
 * No city is selected or inferred by default. All consultation is conditional. */
export function NationalCoverageLookup({
  value,
  onChange,
  className,
}: JourneyProps) {
  const id = useId();
  const locality = nationalLocality(value);
  const [blocked, setBlocked] = useState(false);
  const open = () => setBlocked(!openNationalSupport({ locality }));
  return (
    <div className={className} data-national-coverage>
      <fieldset className="space-y-3">
        <legend className="text-base font-semibold">
          Onde você precisa de atendimento?
        </legend>
        <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-2">
          <div>
            <label htmlFor={id + "-city"} className="block text-sm font-medium">
              Cidade
            </label>
            <input
              id={id + "-city"}
              className={controlClass}
              value={value.city}
              maxLength={80}
              autoComplete="address-level2"
              placeholder="Digite a cidade"
              onChange={(e) => {
                setBlocked(false);
                onChange({ ...value, city: e.target.value });
              }}
            />
          </div>
          <div>
            <label htmlFor={id + "-uf"} className="block text-sm font-medium">
              UF
            </label>
            <select
              id={id + "-uf"}
              className={controlClass}
              value={value.uf}
              autoComplete="address-level1"
              onChange={(e) => {
                setBlocked(false);
                onChange({ ...value, uf: e.target.value });
              }}
            >
              <option value="">UF</option>
              {BRAZIL_UFS.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-sm text-muted-foreground" role="status">
          {locality
            ? NATIONAL_COVERAGE_MESSAGES[nationalCoverage(locality)]
            : "Informe a cidade e a UF do atendimento. A consulta de disponibilidade ocorre depois da triagem."}
        </p>
        <button
          type="button"
          disabled={!locality}
          className={actionClass}
          data-cta-location={nationalCtaLocation()}
          data-wa-funnel="required"
          data-ai-entry-surface="campaign"
          data-ai-entry-route={NATIONAL_SUPPORT_PATH}
          data-ai-entry-intent="coverage"
          data-wa-message={`Consulta de cobertura (${NATIONAL_SUPPORT_PATH}). Confirmar disponibilidade na cidade e UF informadas, após triagem.`}
          onClick={open}
        >
          Consultar atendimento
        </button>
      </fieldset>
      {blocked && (
        <p role="alert" className="mt-2 text-sm">
          Não foi possível iniciar a triagem. Feche o atendimento aberto e tente
          novamente.
        </p>
      )}
    </div>
  );
}

export function NationalServiceShortcuts({
  locality: draft,
  className,
}: {
  locality: NationalLocationDraft;
  className?: string;
}) {
  const [blocked, setBlocked] = useState(false);
  const locality = nationalLocality(draft);
  const partial = Boolean(draft.city.trim() || draft.uf) && !locality;
  function open(shortcut: NationalShortcut) {
    const intent: NationalSupportIntent = { shortcut, locality };
    setBlocked(!openNationalSupport(intent));
  }
  return (
    <div className={className} data-national-shortcuts>
      <p className="text-base font-semibold">Qual assunto precisa de ajuda?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {NATIONAL_SHORTCUTS.map(({ id, label }) => (
          <button
            type="button"
            key={id}
            disabled={partial}
            className={actionClass}
            data-cta-location={nationalCtaLocation(id)}
            data-wa-funnel="required"
            data-ai-entry-surface="campaign"
            data-ai-entry-route={NATIONAL_SUPPORT_PATH}
            data-ai-entry-intent="triage"
            data-wa-message={`Triagem nacional: ${label} (${NATIONAL_SUPPORT_PATH}). Confirmar sintoma, modalidade e disponibilidade.`}
            onClick={() => open(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {partial && (
        <p className="mt-2 text-sm text-muted-foreground">
          Complete cidade e UF para aproveitar a localidade informada.
        </p>
      )}
      {blocked && (
        <p role="alert" className="mt-2 text-sm">
          Não foi possível iniciar a triagem. Feche o atendimento aberto e tente
          novamente.
        </p>
      )}
    </div>
  );
}

/** Use this shared draft when placing the lookup and shortcuts separately. */
export function useNationalSupportLocation() {
  const [locality, setLocality] = useState<NationalLocationDraft>({
    city: "",
    uf: "",
  });
  useEffect(
    () =>
      subscribeNationalLocality((location) => {
        setLocality(
          location
            ? { city: location.city, uf: location.uf }
            : { city: "", uf: "" },
        );
      }),
    [],
  );
  return [locality, setLocality] as const;
}

/** Optional composed entry. No layout/page ownership or new funnel. */
export function NationalSupportJourney({ className }: { className?: string }) {
  const [locality, setLocality] = useNationalSupportLocation();
  return (
    <div className={className}>
      <NationalCoverageLookup value={locality} onChange={setLocality} />
      <NationalServiceShortcuts locality={locality} className="mt-6" />
    </div>
  );
}
