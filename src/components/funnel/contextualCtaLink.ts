// Identificadores de CTA, nunca dados do formulário.
const PREFIX = "#triagem-cta=";
const SAFE_ID = /^[\p{L}\p{N}_/ -]{1,120}$/u;

export const contextualCtaHref = (location: string) =>
  SAFE_ID.test(location) ? PREFIX + encodeURIComponent(location) : "#triagem";

export const contextualCtaId = (hash: string): string | undefined => {
  if (!hash.startsWith(PREFIX)) return undefined;
  try {
    const id = decodeURIComponent(hash.slice(PREFIX.length));
    return SAFE_ID.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
};
