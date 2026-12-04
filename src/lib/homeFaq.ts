import {
  REGRA_SUPORTE_REMOTO,
  NOTA_VISITA_PRESENCIAL,
  VALOR_VISITA_LABEL,
  VALOR_SUPORTE_REMOTO_LABEL,
  TEMPO_SUPORTE_REMOTO_LABEL,
  HORARIO_NORMAL_LABEL,
  TEMPO_VISITA_LABEL,
  VALOR_COLETA_MINIMO_LABEL,
  REGRA_CANCELAMENTO,
} from "@/lib/precosConfig";
/**
 * Fonte única das perguntas frequentes da HOME.
 *
 * Regra de paridade (Rich Results): o mesmo texto precisa estar VISÍVEL no HTML
 * servido (SSR) e no FAQPage JSON-LD. Antes desta versão o schema saía no SSR,
 * mas o bloco visível vivia dentro do pacote lazy abaixo da dobra — o HTML
 * inicial tinha marcação sem conteúdo correspondente.
 *
 * Alterar aqui altera os dois lados ao mesmo tempo; nunca duplicar o texto.
 */
export interface HomeFaqItem {
  q: string;
  a: string;
}

export const HOME_FAQ: HomeFaqItem[] = [
  {
    q: "Quanto custa o atendimento?",
    a: `${REGRA_SUPORTE_REMOTO} ${NOTA_VISITA_PRESENCIAL} Coleta e entrega têm condições próprias.`,
  },
  {
    q: "Preciso saber qual é o defeito antes de chamar?",
    a: "Não. Descrever o sintoma já basta: o que aparece na tela, quando começou, se cai energia, se faz barulho. Identificar a causa é parte do nosso trabalho, não do seu.",
  },
  {
    q: "Vocês atendem em casa?",
    a: `Sim, quando a visita é compatível e há disponibilidade na região. ${NOTA_VISITA_PRESENCIAL} A cobertura e a janela de atendimento são confirmadas antes do agendamento.`,
  },
  {
    q: "Quanto tempo demora para o técnico chegar?",
    a: "Depende da agenda, da sua localização, da modalidade e do deslocamento. A janela só é confirmada após verificar a disponibilidade real; não prometemos prazo fixo de chegada. Os 20 minutos do suporte remoto são o limite para resolver o problema compatível, não o tempo de chegada ou resposta.",
  },
  {
    q: "Atendem empresas?",
    a: "Sim, sob demanda. Estações de trabalho, rede, impressoras e incidentes operacionais são avaliados caso a caso. Escopo, agenda e valor são apresentados para aprovação antes da execução.",
  },
  {
    q: "Fazem atendimento remoto?",
    a: `${REGRA_SUPORTE_REMOTO} O equipamento precisa ligar, iniciar o sistema e manter conexão estável. O acesso é autorizado e acompanhado pelo cliente; reparos físicos, peças e recuperação de dados em mídia danificada não entram nesta modalidade.`,
  },
  {
    q: "Trabalham com notebook?",
    a: "Atendemos diversas marcas e modelos, conforme compatibilidade, disponibilidade de peças e viabilidade técnica confirmadas na triagem. Lentidão, superaquecimento, falhas de inicialização, tela, teclado, bateria e upgrades podem exigir modalidades diferentes; peças são orçadas à parte.",
  },
  {
    q: "Fazem upgrade para SSD?",
    a: "Sim, com checagem de compatibilidade antes. Quando possível, o sistema é migrado para o SSD para você não perder programas e configurações. O SSD é peça e é cobrado à parte.",
  },
  {
    q: "Trabalham com computador gamer?",
    a: "Sim. Montagem, troca de plataforma, refrigeração, fonte e diagnóstico de instabilidade sob carga entram no mesmo escopo técnico.",
  },
  {
    q: "Recuperam arquivos?",
    a: "Fazemos a tentativa e explicamos o cenário real antes. Recuperação de dados não é garantida: depende do estado da mídia, e disco com falha mecânica interna exige laboratório especializado.",
  },
  {
    q: "O diagnóstico tem custo?",
    a: `O diagnóstico segue a modalidade aprovada: suporte remoto a partir de ${VALOR_SUPORTE_REMOTO_LABEL} somente se o problema compatível for resolvido em até ${TEMPO_SUPORTE_REMOTO_LABEL} (${HORARIO_NORMAL_LABEL}); visita a partir de ${VALOR_VISITA_LABEL} para ${TEMPO_VISITA_LABEL}; coleta e entrega com mínimo pré-aprovado de ${VALOR_COLETA_MINIMO_LABEL}. Nenhuma execução começa sem sua aprovação.`,
  },
  {
    q: "Peças estão incluídas?",
    a: "Não. Peças, componentes, licenças e materiais são orçados separadamente e só são comprados depois da sua aprovação.",
  },
  {
    q: "Como funciona a coleta?",
    a: `Na modalidade de diagnóstico com compromisso, coleta e entrega seguem o mínimo pré-aprovado de ${VALOR_COLETA_MINIMO_LABEL}. ${REGRA_CANCELAMENTO}`,
  },
  {
    q: "Os serviços têm garantia?",
    a: "Sim. O serviço executado tem 90 dias de garantia sobre a mão de obra, registrada por escrito no valor aprovado. Peças e componentes seguem a garantia do fornecedor ou fabricante.",
  },
];

export const buildHomeFaqSchema = () => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQ.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
});
