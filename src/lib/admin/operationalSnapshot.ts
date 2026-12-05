/** A partial or failed database response must not become a successful zero. */
export function isCompleteOperationalRead(result: { data: unknown; count: number | null; error: unknown }): boolean {
  return !result.error && Array.isArray(result.data) && Number.isSafeInteger(result.count) && result.count === result.data.length;
}

export function slaCompliance(open: number, late: number): number | null {
  return Number.isSafeInteger(open) && Number.isSafeInteger(late) && open > 0 && late >= 0 && late <= open
    ? Math.round((open - late) * 100 / open)
    : null;
}
