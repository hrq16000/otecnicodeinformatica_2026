/**
 * RODADA 8E — MAPA DE INTENÇÃO EDITORIAL (fonte única do cluster piloto)
 * ---------------------------------------------------------------------
 * Volume de busca ≠ intenção comercial. Cada URL do cluster declara aqui:
 *   • a intenção que ela serve (e só ela);
 *   • o pai de serviço, de problema e local quando existirem;
 *   • as URLs com as quais NÃO pode disputar a mesma consulta.
 *
 * Regras:
 *   1. Uma intenção por URL. "como formatar notebook" (informacional),
 *      "quanto custa formatar" (comercial) e "/servicos/formatacao"
 *      (comercial local) nunca compartilham página.
 *   2. Nenhuma rota aqui pode ser gerada de forma combinatória — esta
 *      rodada é editorial, não programática.
 *   3. O gate `check:content-intent` lê este arquivo; ele é a verdade.
 */

export const CONTENT_INTENTS = [
  "informational",
  "diagnostic",
  "commercial",
  "local_commercial",
] as const;
export type ContentIntent = (typeof CONTENT_INTENTS)[number];

export const CONTENT_INTENT_LABEL: Record<ContentIntent, string> = {
  informational: "Informacional (aprender a fazer / entender)",
  diagnostic: "Diagnóstica (descobrir a causa)",
  commercial: "Comercial (avaliar contratação, preço e escopo)",
  local_commercial: "Comercial local (contratar aqui)",
};

export type ContentNode = {
  /** Caminho canônico interno, sem query e sem barra final. */
  url: string;
  intent: ContentIntent;
  /** Tema principal — usado para detectar sobreposição. */
  topic: string;
  /** Consultas-alvo declaradas (referência humana, não usadas em runtime). */
  queries: string[];
  serviceParent?: string;
  problemParent?: string;
  localParent?: string;
  /** URLs que este nó deve linkar (ponte de intenção). */
  bridgesTo: string[];
  /** URLs próximas que NÃO podem virar cópia desta. */
  doNotDuplicate: string[];
  /** true quando a rota é nova nesta rodada; false quando é reaproveitada. */
  novaNestaRodada: boolean;
  justificativa: string;
};

/**
 * CLUSTER PILOTO — FORMATAÇÃO / LENTIDÃO / DIAGNÓSTICO.
 * Quatro URLs: duas editoriais (uma reaproveitada, uma nova) e duas já
 * existentes reaproveitadas como destino comercial e diagnóstico.
 */
export const PILOT_CLUSTER_ID = "formatacao-lentidao-diagnostico";

export const CONTENT_INTENT_MAP: ContentNode[] = [
  {
    url: "/blog/como-economizar-bateria-celular",
    intent: "diagnostic",
    topic: "mobile-bateria-consumo-diagnostico",
    queries: ["economizar bateria celular Android iPhone diagnosticar consumo autonomia"],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/como-fazer-backup-celular-android",
      "/blog/como-instalar-aplicativos-celular-com-seguranca",
    ],
    doNotDuplicate: [
      "/blog/como-deixar-celular-android-mais-rapido",
      "/blog/como-fazer-backup-celular-android",
      "/blog/como-transferir-dados-celular-novo",
    ],
    novaNestaRodada: false,
    justificativa: "Diagnóstico de autonomia e consumo de bateria no Android/iPhone, ajustes reversíveis e separação de defeito físico; não repete otimização de desempenho, backup ou instalação de aplicativos.",
  },
  {
    url: "/blog/como-instalar-aplicativos-celular-com-seguranca",
    intent: "informational",
    topic: "mobile-aplicativos-procedencia-permissoes",
    queries: ["instalar aplicativos celular Android iPhone verificar procedência permissões"],
    serviceParent: "/seguranca-dos-dados",
    bridgesTo: [
      "/blog/como-bloquear-acesso-internet-criancas",
      "/blog/como-proteger-computador-golpes-internet",
    ],
    doNotDuplicate: [
      "/blog/como-bloquear-acesso-internet-criancas",
      "/blog/como-proteger-computador-golpes-internet",
      "/blog/como-recuperar-conta-google-bloqueada",
    ],
    novaNestaRodada: false,
    justificativa: "Instalação segura de aplicativos em Android/iPhone, procedência, loja, permissões e sinais de fraude; não equivale a diagnóstico de malware já instalado, backup, recuperação de conta ou supervisão parental.",
  },
  {
    url: "/blog/linux-vs-windows-diferencas-qual-escolher",
    intent: "informational",
    topic: "sistemas-diferencas-operacionais",
    queries: [
      "diferenças de funcionamento Linux Windows",
      "comparar instalação programas e suporte"
    ],
    serviceParent: "/servicos/formatacao",
    bridgesTo: [
      "/blog/distribuicoes-linux-qual-melhor-para-voce",
      "/blog/linux-para-pc-antigo-leve-rapido",
      "/blog/trocar-windows-por-linux-vale-a-pena"
    ],
    doNotDuplicate: [
      "/blog/trocar-windows-por-linux-vale-a-pena",
      "/blog/distribuicoes-linux-qual-melhor-para-voce",
      "/blog/linux-para-pc-antigo-leve-rapido"
    ],
    novaNestaRodada: false,
    justificativa: "Comparação operacional de organização, pacotes, permissões e manutenção; não decisão de migração."
  },
  {
    url: "/blog/distribuicoes-linux-qual-melhor-para-voce",
    intent: "informational",
    topic: "linux-selecao-distribuicao-ciclo-suporte",
    queries: [
      "escolher distribuição Linux por ciclo de suporte e desktop"
    ],
    serviceParent: "/servicos/formatacao",
    bridgesTo: [
      "/blog/linux-para-pc-antigo-leve-rapido",
      "/blog/linux-vs-windows-diferencas-qual-escolher",
      "/blog/trocar-windows-por-linux-vale-a-pena"
    ],
    doNotDuplicate: [
      "/blog/trocar-windows-por-linux-vale-a-pena",
      "/blog/linux-vs-windows-diferencas-qual-escolher",
      "/blog/linux-para-pc-antigo-leve-rapido"
    ],
    novaNestaRodada: false,
    justificativa: "Escolha de distribuição pelo ciclo de suporte e manutenção; sem ensaio de hardware antigo."
  },
  {
    url: "/blog/linux-para-pc-antigo-leve-rapido",
    intent: "informational",
    topic: "linux-hardware-antigo-teste-viabilidade",
    queries: [
      "testar Linux leve em PC antigo arquitetura memória"
    ],
    serviceParent: "/servicos/upgrade-ssd-ram",
    bridgesTo: [
      "/blog/quando-trocar-computador-ou-reparar",
      "/blog/distribuicoes-linux-qual-melhor-para-voce",
      "/blog/trocar-windows-por-linux-vale-a-pena"
    ],
    doNotDuplicate: [
      "/blog/trocar-windows-por-linux-vale-a-pena",
      "/blog/distribuicoes-linux-qual-melhor-para-voce",
      "/blog/quando-trocar-computador-ou-reparar"
    ],
    novaNestaRodada: false,
    justificativa: "Teste de viabilidade de hardware antigo por arquitetura, saúde, live e tarefas reais; não decisão geral de migração nem ranking."
  },
  {
    url: "/blog/como-criar-conta-usuario-windows-criancas",
    intent: "informational",
    topic: "windows-conta-infantil-family-safety",
    queries: [
      "criar conta infantil Windows 11 Family Safety configurar"
    ],
    serviceParent: "/blog/como-trocar-papel-de-parede-tela-bloqueio-windows",
    bridgesTo: [
      "/blog/como-trocar-papel-de-parede-tela-bloqueio-windows",
      "/blog/como-imprimir-pdf-windows",
      "/blog/como-resetar-senha-windows"
    ],
    doNotDuplicate: [
      "/blog/como-trocar-papel-de-parede-tela-bloqueio-windows",
      "/blog/como-escolher-um-bom-antivirus"
    ],
    novaNestaRodada: false,
    justificativa: "Separação de contas, perfil padrão, vínculo familiar e teste de limites; não personalização, antivírus ou proteção geral."
  },
  {
    url: "/blog/como-fazer-manutencao-nobreak",
    intent: "informational",
    topic: "nobreak-carga-autoteste-inspecao-externa",
    queries: [
      "nobreak inspeção externa carga autoteste alarmes"
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    bridgesTo: [
      "/blog/organizacao-de-ti-para-pequenos-escritorios",
      "/blog/manutencao-preventiva-computador-guia"
    ],
    doNotDuplicate: [
      "/blog/manutencao-preventiva-de-computador-guia-completo"
    ],
    novaNestaRodada: false,
    justificativa: "Inspeção externa, inventário de carga, luzes, alarmes e autoteste do modelo, sem abrir o equipamento."
  },
  {
    url: "/blog/melhores-ferramentas-ia-gratuitas-2026",
    intent: "informational",
    topic: "ia-ferramentas-gratuitas-limites-custos",
    queries: [
      "IA grátis limites assinatura consumo API comparar ferramentas"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/como-usar-ia-no-dia-a-dia-dicas-praticas",
      "/blog/melhores-ias-para-programacao-2026"
    ],
    doNotDuplicate: [
      "/blog/como-usar-ia-no-dia-a-dia-dicas-praticas",
      "/blog/melhores-ias-para-programacao-2026"
    ],
    novaNestaRodada: false,
    justificativa: "Comparação de ferramentas de IA por gratuidade, limites condicionais, licença e cobrança de API; não tutorial de prompt nem comparação de programação."
  },
  {
    url: "/blog/melhores-ias-para-programacao-2026",
    intent: "informational",
    topic: "ia-programacao-avaliacao-codigo-privacidade",
    queries: [
      "assistentes IA programação comparar código permissões custo"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/como-criar-prompts-eficazes-chatgpt",
      "/blog/como-rodar-ia-localmente-no-pc"
    ],
    doNotDuplicate: [
      "/blog/como-criar-prompts-eficazes-chatgpt",
      "/blog/como-rodar-ia-localmente-no-pc"
    ],
    novaNestaRodada: false,
    justificativa: "Comparação de assistência à programação por contexto, permissões, privacidade, custos e validação humana; não é guia de prompts nem instalação local."
  },
  {
    url: "/blog/sinais-computador-com-virus",
    intent: "informational",
    topic: "malware-primeiros-minutos-contencao-evidencia",
    queries: [
      "sinais de vírus no computador"
    ],
    serviceParent: "/servicos/remocao-de-virus",
    bridgesTo: [
      "/blog/como-saber-se-pc-tem-virus-malware",
      "/blog/como-remover-virus-windows-iniciantes",
      "/blog/como-detectar-invasao-rede"
    ],
    doNotDuplicate: [
      "/blog/como-saber-se-pc-tem-virus-malware",
      "/blog/como-remover-virus-windows-iniciantes",
      "/blog/como-escolher-um-bom-antivirus"
    ],
    novaNestaRodada: false,
    justificativa: "Classificação de urgência e primeiros passos de contenção antes de assistência, especialmente quando há contas, ransomware ou dados em risco; o owner aprovado de diagnóstico por sinais e testes permanece distinto."
  },
  {
    url: "/blog/seguranca-digital-empresas-guia-2024",
    intent: "informational",
    topic: "empresa-seguranca-controles-governanca",
    queries: [
      "segurança digital para pequenas empresas"
    ],
    serviceParent: "/servicos/suporte-tecnico-empresarial",
    bridgesTo: [
      "/blog/como-configurar-vlan-rede-corporativa",
      "/blog/como-detectar-invasao-rede",
      "/blog/como-fazer-backup-completo-windows-11",
      "/blog/melhores-antivirus-2026-comparativo"
    ],
    doNotDuplicate: [
      "/blog/como-proteger-rede-wifi-empresa",
      "/blog/como-detectar-invasao-rede",
      "/blog/como-fazer-pentest-basico-rede"
    ],
    novaNestaRodada: false,
    justificativa: "Gestão e priorização de controles de segurança para PME; não configuração técnica de Wi-Fi/VLAN, pentest ou comparação de produtos."
  },
  {
    url: "/blog/como-detectar-invasao-rede",
    intent: "informational",
    topic: "rede-deteccao-correlacao-triagem-incidente",
    queries: [
      "como detectar possível invasão na rede"
    ],
    serviceParent: "/servicos/suporte-tecnico-empresarial",
    bridgesTo: [
      "/blog/sinais-computador-com-virus",
      "/blog/como-configurar-vlan-rede-corporativa",
      "/blog/como-fazer-pentest-basico-rede"
    ],
    doNotDuplicate: [
      "/blog/como-fazer-pentest-basico-rede",
      "/blog/como-saber-quem-esta-usando-meu-wifi",
      "/blog/seguranca-digital-empresas-guia-2024"
    ],
    novaNestaRodada: false,
    justificativa: "Detecção defensiva e correlação de eventos já disponíveis; não varredura ofensiva, pentest, bloqueio indiscriminado ou monitoramento de terceiros."
  },
  {
    url: "/blog/melhores-antivirus-2026-comparativo",
    intent: "informational",
    topic: "antivirus-comparacao-cenarios-residencial-empresarial",
    queries: [
      "antivírus em 2026"
    ],
    serviceParent: "/servicos/remocao-de-virus",
    bridgesTo: [
      "/blog/como-escolher-um-bom-antivirus",
      "/blog/sinais-computador-com-virus",
      "/blog/seguranca-digital-empresas-guia-2024"
    ],
    doNotDuplicate: [
      "/blog/como-escolher-um-bom-antivirus",
      "/blog/como-remover-virus-windows-iniciantes",
      "/blog/sinais-computador-com-virus"
    ],
    novaNestaRodada: false,
    justificativa: "Comparação por perfis e recursos verificáveis, sem ranking numérico de eficácia; guia geral de escolha continua complementar."
  },
  {
    url: "/blog/como-fazer-pentest-basico-rede",
    intent: "informational",
    topic: "pentest-laboratorio-escopo-relatorio",
    queries: [
      "pentest básico de rede"
    ],
    serviceParent: "/servicos/suporte-tecnico-empresarial",
    bridgesTo: [
      "/blog/como-detectar-invasao-rede",
      "/blog/como-configurar-vlan-rede-corporativa",
      "/blog/seguranca-digital-empresas-guia-2024"
    ],
    doNotDuplicate: [
      "/blog/como-detectar-invasao-rede",
      "/blog/como-configurar-vlan-rede-corporativa",
      "/blog/seguranca-digital-empresas-guia-2024"
    ],
    novaNestaRodada: false,
    justificativa: "Metodologia de avaliação em ambiente de laboratório próprio com escopo e evidência; não exploração de rede real, guia de ataque ou investigação de incidente."
  },
  {
    url: "/blog/como-recuperar-dados-hd-defeituoso",
    intent: "informational",
    topic: "hd-imagem-resgate-cadeia-copias",
    queries: [
      "hd defeituoso"
    ],
    serviceParent: "/servicos/recuperacao-de-dados",
    bridgesTo: [
      "/blog/como-recuperar-dados-hd-com-defeito",
      "/blog/disco-com-setores-defeituosos-smart-o-que-fazer",
      "/blog/como-fazer-backup-completo-windows-11"
    ],
    doNotDuplicate: [
      "/blog/como-recuperar-dados-hd-com-defeito",
      "/blog/disco-com-setores-defeituosos-smart-o-que-fazer",
      "/blog/backup-como-proteger-seus-arquivos"
    ],
    novaNestaRodada: false,
    justificativa: "Fluxo técnico de preservação, imagem de resgate, mapa, cópia mestre e entrega verificável após triagem; o artigo aprovado mantém diagnóstico geral do HD defeituoso."
  },
  {
    url: "/blog/como-fazer-backup-completo-windows-11",
    intent: "informational",
    topic: "windows11-backup-plano-recuperacao-completo",
    queries: [
      "backup completo no windows 11"
    ],
    serviceParent: "/servicos/recuperacao-de-dados",
    bridgesTo: [
      "/blog/historico-de-arquivos-windows-como-configurar",
      "/blog/como-testar-restauracao-de-backup",
      "/blog/como-recuperar-dados-hd-defeituoso"
    ],
    doNotDuplicate: [
      "/blog/historico-de-arquivos-windows-como-configurar",
      "/blog/como-testar-restauracao-de-backup",
      "/blog/backup-como-proteger-seus-arquivos"
    ],
    novaNestaRodada: false,
    justificativa: "Plano combinado para recuperação após perda do Windows ou migração: dados, configurações, mídia e chaves; não tutorial exclusivo de Histórico de Arquivos nem backup de fotos."
  },
  {
    url: "/blog/como-criar-prompts-eficazes-chatgpt",
    intent: "informational",
    topic: "ia-prompts-especificacao-verificacao",
    queries: [
      "ChatGPT especificar prompt contexto formato verificar resposta"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/como-usar-ia-no-dia-a-dia-dicas-praticas",
      "/blog/como-treinar-ia-customizada-fine-tuning",
      "/blog/ia-para-criacao-conteudo-profissional"
    ],
    doNotDuplicate: [
      "/blog/como-treinar-ia-customizada-fine-tuning"
    ],
    novaNestaRodada: false,
    justificativa: "Especificar instruções, contexto, formato e teste de resposta; não ajustar parâmetros do modelo nem escolher ferramenta de programação."
  },
  {
    url: "/blog/ia-para-pequenas-empresas-como-comecar",
    intent: "informational",
    topic: "ia-empresas-piloto-supervisao",
    queries: [
      "pequena empresa iniciar piloto IA medir critérios supervisionar"
    ],
    serviceParent: "/empresa-de-ti-curitiba",
    bridgesTo: [
      "/blog/automatizar-tarefas-com-ia-n8n-make",
      "/blog/como-treinar-ia-customizada-fine-tuning",
      "/blog/organizacao-de-ti-para-pequenos-escritorios"
    ],
    doNotDuplicate: [
      "/blog/automatizar-tarefas-com-ia-n8n-make",
      "/blog/office-365-guia-completo-empresas"
    ],
    novaNestaRodada: false,
    justificativa: "Governança e aceite de piloto empresarial de IA, com privacidade e responsável; não implantar automações n8n/Make nem promover contratação."
  },
  {
    url: "/blog/diferenca-llm-machine-learning-deep-learning",
    intent: "informational",
    topic: "ia-taxonomia-ml-dl-llm",
    queries: [
      "diferenças machine learning deep learning LLM taxonomia"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/inteligencia-artificial-evolucao-historia",
      "/blog/como-treinar-ia-customizada-fine-tuning"
    ],
    doNotDuplicate: [
      "/blog/como-treinar-ia-customizada-fine-tuning",
      "/blog/como-rodar-ia-localmente-no-pc"
    ],
    novaNestaRodada: false,
    justificativa: "Conceitos e taxonomia técnica com exemplos, sem orientar treinamento, instalação de modelos ou uso de ferramentas específicas."
  },
  {
    url: "/blog/office-365-vs-office-tradicional",
    intent: "informational",
    topic: "microsoft365-office2024-licenca-comparacao",
    queries: [
      "Microsoft 365 Office 2024 compra única assinatura ciclo suporte"
    ],
    serviceParent: "/empresa-de-ti-curitiba",
    bridgesTo: [
      "/blog/office-365-guia-completo-empresas",
      "/blog/configurar-email-outlook-office-365"
    ],
    doNotDuplicate: [
      "/blog/office-365-guia-completo-empresas",
      "/blog/configurar-email-outlook-office-365"
    ],
    novaNestaRodada: false,
    justificativa: "Comparação de direito de uso entre assinatura e compra única, incluindo ciclo de suporte; não planejamento de migração empresarial ou configuração de e-mail."
  },
  {
    url: "/blog/configurar-email-outlook-office-365",
    intent: "informational",
    topic: "outlook365-caixa-postal-configuracao-diagnostico",
    queries: [
      "Outlook conectar caixa postal Microsoft 365 diagnosticar autenticação"
    ],
    serviceParent: "/empresa-de-ti-curitiba",
    bridgesTo: [
      "/blog/office-365-guia-completo-empresas",
      "/blog/office-365-vs-office-tradicional"
    ],
    doNotDuplicate: [
      "/blog/office-365-guia-completo-empresas",
      "/blog/office-365-vs-office-tradicional"
    ],
    novaNestaRodada: false,
    justificativa: "Configurar cliente Outlook em caixa postal existente e verificar conta/conexão; não decidir plano/licença ou executar migração geral de domínio."
  },
  {
    url: "/blog/como-transferir-dados-celular-novo",
    intent: "informational",
    topic: "celular-troca-migracao-aceitacao",
    queries: [
      "celular novo transferência aparelho teste migração aceitação"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/como-fazer-backup-celular-android",
      "/blog/como-usar-google-fotos-iniciantes",
      "/blog/como-recuperar-conta-google-bloqueada"
    ],
    doNotDuplicate: [
      "/blog/como-fazer-backup-celular-android",
      "/blog/como-usar-google-fotos-iniciantes"
    ],
    novaNestaRodada: false,
    justificativa: "Migração pontual entre dispositivos e aceite antes de apagar o aparelho anterior; backup contínuo e gerenciamento de biblioteca de fotos permanecem separados."
  },
  {
    url: "/blog/como-recuperar-conta-google-bloqueada",
    intent: "informational",
    topic: "conta-google-recuperacao-legitima-reativa",
    queries: [
      "Google conta bloqueada recuperação titular etapas identificação"
    ],
    serviceParent: "/seguranca-dos-dados",
    bridgesTo: [
      "/blog/como-fazer-backup-celular-android",
      "/blog/como-transferir-dados-celular-novo",
      "/blog/como-configurar-2fa-em-tudo"
    ],
    doNotDuplicate: [
      "/blog/como-configurar-2fa-em-tudo",
      "/blog/como-recuperar-conta-hackeada"
    ],
    novaNestaRodada: false,
    justificativa: "Recuperação reativa e legítima do titular de Conta Google por meios oficiais; prevenção 2FA, incidente de invasão e desbloqueio de aparelhos são intenções distintas."
  },
  {
    url: "/blog/como-usar-google-fotos-iniciantes",
    intent: "informational",
    topic: "google-fotos-biblioteca-exclusao-controle",
    queries: [
      "Google Fotos biblioteca mídia exclusão liberar espaço backup"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/como-fazer-backup-celular-android",
      "/blog/como-transferir-dados-celular-novo"
    ],
    doNotDuplicate: [
      "/blog/como-fazer-backup-celular-android",
      "/blog/como-transferir-dados-celular-novo"
    ],
    novaNestaRodada: false,
    justificativa: "Gerenciar a biblioteca de fotos/vídeos, exclusão, cópia e espaço local; não fazer backup completo do Android ou migrar telefone."
  },
  {
    url: "/blog/wifi-lento-como-melhorar",
    intent: "diagnostic",
    topic: "wifi-desempenho-medicao-gargalo",
    queries: [
      "wi-fi lento"
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/como-melhorar-sinal-wifi-em-casa",
      "/blog/wifi-caindo-toda-hora",
      "/blog/como-mudar-nome-rede-wifi"
    ],
    doNotDuplicate: [
      "/blog/como-melhorar-sinal-wifi-em-casa",
      "/blog/wifi-caindo-toda-hora",
      "/blog/como-configurar-roteador-wifi-iniciantes"
    ],
    novaNestaRodada: false,
    justificativa: "Diagnóstico de desempenho mensurável de conexão que permanece conectada; cobertura residencial, desconexões e configuração inicial têm owners distintos."
  },
  {
    url: "/blog/como-configurar-rede-wifi-empresarial",
    intent: "informational",
    topic: "wifi-empresa-projeto-capacidade-aceite",
    queries: [
      "como configurar wi-fi empresarial"
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/como-configurar-vlan-rede-corporativa",
      "/blog/como-usar-rede-wifi-para-visitas",
      "/blog/como-montar-rack-de-rede"
    ],
    doNotDuplicate: [
      "/blog/como-proteger-rede-wifi-empresa",
      "/blog/como-configurar-vlan-rede-corporativa",
      "/blog/como-usar-rede-wifi-para-visitas"
    ],
    novaNestaRodada: false,
    justificativa: "Planejamento, implantação e aceite de Wi-Fi empresarial; não substitui guia de regras VLAN ou hardening específico."
  },
  {
    url: "/blog/como-crimpar-cabo-de-rede-rj45",
    intent: "informational",
    topic: "ethernet-terminacao-rj45-pinagem-teste",
    queries: [
      "como crimpar cabo de rede rj45"
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/como-montar-rack-de-rede",
      "/blog/computador-nao-conecta-na-internet-por-cabo",
      "/blog/como-configurar-rede-wifi-empresarial"
    ],
    doNotDuplicate: [
      "/blog/computador-nao-conecta-na-internet-por-cabo",
      "/blog/como-montar-rack-de-rede"
    ],
    novaNestaRodada: false,
    justificativa: "Terminação física de cabo Ethernet de cobre e prova do mapa de fios, não diagnóstico de internet ou projeto de rack."
  },
  {
    url: "/blog/como-montar-rack-de-rede",
    intent: "informational",
    topic: "rack-rede-dimensionamento-montagem-aceite",
    queries: [
      "como montar rack de rede"
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/como-crimpar-cabo-de-rede-rj45",
      "/blog/como-configurar-vlan-rede-corporativa",
      "/blog/como-configurar-rede-wifi-empresarial"
    ],
    doNotDuplicate: [
      "/blog/como-crimpar-cabo-de-rede-rj45",
      "/blog/como-configurar-vlan-rede-corporativa"
    ],
    novaNestaRodada: false,
    justificativa: "Infraestrutura física, fixação, organização e documentação; não configura lógico VLAN nem promete certificação."
  },
  {
    url: "/blog/como-configurar-vlan-rede-corporativa",
    intent: "informational",
    topic: "vlan-segmentacao-logica-regras-aceite",
    queries: [
      "como configurar vlan em rede corporativa"
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/como-configurar-rede-wifi-empresarial",
      "/blog/como-usar-rede-wifi-para-visitas",
      "/blog/como-detectar-invasao-rede"
    ],
    doNotDuplicate: [
      "/blog/como-configurar-rede-wifi-empresarial",
      "/blog/como-proteger-rede-wifi-empresa",
      "/blog/como-configurar-firewall-pfsense"
    ],
    novaNestaRodada: false,
    justificativa: "Implementação lógica de segmentação 802.1Q e regras inter-VLAN, sem repetir planejamento Wi-Fi ou gestão de segurança geral."
  },
  {
    url: "/blog/como-usar-rede-wifi-para-visitas",
    intent: "informational",
    topic: "wifi-convidados-isolamento-residencial",
    queries: [
      "como criar wi-fi de visitantes e confirmar isolamento da rede principal"
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/como-mudar-nome-rede-wifi",
      "/blog/como-trocar-senha-wifi",
      "/blog/como-configurar-vlan-rede-corporativa"
    ],
    doNotDuplicate: [
      "/blog/como-configurar-rede-wifi-empresarial",
      "/blog/como-trocar-senha-wifi",
      "/blog/como-configurar-vlan-rede-corporativa"
    ],
    novaNestaRodada: false,
    justificativa: "Ativação e teste de isolamento de hóspedes em rede doméstica ou pequena recepção, não gestão corporativa de VLAN nem troca de senha principal."
  },
  {
    url: "/blog/como-mudar-nome-rede-wifi",
    intent: "informational",
    topic: "wifi-ssid-renomeacao-reconexao",
    queries: [
      "como mudar o nome da rede wi-fi (ssid) sem perder a configuração"
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/como-usar-rede-wifi-para-visitas",
      "/blog/como-trocar-senha-wifi",
      "/blog/rede-wifi-nao-aparece-na-lista-o-que-verificar"
    ],
    doNotDuplicate: [
      "/blog/como-trocar-senha-wifi",
      "/blog/como-configurar-roteador-wifi-iniciantes",
      "/blog/rede-wifi-nao-aparece-na-lista-o-que-verificar"
    ],
    novaNestaRodada: false,
    justificativa: "Renomeação controlada de SSID e reconexão de clientes; não troca de senha, reparo de sinal ou configuração inicial de roteador."
  },
  {
    url: "/blog/como-deixar-computador-mais-rapido",
    intent: "informational",
    topic: "otimizacao-pc-funcional-medicao-reversivel",
    queries: [
      "otimização computador funcional medir ganho antes depois"
    ],
    serviceParent: "/servicos/upgrade-ssd-ram",
    bridgesTo: [
      "/blog/computador-lento-causas-solucoes",
      "/blog/memoria-ram-insuficiente-sintomas",
      "/blog/como-fazer-upgrade-ssd-nvme",
      "/blog/como-deixar-windows-11-mais-rapido-iniciantes"
    ],
    doNotDuplicate: [
      "/blog/computador-lento-causas-solucoes",
      "/blog/windows-11-lento-como-resolver",
      "/blog/como-deixar-windows-11-mais-rapido-iniciantes"
    ],
    novaNestaRodada: false,
    justificativa: "Ensaio de melhoria de computador funcional, uma mudança por vez e medição antes/depois; defeitos e lentidão no Windows 11 têm owners separados."
  },
  {
    url: "/blog/quando-trocar-computador-ou-reparar",
    intent: "informational",
    topic: "ciclo-vida-computador-reparo-upgrade-troca",
    queries: [
      "planejar vida útil computador reparar upgrade substituir"
    ],
    serviceParent: "/quando-nao-compensa",
    bridgesTo: [
      "/blog/como-instalar-windows-11-pc-antigo",
      "/blog/memoria-ram-insuficiente-sintomas",
      "/blog/diagnostico-tecnico-por-que-e-pago",
      "/quando-nao-compensa"
    ],
    doNotDuplicate: [
      "/quando-nao-compensa"
    ],
    novaNestaRodada: false,
    justificativa: "Planejamento de ciclo de vida: custo total, compatibilidade, suporte e continuidade. A avaliação comercial de consertar ou não e o defeito isolado mantêm seus próprios owners."
  },
  {
    url: "/blog/como-imprimir-pdf-windows",
    intent: "informational",
    topic: "windows-impressao-virtual-pdf-exportacao",
    queries: [
      "Windows imprimir PDF impressora virtual exportar páginas"
    ],
    serviceParent: "/conserto-impressora-curitiba",
    bridgesTo: [
      "/blog/como-instalar-impressora-windows-passo-a-passo"
    ],
    doNotDuplicate: [
      "/blog/como-instalar-impressora-windows-passo-a-passo"
    ],
    novaNestaRodada: false,
    justificativa: "Saída de documento em PDF por impressão virtual ou exportação preservando estrutura e acessibilidade; não instalação de impressora física nem gestão de Microsoft 365."
  },
  {
    url: "/blog/como-trocar-papel-de-parede-tela-bloqueio-windows",
    intent: "informational",
    topic: "windows-personalizacao-fundo-bloqueio",
    queries: [
      "Windows 10 11 alterar papel parede tela bloqueio monitores"
    ],
    serviceParent: "/servicos/formatacao",
    bridgesTo: [
      "/blog/windows-update-nao-funciona-o-que-verificar"
    ],
    doNotDuplicate: [
      "/blog/windows-update-nao-funciona-o-que-verificar"
    ],
    novaNestaRodada: false,
    justificativa: "Personalização visual de fundo e bloqueio, ajuste de imagem, monitores e limites de política organizacional; não abordar configuração de autenticação ou recuperação de conta."
  },
  {
    url: "/blog/windows-11-atualizacao-kb5074105-novidades",
    intent: "informational",
    topic: "windows11-kb5074105-arquivo-historico",
    queries: [
      "KB5074105 histórico 26200.7705 26100.7705"
    ],
    serviceParent: "/servicos/formatacao",
    bridgesTo: [
      "/blog/windows-update-nao-funciona-o-que-verificar",
      "/blog/como-atualizar-windows-corretamente"
    ],
    doNotDuplicate: [
      "/blog/como-atualizar-windows-corretamente",
      "/blog/windows-update-nao-funciona-o-que-verificar"
    ],
    novaNestaRodada: false,
    justificativa: "Arquivo técnico da KB5074105 opcional de 29/01/2026 e revisões documentadas, não recomendação de instalar pacote antigo nem guia genérico de Windows Update."
  },
  {
    url: "/blog/diagnostico-tecnico-por-que-e-pago",
    intent: "informational",
    topic: "diagnostico-tecnico-evidencia-validacao",
    queries: [
      "diagnóstico técnico registro evidências relatório validar reparo"
    ],
    serviceParent: "/diagnostico-tecnico",
    bridgesTo: [
      "/blog/quando-trocar-computador-ou-reparar",
      "/diagnostico-tecnico"
    ],
    doNotDuplicate: [
      "/diagnostico-tecnico",
      "/quando-nao-compensa"
    ],
    novaNestaRodada: false,
    justificativa: "Método de investigação e interpretação de evidências, o que pedir na conclusão e como validar resultados. Condições comerciais são exclusivas da página canônica."
  },
  {
    url: "/blog/office-365-guia-completo-empresas",
    intent: "informational",
    topic: "microsoft365-escolha-licencas-implantacao",
    queries: [
      "Microsoft 365 empresarial seleção licenças implantação por usuários"
    ],
    serviceParent: "/empresa-de-ti-curitiba",
    bridgesTo: [
      "/blog/organizacao-de-ti-para-pequenos-escritorios"
    ],
    doNotDuplicate: [
      "/blog/organizacao-de-ti-para-pequenos-escritorios"
    ],
    novaNestaRodada: false,
    justificativa: "Seleção de licença, implantação e aceitação empresarial de Microsoft 365; não configuração de uma conta Outlook nem comparação pessoal de assinatura."
  },
  {
    url: "/blog/como-rodar-ia-localmente-no-pc",
    intent: "informational",
    topic: "ia-local-dimensionamento-inferencia-offline",
    queries: [
      "IA local dimensionar memória testar inferência offline"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/como-escolher-uma-workstation"
    ],
    doNotDuplicate: [
      "/blog/como-escolher-uma-workstation"
    ],
    novaNestaRodada: false,
    justificativa: "Dimensionamento do hardware, preparação e verificação offline da inferência local; não geração de imagem ou ajuste de parâmetros."
  },
  {
    url: "/blog/automatizar-tarefas-com-ia-n8n-make",
    intent: "informational",
    topic: "ia-automacao-n8n-make-contingencia",
    queries: [
      "n8n Make fluxo piloto automação IA contingência"
    ],
    serviceParent: "/empresa-de-ti-curitiba",
    bridgesTo: [
      "/blog/ia-para-pequenas-empresas-como-comecar",
      "/blog/como-criar-prompts-eficazes-chatgpt"
    ],
    doNotDuplicate: [
      "/blog/organizacao-de-ti-para-pequenos-escritorios"
    ],
    novaNestaRodada: false,
    justificativa: "Implantação de fluxo de automação controlado com revisão humana, custos e contingência; não fine-tuning nem uso geral de IA."
  },
  {
    url: "/blog/como-treinar-ia-customizada-fine-tuning",
    intent: "informational",
    topic: "ia-ajuste-modelo-avaliacao-dados",
    queries: [
      "fine tuning avaliar adaptação parâmetros conjuntos independentes"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/como-rodar-ia-localmente-no-pc"
    ],
    doNotDuplicate: [
      "/blog/como-rodar-ia-localmente-no-pc"
    ],
    novaNestaRodada: false,
    justificativa: "Decidir, preparar e avaliar ajuste de parâmetros, em contraste com prompts e RAG; não ensinar download de modelos nem prometer disponibilidade. Rever cronograma após a data documentada."
  },
  {
    url: "/blog/como-fazer-backup-celular-android",
    intent: "informational",
    topic: "android-backup-continuo-restauracao",
    queries: [
      "backup Android testar recuperação dados aplicativos conta Google"
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/backup-como-proteger-seus-arquivos"
    ],
    doNotDuplicate: [
      "/blog/backup-como-proteger-seus-arquivos"
    ],
    novaNestaRodada: false,
    justificativa: "Backup contínuo, cobertura de aplicativos e prova de restauração em Android; distinto de migração pontual e backup exclusivo de fotografias."
  },
  // ── Rodada 8E — cluster piloto formatação / lentidão / diagnóstico.
  {
    url: "/blog/como-formatar-pc-sem-perder-arquivos",
    intent: "informational",
    topic: "formatacao-diy",
    queries: ["como formatar notebook", "como formatar o pc", "formatar notebook"],
    serviceParent: "/servicos/formatacao",
    problemParent: "/problemas/computador-lento",
    bridgesTo: [
      "/blog/quanto-custa-formatar-um-computador",
      "/problemas/computador-lento",
      "/diagnostico-tecnico",
      "/servicos/formatacao",
    ],
    doNotDuplicate: ["/servicos/formatacao", "/blog/como-instalar-windows-11-do-zero"],
    novaNestaRodada: false,
    justificativa:
      "Rota já existente, reescrita como guia autoral. Concentra a demanda informacional de maior volume sem prometer contratação e sem repetir cidade.",
  },
  {
    url: "/blog/quanto-custa-formatar-um-computador",
    intent: "commercial",
    topic: "formatacao-custo",
    queries: ["quanto custa formatar um computador", "preço formatação de notebook"],
    serviceParent: "/servicos/formatacao",
    bridgesTo: ["/servicos/formatacao", "/precos-e-politicas", "/diagnostico-tecnico"],
    doNotDuplicate: ["/blog/como-formatar-pc-sem-perder-arquivos", "/precos-e-politicas"],
    novaNestaRodada: true,
    justificativa:
      "Intenção de avaliação de custo, próxima da contratação, sem passo a passo de instalação. Usa exclusivamente a tabela comercial do projeto.",
  },
  {
    url: "/servicos/formatacao",
    intent: "local_commercial",
    topic: "formatacao-servico",
    queries: ["formatação de computador", "serviço de formatação"],
    localParent: "/tecnico-informatica-curitiba",
    bridgesTo: [
      "/blog/como-formatar-pc-sem-perder-arquivos",
      "/blog/quanto-custa-formatar-um-computador",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: ["/blog/como-formatar-pc-sem-perder-arquivos"],
    novaNestaRodada: false,
    justificativa:
      "Página de serviço já existente e canônica para contratação. Nesta rodada apenas recebe links de saída para os guias.",
  },
  {
    url: "/problemas/computador-lento",
    intent: "diagnostic",
    topic: "lentidao-diagnostico",
    queries: ["computador lento", "formatar resolve lentidão"],
    serviceParent: "/servicos/formatacao",
    bridgesTo: ["/blog/como-formatar-pc-sem-perder-arquivos", "/diagnostico-tecnico"],
    doNotDuplicate: ["/blog/windows-11-lento-como-resolver"],
    novaNestaRodada: false,
    justificativa:
      "Permanece diagnóstica (política de intenção inalterada). Ganha apenas um link explicativo para o guia de formatação.",
  },

  // ── Rodada 9B — pilares nacionais de autoridade editorial em informática.
  {
    url: "/blog/o-que-e-informatica",
    intent: "informational",
    topic: "informatica-definicao",
    queries: [
      "o que é informática",
      "o que significa informática",
      "o que informática faz",
      "informática é ciência",
    ],
    serviceParent: "/servicos",
    bridgesTo: ["/blog/informatica-basica", "/blog/como-aprender-informatica", "/blog"],
    doNotDuplicate: ["/blog/informatica-basica", "/blog/como-aprender-informatica"],
    novaNestaRodada: true,
    justificativa:
      "Pilar nacional DEFINITION. Responde de forma completa o que é informática, sem promessa de atendimento nacional e sem localização forçada.",
  },
  {
    url: "/blog/informatica-basica",
    intent: "informational",
    topic: "informatica-basica",
    queries: [
      "informática básica",
      "informática básica o que é",
      "informática básica curso",
      "informática básica para concurso",
    ],
    serviceParent: "/servicos",
    bridgesTo: ["/blog/o-que-e-informatica", "/blog/como-aprender-informatica", "/blog"],
    doNotDuplicate: ["/blog/o-que-e-informatica", "/blog/como-aprender-informatica"],
    novaNestaRodada: true,
    justificativa:
      "Pilar nacional DEFINITION/LEARNING. Explica o que se aprende em informática básica e para quem serve, sem competir com páginas de serviço local.",
  },
  {
    url: "/blog/como-aprender-informatica",
    intent: "informational",
    topic: "aprender-informatica",
    queries: [
      "como aprender informática",
      "como estudar informática",
      "informática para iniciantes",
      "qual curso de informática fazer",
    ],
    serviceParent: "/servicos",
    bridgesTo: ["/blog/o-que-e-informatica", "/blog/informatica-basica", "/blog"],
    doNotDuplicate: ["/blog/o-que-e-informatica", "/blog/informatica-basica"],
    novaNestaRodada: true,
    justificativa:
      "Pilar nacional LEARNING/COURSE. Oferece roteiro prático para aprender informática do zero, mantendo separação entre conteúdo educacional nacional e comercial local.",
  },
  // ── ONDA 10C — satélites de lentidão extrema e tela azul.
  {
    url: "/blog/limpar-arquivos-temporarios-windows",
    intent: "informational",
    topic: "limpeza de arquivos temporários e espaço livre no disco do sistema",
    queries: [
      "como limpar arquivos temporarios do windows",
      "liberar espaco no disco c",
      "sensor de armazenamento windows 11",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    problemParent: "/blog/computador-lento-causas-solucoes",
    bridgesTo: [
      "/blog/computador-lento-causas-solucoes",
      "/blog/quando-trocar-hd-por-ssd",
      "/servicos/manutencao-de-computador",
    ],
    doNotDuplicate: ["/blog/computador-lento-causas-solucoes"],
    novaNestaRodada: true,
    justificativa:
      "Satélite de execução: trata apenas espaço livre e limpeza segura. A triagem completa de lentidão permanece no pilar.",
  },
  {
    url: "/blog/memoria-ram-insuficiente-sintomas",
    intent: "diagnostic",
    topic: "identificação de falta de memória RAM e critério de upgrade",
    queries: [
      "sintomas de memoria ram insuficiente",
      "quanto de ram preciso windows 11",
      "como saber se preciso aumentar a memoria",
    ],
    serviceParent: "/servicos/upgrade-ssd-ram",
    problemParent: "/blog/computador-lento-causas-solucoes",
    bridgesTo: [
      "/blog/testar-memoria-ram-memtest86",
      "/blog/quando-trocar-hd-por-ssd",
      "/servicos/upgrade-ssd-ram",
    ],
    doNotDuplicate: ["/blog/testar-memoria-ram-memtest86"],
    novaNestaRodada: true,
    justificativa:
      "Satélite diagnóstico: separa falta de memória de gargalo de disco e define compatibilidade. O teste de defeito fica no satélite do Memtest86+.",
  },
  {
    url: "/blog/codigos-de-erro-tela-azul-windows",
    intent: "diagnostic",
    topic: "leitura e interpretação dos códigos de parada da tela azul",
    queries: [
      "codigos de erro tela azul windows",
      "memory management tela azul",
      "irql not less or equal o que significa",
    ],
    serviceParent: "/diagnostico-tecnico",
    problemParent: "/blog/como-resolver-tela-azul-windows",
    bridgesTo: [
      "/blog/como-resolver-tela-azul-windows",
      "/blog/testar-memoria-ram-memtest86",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: ["/blog/como-resolver-tela-azul-windows"],
    novaNestaRodada: true,
    justificativa:
      "Satélite de referência: catálogo dos códigos e do que cada um sugere. A sequência de eliminação permanece no pilar da tela azul.",
  },
  {
    url: "/blog/testar-memoria-ram-memtest86",
    intent: "informational",
    topic: "teste de memória RAM fora do sistema operacional",
    queries: [
      "como testar memoria ram",
      "memtest86 passo a passo",
      "quantas passagens memtest",
    ],
    serviceParent: "/diagnostico-tecnico",
    problemParent: "/blog/como-resolver-tela-azul-windows",
    bridgesTo: [
      "/blog/codigos-de-erro-tela-azul-windows",
      "/blog/memoria-ram-insuficiente-sintomas",
      "/servicos/upgrade-ssd-ram",
    ],
    doNotDuplicate: ["/blog/memoria-ram-insuficiente-sintomas"],
    novaNestaRodada: true,
    justificativa:
      "Satélite de procedimento: apenas o teste e a leitura do resultado. O critério de quantidade de memória fica no satélite de sintomas.",
  },
  // ── ONDA 9C — cluster "computador entra direto na BIOS".
  {
    url: "/blog/computador-entra-direto-na-bios",
    intent: "diagnostic",
    topic: "computador para na tela de configuração da BIOS",
    queries: [
      "computador entra direto na bios",
      "pc volta para bios",
      "pc abre a bios e nao inicia windows",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    problemParent: "/diagnostico-tecnico",
    bridgesTo: [
      "/blog/erro-no-bootable-device-como-resolver",
      "/blog/troquei-o-ssd-e-o-pc-so-abre-a-bios",
      "/diagnostico-tecnico",
      "/servicos/manutencao-de-computador",
    ],
    doNotDuplicate: [
      "/blog/erro-no-bootable-device-como-resolver",
      "/blog/troquei-o-ssd-e-o-pc-so-abre-a-bios",
      "/blog/notebook-nao-liga-o-que-fazer",
    ],
    novaNestaRodada: true,
    justificativa:
      "Pilar diagnóstico do cluster: cobre a triagem entre as quatro causas (detecção, modo de boot, CMOS, Fast Boot) e distribui para os satélites. Não repete o reparo por comando nem o cenário de disco novo.",
  },
  {
    url: "/blog/erro-no-bootable-device-como-resolver",
    intent: "informational",
    topic: "reparo do carregador de inicialização do Windows",
    queries: [
      "no bootable device",
      "boot device not found como resolver",
      "bootrec rebuildbcd",
    ],
    serviceParent: "/diagnostico-tecnico",
    problemParent: "/blog/computador-entra-direto-na-bios",
    bridgesTo: [
      "/blog/computador-entra-direto-na-bios",
      "/blog/como-instalar-windows-11-do-zero",
      "/blog/como-clonar-hd-para-ssd",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: [
      "/blog/computador-entra-direto-na-bios",
      "/blog/como-instalar-windows-11-do-zero",
    ],
    novaNestaRodada: true,
    justificativa:
      "Satélite de execução: só trata o cenário em que o disco é detectado e o carregador falhou. A triagem de causas fica no pilar; a criação da mídia fica no guia de instalação.",
  },
  {
    url: "/blog/troquei-o-ssd-e-o-pc-so-abre-a-bios",
    intent: "informational",
    topic: "disco novo instalado sem sistema operacional",
    queries: [
      "troquei o ssd e o pc nao liga o windows",
      "ssd novo so abre a bios",
      "configurar m.2 na bios",
    ],
    serviceParent: "/servicos/upgrade-ssd-ram",
    problemParent: "/blog/computador-entra-direto-na-bios",
    bridgesTo: [
      "/blog/computador-entra-direto-na-bios",
      "/blog/como-fazer-upgrade-ssd-nvme",
      "/blog/como-instalar-windows-11-do-zero",
      "/servicos/upgrade-ssd-ram",
    ],
    doNotDuplicate: [
      "/blog/computador-entra-direto-na-bios",
      "/blog/erro-no-bootable-device-como-resolver",
      "/blog/como-fazer-upgrade-ssd-nvme",
    ],
    novaNestaRodada: true,
    justificativa:
      "Satélite de cenário pós-upgrade: explica por que disco novo para no Setup e como configurar o slot M.2. Compatibilidade de compra permanece no guia de NVMe; reparo de carregador permanece no satélite de boot.",
  },
  {
    url: "/blog/botao-power-nao-funciona-jump-start-placa-mae",
    intent: "diagnostic",
    topic: "isolamento do botão de partida frontal pelo conector da placa-mãe",
    queries: [
      "botao power do pc nao funciona",
      "ligar pc pela placa mae sem botao",
      "pino power sw placa mae",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    problemParent: "/blog/notebook-nao-liga-o-que-fazer",
    bridgesTo: [
      "/blog/como-testar-fonte-de-alimentacao-pc",
      "/blog/como-diagnosticar-placa-mae-defeituosa",
      "/servicos/manutencao-de-computador",
    ],
    doNotDuplicate: ["/blog/como-diagnosticar-placa-mae-defeituosa"],
    novaNestaRodada: true,
    justificativa:
      "Satélite diagnóstico restrito ao acionamento de partida: elimina o botão frontal antes de investigar fonte ou placa, que permanecem nos artigos próprios.",
  },
  {
    url: "/blog/curto-circuito-placa-mae-como-identificar",
    intent: "diagnostic",
    topic: "identificação de curto de alimentação e isolamento por bancada mínima",
    queries: [
      "pc liga e desliga na hora",
      "curto circuito placa mae sintomas",
      "capacitor estufado placa mae",
    ],
    serviceParent: "/diagnostico-tecnico",
    problemParent: "/blog/como-diagnosticar-placa-mae-defeituosa",
    bridgesTo: [
      "/blog/como-testar-fonte-de-alimentacao-pc",
      "/blog/como-diagnosticar-placa-mae-defeituosa",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: ["/blog/como-diagnosticar-placa-mae-defeituosa"],
    novaNestaRodada: true,
    justificativa:
      "Satélite do padrão liga-e-desliga imediato: método de isolamento por remoção, sem repetir o diagnóstico geral de placa-mãe.",
  },
  {
    url: "/blog/bios-corrompida-reset-cmos-atualizacao",
    intent: "informational",
    topic: "reset de CMOS e recuperação de firmware da placa-mãe",
    queries: [
      "como resetar a bios",
      "bios corrompida o que fazer",
      "tirar bateria da placa mae reset",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    problemParent: "/blog/computador-entra-direto-na-bios",
    bridgesTo: [
      "/blog/computador-entra-direto-na-bios",
      "/blog/curto-circuito-placa-mae-como-identificar",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: ["/blog/computador-entra-direto-na-bios"],
    novaNestaRodada: true,
    justificativa:
      "Satélite de procedimento: separa perda de configuração (CMOS) de firmware corrompido. A configuração de boot permanece no pilar da BIOS.",
  },
  // ── Onda 11C — guias técnicos profundos (manutenção, periféricos e backup).
  {
    url: "/blog/manutencao-preventiva-de-computador-guia-completo",
    intent: "informational",
    topic: "rotina de manutenção preventiva por frequência",
    queries: [
      "manutencao preventiva de computador",
      "com que frequencia fazer manutencao no pc",
      "checklist de manutencao de computador",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    problemParent: "/problemas/computador-lento",
    bridgesTo: [
      "/blog/como-limpar-notebook-por-dentro",
      "/blog/como-testar-restauracao-de-backup",
      "/servicos/manutencao-de-computador",
    ],
    doNotDuplicate: [
      "/blog/como-limpar-notebook-por-dentro",
      "/blog/como-trocar-pasta-termica-notebook",
    ],
    novaNestaRodada: true,
    justificativa:
      "Pilar de cadência: define o que verificar e quando. Os procedimentos manuais (limpeza e pasta térmica) permanecem nos artigos próprios.",
  },
  {
    url: "/blog/dispositivo-usb-nao-reconhecido-o-que-fazer",
    intent: "diagnostic",
    topic: "isolamento de falha em periférico USB",
    queries: [
      "dispositivo usb nao reconhecido",
      "porta usb nao funciona",
      "pendrive nao aparece no computador",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    bridgesTo: [
      "/blog/webcam-usb-nao-e-detectada",
      "/blog/como-testar-fonte-de-alimentacao-pc",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: ["/blog/webcam-usb-nao-e-detectada"],
    novaNestaRodada: true,
    justificativa:
      "Diagnóstico genérico de conexão USB (porta, cabo, alimentação). O caso específico de webcam continua com página própria e não é repetido aqui.",
  },
  {
    url: "/blog/como-testar-restauracao-de-backup",
    intent: "informational",
    topic: "verificação e teste de restauração de cópias",
    queries: [
      "como testar backup",
      "teste de restauracao de backup",
      "meu backup funciona mesmo",
    ],
    serviceParent: "/servicos/backup-para-empresas",
    bridgesTo: [
      "/decisoes/nuvem-ou-hd-externo",
      "/decisoes/backup-antes-da-manutencao",
      "/servicos/backup-para-empresas",
    ],
    doNotDuplicate: [
      "/blog/backup-nuvem-empresas-qual-escolher",
      "/decisoes/nuvem-ou-hd-externo",
    ],
    novaNestaRodada: true,
    justificativa:
      "Tema não coberto: a escolha de destino já existe em outra URL; aqui o objeto é a prova de que a cópia restaura.",
  },
  // ── Onda 11D — térmica, mídia removível e versionamento de arquivos.
  {
    url: "/blog/como-monitorar-temperatura-do-computador",
    intent: "diagnostic",
    topic: "medição e interpretação de temperatura por componente",
    queries: [
      "como monitorar temperatura do pc",
      "temperatura normal do processador",
      "pc fica lento quando esquenta",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    problemParent: "/problemas/computador-lento",
    bridgesTo: [
      "/blog/manutencao-preventiva-de-computador-guia-completo",
      "/blog/notebook-superaquecendo-o-que-fazer",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: [
      "/blog/notebook-superaquecendo-o-que-fazer",
      "/blog/como-trocar-pasta-termica-notebook",
    ],
    novaNestaRodada: true,
    justificativa:
      "Objeto é o método de medição e a leitura da tendência térmica. O sintoma de superaquecimento e os procedimentos manuais permanecem nas URLs próprias.",
  },
  {
    url: "/blog/pendrive-somente-leitura-protegido-contra-gravacao",
    intent: "diagnostic",
    topic: "mídia removível em estado somente leitura",
    queries: [
      "pendrive protegido contra gravacao",
      "pendrive somente leitura",
      "cartao de memoria nao deixa gravar",
    ],
    serviceParent: "/servicos/recuperacao-de-dados",
    bridgesTo: [
      "/blog/dispositivo-usb-nao-reconhecido-o-que-fazer",
      "/blog/como-testar-restauracao-de-backup",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: ["/blog/dispositivo-usb-nao-reconhecido-o-que-fazer"],
    novaNestaRodada: true,
    justificativa:
      "Caso específico em que a mídia é reconhecida mas recusa escrita. O guia geral trata do dispositivo que nem aparece e não é repetido aqui.",
  },
  {
    url: "/blog/historico-de-arquivos-windows-como-configurar",
    intent: "informational",
    topic: "configuração de versionamento nativo de arquivos",
    queries: [
      "historico de arquivos windows",
      "versoes anteriores de arquivo windows",
      "como configurar backup no windows",
    ],
    serviceParent: "/servicos/backup-para-empresas",
    bridgesTo: [
      "/blog/como-testar-restauracao-de-backup",
      "/decisoes/backup-antes-da-manutencao",
      "/servicos/backup-para-empresas",
    ],
    doNotDuplicate: [
      "/blog/como-testar-restauracao-de-backup",
      "/blog/backup-como-proteger-seus-arquivos",
    ],
    novaNestaRodada: true,
    justificativa:
      "Objeto é a configuração do recurso nativo de versões. A prova de restauração e a estratégia geral de cópias continuam em URLs próprias.",
  },
  // ── Onda 11E — vídeo, energia de notebook e migração de arquivos.
  {
    url: "/blog/monitor-sem-sinal-o-que-verificar",
    intent: "diagnostic",
    topic: "ausência de sinal de vídeo entre computador e monitor",
    queries: [
      "monitor sem sinal",
      "pc liga mas nao aparece imagem",
      "no signal no monitor",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    bridgesTo: [
      "/blog/como-diagnosticar-placa-mae-defeituosa",
      "/blog/como-testar-fonte-de-alimentacao-pc",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: [
      "/blog/notebook-nao-liga-o-que-fazer",
      "/blog/computador-entra-direto-na-bios",
    ],
    novaNestaRodada: true,
    justificativa:
      "Objeto é o caminho do vídeo com o equipamento energizado. Falta total de energia e parada na BIOS continuam nas URLs próprias.",
  },
  {
    url: "/blog/bateria-de-notebook-nao-carrega-o-que-verificar",
    intent: "diagnostic",
    topic: "falha de carga e capacidade real da bateria de notebook",
    queries: [
      "bateria de notebook nao carrega",
      "conectado nao carregando",
      "notebook nao reconhece a bateria",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    bridgesTo: [
      "/blog/como-monitorar-temperatura-do-computador",
      "/blog/notebook-superaquecendo-o-que-fazer",
      "/decisoes/backup-antes-da-manutencao",
    ],
    doNotDuplicate: [
      "/blog/notebook-nao-liga-o-que-fazer",
      "/blog/notebook-superaquecendo-o-que-fazer",
    ],
    novaNestaRodada: true,
    justificativa:
      "Trata do equipamento que funciona na tomada mas não carrega. O notebook que não dá sinal de vida permanece em URL separada.",
  },
  {
    url: "/blog/como-migrar-arquivos-para-um-computador-novo",
    intent: "informational",
    topic: "transferência única de dados na troca de equipamento",
    queries: [
      "migrar arquivos para computador novo",
      "transferir arquivos entre computadores",
      "trocar de pc sem perder arquivos",
    ],
    serviceParent: "/servicos/backup-para-empresas",
    bridgesTo: [
      "/blog/historico-de-arquivos-windows-como-configurar",
      "/blog/como-testar-restauracao-de-backup",
      "/decisoes/nuvem-ou-hd-externo",
    ],
    doNotDuplicate: [
      "/blog/backup-como-proteger-seus-arquivos",
      "/blog/como-formatar-pc-sem-perder-arquivos",
    ],
    novaNestaRodada: true,
    justificativa:
      "Evento pontual de troca de máquina, com inventário e conferência. Rotina contínua de cópia e reinstalação do sistema seguem em URLs próprias.",
  },
  {
    url: "/blog/teclado-de-notebook-nao-funciona-o-que-verificar",
    intent: "diagnostic",
    topic: "teclado interno de notebook que parou de responder",
    queries: [
      "teclado do notebook nao funciona",
      "teclas do notebook nao respondem",
      "teclado do notebook digitando letra errada",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    bridgesTo: [
      "/blog/dispositivo-usb-nao-reconhecido-o-que-fazer",
      "/blog/backup-como-proteger-seus-arquivos",
      "/servicos/manutencao-de-notebook",
    ],
    doNotDuplicate: [
      "/blog/notebook-nao-liga-o-que-fazer",
      "/blog/dispositivo-usb-nao-reconhecido-o-que-fazer",
    ],
    novaNestaRodada: true,
    justificativa:
      "Periférico integrado com testes próprios (comparação USB, layout e acessibilidade), limites do diagnóstico sem desmontagem e parada por líquido. Não repete o roteiro de máquina que não liga nem o de USB não reconhecido.",
  },
  {
    url: "/blog/computador-desliga-sozinho-o-que-verificar",
    intent: "diagnostic",
    topic: "desligamento repentino do computador durante o uso",
    queries: [
      "computador desliga sozinho",
      "pc desliga do nada",
      "computador desliga sozinho quando esquenta",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    bridgesTo: [
      "/blog/como-testar-fonte-de-alimentacao-pc",
      "/blog/como-monitorar-temperatura-do-computador",
      "/decisoes/backup-antes-da-manutencao",
    ],
    doNotDuplicate: [
      "/blog/notebook-superaquecendo-o-que-fazer",
      "/blog/notebook-nao-liga-o-que-fazer",
    ],
    novaNestaRodada: true,
    justificativa:
      "Corte de energia com máquina funcionando é sintoma distinto de superaquecimento de notebook e de máquina que não liga; o eixo aqui é o padrão temporal do desligamento.",
  },
  {
    url: "/blog/computador-nao-conecta-na-internet-por-cabo",
    intent: "diagnostic",
    topic: "ausência de conexão em rede cabeada Ethernet",
    queries: [
      "cabo de rede conectado sem internet",
      "computador nao conecta na internet por cabo",
      "cabo de rede desconectado windows",
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/internet-lenta-provedor-ou-roteador",
      "/servicos/redes-e-wifi",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: [
      "/blog/internet-lenta-provedor-ou-roteador",
      "/blog/como-melhorar-sinal-wifi-em-casa",
    ],
    novaNestaRodada: true,
    justificativa:
      "Rede cabeada tem cadeia física própria (cabo, porta, placa, enlace). Velocidade de conexão e cobertura Wi-Fi continuam em URLs distintas.",
  },
  {
    url: "/blog/ventoinha-do-computador-fazendo-barulho-o-que-verificar",
    intent: "diagnostic",
    topic: "ruído anormal de ventoinha em computador ou notebook",
    queries: [
      "ventoinha do pc fazendo barulho",
      "cooler do notebook muito barulhento",
      "ventoinha acelerando sozinha",
    ],
    serviceParent: "/servicos/manutencao-de-computador",
    bridgesTo: [
      "/blog/manutencao-preventiva-de-computador-guia-completo",
      "/blog/como-limpar-notebook-por-dentro",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: [
      "/blog/notebook-superaquecendo-o-que-fazer",
      "/blog/computador-desliga-sozinho-o-que-verificar",
    ],
    novaNestaRodada: true,
    justificativa:
      "O eixo é o som e o que ele indica (obstrução, rolamento, fixação, rotação exigida). Superaquecimento e desligamento têm sintomas e roteiros próprios.",
  },
  {
    url: "/blog/rede-wifi-nao-aparece-na-lista-o-que-verificar",
    intent: "diagnostic",
    topic: "rede Wi-Fi que não aparece na lista de redes disponíveis",
    queries: [
      "rede wifi nao aparece na lista",
      "notebook nao encontra a rede wifi",
      "rede 5ghz nao aparece",
    ],
    serviceParent: "/servicos/redes-e-wifi",
    bridgesTo: [
      "/blog/como-configurar-roteador-wifi-iniciantes",
      "/blog/computador-nao-conecta-na-internet-por-cabo",
      "/servicos/redes-e-wifi",
    ],
    doNotDuplicate: [
      "/blog/wifi-lento-como-melhorar",
      "/blog/como-configurar-repetidor-wifi",
    ],
    novaNestaRodada: true,
    justificativa:
      "Rede invisível é problema de visibilidade do sinal, não de velocidade ou cobertura: banda, canal, SSID oculto e adaptador desligado formam uma cadeia própria.",
  },
  {
    url: "/blog/arquivo-corrompido-nao-abre-o-que-fazer",
    intent: "diagnostic",
    topic: "arquivo que não abre por corrupção de dados",
    queries: [
      "arquivo corrompido nao abre",
      "documento do word corrompido",
      "como recuperar arquivo danificado",
    ],
    serviceParent: "/servicos/recuperacao-de-dados",
    bridgesTo: [
      "/blog/como-recuperar-dados-hd-com-defeito",
      "/blog/historico-de-arquivos-windows-como-configurar",
      "/servicos/recuperacao-de-dados",
    ],
    doNotDuplicate: [
      "/blog/como-recuperar-dados-hd-com-defeito",
      "/blog/como-testar-restauracao-de-backup",
    ],
    novaNestaRodada: true,
    justificativa:
      "O escopo é o arquivo individual que não abre, com trabalho sobre cópia e versões anteriores. Disco com defeito e rotina de backup continuam em URLs distintas.",
  },
  {
    url: "/blog/como-usar-rsync-backup-linux",
    intent: "informational",
    topic: "cópia e sincronização de arquivos com rsync dentro de uma estratégia de backup",
    queries: [
      "rsync backup linux",
      "como usar rsync",
      "rsync dry run delete",
    ],
    serviceParent: "/servicos/backup-para-empresas",
    bridgesTo: [
      "/blog/backup-como-proteger-seus-arquivos",
      "/blog/como-testar-restauracao-de-backup",
      "/decisoes/nuvem-ou-hd-externo",
    ],
    doNotDuplicate: [
      "/blog/backup-como-proteger-seus-arquivos",
      "/blog/como-testar-restauracao-de-backup",
      "/blog/como-fazer-backup-na-nuvem",
    ],
    novaNestaRodada: false,
    justificativa:
      "Owner específico do uso do rsync: sintaxe, direção da cópia, barra final, dry-run, exclusões e --delete. Estratégia geral de backup, prova de restauração e backup em nuvem permanecem em URLs próprias.",
  },
  {
    url: "/blog/como-configurar-ssh-seguro-linux",
    intent: "informational",
    topic: "configuração segura do servidor OpenSSH com autenticação por chave e prevenção de lockout",
    queries: [
      "configurar ssh seguro linux",
      "ssh chave publica linux",
      "desativar senha ssh sem perder acesso",
    ],
    serviceParent: "/servicos/suporte-tecnico-empresarial",
    bridgesTo: [
      "/blog/como-configurar-firewall-ufw-linux",
      "/blog/comandos-linux-essenciais-iniciantes",
      "/diagnostico-tecnico",
    ],
    doNotDuplicate: [
      "/blog/como-configurar-firewall-ufw-linux",
      "/blog/como-configurar-2fa-em-tudo",
    ],
    novaNestaRodada: false,
    justificativa:
      "Owner do acesso remoto OpenSSH: chaves, autenticação, usuários permitidos, validação do daemon e rollback. Firewall e MFA permanecem em owners separados.",
  },
  {
    url: "/blog/como-gerenciar-pacotes-apt-dnf-linux",
    intent: "informational",
    topic: "gerenciamento seguro de pacotes Linux com APT e DNF/DNF5",
    queries: [
      "apt linux comandos",
      "dnf5 comandos",
      "instalar atualizar remover pacotes linux",
    ],
    serviceParent: "/servicos/suporte-tecnico-empresarial",
    bridgesTo: [
      "/blog/comandos-linux-essenciais-iniciantes",
      "/blog/como-configurar-ssh-seguro-linux",
      "/blog/como-instalar-ubuntu-do-zero",
    ],
    doNotDuplicate: [
      "/blog/comandos-linux-essenciais-iniciantes",
      "/blog/como-instalar-ubuntu-do-zero",
    ],
    novaNestaRodada: false,
    justificativa:
      "Owner de transações de pacotes e repositórios. Comandos básicos do shell e instalação do sistema operacional permanecem em URLs próprias.",
  },
  {
    url: "/blog/comandos-linux-essenciais-iniciantes",
    intent: "informational",
    topic: "fundamentos do terminal Linux para iniciantes com uso seguro de arquivos, pipes, permissões e processos",
    queries: [
      "comandos linux iniciantes",
      "comandos básicos linux",
      "como usar terminal linux",
    ],
    serviceParent: "/guia-tecnico-informatica",
    bridgesTo: [
      "/blog/informatica-basica",
      "/blog/como-gerenciar-pacotes-apt-dnf-linux",
      "/blog/como-configurar-ssh-seguro-linux",
    ],
    doNotDuplicate: [
      "/blog/como-gerenciar-pacotes-apt-dnf-linux",
      "/blog/como-configurar-ssh-seguro-linux",
    ],
    novaNestaRodada: false,
    justificativa:
      "Owner dos fundamentos do shell e manipulação segura de caminhos/arquivos. Pacotes, SSH e administração especializada permanecem em URLs próprias.",
  },
];

/** Nó do mapa por URL canônica (sem barra final). */
export function contentNode(url: string): ContentNode | undefined {
  const p = (url || "").replace(/\/+$/, "") || "/";
  return CONTENT_INTENT_MAP.find((n) => n.url === p);
}

/** URLs editoriais do cluster piloto (as que vivem em /blog). */
export const PILOT_EDITORIAL_URLS = CONTENT_INTENT_MAP.filter((n) => n.url.startsWith("/blog/")).map(
  (n) => n.url,
);

/**
 * Intenção declarada de uma rota editorial. Sem declaração, devolve
 * `undefined` — nunca chuta "commercial" para inflar relatório.
 */
export function declaredIntent(url: string): ContentIntent | undefined {
  return contentNode(url)?.intent;
}
