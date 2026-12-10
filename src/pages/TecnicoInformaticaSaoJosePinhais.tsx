import { CidadeLandingLayout } from "@/components/cidade/CidadeLandingLayout";
import { LocalPriorityJourney, LocalPriorityConditions } from "@/components/local/LocalPriorityJourney";
import { CIDADES } from "@/lib/cidadesData";

const TecnicoInformaticaSaoJosePinhais = () => (
  <CidadeLandingLayout
    data={CIDADES["sao-jose-pinhais"]}
    priorityEntry={(entry, fallback) => (
      <div className="min-w-0">
        <LocalPriorityJourney entry={entry} title="Informe o bairro e os aparelhos afetados" />
        {fallback}
        <LocalPriorityConditions />
      </div>
    )}
  />
);

export default TecnicoInformaticaSaoJosePinhais;
