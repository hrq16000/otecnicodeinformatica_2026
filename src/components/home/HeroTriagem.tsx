import type { FormEvent } from "react";
import {
  ArrowRight,
  Building2,
  MapPin,
  MessagesSquare,
  ScanSearch,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";
import { brandConfig, commercialConfig } from "@/lib/config";
import { CAMINHOS_ENTRADA } from "@/lib/homeContextos";
import {
  ConversationalEntry,
  canonicalEntryAdapter,
} from "@/components/ConversationalEntry";
import { resolverBusca, sugerir } from "@/lib/buscaInteligente";
import { readUtms } from "@/lib/utmCapture";
import { readAttribution } from "@/lib/attribution";
import "./hero-entry.css";
import { EliteContact } from "./HomeEliteSections";
import { CinematicCore } from "@/components/cinematic/CinematicCore";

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

const track = (loc: string) => {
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
  track("hero_triagem_busca");
}

/** Ícones vetoriais decorativos para os quatro caminhos de entrada da Home. */
const ICONES_CAMINHO = {
  problema: ScanSearch,
  servico: Wrench,
  empresa: Building2,
  profissional: MessagesSquare,
} as const;

/** Home ativa: a entrada conversacional é a ação principal; a cena técnica
 * e a navegação secundária não competem com a triagem. */
export const HeroTriagem = () => {
  return (
    <section
      className="oti-home-premium relative border-b border-border bg-background"
      aria-label={`${brandConfig.brandName} — comece pelo problema`}
    >
      <div className="container mx-auto oti-home-premium__container">
        <div className="oti-home-entry__stage">
          <header className="oti-home-premium__intro">
            <p className="oti-home-premium__location">
              <MapPin size={16} aria-hidden="true" />
              {siteConfig.primaryCity} e Região Metropolitana
            </p>
            <h1 className="font-heading font-bold tracking-tight">
              Não condene seu equipamento <span>antes de um diagnóstico.</span>
            </h1>
            <p className="oti-home-premium__lead">
              Assistência técnica de informática em Curitiba: MacBooks,
              notebooks, desktops gamer, redes e eletrônica, conforme a
              viabilidade do reparo. Atendimento no endereço, remoto e coleta
              sob agenda.
            </p>
            <div className="oti-home-premium__offer">
              <p className="oti-home-premium__price">
                Atendimento a partir de{" "}
                <strong>
                  {commercialConfig.presentialVisit.startingPriceLabel}
                </strong>{" "}
                por até {commercialConfig.presentialVisit.startingTimeLabel}
              </p>
              <p className="oti-home-premium__conditions">
                Cobertura conforme modalidade e disponibilidade. Valor final
                conforme equipamento, urgência, deslocamento, complexidade,
                peças e condição real.{" "}
                <a href="/precos-e-politicas">Preços e condições</a>.
              </p>
            </div>
            <ul
              className="elite-hero-badges"
              aria-label="Equipamentos e especialidades"
            >
              <li>MacBook e iMac</li>
              <li>Dell e Alienware</li>
              <li>Notebooks gamer</li>
              <li>Diagnóstico eletrônico</li>
            </ul>
            <EliteContact
              location="home_hero_atendimento"
              message="Olá! Quero solicitar atendimento pela página inicial."
              label="Solicitar atendimento"
            />
          </header>

          <div
            id="diagnostico-ia"
            className="oti-home-premium__entry scroll-mt-28"
            onSubmitCapture={trackAnalysis}
          >
            <ConversationalEntry
              context={ENTRY_CONTEXT}
              suggestions={ENTRY_SUGGESTIONS}
              adapter={canonicalEntryAdapter}
              title="Conte o que o computador está fazendo"
              fallbackHref="/contato"
              fallbackLabel="Outros canais de atendimento"
            />
          </div>

          {/* Uma única cena, secundária ao H1/triagem: não disputar a primeira pintura com texto e estilos. */}
          <figure className="oti-home-premium__scene">
            <picture>
              <source
                media="(min-width: 1024px)"
                srcSet="/fotos/estacao-trabalho-desktop.webp"
                type="image/webp"
              />
              <source
                srcSet="/fotos/bancada-tecnica-mobile.webp"
                type="image/webp"
              />
              <img
                src="/fotos/bancada-tecnica.jpg"
                alt="Exemplo de ambiente de diagnóstico e manutenção de computadores"
                width={1024}
                height={735}
                loading="lazy"
                fetchPriority="low"
                decoding="async"
              />
            </picture>
            <CinematicCore />
            <figcaption className="oti-home-premium__caption">
              <strong>Diagnóstico técnico começa pela causa.</strong>
              <a href="/creditos-de-imagens">Créditos das imagens</a>
            </figcaption>
          </figure>
        </div>

        <nav
          className="oti-home-premium__shortcuts"
          aria-label="Por onde você quer começar"
        >
          {CAMINHOS_ENTRADA.map((c) => {
            const Icon =
              ICONES_CAMINHO[c.id as keyof typeof ICONES_CAMINHO] ?? Wrench;
            return (
              <a
                key={c.id}
                href={c.href}
                onClick={() => track(`hero_caminho_${c.id}`)}
                className="oti-home-premium__shortcut"
              >
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                <h2>{c.titulo}</h2>
                <ArrowRight
                  className="oti-home-premium__arrow"
                  size={16}
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </nav>
        <nav
          className="oti-home-premium__catalog"
          aria-label="Orientações de problemas no catálogo"
        >
          <p>Explore orientações:</p>
          <ul>
            {sugerir("").map((item) => (
              <li key={item.id}>
                <a href={item.href} onClick={() => track("hero_sintoma_chip")}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
};

export default HeroTriagem;
