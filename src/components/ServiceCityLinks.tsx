import { Link } from "@/lib/router-compat";
import { MapPin, Briefcase } from "lucide-react";
import { SERVICOS, CIDADES, getServico, getCidade } from "@/lib/servicoCidadeData";
import { resolveLocal } from "@/lib/localIndexPolicy";

interface ServiceCityLinksProps {
  servicoSlug: string;
  cidadeSlug: string;
}

function isPriorityDestination(path: string, family: "CIDADE" | "SERVICO_CIDADE") {
  const decision = resolveLocal(path);
  return decision.family === family && decision.indexability === "index" &&
    decision.sitemap && decision.canonical === path;
}

const linkClass = "px-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground hover:border-accent hover:bg-accent/5 transition-colors";

export const ServiceCityLinks = ({ servicoSlug, cidadeSlug }: ServiceCityLinksProps) => {
  const servico = getServico(servicoSlug);
  const cidade = getCidade(cidadeSlug);
  if (!servico || !cidade) return null;

  const outrasCidades = CIDADES.filter(c => c.slug !== cidadeSlug &&
    isPriorityDestination(`/servicos/${servicoSlug}/${c.slug}`, "SERVICO_CIDADE"));
  const outrosServicos = SERVICOS.filter(s => s.slug !== servicoSlug &&
    isPriorityDestination(`/servicos/${s.slug}/${cidadeSlug}`, "SERVICO_CIDADE"));
  const cityPath = `/tecnico-informatica-${cidadeSlug === "sao-jose-dos-pinhais" ? "sao-jose-pinhais" : cidadeSlug}`;

  return (
    <section aria-labelledby="service-city-related-title" data-local-commercial-links className="py-14 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-8">
          <div>
            <h2 id="service-city-related-title" className="text-2xl font-bold text-primary mb-3">
              Serviços relacionados e cobertura em {cidade.nome}
            </h2>
            <p className="text-sm text-muted-foreground">
              Compare o mesmo serviço em outro município ou os serviços relacionados em {cidade.nome}
              para identificar o atendimento adequado ao local e ao problema.
            </p>
          </div>
          {outrasCidades.length > 0 && (
            <div>
              <h3 className="text-xl font-bold text-primary mb-6 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-accent" aria-hidden="true" />
                {servico.nome} em outras cidades da região metropolitana
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {outrasCidades.map(c => (
                  <Link key={c.slug} to={`/servicos/${servicoSlug}/${c.slug}`} className={linkClass}>
                    {servico.nome} em {c.nome}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {outrosServicos.length > 0 && (
            <div>
              <h3 className="text-xl font-bold text-primary mb-6 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-accent" aria-hidden="true" />
                Outros serviços de informática em {cidade.nome}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {outrosServicos.map(s => (
                  <Link key={s.slug} to={`/servicos/${s.slug}/${cidadeSlug}`} className={linkClass}>
                    {s.nome} em {cidade.nome}
                  </Link>
                ))}
              </div>
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold text-primary mb-3">Consultar serviços e cobertura</h3>
            <p className="text-sm text-muted-foreground mb-3">
              A modalidade, o deslocamento e a disponibilidade são confirmados na triagem.
              Se não encontrar a combinação desejada, consulte a cobertura ou o catálogo geral.
            </p>
            <ul className="flex flex-wrap gap-4 text-sm">
              {isPriorityDestination(cityPath, "CIDADE") && (
                <li><Link to={cityPath} className="text-accent underline underline-offset-2">Técnico de informática em {cidade.nome}</Link></li>
              )}
              <li><Link to="/areas-atendidas" className="text-accent underline underline-offset-2">Áreas atendidas</Link></li>
              <li><Link to="/servicos" className="text-accent underline underline-offset-2">Todos os serviços</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceCityLinks;
