export interface CatalogFaq {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
}
export interface CatalogService {
  id: string;
  category: string;
  name: string;
  description: string;
  path: string;
  tags: string[];
  statusLabel: string;
  averageDurationMinutes: null;
  duration: string;
  warranty: string;
}
export interface CatalogModel {
  version: number;
  categories: { id: string; label: string }[];
  services: CatalogService[];
  faq: CatalogFaq[];
}
export function createCatalogModel(): CatalogModel;
export function matchesCatalogFaq(item: CatalogFaq, query: string): boolean;
export function renderCatalogMarkup(model?: CatalogModel, options?: { instanceId?: string; accordion?: "single" | "multiple" }): string;
export function mountCatalog(host: Element, options?: { model?: CatalogModel; instanceId?: string; accordion?: "single" | "multiple"; debounceMs?: number; schema?: Record<string, unknown> }): { root: Element; schema: unknown; destroy(): void };
