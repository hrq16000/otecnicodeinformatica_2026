/**
 * Schema adapter for the catalogue, never a second NAP/config source.
 * The host passes buildLocalBusinessSchema({ path }) and absoluteUrl(path)
 * from src/lib/localBusinessJsonLd.ts and src/lib/siteConfig.ts. Consequently,
 * geo and opening hours come only from verified VITE_* configuration.
 *
 * Google may process JavaScript JSON-LD, but index/rich results aren't promised.
 * SSR is preferred: build the graph in the same render as the visible content,
 * and let the existing JSON-LD slot owner reconcile other schema entities.
 */
const SCHEMA = "https://schema.org";
const OWN = "data-oti-catalog-schema";
const TYPE_LOCAL = new Set([
  "LocalBusiness",
  "ProfessionalService",
  "ComputerRepairService",
]);
const text = (value) => typeof value === "string" && value.trim() !== "";
const asArray = (value) =>
  Array.isArray(value) ? value : value == null ? [] : [value];
const types = (node) =>
  asArray(node?.["@type"]).map((type) =>
    typeof type === "string"
      ? type.replace(/^https?:\/\/schema\.org\//, "")
      : "",
  );
const validLocal = (node) => types(node).some((type) => TYPE_LOCAL.has(type));
const DAY = new Set([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);
const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const ROUTE = /^\/servicos\/[a-z0-9-]+$/;
function urlOf(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url
      : null;
  } catch {
    return null;
  }
}
function canonicalOf(value) {
  const url = urlOf(value);
  if (!url || url.search || url.hash)
    throw new TypeError("URL canônica inválida");
  return url;
}
function geoOf(geo) {
  if (
    !geo ||
    !["number", "string"].includes(typeof geo.latitude) ||
    !["number", "string"].includes(typeof geo.longitude) ||
    String(geo.latitude).trim() === "" ||
    String(geo.longitude).trim() === ""
  )
    return;
  const latitude = Number(geo.latitude);
  const longitude = Number(geo.longitude);
  if (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180 &&
    !(latitude === 0 && longitude === 0)
  ) {
    return { "@type": "GeoCoordinates", latitude, longitude };
  }
}
function hoursOf(value) {
  return asArray(value).flatMap((hour) => {
    const dayOfWeek = asArray(hour?.dayOfWeek).map((day) =>
      typeof day === "string"
        ? day.replace(/^https?:\/\/schema\.org\//, "")
        : "",
    );
    if (
      !dayOfWeek.length ||
      !dayOfWeek.every((day) => DAY.has(day)) ||
      !clock.test(hour?.opens ?? "") ||
      !clock.test(hour?.closes ?? "")
    )
      return [];
    return [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [...new Set(dayOfWeek)],
        opens: hour.opens,
        closes: hour.closes,
      },
    ];
  });
}
function localNode(business, canonical) {
  const id = urlOf(business?.["@id"]);
  const site = urlOf(business?.url);
  if (
    !validLocal(business) ||
    !id ||
    !id.hash ||
    id.origin !== canonical.origin ||
    !site ||
    site.origin !== canonical.origin ||
    site.search ||
    site.hash ||
    !text(business.name) ||
    !asArray(business.areaServed).length ||
    !text(business.address?.addressLocality) ||
    !text(business.address?.addressCountry)
  ) {
    throw new TypeError("Informe o LocalBusiness canônico da operação");
  }
  // Keep the verified NAP and IDs from the shared builder. Do not copy ratings,
  // invented offers, arbitrary external fields or unverified address literals.
  const node = {
    "@type": ["LocalBusiness"],
    "@id": id.href,
    name: business.name,
    url: site.href,
    address: {
      "@type": "PostalAddress",
      addressLocality: business.address.addressLocality,
      addressCountry: business.address.addressCountry,
      ...(text(business.address.addressRegion)
        ? { addressRegion: business.address.addressRegion }
        : {}),
      ...(text(business.address.streetAddress)
        ? { streetAddress: business.address.streetAddress }
        : {}),
      ...(text(business.address.postalCode)
        ? { postalCode: business.address.postalCode }
        : {}),
    },
    areaServed: asArray(business.areaServed).flatMap((area) =>
      text(area?.name)
        ? [
            {
              "@type":
                area["@type"] === "AdministrativeArea"
                  ? "AdministrativeArea"
                  : "City",
              name: area.name,
            },
          ]
        : [],
    ),
  };
  if (!node.areaServed.length)
    throw new TypeError("Área atendida não confirmada");
  for (const key of [
    "description",
    "legalName",
    "priceRange",
    "currenciesAccepted",
  ]) {
    if (text(business[key])) node[key] = business[key];
  }
  for (const key of ["image", "logo"]) {
    const image = urlOf(business[key]);
    if (image?.origin === canonical.origin) node[key] = image.href;
  }
  const organization = urlOf(business.parentOrganization?.["@id"]);
  if (organization?.origin === canonical.origin)
    node.parentOrganization = { "@id": organization.href };
  if (/^\+\d{12,15}$/.test(business.telephone ?? ""))
    node.telephone = business.telephone;
  const geo = geoOf(business.geo);
  if (geo) node.geo = geo;
  const hours = hoursOf(business.openingHoursSpecification);
  if (hours.length) node.openingHoursSpecification = hours;
  return node;
}

/** Single FAQ owner for the SSR route, using the site's existing slot. */
export function buildCatalogFaqSchema(
  faq,
  { canonicalUrl, fragment = "faq" } = {},
) {
  const canonical = canonicalOf(canonicalUrl);
  if (
    !/^[a-z][a-z0-9-]*$/.test(fragment) ||
    !Array.isArray(faq) ||
    !faq.length ||
    !faq.every((q) => text(q.question) && text(q.answer))
  ) {
    throw new TypeError("FAQ inválida para JSON-LD");
  }
  return {
    "@context": SCHEMA,
    "@type": "FAQPage",
    "@id": `${canonical.href}#${fragment}`,
    url: canonical.href,
    mainEntity: faq.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: q.answer },
    })),
  };
}

/** All questions are the exact resolved, visible catalogue questions/answers. */
export function buildCatalogJsonLd(model, { business, canonicalUrl } = {}) {
  const canonical = canonicalOf(canonicalUrl);
  if (
    !Array.isArray(model?.faq) ||
    !model.faq.length ||
    !model.faq.every((q) => text(q.question) && text(q.answer)) ||
    !Array.isArray(model.services) ||
    !model.services.length ||
    !model.services.every(
      (s) => text(s.name) && text(s.description) && ROUTE.test(s.path),
    )
  ) {
    throw new TypeError("Catálogo inválido para JSON-LD");
  }
  const local = localNode(business, canonical);
  const faq = buildCatalogFaqSchema(model.faq, {
    canonicalUrl: canonical.href,
    fragment: "faq-catalog",
  });
  delete faq["@context"];
  const services = {
    "@type": "ItemList",
    "@id": `${canonical.href}#services-catalog`,
    name: "Serviços de informática",
    numberOfItems: model.services.length,
    itemListElement: model.services.map((service, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        url: new URL(service.path, canonical.origin).href,
        provider: { "@id": local["@id"] },
        areaServed: local.areaServed,
      },
    })),
  };
  return { "@context": SCHEMA, "@graph": [local, services, faq] };
}

/** Safe serialization for a script in initial SSR HTML (no raw closing tag). */
export function serializeCatalogJsonLd(graph) {
  return JSON.stringify(graph).replace(
    /[<>&\u2028\u2029]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

/** Caller owns the SSR slot; don't render this beside an existing FAQ/business. */
export function renderCatalogSchemaTag(graph) {
  return `<script type="application/ld+json" ${OWN}>${serializeCatalogJsonLd(graph)}</script>`;
}
function flatten(value, output) {
  if (Array.isArray(value)) {
    for (const node of value) flatten(node, output);
  } else if (value && typeof value === "object") {
    if (value["@type"]) output.push(value);
    for (const item of Object.values(value)) {
      if (item && typeof item === "object") flatten(item, output);
    }
  }
}

/**
 * Progressive client enhancement. Only publish schema after verifying the
 * visible initial catalogue, not for hidden/unmounted FAQ data. Existing
 * sitewide JSON-LD belongs to the current slots: never replace or duplicate it.
 * Returns a result object; failure doesn't disable the catalogue UI.
 */
export function injectCatalogSchema(root, model, context = {}) {
  const document = root?.ownerDocument;
  const skip = (reason) => ({ status: "skipped", reason });
  if (
    !root?.isConnected ||
    !root.matches("[data-oti-catalog]") ||
    !document?.head ||
    root.closest("[hidden], [aria-hidden='true'], template")
  )
    return skip("catalogue-not-visible");
  let graph, canonical;
  try {
    canonical = canonicalOf(context.canonicalUrl);
    graph = buildCatalogJsonLd(model, context);
  } catch {
    return skip("invalid-canonical-configuration");
  }
  // On the actual website, respect the canonical of the current page.
  const declared = document.querySelector('link[rel="canonical"]')?.href;
  const location = document.location;
  if (
    (declared && declared !== canonical.href) ||
    (!declared &&
      (location?.origin !== canonical.origin ||
        location?.pathname !== canonical.pathname))
  ) {
    return skip("canonical-mismatch");
  }
  const faqs = [...root.querySelectorAll("[data-faq-id]")];
  const cards = [...root.querySelectorAll("[data-service-id]")];
  if (
    faqs.length !== model.faq.length ||
    cards.length !== model.services.length ||
    !model.faq.every((item) =>
      faqs.some(
        (el) =>
          el.dataset.faqId === item.id &&
          !el.hidden &&
          !el.closest("[aria-hidden='true']") &&
          el.matches("details") &&
          el.querySelector("summary [data-faq-question]")?.textContent ===
            item.question &&
          el.querySelector("[data-faq-answer]")?.textContent === item.answer,
      ),
    ) ||
    !model.services.every((item) =>
      cards.some(
        (el) =>
          el.dataset.serviceId === item.id &&
          !el.hidden &&
          !el.closest("[aria-hidden='true']") &&
          el.querySelector("h4")?.textContent === item.name &&
          el.querySelector("p")?.textContent === item.description &&
          el.querySelector("a")?.getAttribute("href") === item.path,
      ),
    )
  )
    return skip("content-mismatch");

  // Multiple separately owned roots must not produce duplicate entity graphs.
  if (document.querySelector(`script[${OWN}]`))
    return skip("catalogue-schema-exists");
  const existing = [];
  try {
    for (const script of document.querySelectorAll(
      'script[type="application/ld+json"]',
    )) {
      flatten(JSON.parse(script.textContent), existing);
    }
  } catch {
    return skip("existing-schema-not-parseable");
  }
  const local = graph["@graph"][0];
  const existingLocal = existing.find(
    (node) => validLocal(node) || node["@id"] === local["@id"],
  );
  const hasFaq = existing.some((node) => types(node).includes("FAQPage"));
  const hasList = existing.some((node) => types(node).includes("ItemList"));
  const occupiedIds = new Set(
    existing.map((node) => node["@id"]).filter(Boolean),
  );
  const nodes = graph["@graph"].filter((node) => {
    if (occupiedIds.has(node["@id"])) return false;
    if (validLocal(node)) return !existingLocal;
    if (types(node).includes("FAQPage")) return !hasFaq;
    // Without our own LocalBusiness graph, avoid unresolved provider IDs.
    if (types(node).includes("ItemList"))
      return (
        !hasList && (!existingLocal || existingLocal["@id"] === local["@id"])
      );
    return true;
  });
  if (!nodes.length) return skip("existing-semantic-owners");
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.setAttribute(OWN, "");
  script.textContent = serializeCatalogJsonLd({
    "@context": SCHEMA,
    "@graph": nodes,
  });
  document.head.append(script);
  return {
    status: "injected",
    types: nodes.flatMap(types),
    remove() {
      script.remove();
    },
  };
}
