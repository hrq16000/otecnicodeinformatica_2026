import { useState } from "react";
import { cftvCatalog, cftvTerms } from "../../config/cftv-catalog.mjs";

export function CftvCatalog() {
  const [selected, setSelected] = useState("");
  const item = cftvCatalog.find((entry) => entry.id === selected);
  return (
    <section id="catalogo-cftv" aria-labelledby="catalogo-cftv-heading" className="scroll-mt-24 py-12 md:py-20 bg-muted/30">
      <div className="container mx-auto max-w-5xl">
        <h2 id="catalogo-cftv-heading" className="text-2xl md:text-3xl font-heading font-bold text-primary mb-3">Câmeras, kits e serviços CFTV</h2>
        <p className="text-muted-foreground mb-6">{cftvTerms}</p>
        <fieldset>
          <legend className="font-semibold mb-4">Selecione uma solução para consultar a referência inicial</legend>
          {(["equipamentos", "servicos"] as const).map((group) => (
            <div key={group} className="mb-8">
              <h3 className="font-heading text-lg font-bold mb-4">{group === "equipamentos" ? "Câmeras e kits" : "Serviços técnicos"}</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cftvCatalog.filter((entry) => entry.group === group).map((entry) => (
                  <label key={entry.id} className="flex cursor-pointer gap-3 rounded-xl border border-border bg-card p-4 focus-within:ring-2 focus-within:ring-ring">
                    <input type="radio" name="cftv-catalog-selection" value={entry.id} checked={selected === entry.id} onChange={() => setSelected(entry.id)} className="mt-1 h-4 w-4 shrink-0" />
                    <span>
                      <span className="block font-semibold text-foreground">{entry.title}</span>
                      <span className="block font-medium text-foreground mt-1">A partir de {entry.priceLabel}</span>
                      <span className="block text-sm text-muted-foreground mt-2">{entry.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
        <div aria-live="polite" className="rounded-xl border border-border p-4 bg-card">
          {item ? <p>Selecionado: <strong>{item.title}</strong> — a partir de {item.priceLabel}. Consulta local; nenhum pedido ou orçamento foi enviado.</p> : <p>Escolha uma solução para comparar o valor inicial. A seleção não envia dados.</p>}
        </div>
      </div>
    </section>
  );
}
