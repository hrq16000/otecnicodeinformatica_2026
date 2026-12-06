/** A partial or failed database response must not become a successful zero. */
export function isCompleteOperationalRead(result: { data: unknown; count: number | null; error: unknown }): boolean {
  return !result.error && Array.isArray(result.data) && Number.isSafeInteger(result.count) && result.count === result.data.length;
}

export function slaCompliance(open: number, late: number): number | null {
  return Number.isSafeInteger(open) && Number.isSafeInteger(late) && open > 0 && late >= 0 && late <= open
    ? Math.round((open - late) * 100 / open)
    : null;
}

/** Bounded, stable pages; never report a partially-read or changed dataset as a total. */
export async function readOperationalPages<T extends { id: string }>(
  read: (from: number, to: number) => PromiseLike<{ data: T[] | null; count: number | null; error: unknown }>,
  pageSize = 500,
  maximum = 10_000,
): Promise<T[]> {
  const rows: T[] = [];
  const ids = new Set<string>();
  let total: number | null = null;
  for (let offset = 0; offset < maximum; offset += pageSize) {
    const page = await read(offset, Math.min(offset + pageSize, maximum) - 1);
    if (page.error || !Array.isArray(page.data) || page.count === null || !Number.isSafeInteger(page.count) || page.count < 0) {
      throw new Error("Falha ao consultar os indicadores.");
    }
    if (total === null) total = page.count;
    if (page.count !== total || total > maximum || page.data.length !== Math.min(pageSize, total - offset)) {
      throw new Error("Os dados mudaram durante a leitura ou excedem o limite. Atualize os indicadores.");
    }
    for (const row of page.data) {
      if (!row?.id || ids.has(row.id)) throw new Error("A paginação retornou registros inconsistentes. Atualize os indicadores.");
      ids.add(row.id); rows.push(row);
    }
    if (rows.length === total) return rows;
  }
  throw new Error("Limite de leitura dos indicadores excedido.");
}
