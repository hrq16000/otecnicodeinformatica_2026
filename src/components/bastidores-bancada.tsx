import { useId } from "react";
import { Search, CheckCircle, Wrench, type LucideIcon } from "lucide-react";
import { PROCESSO_ATENDIMENTO } from "@/lib/politicaComercial";

interface BancadaStep {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  photoPlaceholder: string;
}

const descricaoEtapa = (titulo: string): string =>
  PROCESSO_ATENDIMENTO.find((etapa) => etapa.titulo === titulo)?.descricao ?? "";

const STEPS: readonly BancadaStep[] = [
  {
    id: "diagnostico",
    icon: Search,
    title: "Diagnóstico com o equipamento aberto, quando necessário.",
    description: descricaoEtapa("Avaliação ou diagnóstico"),
    photoPlaceholder: "Técnico analisando uma placa eletrônica",
  },
  {
    id: "aprovacao",
    icon: CheckCircle,
    title: "Você aprova o valor por escrito.",
    description: descricaoEtapa("Valor e aprovação"),
    photoPlaceholder: "Registro do orçamento, com dados pessoais ocultos",
  },
  {
    id: "reparo",
    icon: Wrench,
    title: "Execução e teste final.",
    description: [
      descricaoEtapa("Execução"),
      descricaoEtapa("Testes"),
    ].filter(Boolean).join(" "),
    photoPlaceholder: "Equipamento em reparo e teste de funcionamento",
  },
];

export interface BastidoresBancadaProps {
  className?: string;
}

export function BastidoresBancada({
  className = "",
}: BastidoresBancadaProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={`border-y border-border bg-background py-12 md:py-16 ${className}`}
    >
      <div className="container mx-auto px-4">
        <header className="mx-auto mb-8 max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Bastidores da bancada
          </p>
          <h2
            id={headingId}
            className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl"
          >
            Como analisamos seu equipamento (sem surpresas)
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Conheça as etapas de um atendimento que exige avaliação em bancada.
          </p>
        </header>

        <ol className="grid list-none gap-5 md:grid-cols-3" role="list">
          {STEPS.map(({ id, icon: Icon, title, description, photoPlaceholder }, index) => (
            <li key={id} className="overflow-hidden rounded-2xl border border-border bg-card">
              {/* Marcador editorial: nunca publicar como fotografia ou prova real.
                  Fotos futuras exigem cadastro verificável em eeatProofs.ts. */}
              {import.meta.env.DEV && (
                <div className="m-4 flex aspect-[4/3] items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/50 bg-muted p-4 text-center text-sm font-medium text-foreground">
                  <div>
                    <span className="mb-2 block text-2xl" aria-hidden="true">📸</span>
                    <span className="block font-bold">
                      SUBSTITUIR POR FOTO REAL:
                    </span>
                    <span className="mt-1 block">{photoPlaceholder}</span>
                  </div>
                </div>
              )}

              <div className="p-5 md:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-secondary text-foreground">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-muted-foreground" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold leading-snug text-foreground">
                  {index + 1}. {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default BastidoresBancada;
