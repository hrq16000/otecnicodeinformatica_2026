import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { PropostaEmpresaSchema } from "./propostasEmpresas";

/** Grava o pedido de proposta B2B e avisa o dono do projeto. Público por
 * natureza (formulário de visitante): só insere, nunca lê nem devolve dados. */
export const enviarPropostaEmpresa = createServerFn({ method: "POST" })
  .validator((d: unknown) => PropostaEmpresaSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const id = crypto.randomUUID();
    const bot = Boolean(data.site);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("propostas_empresas").insert({
      id,
      nome: data.nome,
      empresa: data.empresa,
      email: data.email,
      telefone: data.telefone,
      cidade: data.cidade,
      num_computadores: data.computadores,
      mensagem: data.mensagem || null,
      plano: data.plano ?? null,
      utm_source: data.utmSource || null,
      utm_medium: data.utmMedium || null,
      utm_campaign: data.utmCampaign || null,
      suspeita_bot: bot,
    });
    if (error) {
      console.error("propostas_empresas insert failed", error.code);
      return { ok: false };
    }
    if (bot) return { ok: true };
    const result = await notifyOwner(
      {
        subject: "Novo pedido de proposta — suporte de TI para empresas",
        text: [
          `Nome: ${data.nome}`,
          `Empresa: ${data.empresa}`,
          `E-mail: ${data.email}`,
          `Telefone: ${data.telefone}`,
          `Cidade: ${data.cidade}`,
          `Computadores: ${data.computadores}`,
          `Plano de interesse: ${data.plano ?? "não informado"}`,
          "",
          data.mensagem || "(sem mensagem)",
        ].join("\n"),
        replyTo: data.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `proposta-empresa-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true };
  });
