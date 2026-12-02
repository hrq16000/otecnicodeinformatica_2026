import { isHybridDiagnosis } from "./diagnosticoCatalogo.js";

export const DIAGNOSIS_TIMEOUT_MS = 1800;

/** Uma única tentativa. O relógio cobre fetch E leitura/validação do JSON;
 * Promise.race impede que um fetch que ignore abort suspenda a interface.
 * O fallback é invocado exatamente uma vez, fora do try/catch. */
export async function fetchAIDiagnosis(symptom, localFallbackFn) {
  const controller = new AbortController();
  let timer;
  let reason = "unavailable";
  try {
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => {
        reason = "timeout";
        controller.abort();
        reject(new Error("timeout"));
      }, DIAGNOSIS_TIMEOUT_MS);
    });
    const remote = (async () => {
      const response = await fetch("/api/diagnostico", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ symptom }),
        signal: controller.signal,
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
      });
      if (!response.ok) {
        if (reason !== "timeout")
          reason =
            response.status === 429
              ? "rate_limit"
              : response.status === 503
                ? "unconfigured"
                : "unavailable";
        throw new Error("unavailable");
      }
      const data = await response.json();
      if (!isHybridDiagnosis(data)) {
        if (reason !== "timeout") reason = "invalid";
        throw new Error("invalid");
      }
      return data;
    })();
    return await Promise.race([remote, deadline]);
  } catch {
    // Não transmitir corpo de erro, nem repetir o POST.
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
  return localFallbackFn(symptom, reason);
}
