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
    if (Object.prototype.hasOwnProperty.call(item, "@graph")) {
      const graph = item["@graph"];
      // O envelope @context/@id/@graph sozinho não é uma entidade.
      // Propriedades de entidade no envelope continuam sujeitas a @type.
      if (
        Object.keys(item).some(
          (key) => !["@context", "@id", "@graph"].includes(key),
        )
      )
        nodes.push(item);
      if (!Array.isArray(graph) || graph.length === 0)
        errors.push("JSON-LD @graph deve ser array não vazio");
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
  return types.length &&
    types.every((type) => typeof type === "string" && type.trim())
    ? types
    : [];
}

/** Aceita somente a entidade institucional canônica também publicada na home. */
function rootIdentity(node, site) {
  const types = jsonLdTypes(node);
  const pageTypes = [
    "Service",
    "WebPage",
    "AboutPage",
    "ContactPage",
    "BreadcrumbList",
  ];
  if (
    !site ||
    node["@id"] !== `${site}/#localbusiness` ||
    !types.includes("LocalBusiness") ||
    types.some((type) => pageTypes.includes(type))
  )
    return null;
  if (typeof node.name !== "string" || !node.name.trim()) return null;
  if (node.url !== site && node.url !== `${site}/`) return null;
  return { id: node["@id"], name: node.name, url: site };
}

export function sharedHomeLocalBusiness(html, site) {
  const matches = [];
  for (const [, raw] of html.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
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
  return Boolean(
    home &&
    identity &&
    identity.id === home.id &&
    identity.name === home.name &&
    identity.url === home.url,
  );
}

/** Destino BreadcrumbList: URL absoluta própria do inventário atual, sem alias/query/hash. */
export function canonicalBreadcrumbPath(item, site, known) {
  const raw =
    typeof item === "string"
      ? item
      : item && typeof item === "object" && !Array.isArray(item)
        ? item["@id"]
        : null;
  if (!site || typeof raw !== "string" || !raw) return null;
  try {
    const base = new URL(site);
    const url = new URL(raw);
    if (
      url.origin !== base.origin ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !known.has(url.pathname)
    )
      return null;
    // Não aceitar formas normalizadas implicitamente pelo parser (dot segments, porta, host etc.).
    if (
      raw !== `${site}${url.pathname}` &&
      !(url.pathname === "/" && raw === site)
    )
      return null;
    return url.pathname;
  } catch {
    return null;
  }
}

/**
 * O último ListItem pode omitir item (Google usa a URL da página).
 * Ausência nos níveis anteriores e valor explícito inválido continuam falhas.
 * https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
 */
export function breadcrumbDestinationPath(
  listItem,
  site,
  known,
  pagePath,
  last,
) {
  if (!listItem || typeof listItem !== "object" || Array.isArray(listItem))
    return null;
  if (last && !Object.prototype.hasOwnProperty.call(listItem, "item")) {
    return canonicalBreadcrumbPath(`${site}${pagePath}`, site, known);
  }
  return canonicalBreadcrumbPath(listItem.item, site, known);
}

/** Tipos legados que não pertencem ao vocabulário Schema.org. */
export function invalidKnownSchemaTypes(value) {
  const invalid = new Set();
  const legacy = new Set([
    "ComputerRepairService",
    "TechnicalService",
    "ProfessionalService",
  ]);
  function visit(item) {
    if (Array.isArray(item)) {
      for (const entry of item) visit(entry);
    } else if (item && typeof item === "object") {
      for (const [key, entry] of Object.entries(item)) {
        if (key === "@type") {
          for (const type of Array.isArray(entry) ? entry : [entry]) {
            if (typeof type !== "string") continue;
            const name = type.replace(/^https?:\/\/schema\.org\//, "");
            if (legacy.has(name)) invalid.add(name);
          }
        } else {
          visit(entry);
        }
      }
    }
  }
  visit(value);
  return [...invalid];
}
