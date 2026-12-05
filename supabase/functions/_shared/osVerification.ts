/** CSPRNG with rejection sampling: no predictable or biased six-digit code. */
export function generateOsCode(): string {
  const range = 900_000;
  const bound = Math.floor(2 ** 32 / range) * range;
  const sample = new Uint32Array(1);
  do { crypto.getRandomValues(sample); } while (sample[0] >= bound);
  return String(100_000 + sample[0] % range);
}

export type OsVerificationResult = "accepted" | "mismatch" | "conflict" | "limited" | "unavailable";

/** Only an atomic compare-and-set may authorize an issued session. */
export async function confirmOsCode(
  matches: boolean,
  attempts: number,
  maximum: number,
  persist: (accepted: boolean, nextAttempts: number) => Promise<boolean>,
): Promise<OsVerificationResult> {
  if (!Number.isSafeInteger(attempts) || attempts < 0 || attempts >= maximum) return "limited";
  try {
    if (!await persist(matches, attempts + (matches ? 0 : 1))) return "conflict";
    return matches ? "accepted" : "mismatch";
  } catch {
    return "unavailable";
  }
}
