import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { brandConfig, commercialConfig } from "@/lib/config";
import { CAMINHOS_ENTRADA } from "@/lib/homeContextos";
import { HomeConversation } from "./HomeConversation";
import {
  confirmHomeLocality,
  readHomeLocality,
  type HomeLocality,
} from "./homeLocality";
import { resolverBusca, sugerir } from "@/lib/buscaInteligente";
import { readUtms } from "@/lib/utmCapture";
import { readAttribution } from "@/lib/attribution";
import { HOME_PHOTOGRAPHY } from "./homePhotography";
import "./hero-entry.css";

/**
 * Navegação interna não é lead: registramos apenas engajamento, sem tocar
 * em `generate_lead` nem nas conversões do Ads (isso é do funil WhatsApp).
 */
const safeTag = (value: unknown, max = 80) =>
  typeof value === "string" &&
  value.length <= max &&
  /^[a-zA-Z0-9_-]+$/.test(value) &&
  !/\d{8,}/.test(value)
    ? value
    : undefined;

function navigationContext(loc: string) {
  const utms = readUtms();
  const attribution = readAttribution();
  return {
    event_category: "engagement",
    click_location: loc,
    cta_location: loc,
    page_path: "/",
    app_version: safeTag(window.__APP_VERSION__) ?? "dev",
    attribution_channel: safeTag(attribution.channel),
    attribution_source: safeTag(attribution.source),
    utm_source: safeTag(utms.utm_source),
    utm_medium: safeTag(utms.utm_medium),
    utm_campaign: safeTag(utms.utm_campaign),
    utm_term: safeTag(utms.utm_term),
    utm_content: safeTag(utms.utm_content),
    // Ad click IDs are opaque tokens rather than phone/document identifiers.
    gclid:
      typeof utms.gclid === "string" &&
      /^[a-zA-Z0-9_-]{8,200}$/.test(utms.gclid) &&
      /[a-zA-Z]/.test(utms.gclid)
        ? utms.gclid
        : undefined,
  };
}

const trackNavigation = (loc: string) => {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "home_navegacao", navigationContext(loc));
};

/** Retain the historical GA4 search event, not a lead or an AI classification.
 * The old catalogue resolver supplies only closed intent/confidence dimensions
 * for continuity of navigation reports; no description leaves this callback. */
function trackAnalysis(event: FormEvent<HTMLDivElement>) {
  if (
    typeof window === "undefined" ||
    !window.gtag ||
    !(event.target instanceof HTMLFormElement)
  )
    return;
  const description = event.target.querySelector("textarea")?.value;
  if (!description?.trim()) return;
  const { intencaoId, confianca } = resolverBusca(description);
  window.gtag("event", "home_busca_sintoma", {
    ...navigationContext("hero_triagem_busca"),
    intencao: intencaoId ?? "sem_correspondencia",
    confianca,
  });
  trackNavigation("hero_triagem_busca");
}

export interface HeroTriagemProps {
  /** F3 can provide the local-first entry; F5 connects it without rebuilding the hero. */
  entrySlot?: ReactNode;
}

/** Home ativa: oferta, fotografia editorial e relato na ordem de leitura.
 * A fotografia é ilustrativa e licenciada; o único motor continua canônico. */
export const HeroTriagem = ({ entrySlot }: HeroTriagemProps = {}) => {
  const visit = commercialConfig.presentialVisit;
  const photo = HOME_PHOTOGRAPHY.hero;
  const [locality, setLocality] = useState<HomeLocality | null>(null);
  useEffect(() => {
    let active = true;
    // Do not delay first paint; coarse native edge metadata only, without GPS.
    const timer = window.setTimeout(async () => {
      try {
        const { suggestHomeLocality } =
          await import("./homeLocality.functions");
        const value = readHomeLocality(await suggestHomeLocality());
        if (active && value) setLocality(value);
      } catch {
        /* neutral regional fallback; never fabricate visitor location */
      }
    }, 700);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <section
      className="oti-home-premium oti-home-local-first border-b border-border"
      aria-label={`${brandConfig.brandName} — comece pelo problema`}
    >
      <div className="container mx-auto oti-home-premium__container">
        <div className="oti-home-entry__stage">
          <header className="oti-home-premium__intro">
            <p className="oti-home-premium__location">
              <MapPin size={16} aria-hidden="true" />
              {locality
                ? `Atendimento local · ${locality.city}, ${locality.uf} · aprox.`
                : "Curitiba e região · Parceiros no Brasil"}
            </p>
            <h1 className="font-heading font-bold tracking-tight">
              Assistência técnica de <span>informática</span>
            </h1>
            <p className="oti-home-premium__lead">
              Computadores, notebooks e redes. No seu endereço ou remoto.
            </p>
            <div className="oti-home-premium__offer">
              {locality &&
              confirmHomeLocality(locality)?.coverage !== "local" ? (
                <p className="oti-home-premium__lead">
                  Consulte a disponibilidade e os valores na sua região.
                </p>
              ) : (
                <p className="oti-home-premium__price">
                  <span>A partir de</span>
                  <strong>{visit.startingPriceLabel}</strong>
                  <span className="oti-home-premium__duration">
                    por até {visit.startingTimeLabel}
                  </span>
                </p>
              )}
            </div>
          </header>

          <div
            id="diagnostico-ia"
            className="oti-home-premium__entry scroll-mt-28"
            onSubmitCapture={trackAnalysis}
          >
            {entrySlot ?? <HomeConversation locality={locality} />}
          </div>
          <figure className="oti-home-premium__scene">
            <picture>
              {/* Recorte móvel correspondente à área pintada; tablets e
                  desktop mantêm o enquadramento de 16:9. */}
              <source
                media="(max-width: 719px)"
                srcSet={photo.mobileAvif}
                type="image/avif"
                width={640}
                height={264}
              />
              <source
                media="(max-width: 719px)"
                srcSet={photo.mobileCompact}
                type="image/webp"
                width={640}
                height={264}
              />
              <source
                media="(max-width: 1023px)"
                srcSet={photo.mobile}
                type="image/webp"
              />
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="eager"
                fetchPriority="high"
                decoding="sync"
              />
            </picture>
          </figure>
        </div>
      </div>
    </section>
  );
};

/** Keep existing catalogue links in the SSR, below the primary journey. */
export function HomeHeroDiscovery() {
  return (
    <div className="container mx-auto home-hero-discovery">
      <details className="oti-home-premium__discovery">
        <summary>
          Mais orientações técnicas <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <nav aria-label="Orientações de problemas no catálogo">
          <ul>
            {CAMINHOS_ENTRADA.filter((item) => item.id !== "servico").map(
              (item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={() => trackNavigation(`hero_caminho_${item.id}`)}
                  >
                    {item.titulo}
                  </a>
                </li>
              ),
            )}
            {sugerir("").map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={() => trackNavigation("hero_sintoma_chip")}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </details>
    </div>
  );
}

export default HeroTriagem;
