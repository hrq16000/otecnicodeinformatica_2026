/** Entidades JSON-LD de blocos simples, arrays e grafos explícitos. */
export function jsonLdEntities(value) {
  const nodes = [];
  const errors = [];
  function visit(item) {
    if (Array.isArray(item)) {
      if (!item.length) errors.push("JSON-LD array vazio");
      else for (const entry of item) visit(entry);
      return;
    }
    if (!item || typeof item !== "object") {
      errors.push("JSON-LD contém entidade não-objeto");
      return;
    }
    if (Object.hasOwn(item, "@graph")) {
      const graph = item["@graph"];
      // O envelope @context/@id/@graph sozinho não é uma entidade.
      // Propriedades de entidade no envelope continuam sujeitas a @type.
      if (Object.keys(item).some((key) => !["@context", "@id", "@graph"].includes(key))) nodes.push(item);
      if (!Array.isArray(graph) || graph.length === 0) errors.push("JSON-LD @graph deve ser array não vazio");
      else for (const entry of graph) visit(entry);
      return;
    }
    nodes.push(item);
  }
  visit(value);
  return { nodes, errors };
}

export function jsonLdTypes(node) {
  const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
  return types.length && types.every((type) => typeof type === "string" && type.trim()) ? types : [];
}

/** Aceita somente a entidade institucional canônica também publicada na home. */
function rootIdentity(node, site) {
  const types = jsonLdTypes(node);
  const pageTypes = ["Service", "WebPage", "AboutPage", "ContactPage", "BreadcrumbList"];
  if (!site || node["@id"] !== `${site}/#localbusiness` || !types.includes("LocalBusiness") || types.some((type) => pageTypes.includes(type))) return null;
  if (typeof node.name !== "string" || !node.name.trim()) return null;
  if (node.url !== site && node.url !== `${site}/`) return null;
  return { id: node["@id"], name: node.name, url: site };
}

export function sharedHomeLocalBusiness(html, site) {
  const matches = [];
  for (const [, raw] of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const { nodes, errors } = jsonLdEntities(JSON.parse(raw));
      if (errors.length) continue;
      for (const node of nodes) {
        const identity = rootIdentity(node, site);
        if (identity) matches.push(identity);
      }
    } catch {
      // O loop de validação reporta o bloco inválido; ele não autoriza exceção.
    }
  }
  return matches.length === 1 ? matches[0] : null;
}

export function isSharedLocalBusiness(node, site, home) {
  const identity = rootIdentity(node, site);
  return Boolean(home && identity && identity.id === home.id && identity.name === home.name && identity.url === home.url);
}
