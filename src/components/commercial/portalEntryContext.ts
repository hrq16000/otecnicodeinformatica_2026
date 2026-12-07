/**
 * F3: public view context for the commercial templates, not an AI engine.
 * All values originate in static page/catalog data. Never pass visitor text,
 * addresses, session data, current search/hash or confirmed answers here.
 */
import { whatsappLink } from "@/lib/siteConfig";

export type PortalSurface = "campaign" | "services" | "business" | "service" | "city" | "neighborhood" | "problem" | "hub";
export type PortalIntent = "triage" | "remote" | "onsite" | "coverage" | "urgent" | "business";
export type PortalArea = {
  city: string;
  uf: "PR";
  neighborhood?: string;
};
export type PortalEntryContext = {
  surface: PortalSurface;
  route: string;
  ctaLocation: string;
  title: string;
  intent: PortalIntent;
  serviceSlug?: string;
  audienceHint?: "business";
  /** Area advertised by the page: never an assertion about the visitor. */
  suggestedArea?: PortalArea;
  /** Regional advertising scope, not a municipality or an address. */
  coverage?: string;
  campaignAction?: "hero" | "remoto" | "presencial" | "cobertura" | "final";
  examples: readonly string[];
  /** Static, public context for the canonical fallback CTA. */
  message: string;
};

type EntryInput = Omit<PortalEntryContext, "message" | "examples"> & {
  examples?: readonly string[];
  intentLabel?: string;
};

const INTENT_LABELS: Record<PortalIntent, string> = {
  triage: "descrever o problema e avaliar o atendimento adequado",
  remote: "consultar suporte remoto",
  onsite: "consultar visita técnica presencial no endereço",
  coverage: "consultar cobertura e deslocamento para a cidade ou bairro do atendimento",
  urgent: "informar uma necessidade urgente e verificar disponibilidade",
  business: "avaliar o impacto na operação da empresa",
};

const EXAMPLES: Record<PortalSurface, readonly string[]> = {
  campaign: ["Meu notebook está lento", "O computador não liga", "Preciso de ajuda com o Wi-Fi"],
  services: ["O computador está travando", "Preciso recuperar arquivos", "Quero instalar um SSD"],
  business: ["Uma estação deixou de funcionar", "A rede do escritório está instável", "Precisamos organizar o backup"],
  service: ["O equipamento começou a falhar", "Quero explicar os sintomas antes do atendimento"],
  city: ["Meu notebook liga, mas está sem imagem", "Preciso verificar se há atendimento na minha região"],
  neighborhood: ["O computador está reiniciando sozinho", "Preciso de orientação sobre a modalidade adequada"],
  problem: ["O sintoma começou hoje", "O problema acontece de forma intermitente"],
  hub: ["Preciso de ajuda para identificar o problema", "Quero saber qual serviço se aplica ao meu caso"],
};

export function createPortalEntry(input: EntryInput): PortalEntryContext {
  const { intentLabel, examples = EXAMPLES[input.surface], ...context } = input;
  const area = context.suggestedArea;
  const scope = area
    ? `Área anunciada: ${[area.neighborhood, area.city, area.uf].filter(Boolean).join(", ")} (sugestão da página; confirmar o local do atendimento).`
    : "";
  const audience = context.audienceHint === "business"
    ? "Contexto de operação empresarial."
    : "";
  const message = [
    `Contexto: ${context.title} (${context.route}).`,
    `Intenção inicial: ${intentLabel ?? INTENT_LABELS[context.intent]}. A triagem confirma compatibilidade, modalidade, cobertura e disponibilidade; esta intenção não substitui suas respostas.`,
    scope,
    audience,
  ].filter(Boolean).join("\n");
  return { ...context, examples, message };
}

/** Attributes on real anchors, including the pre-hydration root capture contract. */
export function portalCta(entry: PortalEntryContext, href = whatsappLink(entry.message)) {
  return {
    href,
    "data-cta-location": entry.ctaLocation,
    "data-wa-funnel": "required" as const,
    "data-wa-message": entry.message,
    "data-ai-entry-surface": entry.surface,
    "data-ai-entry-route": entry.route,
    "data-ai-entry-intent": entry.intent,
    "data-ai-entry-campaign-action": entry.campaignAction,
    "data-ai-entry-coverage": entry.coverage,
    "data-ai-entry-service": entry.serviceSlug,
    "data-ai-entry-audience": entry.audienceHint,
    "data-ai-entry-city": entry.suggestedArea?.city,
    "data-ai-entry-uf": entry.suggestedArea?.uf,
    "data-ai-entry-neighborhood": entry.suggestedArea?.neighborhood,
    "data-ai-entry-area-source": entry.suggestedArea ? "route_suggestion" as const : undefined,
  };
}

/** Five distinct campaign intentions; none sets a confirmed modality or city. */
export const CURITIBA_ACTIONS = {
  hero: { intent: "triage", label: "entender o problema e avaliar a modalidade adequada" },
  remoto: { intent: "remote", label: "consultar suporte remoto" },
  presencial: { intent: "onsite", label: "consultar visita técnica presencial no endereço" },
  cobertura: { intent: "coverage", label: "consultar cobertura e deslocamento para minha cidade ou bairro" },
  final: { intent: "triage", label: "iniciar a triagem e confirmar a modalidade adequada" },
} as const satisfies Record<string, { intent: PortalIntent; label: string }>;

export function curitibaEntry(action: keyof typeof CURITIBA_ACTIONS): PortalEntryContext {
  const { intent, label } = CURITIBA_ACTIONS[action];
  return createPortalEntry({
    surface: "campaign",
    route: "/oferta-suporte-curitiba",
    ctaLocation: `oferta_suporte_curitiba_${action}`,
    title: "Oferta de suporte de informática em Curitiba e Região Metropolitana",
    coverage: "Curitiba e Região Metropolitana",
    campaignAction: action,
    intent,
    intentLabel: label,
  });
}

/** National campaign advertises local visits without assuming the visitor's city or confirmed modality. */
export function brasilEntry(
  action: keyof typeof CURITIBA_ACTIONS,
): PortalEntryContext {
  const { intent, label } = CURITIBA_ACTIONS[action];
  return createPortalEntry({
    surface: "campaign",
    route: "/oferta-suporte-brasil",
    ctaLocation: `oferta_suporte_brasil_${action}`,
    title: "Oferta nacional de suporte de informática com técnico local",
    coverage: "Brasil — técnico local conforme disponibilidade",
    campaignAction: action,
    intent: action === "hero" || action === "final" ? "onsite" : intent,
    intentLabel:
      action === "hero" || action === "final"
        ? "consultar visita técnica no meu endereço e disponibilidade de profissional local"
        : label,
  });
}

/** PageHero is also used on legal/informational routes. Do not add commercial entry there. */
export function isCommercialHeroRoute(path: string): boolean {
  return /^\/(?:arrumar-pc(?:\/[a-z0-9-]+)?|tecnico-informatica-[a-z0-9-]+|atendimento-domicilio|conserto-(?:tv|som|videogame|celular)(?:-curitiba|\/[a-z0-9-]+)?)\/?$/.test(path);
}
