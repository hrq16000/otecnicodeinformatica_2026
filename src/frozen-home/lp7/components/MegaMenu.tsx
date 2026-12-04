import { useEffect, useRef, useState } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
export type MegaLink = { label: string; href: string; hint?: string };
export type MegaGrupo = {
  id: string;
  label: string;
  icon?: LucideIcon;
  href?: string;
  colunas?: { titulo: string; links: MegaLink[] }[];
  destaque?: { titulo: string; texto: string; cta: string; href: string };
};

/** Navegação desktop progressiva: links nativos e painéis sem armadilha de foco. */
export const MegaMenu = ({ grupos }: { grupos: MegaGrupo[] }) => {
  const [aberto, setAberto] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const fecharTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelarFechamento = () => {
    if (fecharTimer.current) clearTimeout(fecharTimer.current);
    fecharTimer.current = null;
  };
  const fechar = () => {
    cancelarFechamento();
    setAberto(null);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setAberto((atual) => {
        if (atual) triggerRefs.current[atual]?.focus();
        return null;
      });
    };
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setAberto(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      cancelarFechamento();
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  return (
    <nav
      ref={wrapRef}
      aria-label="Navegação principal"
      className="relative hidden items-center gap-0.5 text-sm font-semibold lg:flex"
      onMouseEnter={cancelarFechamento}
      onMouseLeave={() => {
        cancelarFechamento();
        fecharTimer.current = setTimeout(() => setAberto(null), 140);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          fechar();
      }}
    >
      {grupos.map((g) => {
        const temPainel = Boolean(g.colunas?.length);
        const ativo = aberto === g.id;
        if (!temPainel) {
          return (
            <a
              key={g.id}
              href={g.href}
              onFocus={fechar}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-foreground/85 transition-colors duration-150 hover:bg-accent/10 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
            >
              {g.icon && (
                <g.icon className="h-4 w-4 text-accent" aria-hidden="true" />
              )}
              {g.label}
            </a>
          );
        }
        return (
          <div key={g.id}>
            <button
              ref={(node) => {
                triggerRefs.current[g.id] = node;
              }}
              type="button"
              aria-expanded={ativo}
              aria-controls={`oti-mega-${g.id}`}
              onClick={() => {
                cancelarFechamento();
                setAberto(ativo ? null : g.id);
              }}
              onMouseEnter={() => {
                if (aberto) setAberto(g.id);
              }}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none ${ativo ? "bg-accent/10 text-accent" : "text-foreground/85 hover:bg-accent/10 hover:text-accent"}`}
            >
              {g.icon && (
                <g.icon className="h-4 w-4 text-accent" aria-hidden="true" />
              )}
              {g.label}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none ${ativo ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {ativo && (
              <div
                id={`oti-mega-${g.id}`}
                role="region"
                aria-label={g.label}
                className="absolute left-1/2 top-full z-50 w-[min(86vw,820px)] -translate-x-1/2 pt-2"
              >
                <div className="grid max-h-[min(75dvh,600px)] grid-cols-[repeat(auto-fit,minmax(155px,1fr))] gap-5 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-background p-5 shadow-[var(--shadow-xl)]">
                  {g.colunas?.map((col) => (
                    <section key={col.titulo}>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {col.titulo}
                      </h2>
                      <ul className="mt-2 space-y-0.5">
                        {col.links.map((l) => (
                          <li key={l.href}>
                            <a
                              href={l.href}
                              onClick={fechar}
                              className="block rounded-lg px-2 py-2 text-sm font-medium text-foreground/85 transition-colors duration-150 hover:bg-accent/10 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
                            >
                              {l.label}
                              {l.hint && (
                                <span className="block text-xs font-normal text-muted-foreground">
                                  {l.hint}
                                </span>
                              )}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                  {g.destaque && (
                    <aside className="rounded-xl border border-border bg-card p-4">
                      <p className="text-sm font-bold text-foreground">
                        {g.destaque.titulo}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        {g.destaque.texto}
                      </p>
                      <a
                        href={g.destaque.href}
                        onClick={fechar}
                        className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-xs font-bold text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                      >
                        {g.destaque.cta}
                      </a>
                    </aside>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default MegaMenu;
