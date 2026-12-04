/**
 * Ponte comercial explícita entre O Técnico de Informática e Encontre um Técnico.
 * As URLs foram conferidas nas rotas públicas do projeto de destino.
 *
 * O telefone informado pelo proprietário é usado APENAS no link de triagem
 * para WhatsApp; não é exibido como texto nem transmitido por analytics.
 */
import { eutBridgeLinks } from "./eutBridgeLinks";

// Importação exclusivamente dinâmica no botão de confirmação da rede.
export const eutBridgeConfig = {
  ...eutBridgeLinks,
  triagemWhatsApp: "5541997452053",
} as const;

export function abrirTriagemWhatsApp(mensagem: string): string {
  return `https://wa.me/${eutBridgeConfig.triagemWhatsApp}?text=${encodeURIComponent(mensagem)}`;
}
