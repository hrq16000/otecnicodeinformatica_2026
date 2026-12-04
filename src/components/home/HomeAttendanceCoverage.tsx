import { MapPin, Monitor, Package } from "lucide-react";
import { commercialConfig } from "@/lib/config/commercial";

export function HomeAttendanceCoverage() {
  const { presentialVisit, remoteSupport, collection, pricingDisclaimer } =
    commercialConfig;
  return (
    <section
      aria-labelledby="home-attendance-coverage"
      className="border-y border-border bg-background py-8 sm:py-12"
    >
      <div className="container mx-auto">
        <h2
          id="home-attendance-coverage"
          className="font-heading text-2xl font-bold text-foreground sm:text-3xl"
        >
          Atendimento onde você precisa
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Informática no endereço de pessoas e empresas. Operação própria em
          Curitiba e Região Metropolitana; em outras cidades, possibilidade de
          atendimento por parceiros, após confirmação de cobertura. Buscamos
          atender rapidamente, inclusive em até 24 horas quando houver
          capacidade confirmada, sem prazo garantido.
        </p>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="flex items-center gap-2 font-semibold text-card-foreground">
              <MapPin
                size={19}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />{" "}
              No endereço
            </dt>
            <dd className="mt-2 text-sm text-muted-foreground">
              <strong className="text-lg text-card-foreground">
                A partir de {presentialVisit.startingPriceLabel}
              </strong>{" "}
              · até {presentialVisit.startingTimeLabel}. Sujeito à modalidade,
              região e disponibilidade.
            </dd>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="flex items-center gap-2 font-semibold text-card-foreground">
              <Monitor
                size={19}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />{" "}
              Remoto
            </dt>
            <dd className="mt-2 text-sm text-muted-foreground">
              <strong className="text-lg text-card-foreground">
                A partir de {remoteSupport.priceLabel}
              </strong>{" "}
              · {remoteSupport.billingRule}
            </dd>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <dt className="flex items-center gap-2 font-semibold text-card-foreground">
              <Package
                size={19}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />{" "}
              Coleta e entrega
            </dt>
            <dd className="mt-2 text-sm text-muted-foreground">
              <strong className="text-lg text-card-foreground">
                Mínimo {collection.minimumLabel}
              </strong>{" "}
              · conforme equipamento, região e aprovação prévia.
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {pricingDisclaimer} Referências de entrada em condições normais;
          horários excepcionais, urgência, deslocamento, faturamento empresarial
          e demais equipamentos dependem das condições aplicáveis e aprovação
          prévia. Parceiros confirmam seus próprios valores.
        </p>
        <a
          href="/precos-e-politicas"
          className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Consultar preços e condições
        </a>
      </div>
    </section>
  );
}

export default HomeAttendanceCoverage;
