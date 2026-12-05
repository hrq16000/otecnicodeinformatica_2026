/** Local search over public catalogue metadata. Never transmits queries. */
const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function matchesCatalogServiceSearch(query: string, fields: readonly string[]): boolean {
  const tokens = normalize(query.slice(0, 160)).split(" ").filter(Boolean);
  const index = normalize(fields.join(" "));
  return tokens.every((token) => index.includes(token));
}
