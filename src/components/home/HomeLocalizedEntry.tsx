import { useEffect, useId, useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { CURITIBA_BAIRROS_NOMES } from "@/lib/bairrosSelect";
import {
  ConversationalEntry,
  canonicalEntryAdapter,
  type ConversationalEntryProps,
} from "@/components/ConversationalEntry";
import {
  BRAZIL_UFS,
  confirmHomeLocality,
  createHomeLocalityAdapter,
  readHomeLocality,
  type ConfirmedHomeLocality,
  type HomeLocality,
} from "./homeLocality";

const CONTEXT = {
  surface: "home",
  route: "/",
  ctaLocation: "home_conversational_entry",
  message: "Quero iniciar a triagem técnica pela página inicial.",
} as const;
const SUGGESTIONS = [
  { label: "Notebook não liga", text: "Meu notebook não liga." },
  { label: "Computador lento", text: "Meu computador está muito lento." },
  { label: "Impressora com erro", text: "Minha impressora apresenta erro." },
  {
    label: "Suporte para empresa",
    text: "Preciso de assistência técnica na minha empresa.",
  },
] as const;

type Props = Partial<
  Pick<
    ConversationalEntryProps,
    "title" | "placeholder" | "suggestions" | "fallbackHref" | "fallbackLabel"
  >
>;

export function HomeLocalizedEntry(props: Props = {}) {
  const id = useId();
  const [draft, setDraft] = useState<HomeLocality>({ city: "", uf: "" });
  const [confirmed, setConfirmed] = useState<ConfirmedHomeLocality | null>(
    null,
  );
  const confirmedRef = useRef<ConfirmedHomeLocality | null>(null);
  const requestVersion = useRef(0);
  const localityToggle = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<
    "idle" | "loading" | "suggested" | "unavailable" | "editing"
  >("idle");
  const [hydrated, setHydrated] = useState(false);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    setHydrated(true);
    return () => {
      requestVersion.current += 1;
    };
  }, []);
  const adapter = useMemo(
    () =>
      createHomeLocalityAdapter(
        canonicalEntryAdapter,
        () => confirmedRef.current,
      ),
    [],
  );

  function changeDraft(next: HomeLocality) {
    requestVersion.current += 1;
    // A previous confirmation must not survive an edit.
    confirmedRef.current = null;
    setConfirmed(null);
    setDraft(next);
    setStatus("editing");
  }

  async function suggest() {
    // A failed or stale approximation must never erase an explicit choice.
    if (confirmedRef.current) return;
    const version = ++requestVersion.current;
    setExpanded(true);
    setStatus("loading");
    try {
      const { suggestHomeLocality } = await import("./homeLocality.functions");
      const value = readHomeLocality(await suggestHomeLocality());
      if (requestVersion.current !== version) return;
      if (value) {
        setDraft(value);
        setStatus("suggested");
      } else setStatus("unavailable");
    } catch {
      if (requestVersion.current === version) setStatus("unavailable");
    }
  }

  function confirm() {
    const validated = confirmHomeLocality(draft);
    if (!validated) return;
    requestVersion.current += 1;
    confirmedRef.current = validated;
    setConfirmed(validated);
    setStatus("idle");
    setExpanded(false);
    localityToggle.current?.focus();
  }

  const isCuritiba =
    confirmHomeLocality({ city: draft.city, uf: draft.uf })?.canonical?.city ===
    "Curitiba";

  return (
    <div className="oti-home-localized-entry space-y-3">
      <section
        aria-labelledby={id + "-location"}
        className="oti-home-locality rounded-xl border border-border bg-card p-3 text-card-foreground sm:p-4"
      >
        <h2
          id={id + "-location"}
          className="flex items-center gap-2 text-sm font-semibold"
        >
          <MapPin
            size={18}
            className="shrink-0 text-primary"
            aria-hidden="true"
          />{" "}
          Onde precisa de atendimento?
        </h2>
        <p className="oti-home-locality__hint mt-1 text-sm text-muted-foreground">
          Local opcional: informe a cidade ou solicite uma sugestão pela rede.
        </p>
        <div className="oti-home-locality__actions mt-1 flex flex-wrap items-center gap-x-4">
          {!confirmed && (
            <button
              type="button"
              disabled={!hydrated || status === "loading"}
              onClick={() => void suggest()}
              className="min-h-11 text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              {status === "loading" ? "Consultando…" : "Sugerir pela rede"}
            </button>
          )}
          <button
            ref={localityToggle}
            type="button"
            disabled={!hydrated}
            aria-expanded={expanded}
            aria-controls={id + "-fields"}
            onClick={() => setExpanded(!expanded)}
            className="min-h-11 text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {expanded
              ? "Ocultar campos"
              : confirmed
                ? "Alterar local"
                : "Informar local"}
          </button>
        </div>
        <div
          className="oti-home-locality__fields"
          id={id + "-fields"}
          hidden={!expanded}
        >
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <label
              htmlFor={id + "-city"}
              className="min-w-0 flex-[2_1_10rem] text-xs font-medium"
            >
              Cidade
              <input
                id={id + "-city"}
                value={draft.city}
                maxLength={80}
                autoComplete="off"
                disabled={!hydrated}
                onChange={(event) =>
                  changeDraft({
                    ...draft,
                    city: event.target.value,
                    neighborhood: undefined,
                  })
                }
                className="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label
              htmlFor={id + "-uf"}
              className="min-w-20 flex-1 text-xs font-medium"
            >
              UF
              <select
                id={id + "-uf"}
                value={draft.uf}
                disabled={!hydrated}
                onChange={(event) =>
                  changeDraft({
                    ...draft,
                    uf: event.target.value,
                    neighborhood: undefined,
                  })
                }
                className="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">UF</option>
                {BRAZIL_UFS.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              disabled={
                !hydrated || Boolean(confirmed) || !readHomeLocality(draft)
              }
              onClick={confirm}
              className="min-h-11 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              {confirmed ? "Confirmada" : "Confirmar local"}
            </button>
          </div>
          {isCuritiba && (
            <label
              htmlFor={id + "-neighborhood"}
              className="mt-2 block text-xs font-medium"
            >
              Bairro (opcional)
              <select
                id={id + "-neighborhood"}
                value={draft.neighborhood ?? ""}
                disabled={!hydrated}
                onChange={(event) =>
                  changeDraft({
                    ...draft,
                    neighborhood: event.target.value || undefined,
                  })
                }
                className="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Informar depois</option>
                {CURITIBA_BAIRROS_NOMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <p
          role="status"
          aria-live="polite"
          className="oti-home-locality__status text-sm text-muted-foreground"
        >
          {status === "suggested" &&
            "Sugestão aproximada. Confira cidade e UF antes de confirmar."}
          {status === "unavailable" &&
            "Não foi possível sugerir sua cidade. Informe manualmente ou continue sem preencher."}
          {confirmed?.coverage === "local" &&
            `${confirmed.canonical?.label ?? confirmed.value.city + ", " + confirmed.value.uf}: atendimento no endereço, inclusive urgente, mediante disponibilidade.`}
          {confirmed?.coverage === "manual" &&
            `${confirmed.value.city}, ${confirmed.value.uf}: podemos verificar atendimento no endereço por parceiro local. Informe a cidade e UF na triagem manual; a cobertura depende de confirmação.`}
        </p>
        {confirmed?.coverage === "local" && !confirmed.canonical && (
          <p className="mt-1 text-xs text-muted-foreground">
            Confirme os detalhes da localidade no funil.
          </p>
        )}
        <p className="oti-home-locality__privacy mt-1 text-xs text-muted-foreground">
          Vale o local confirmado aqui. Sem GPS; endereço só no atendimento, se
          necessário.
        </p>
      </section>
      <ConversationalEntry
        context={CONTEXT}
        adapter={adapter}
        suggestions={props.suggestions ?? SUGGESTIONS}
        title={props.title ?? "Descreva o que está acontecendo"}
        placeholder={
          props.placeholder ?? "Ex.: meu notebook liga, mas a tela fica preta."
        }
        fallbackHref={props.fallbackHref ?? "/contato"}
        fallbackLabel={props.fallbackLabel ?? "Outros canais de atendimento"}
      />
    </div>
  );
}

export default HomeLocalizedEntry;
