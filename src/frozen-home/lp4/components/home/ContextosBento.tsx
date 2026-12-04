import type { PointerEvent } from "react";

import { ArrowUpRight, HardDrive, Laptop, MonitorCog, Router, Building2 } from "lucide-react";

const VISUAIS = {
  computadores: { Icon: Laptop, foto: "/frozen-home/lp4/fotos/bancada-tecnica.jpg", alt: "Interior de computador desktop aberto durante manutenção" },
  sistemas: { Icon: MonitorCog, foto: "/frozen-home/lp4/fotos/estacao-trabalho-desktop.webp", alt: "Estação de trabalho com monitor e periféricos" },
  dados: { Icon: HardDrive, foto: "/frozen-home/lp4/fotos/infra-empresa.jpg", alt: "Sala de servidores com racks alinhados" },
  redes: { Icon: Router, foto: "/frozen-home/lp4/fotos/roteador-wifi.jpg", alt: "Roteador Wi-Fi doméstico com antenas" },
  empresas: { Icon: Building2, foto: "/frozen-home/lp4/fotos/rede-cabeamento.jpg", alt: "Computador e roteador com cabeamento de rede" },
} as const;

import { ALEM_DA_INFORMATICA, CONTEXTOS } from "@/frozen-home/lp4/homeContextos";
import { RedeETriagemSection } from "@/frozen-home/lp4/components/home/RedeETriagemSection";

const track = (loc: string) => {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "home_navegacao", {
    event_category: "engagement",
    click_location: loc,
    page_path: window.location.pathname,
  });
};

function illuminate(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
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
  for (const key of ["--spot-x", "--spot-y", "--tilt-x", "--tilt-y"]) event.currentTarget.style.removeProperty(key);
}

const PESO_CLASSES: Record<string, string> = {
  dominante: "md:col-span-4 md:row-span-2",
  medio: "md:col-span-2",
  compacto: "md:col-span-2",
};

/**
 * REDESIGN — navegação por CONTEXTO, em bento assimétrico.
 *
 * Informática ocupa o compartimento dominante; as demais verticais entram
 * numa faixa secundária, sem cards grandes, para não competir com o núcleo
 * da marca na primeira leitura.
 */
export const ContextosBento = () => (
  <>
  <section className="oti-cinematic-bento border-b border-border py-12 md:py-16" aria-labelledby="contextos-h2">
    <div className="container mx-auto">
      <header className="max-w-2xl">
        <h2
          id="contextos-h2"
          className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl"
        >
          Escolha pelo contexto, não pelo nome técnico
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Cada bloco reúne os problemas que costumam aparecer juntos. Você entra pelo que está
          vivendo e encontra o escopo, os limites e o prazo do serviço correspondente.
        </p>
      </header>

      <div className="mt-8 grid gap-4 md:auto-rows-[minmax(0,1fr)] md:grid-cols-6">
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
            className={`oti-bento-card group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 motion-surface hover:border-accent hover:shadow-[var(--shadow-lg)] active:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              PESO_CLASSES[c.peso] ?? "md:col-span-2"
            }`}
          >
            <div>
              <div className="oti-bento-media relative mb-5 h-28 overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 via-background to-accent/15 md:h-32">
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
                  <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,hsl(var(--accent)/0.13),transparent_58%)]" />
                )}
                <span className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-background/95 shadow-sm backdrop-blur-sm">
                  <Icon className="h-6 w-6 text-primary motion-safe:transition-transform motion-safe:duration-500 " aria-hidden="true" strokeWidth={1.7} />
                </span>
              </div>
              <span className="oti-bento-label font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-[hsl(var(--categoria))]">
                {c.rotulo}
              </span>
              <h3
                className={`mt-2 font-heading font-bold text-foreground ${
                  c.peso === "dominante" ? "text-2xl md:text-3xl" : "text-xl"
                }`}
              >
                {c.titulo}
              </h3>
              <p
                className={`mt-3 leading-relaxed text-muted-foreground ${
                  c.peso === "dominante" ? "text-base md:text-lg" : "text-sm"
                }`}
              >
                {c.descricao}
              </p>
            </div>
            <span className="oti-bento-cta mt-6 inline-flex items-center gap-2 font-heading text-sm font-bold text-accent">
              {c.cta}
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </a>
          );
        })}
      </div>

      <nav className="mt-6 flex flex-wrap gap-3" aria-label="Atalhos para serviços técnicos">
        {[
          ["Montagem e upgrade gamer", "/servicos/pc-gamer"],
          ["Reparo de notebooks", "/servicos/manutencao-de-notebook"],
          ["Formatação e otimização", "/servicos/formatacao"],
          ["Redes e suporte corporativo", "/servicos/suporte-tecnico-empresarial"],
          ["Recuperação de dados", "/servicos/recuperacao-de-dados"],
        ].map(([label, href]) => <a key={href} href={href} className="inline-flex min-h-11 items-center rounded-full border border-[#416471] px-4 text-sm font-semibold">{label}<ArrowUpRight size={15} className="ml-2" aria-hidden="true" /></a>)}
      </nav>
      <p className="mt-3 text-right text-xs text-muted-foreground">Fotografias reais licenciadas. <a href="/creditos-de-imagens" className="underline underline-offset-2 hover:text-foreground">Créditos das imagens</a>.</p>

      <div className="oti-bento-secondary mt-8 rounded-2xl border border-dashed border-border p-5">
        <h3 className="oti-bento-muted font-heading text-sm font-bold uppercase tracking-wider">
          Além da informática
        </h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {ALEM_DA_INFORMATICA.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => track("alem_da_informatica")}
                className="motion-surface inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-[13px] font-medium text-foreground hover:border-accent hover:bg-accent/5 hover:text-accent active:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
  <RedeETriagemSection />
  </>
);

export default ContextosBento;
