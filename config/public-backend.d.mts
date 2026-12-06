export const PUBLIC_BACKEND_ORIGIN: string;
export const PUBLIC_PROJECT_REF: string;
export class PublicBackendConfigError extends Error {
  readonly code: string;
  constructor(code: string);
}
export function validatePublicOrigin(raw: string | undefined): string;
export function isPublicKey(key: unknown, project?: string): boolean;
export function requirePublicCredentials(
  rawUrl: string | undefined,
  rawKey: string | undefined,
): { origin: string; key: string };
