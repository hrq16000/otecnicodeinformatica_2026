import { Link } from "@/lib/router-compat";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { portalCta, type PortalEntryContext } from "@/components/commercial/portalEntryContext";
import { CONTACT_FALLBACK_URL } from "@/lib/siteConfig";

interface ProximosPassosProps {
  waHref?: string;
  entry?: PortalEntryContext;
  informational?: boolean;
  /** Public contextual message; optional for existing editorial consumers. */
  waMessage?: string;
  onCta?: () => void;
  ctaLocation?: string;
  passos?: string[];
  atalhos?: { to: string; label: string }[];
}

const PASSOS_PADRAO = [
  "Reúna as informações da triagem: sintoma, quando começou e o que mudou antes (atualização, queda de energia, líquido, instalação recente).",
  "Use as verificações seguras desta página e anote apenas o que realmente observou. Se precisar de assistência, a triagem pode avaliar a modalidade adequada.",
  "Você recebe o que foi encontrado, o que será feito e o valor antes da execução. Nada é executado sem a sua aprovação.",
];

const ATALHOS_PADRAO = [
  { to: "/como-funciona", label: "Como funciona o atendimento" },
  { to: "/precos-e-politicas", label: "Preços e políticas" },
  { to: "/glossario", label: "Glossário técnico" },
];

export const ProximosPassos = ({
  entry,
  informational = false,
  waMessage,
  onCta,
  ctaLocation = "proximos_passos",
  passos = PASSOS_PADRAO,
  atalhos = ATALHOS_PADRAO,
}: ProximosPassosProps) => (
  <section id="proximos-passos" className="scroll-mt-24 mb-12">
    <h2 className="mb-4 text-2xl font-bold text-foreground">Próximos passos</h2>
    <ol className="mb-6 space-y-4">
      {passos.map((passo, i) => (
        <li key={passo} className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent/10 font-bold text-accent">
            {i + 1}
          </span>
          <span className="text-sm text-muted-foreground">{passo}</span>
        </li>
      ))}
    </ol>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      {!informational && <Button asChild size="lg" className="min-h-14">
        <a {...(entry ? portalCta({ ...entry, ctaLocation }, CONTACT_FALLBACK_URL) : {
          href: CONTACT_FALLBACK_URL, "data-cta-location": ctaLocation,
          "data-wa-funnel": "required", "data-wa-message": waMessage,
        })} onClick={onCta}>
          <MessageCircle className="mr-2 h-5 w-5" /> Descrever meu caso (opcional)
        </a>
      </Button>}
      <div className="flex flex-wrap gap-3">
        {atalhos.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:border-accent hover:text-accent"
          >
            {a.label} <ArrowRight className="h-4 w-4" />
          </Link>
        ))}
      </div>
    </div>
  </section>
);
