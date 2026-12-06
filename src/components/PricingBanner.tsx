import { VALOR_VISITA_LABEL, TEMPO_VISITA_LABEL, NOTA_VISITA_PRESENCIAL } from "@/lib/precosConfig";
export const PricingBanner = () => {
  return (
    <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 md:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground" aria-hidden="true">i</span>
        <div>
          <p className="text-foreground font-semibold mb-1">
            Visita técnica a partir de <span className="text-accent">{VALOR_VISITA_LABEL}</span> · {TEMPO_VISITA_LABEL}
          </p>
          <p className="text-muted-foreground text-sm">
            {NOTA_VISITA_PRESENCIAL} Consulte a compatibilidade pelo WhatsApp.
            <a href="/valores" className="text-accent hover:underline ml-1">
              Ver detalhes →
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
