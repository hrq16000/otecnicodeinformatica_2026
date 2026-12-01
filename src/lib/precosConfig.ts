/**
 * ============================================================================
 * MODALIDADES E VALORES — APRESENTAÇÃO CANÔNICA
 * ============================================================================
 * Todos os preços e limites vêm de src/lib/config/commercial.ts.
 * Este módulo organiza o escopo de cada modalidade para páginas e componentes.
 */
import { commercialConfig } from "@/lib/config/commercial";

export const TERMOS_URL = "/termos-e-condicoes";

export interface ModalidadeAtendimento {
  id: "suporte-remoto" | "visita-2h" | "coleta-diagnostico";
  titulo: string;
  valorLabel: string;
  unidade: string;
  resumo: string;
  detalhes: string[];
  indicadoQuando: string;
}

export const VALOR_SUPORTE_REMOTO_LABEL = commercialConfig.remoteSupport.priceLabel;
export const TEMPO_SUPORTE_REMOTO_MINUTOS = commercialConfig.remoteSupport.maxResolutionMinutes;
export const TEMPO_SUPORTE_REMOTO_LABEL = `${TEMPO_SUPORTE_REMOTO_MINUTOS} minutos`;
export const REGRA_SUPORTE_REMOTO = commercialConfig.remoteSupport.billingRule;

export const VALOR_VISITA_INICIAL_LABEL = commercialConfig.presentialVisit.startingPriceLabel;
export const TEMPO_VISITA_INICIAL_MINUTOS = commercialConfig.presentialVisit.startingMinutes;
export const TEMPO_VISITA_INICIAL_LABEL = commercialConfig.presentialVisit.startingTimeLabel;
export const VALOR_VISITA_LABEL = commercialConfig.presentialVisit.priceLabel;
export const TEMPO_VISITA_MAX_MINUTOS = commercialConfig.presentialVisit.maxMinutes;
export const TEMPO_VISITA_LABEL = commercialConfig.presentialVisit.timeLabel;
export const REGRA_VISITA_PRESENCIAL = commercialConfig.presentialVisit.billingRule;
export const POLITICA_DESLOCAMENTO = commercialConfig.presentialVisit.travelPolicy;

/** Compatibilidade com consumidores antigos do nome do pacote de 2 horas. */
export const VALOR_PACOTE_2H_LABEL = VALOR_VISITA_LABEL;
export const VALOR_COLETA_MINIMO_LABEL = commercialConfig.collection.minimumLabel;
export const VALOR_DIAGNOSTICO_LABEL = commercialConfig.diagnosis.priceLabel;

/** Regra de cancelamento — texto único usado em todo o site. */
export const REGRA_CANCELAMENTO = commercialConfig.collection.cancellationRule;

/** Nota curta para qualquer valor de visita presencial. */
export const NOTA_VISITA_PRESENCIAL =
  `${REGRA_VISITA_PRESENCIAL} ${POLITICA_DESLOCAMENTO} Peças, componentes, licenças e materiais não estão inclusos.`;

/** Compatibilidade temporária com o nome antigo exportado pelo módulo. */
export const NOTA_VISITA_AVULSA = NOTA_VISITA_PRESENCIAL;

/** Quando a visita técnica presencial é realmente compatível. */
export const QUANDO_VISITA_COMPATIVEL =
  `A visita presencial está disponível a partir de ${VALOR_VISITA_INICIAL_LABEL} para até ${TEMPO_VISITA_INICIAL_LABEL}; o atendimento estendido de até ${TEMPO_VISITA_LABEL} custa ${VALOR_VISITA_LABEL}. É compatível quando o equipamento liga e funciona e a necessidade permite execução no endereço. Reparos que exigem bancada, solda ou ferramenta específica seguem para coleta e entrega.`;

export const MODALIDADES: ModalidadeAtendimento[] = [
  {
    id: "suporte-remoto",
    titulo: "Suporte remoto com resolução",
    valorLabel: VALOR_SUPORTE_REMOTO_LABEL,
    unidade: `problema compatível resolvido em até ${TEMPO_SUPORTE_REMOTO_LABEL}`,
    resumo:
      `O valor de ${VALOR_SUPORTE_REMOTO_LABEL} só é cobrado se o problema compatível for resolvido em até ${TEMPO_SUPORTE_REMOTO_LABEL}. Se não houver resolução nesse limite, a sessão termina sem cobrança.`,
    detalhes: [
      "A cobrança depende da resolução do problema compatível dentro do limite anunciado.",
      `Se não houver resolução em até ${TEMPO_SUPORTE_REMOTO_LABEL}, a sessão é encerrada sem cobrança.`,
      "Qualquer continuidade exige nova proposta e autorização prévia.",
      "O equipamento precisa ligar, iniciar o sistema e manter conexão estável com a internet.",
      "Não inclui reparos físicos, troca de peças ou recuperação de dados em mídia danificada.",
      "Acesso remoto somente com autorização e acompanhamento do cliente.",
    ],
    indicadoQuando:
      "Configurações, Windows, programas, e-mail, impressora já conectada e outros problemas de software compatíveis com sessão remota.",
  },
  {
    id: "visita-2h",
    titulo: "Visita técnica presencial",
    valorLabel: `A partir de ${VALOR_VISITA_INICIAL_LABEL}`,
    unidade: `atendimento no endereço por até ${TEMPO_VISITA_INICIAL_LABEL}; opção estendida de ${TEMPO_VISITA_LABEL}`,
    resumo:
      `A partir de ${VALOR_VISITA_INICIAL_LABEL} para até ${TEMPO_VISITA_INICIAL_LABEL}; atendimento estendido de até ${TEMPO_VISITA_LABEL} por ${VALOR_VISITA_LABEL}. Escopo e deslocamento são confirmados antes do agendamento.`,
    detalhes: [
      `Atendimento inicial a partir de ${VALOR_VISITA_INICIAL_LABEL} para até ${TEMPO_VISITA_INICIAL_LABEL}.`,
      `Opção estendida de até ${TEMPO_VISITA_LABEL} por ${VALOR_VISITA_LABEL}.`,
      "Não há promessa de solução universal; o valor remunera o tempo técnico aplicado.",
      POLITICA_DESLOCAMENTO,
      "Tempo adicional ou mudança de escopo exige nova proposta e autorização antes de continuar.",
      "Peças, componentes, licenças e materiais não estão inclusos.",
      "Casos que exigem bancada, solda ou ferramenta específica seguem para coleta e entrega.",
    ],
    indicadoQuando:
      "Quando o equipamento liga e funciona e a necessidade pode ser atendida no endereço, como configuração, rede, periféricos e upgrades com peças já disponíveis.",
  },
  {
    id: "coleta-diagnostico",
    titulo: "Diagnóstico com compromisso + coleta e entrega",
    valorLabel: `Mínimo pré-aprovado ${VALOR_COLETA_MINIMO_LABEL}`,
    unidade: "coleta e entrega inclusas",
    resumo:
      `Diagnóstico com compromisso e tentativa de reparos compatíveis, com coleta e entrega inclusas, valor mínimo pré-aprovado de ${VALOR_COLETA_MINIMO_LABEL}.`,
    detalhes: [
      "Coleta e entrega inclusas no valor mínimo pré-aprovado.",
      "Peças, componentes e licenças não estão inclusos.",
      "Reparos acima do mínimo pré-aprovado dependem da sua autorização por escrito.",
      "Cancelamento válido somente até 24 horas corridas após a coleta.",
      "Após 24 horas da coleta não é compatível cancelamento nem desistência do diagnóstico.",
    ],
    indicadoQuando:
      "Quando o reparo exige bancada, ferramenta específica ou quando o equipamento não liga, trava ou apresenta falha de hardware.",
  },
];

/** Impressoras 3D (FDM e resina) têm mínimo próprio de bancada. */
export const VALOR_IMPRESSORA_3D_MINIMO_LABEL =
  commercialConfig.specializedServices.printer3dMinimumLabel;
