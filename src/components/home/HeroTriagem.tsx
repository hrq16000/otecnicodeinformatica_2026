import type { FormEvent, ReactNode } from "react";
import { ArrowRight, ChevronDown, MapPin } from "lucide-react";
import { whatsappLink } from "@/lib/siteConfig";
import { brandConfig, commercialConfig } from "@/lib/config";
import { CAMINHOS_ENTRADA } from "@/lib/homeContextos";
import {
  ConversationalEntry,
  canonicalEntryAdapter,
} from "@/components/ConversationalEntry";
import { resolverBusca, sugerir } from "@/lib/buscaInteligente";
import { readUtms } from "@/lib/utmCapture";
import { readAttribution } from "@/lib/attribution";
import { HOME_PHOTOGRAPHY } from "./homePhotography";
import "./hero-entry.css";

const ENTRY_CONTEXT = {
  surface: "home",
  route: "/",
  ctaLocation: "home_conversational_entry",
  message: "Quero iniciar a triagem técnica pela página inicial.",
} as const;
const ENTRY_SUGGESTIONS = [
  { label: "Não liga", text: "Meu computador não liga." },
  { label: "Muito lento", text: "Meu computador está muito lento." },
  { label: "Tela preta", text: "Meu notebook liga, mas a tela fica preta." },
  { label: "Wi-Fi instável", text: "O Wi-Fi fica caindo durante o uso." },
] as const;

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

const HERO_CTA = {
  location: "home_hero_atendimento",
  message:
    "Olá! Quero solicitar atendimento de informática pela página inicial.",
} as const;

export interface HeroTriagemProps {
  /** F3 can provide the local-first entry; F5 connects it without rebuilding the hero. */
  entrySlot?: ReactNode;
}

/** Home ativa: oferta, fotografia editorial e relato na ordem de leitura.
 * A fotografia é ilustrativa e licenciada; o único motor continua canônico. */
export const HeroTriagem = ({ entrySlot }: HeroTriagemProps = {}) => {
  const visit = commercialConfig.presentialVisit;
  const photo = HOME_PHOTOGRAPHY.hero;
  return (
    <section
      className="oti-home-premium oti-home-local-first border-b border-border"
      aria-label={`${brandConfig.brandName} — comece pelo problema`}
    >
      <div className="container mx-auto oti-home-premium__container">
        <div className="oti-home-entry__stage">
          <header className="oti-home-premium__intro">
            <p className="oti-home-premium__location">
              <MapPin size={16} aria-hidden="true" /> Curitiba e região ·
              Parceiros em todo o Brasil, conforme disponibilidade
            </p>
            <h1 className="font-heading font-bold tracking-tight">
              Assistência técnica de <span>informática</span>
            </h1>
            <p className="oti-home-premium__lead">
              Computadores, notebooks e redes para pessoas e empresas. No seu
              endereço ou remoto.
            </p>
            <div className="oti-home-premium__offer">
              <p className="oti-home-premium__price">
                <span>A partir de</span>
                <strong>{visit.startingPriceLabel}</strong>
                <span className="oti-home-premium__duration">
                  por até {visit.startingTimeLabel}
                </span>
              </p>
              <p className="oti-home-premium__conditions">
                Atendimento em horário normal. Valor final conforme equipamento,
                urgência, deslocamento, complexidade, peças e condição real.{" "}
                <a href="/precos-e-politicas">Preços e condições</a>.
              </p>
            </div>
            <div className="oti-home-premium__actions">
              <a
                className="oti-home-premium__cta"
                href={whatsappLink(HERO_CTA.message)}
                target="_blank"
                rel="noopener noreferrer"
                data-cta-location={HERO_CTA.location}
                data-wa-funnel="required"
                data-wa-source="whatsapp_cta"
                data-wa-message={HERO_CTA.message}
                onClick={() => trackNavigation(HERO_CTA.location)}
              >
                Solicitar atendimento{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a
                className="oti-home-premium__secondary"
                href="/servicos"
                onClick={() => trackNavigation("hero_caminho_servico")}
              >
                Ver serviços <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </header>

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
            <figcaption className="oti-home-premium__caption">
              Foto ilustrativa ·{" "}
              <a href={photo.source} target="_blank" rel="noopener noreferrer">
                {photo.author}
              </a>{" "}
              ·{" "}
              <a
                href={photo.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Licença
              </a>{" "}
              · <a href="/creditos-de-imagens">Créditos</a>
            </figcaption>
          </figure>

          <div
            id="diagnostico-ia"
            className="oti-home-premium__entry scroll-mt-28"
            onSubmitCapture={trackAnalysis}
          >
            {entrySlot ?? (
              <ConversationalEntry
                context={ENTRY_CONTEXT}
                suggestions={ENTRY_SUGGESTIONS}
                adapter={canonicalEntryAdapter}
                title="Conte o que o computador está fazendo"
                fallbackHref="/contato"
                fallbackLabel="Outros canais de atendimento"
              />
            )}
          </div>
        </div>

        {/* One native disclosure instead of repeated cards/chips. Keep the
            historical destinations and analytics in the SSR, even without JS. */}
        <details className="oti-home-premium__discovery">
          <summary>
            Mais orientações técnicas{" "}
            <ChevronDown size={16} aria-hidden="true" />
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
    </section>
  );
};

export default HeroTriagem;
