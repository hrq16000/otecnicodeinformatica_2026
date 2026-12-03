import type { CatalogFaq, CatalogModel } from "./catalog-renderer.js";
export function buildCatalogFaqSchema(faq: Pick<CatalogFaq, "question" | "answer">[], context: { canonicalUrl: string; fragment?: string }): Record<string, unknown>;
export function buildCatalogJsonLd(model: CatalogModel, context: { business: Record<string, unknown>; canonicalUrl: string }): Record<string, unknown>;
export function serializeCatalogJsonLd(graph: Record<string, unknown>): string;
export function renderCatalogSchemaTag(graph: Record<string, unknown>): string;
export function injectCatalogSchema(root: Element, model: CatalogModel, context?: Record<string, unknown>): { status: string; reason?: string; remove?(): void };
