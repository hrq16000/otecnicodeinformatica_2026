/**
 * Contexto público e seguro para CTAs globais quando a página não fornece
 * editorialContext explicitamente. Nunca inclui query strings, IDs ou slugs
 * de perfis/ordens de serviço.
 */
function humanizePublicSlug(value: string): string {
  try {
    return decodeURIComponent(value)
      .replace(/[^a-zA-ZÀ-ÿ0-9-]/g, "")
      .replace(/-+/g, " ")
      .trim()
      .slice(0, 80);
  } catch {
    return "";
  }
}

export function resolveCtaPageContext(pathname: string): string {
  const path = (pathname || "/").split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  if (path === "/") return "página inicial do portal de suporte de informática";
  if (path === "/oferta-suporte-curitiba") return "oferta de suporte de informática em Curitiba e RMC";
  if (path === "/atendimento-remoto") return "atendimento remoto de informática";
  if (path === "/atendimento-domicilio") return "atendimento de informática a domicílio";
  if (path === "/empresas" || path.startsWith("/servicos/suporte-tecnico-empresarial")) return "suporte técnico empresarial";
  if (path.startsWith("/blog/")) {
    const slug = humanizePublicSlug(path.split("/").filter(Boolean).slice(-1)[0] || "");
    return slug ? `guia técnico: ${slug}` : "guia técnico do portal";
  }
  if (path.startsWith("/problemas/")) {
    const slug = humanizePublicSlug(path.split("/").filter(Boolean).at(-1) || "");
    return slug ? `problema de informática: ${slug}` : "problema de informática descrito na página";
  }
  if (path.startsWith("/servicos/")) {
    const slug = humanizePublicSlug(path.split("/").filter(Boolean).at(-1) || "");
    return slug ? `serviço de informática: ${slug}` : "serviço de informática descrito na página";
  }
  if (path.startsWith("/tecnico-informatica-")) {
    const city = humanizePublicSlug(path.slice("/tecnico-informatica-".length));
    return city ? `atendimento de informática em ${city}` : "atendimento de informática na região";
  }
  if (path.startsWith("/bairros/")) return "atendimento de informática no bairro desta página";
  if (path.startsWith("/arrumar-pc/")) return "reparo de computador na localidade desta página";
  if (path.startsWith("/profissionais/")) return "busca de profissional técnico";
  if (path.startsWith("/ordem-de-servico") || path.startsWith("/status-da-ordem-de-servico")) return "consulta de ordem de serviço";
  return "atendimento técnico de informática a partir desta página";
}
