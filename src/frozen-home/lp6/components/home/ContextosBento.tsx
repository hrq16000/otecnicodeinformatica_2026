import type { PointerEvent } from "react";
import {
  ArrowUpRight,
  HardDrive,
  Laptop,
  MonitorCog,
  Router,
  Building2,
} from "lucide-react";

const VISUAIS = {
  computadores: {
    Icon: Laptop,
    foto: "/frozen-home/lp6/fotos/bancada-tecnica.jpg",
    alt: "Interior de computador desktop aberto durante manutenção",
  },
  sistemas: {
    Icon: MonitorCog,
    foto: "/frozen-home/lp6/fotos/estacao-trabalho-desktop.webp",
    alt: "Estação de trabalho com monitor e periféricos",
  },
  dados: {
    Icon: HardDrive,
    foto: "/frozen-home/lp6/fotos/infra-empresa.jpg",
    alt: "Sala de servidores com racks alinhados",
  },
  redes: {
    Icon: Router,
    foto: "/frozen-home/lp6/fotos/roteador-wifi.jpg",
    alt: "Roteador Wi-Fi doméstico com antenas",
  },
  empresas: {
    Icon: Building2,
    foto: "/frozen-home/lp6/fotos/rede-cabeamento.jpg",
    alt: "Computador e roteador com cabeamento de rede",
  },
} as const;

import {
  ALEM_DA_INFORMATICA,
  CONTEXTOS,
} from "@/frozen-home/lp6/homeContextos";

const track = (loc: string) => {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "home_navegacao", {
    event_category: "engagement",
    click_location: loc,
    page_path: window.location.pathname,
  });
};

function illuminate(event: PointerEvent<HTMLAnchorElement>) {
  if (
    event.pointerType !== "mouse" ||
    !window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    ).matches
  )
    return;
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  card.style.setProperty("--spot-x", `${x * 100}%`);
  card.style.setProperty("--spot-y", `${y * 100}%`);
  card.style.setProperty("--tilt-x", `${(0.5 - y) * 5}deg`);
  card.style.setProperty("--tilt-y", `${(x - 0.5) * 5}deg`);
}
function resetLight(event: PointerEvent<HTMLAnchorElement>) {
  for (const key of ["--spot-x", "--spot-y", "--tilt-x", "--tilt-y"])
    event.currentTarget.style.removeProperty(key);
}

const PESO_CLASSES: Record<string, string> = {
  dominante: "sm:col-span-2 lg:col-span-4",
  medio: "",
  compacto: "",
};

/**
 * REDESIGN — navegação por CONTEXTO, em bento assimétrico.
 *
 * Informática ocupa o compartimento dominante; as demais verticais entram
 * numa faixa secundária, sem cards grandes, para não competir com o núcleo
 * da marca na primeira leitura.
 */
export const ContextosBento = () => (
  <section
    className="oti-cinematic-bento border-b border-border py-8 md:py-12"
    aria-labelledby="contextos-h2"
  >
    <div className="container mx-auto">
      <header className="max-w-2xl">
        <h2
          id="contextos-h2"
          className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl"
        >
          Escolha pelo contexto, não pelo nome técnico
        </h2>
        <p className="mt-2 text-sm leading-relaxed md:text-base text-muted-foreground">
          Cada bloco reúne os problemas que costumam aparecer juntos. Você entra
          pelo que está vivendo e encontra o escopo, os limites e o prazo do
          serviço correspondente.
        </p>
      </header>

      <div className="mt-5 grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CONTEXTOS.map((c) => {
          const visual = VISUAIS[c.id as keyof typeof VISUAIS];
          const Icon = visual?.Icon ?? Laptop;
          return (
            <a
              key={c.id}
              href={c.href}
              onClick={() => track(`contexto_${c.id}`)}
              onPointerMove={illuminate}
              onPointerLeave={resetLight}
              className={`oti-bento-card group flex min-w-0 flex-col rounded-xl border border-border bg-card p-4 motion-surface hover:border-accent hover:shadow-[var(--shadow-lg)] active:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                PESO_CLASSES[c.peso] ?? ""
              }`}
            >
              <div
                className={
                  c.peso === "dominante"
                    ? "grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
                    : "grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-3 sm:block"
                }
              >
                <div
                  className={`oti-bento-media relative overflow-hidden rounded-lg bg-gradient-to-br from-primary/10 via-background to-accent/15 ${
                    c.peso === "dominante"
                      ? "aspect-[16/7] lg:aspect-[16/6]"
                      : "aspect-square sm:mb-3 sm:aspect-[16/7]"
                  }`}
                >
                  {visual?.foto ? (
                    <img
                      src={visual.foto}
                      alt={visual.alt}
                      width={640}
                      height={256}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out "
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,hsl(var(--accent)/0.13),transparent_58%)]"
                    />
                  )}
                  <span className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-lg border border-border/70 bg-background/95 shadow-sm backdrop-blur-sm">
                    <Icon
                      className="size-5 text-primary motion-safe:transition-transform motion-safe:duration-500 "
                      aria-hidden="true"
                      strokeWidth={1.7}
                    />
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="oti-bento-label font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-[hsl(var(--categoria))]">
                    {c.rotulo}
                  </span>
                  <h3
                    className={`mt-1 font-heading font-bold text-foreground ${
                      c.peso === "dominante" ? "text-xl md:text-2xl" : "text-lg"
                    }`}
                  >
                    {c.titulo}
                  </h3>
                  <p
                    className={`mt-1.5 leading-relaxed text-muted-foreground ${
                      c.peso === "dominante"
                        ? "text-sm md:text-base"
                        : "text-sm"
                    }`}
                  >
                    {c.descricao}
                  </p>
                  <span className="oti-bento-cta mt-3 inline-flex items-center gap-2 font-heading text-sm font-bold text-accent">
                    {c.cta}
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      <nav
        className="mt-3 flex flex-wrap gap-x-4 gap-y-1"
        aria-label="Atalho para montagem gamer"
      >
        <a
          href="/servicos/pc-gamer"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4"
        >
          Montagem e upgrade gamer <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </nav>
      <p className="mt-1 text-xs text-muted-foreground">
        Fotografias reais licenciadas.{" "}
        <a
          href="/creditos-de-imagens"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Créditos das imagens
        </a>
        .
      </p>

      <div className="oti-bento-secondary mt-4 border-t border-border pt-4">
        <h3 className="oti-bento-muted font-heading text-sm font-bold uppercase tracking-wider">
          Além da informática
        </h3>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {ALEM_DA_INFORMATICA.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => track("alem_da_informatica")}
                className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-foreground hover:border-accent hover:bg-accent/5 hover:text-accent active:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default ContextosBento;
