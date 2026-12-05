import { getServico } from "@/lib/servicoCidadeData";

/** Hierarquia de serviço sem aliases nem promoção de páginas.
 * O hub é o ancestral para combinações sem página-mãe curada.
 */
export function serviceBreadcrumbPath(slug: string): string | null {
  const aliases: Record<string, string> = {
    "upgrade-ssd-memoria": "upgrade-ssd-ram",
    "backup-recuperacao": "recuperacao-de-dados",
    "redes-wifi": "redes-e-wifi",
    "formatacao-computador": "formatacao",
    "remocao-virus": "remocao-de-virus",
  };
  if (slug === "conserto-pc-notebook" || slug === "conserto-celular") return null;
  const parent = aliases[slug] ?? getServico(slug)?.servicoSlugExistente;
  return parent ? `/servicos/${parent}` : null;
}
