import { createServerFn } from "@tanstack/react-start";

const CABLING = "cabeamento-rede";
// No customer input, portal selector, env values or upstream data other than
// the single approved public service title cross this server boundary.
export const getCablingCatalogEntry = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ title: string } | null> => {
    if (process.env["OTI_SHARED_CABLING_ENABLED"] !== "true") return null;
    const { readSharedServiceCatalog } =
      await import("./shared-service-catalog.server");
    const result = await readSharedServiceCatalog({
      enabled: "true",
      expectedMode: "catalog-live",
      origin: process.env["OTI_SHARED_CATALOG_ORIGIN"],
      credential: process.env["OTI_SHARED_CATALOG_CREDENTIAL"],
    });
    if (result.status !== "shared") return null;
    const entry = result.services.find((service) => service.slug === CABLING);
    return entry ? { title: entry.title } : null;
  },
);
