import { createServerFn } from "@tanstack/react-start";
import { isValidOsNumero, normalizeOsNumero } from "./osProtocol";

/**
 * Consulta pública de OS pelo código único.
 *
 * Só devolve campos operacionais (status e prazo; nenhum campo livre).
 * Nenhum dado pessoal — nome, telefone, endereço e sintomas ficam fora da
 * resposta, porque o código sozinho não é uma credencial forte.
 */
export const consultarOsPorProtocolo = createServerFn({ method: "POST" })
  .validator((input: { protocolo: string }) => ({
    protocolo: normalizeOsNumero(String(input?.protocolo ?? "")),
  }))
  .handler(async ({ data }) => {
    if (!isValidOsNumero(data.protocolo)) {
      return { encontrada: false as const, motivo: "formato" as const };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: os, error } = await supabaseAdmin
      .from("ordens_servico")
      .select(
        "protocolo, status, previsao_conclusao, created_at, updated_at",
      )
      .eq("protocolo", data.protocolo)
      .maybeSingle();

    if (error) {
      console.error("[os] consulta por protocolo falhou:", error.message);
      return { encontrada: false as const, motivo: "indisponivel" as const };
    }
    if (!os) return { encontrada: false as const, motivo: "nao_encontrada" as const };

    return {
      encontrada: true as const,
      os: {
        protocolo: os.protocolo,
        status: os.status,
        modalidade: null,
        equipamento: null,
        previsaoConclusao: os.previsao_conclusao,
        observacoesPublicas: null,
        criadaEm: os.created_at,
        atualizadaEm: os.updated_at,
      },
    };
  });
