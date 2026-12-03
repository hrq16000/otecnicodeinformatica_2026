export function handleDiagnosis(
  request: Request,
  options?: { env?: Record<string, unknown>; fetchImpl?: typeof fetch },
): Promise<Response>;
export default function diagnostico(
  req: Request,
  context?: unknown,
): Promise<Response>;
