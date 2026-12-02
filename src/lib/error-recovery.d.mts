export type RecoveryKind = "notFound" | "unavailable";
export const recoveryLinks: readonly { href: string; label: string; description: string; number: string }[];
export const errorContent: Record<RecoveryKind, { code: string; label: string; title: string; description: string; advice: string }>;
export const recoveryCss: string;
export function renderRecoveryPage(kind?: RecoveryKind): string;
