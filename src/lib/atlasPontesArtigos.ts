/**
 * PONTES ARTIGO-PILAR → ATLAS (rodada incremental).
 *
 * Fecha o grafo no sentido inverso: o Atlas já aponta para o blog (via
 * `proximosPassos` em `atlasAprofundamento.ts`); aqui cada artigo-pilar
 * estratégico declara a qual tema do Atlas pertence e por quê.
 *
 * Regras:
 *  - fail-closed: sem entrada curada, nada renderiza (nunca template genérico);
 *  - texto próprio por artigo — repetição criaria bloco boilerplate;
 *  - nenhuma URL nova: todo destino já existe no portal;
 *  - conteúdo informativo, sem CTA comercial.
 */
import { ATLAS_TEMAS, type AtlasTema } from "@/lib/atlasInformatica";

export interface AtlasPonteArtigo {
  temaId: string;
  porQue: string;
  /** Passo seguinte natural depois da leitura (rota existente). */
  proximoPasso: { rotulo: string; to: string; contexto: string };
}

export const ATLAS_PONTES_ARTIGOS: Record<string, AtlasPonteArtigo> = {
  "como-economizar-bateria-celular": {
    temaId: "fundamentos",
    porQue: "Diagnóstico de autonomia e consumo de bateria no Android/iPhone, ajustes reversíveis e separação de defeito físico; não repete otimização de desempenho, backup ou instalação de aplicativos.",
    proximoPasso: {
      rotulo: "Backup antes de assistência",
      to: "/blog/como-fazer-backup-celular-android",
      contexto: "Diagnóstico de autonomia e consumo de bateria no Android/iPhone, ajustes reversíveis e separação de defeito físico; não repete otimização de desempenho, backup ou instalação de aplicativos.",
    },
  },
  "como-instalar-aplicativos-celular-com-seguranca": {
    temaId: "seguranca-privacidade",
    porQue: "Instalação segura de aplicativos em Android/iPhone, procedência, loja, permissões e sinais de fraude; não equivale a diagnóstico de malware já instalado, backup, recuperação de conta ou supervisão parental.",
    proximoPasso: {
      rotulo: "Proteção contra golpes na internet",
      to: "/blog/como-proteger-computador-golpes-internet",
      contexto: "Instalação segura de aplicativos em Android/iPhone, procedência, loja, permissões e sinais de fraude; não equivale a diagnóstico de malware já instalado, backup, recuperação de conta ou supervisão parental.",
    },
  },
  "linux-vs-windows-diferencas-qual-escolher": {
    temaId: "fundamentos",
    porQue: "Comparação operacional de organização, pacotes, permissões e manutenção; não decisão de migração.",
    proximoPasso: {
      rotulo: "Decisão de migração Windows para Linux",
      to: "/blog/trocar-windows-por-linux-vale-a-pena",
      contexto: "Comparação operacional de organização, pacotes, permissões e manutenção; não decisão de migração."
    }
  },
  "distribuicoes-linux-qual-melhor-para-voce": {
    temaId: "fundamentos",
    porQue: "Escolha de distribuição pelo ciclo de suporte e manutenção; sem ensaio de hardware antigo.",
    proximoPasso: {
      rotulo: "Comparação operacional Linux e Windows",
      to: "/blog/linux-vs-windows-diferencas-qual-escolher",
      contexto: "Escolha de distribuição pelo ciclo de suporte e manutenção; sem ensaio de hardware antigo."
    }
  },
  "linux-para-pc-antigo-leve-rapido": {
    temaId: "hardware-upgrades",
    porQue: "Teste de viabilidade de hardware antigo por arquitetura, saúde, live e tarefas reais; não decisão geral de migração nem ranking.",
    proximoPasso: {
      rotulo: "Escolha de distribuição",
      to: "/blog/distribuicoes-linux-qual-melhor-para-voce",
      contexto: "Teste de viabilidade de hardware antigo por arquitetura, saúde, live e tarefas reais; não decisão geral de migração nem ranking."
    }
  },
  "como-criar-conta-usuario-windows-criancas": {
    temaId: "fundamentos",
    porQue: "Separação de contas, perfil padrão, vínculo familiar e teste de limites; não personalização, antivírus ou proteção geral.",
    proximoPasso: {
      rotulo: "Personalização individual do Windows",
      to: "/blog/como-trocar-papel-de-parede-tela-bloqueio-windows",
      contexto: "Separação de contas, perfil padrão, vínculo familiar e teste de limites; não personalização, antivírus ou proteção geral."
    }
  },
  "como-fazer-manutencao-nobreak": {
    temaId: "manutencao-preventiva",
    porQue: "Inspeção externa, inventário de carga, luzes, alarmes e autoteste do modelo, sem abrir o equipamento.",
    proximoPasso: {
      rotulo: "Manutenção preventiva de computador: o guia completo",
      to: "/blog/manutencao-preventiva-de-computador-guia-completo",
      contexto: "Inspeção externa, inventário de carga, luzes, alarmes e autoteste do modelo, sem abrir o equipamento."
    }
  },
  "melhores-ferramentas-ia-gratuitas-2026": {
    temaId: "fundamentos",
    porQue: "Comparação de ferramentas de IA por gratuidade, limites condicionais, licença e cobrança de API; não tutorial de prompt nem comparação de programação.",
    proximoPasso: {
      rotulo: "Fundamentos de informática",
      to: "/blog/informatica-basica",
      contexto: "Comparação de ferramentas de IA por gratuidade, limites condicionais, licença e cobrança de API; não tutorial de prompt nem comparação de programação."
    }
  },
  "melhores-ias-para-programacao-2026": {
    temaId: "fundamentos",
    porQue: "Comparação de assistência à programação por contexto, permissões, privacidade, custos e validação humana; não é guia de prompts nem instalação local.",
    proximoPasso: {
      rotulo: "Escolher uma workstation conforme a carga de trabalho",
      to: "/blog/como-escolher-uma-workstation",
      contexto: "Comparação de assistência à programação por contexto, permissões, privacidade, custos e validação humana; não é guia de prompts nem instalação local."
    }
  },
  "sinais-computador-com-virus": {
    temaId: "seguranca-privacidade",
    porQue: "Classificação de urgência e primeiros passos de contenção antes de assistência, especialmente quando há contas, ransomware ou dados em risco; o owner aprovado de diagnóstico por sinais e testes permanece distinto.",
    proximoPasso: {
      rotulo: "verificações de suspeita de malware",
      to: "/blog/como-saber-se-pc-tem-virus-malware",
      contexto: "Classificação de urgência e primeiros passos de contenção antes de assistência, especialmente quando há contas, ransomware ou dados em risco; o owner aprovado de diagnóstico por sinais e testes permanece distinto."
    }
  },
  "seguranca-digital-empresas-guia-2024": {
    temaId: "informatica-empresas",
    porQue: "Gestão e priorização de controles de segurança para PME; não configuração técnica de Wi-Fi/VLAN, pentest ou comparação de produtos.",
    proximoPasso: {
      rotulo: "segmentação de rede",
      to: "/blog/como-configurar-vlan-rede-corporativa",
      contexto: "Gestão e priorização de controles de segurança para PME; não configuração técnica de Wi-Fi/VLAN, pentest ou comparação de produtos."
    }
  },
  "como-detectar-invasao-rede": {
    temaId: "seguranca-privacidade",
    porQue: "Detecção defensiva e correlação de eventos já disponíveis; não varredura ofensiva, pentest, bloqueio indiscriminado ou monitoramento de terceiros.",
    proximoPasso: {
      rotulo: "triagem de suspeita no computador",
      to: "/blog/sinais-computador-com-virus",
      contexto: "Detecção defensiva e correlação de eventos já disponíveis; não varredura ofensiva, pentest, bloqueio indiscriminado ou monitoramento de terceiros."
    }
  },
  "melhores-antivirus-2026-comparativo": {
    temaId: "seguranca-privacidade",
    porQue: "Comparação por perfis e recursos verificáveis, sem ranking numérico de eficácia; guia geral de escolha continua complementar.",
    proximoPasso: {
      rotulo: "critérios gerais de seleção",
      to: "/blog/como-escolher-um-bom-antivirus",
      contexto: "Comparação por perfis e recursos verificáveis, sem ranking numérico de eficácia; guia geral de escolha continua complementar."
    }
  },
  "como-fazer-pentest-basico-rede": {
    temaId: "seguranca-privacidade",
    porQue: "Metodologia de avaliação em ambiente de laboratório próprio com escopo e evidência; não exploração de rede real, guia de ataque ou investigação de incidente.",
    proximoPasso: {
      rotulo: "detecção defensiva por logs",
      to: "/blog/como-detectar-invasao-rede",
      contexto: "Metodologia de avaliação em ambiente de laboratório próprio com escopo e evidência; não exploração de rede real, guia de ataque ou investigação de incidente."
    }
  },
  "como-recuperar-dados-hd-defeituoso": {
    temaId: "dados-backup",
    porQue: "Fluxo técnico de preservação, imagem de resgate, mapa, cópia mestre e entrega verificável após triagem; o artigo aprovado mantém diagnóstico geral do HD defeituoso.",
    proximoPasso: {
      rotulo: "diagnóstico e recuperação de HD",
      to: "/blog/como-recuperar-dados-hd-com-defeito",
      contexto: "Fluxo técnico de preservação, imagem de resgate, mapa, cópia mestre e entrega verificável após triagem; o artigo aprovado mantém diagnóstico geral do HD defeituoso."
    }
  },
  "como-fazer-backup-completo-windows-11": {
    temaId: "dados-backup",
    porQue: "Plano combinado para recuperação após perda do Windows ou migração: dados, configurações, mídia e chaves; não tutorial exclusivo de Histórico de Arquivos nem backup de fotos.",
    proximoPasso: {
      rotulo: "Histórico de Arquivos",
      to: "/blog/historico-de-arquivos-windows-como-configurar",
      contexto: "Plano combinado para recuperação após perda do Windows ou migração: dados, configurações, mídia e chaves; não tutorial exclusivo de Histórico de Arquivos nem backup de fotos."
    }
  },
  "como-criar-prompts-eficazes-chatgpt": {
    temaId: "fundamentos",
    porQue: "Especificar instruções, contexto, formato e teste de resposta; não ajustar parâmetros do modelo nem escolher ferramenta de programação.",
    proximoPasso: {
      rotulo: "Informática básica: conhecimentos, conteúdos e habilidades essenciais",
      to: "/blog/informatica-basica",
      contexto: "Especificar instruções, contexto, formato e teste de resposta; não ajustar parâmetros do modelo nem escolher ferramenta de programação."
    }
  },
  "ia-para-pequenas-empresas-como-comecar": {
    temaId: "informatica-empresas",
    porQue: "Governança e aceite de piloto empresarial de IA, com privacidade e responsável; não implantar automações n8n/Make nem promover contratação.",
    proximoPasso: {
      rotulo: "Organização de TI para pequenos escritórios: inventário, contas, backup e rotina sem burocracia",
      to: "/blog/organizacao-de-ti-para-pequenos-escritorios",
      contexto: "Governança e aceite de piloto empresarial de IA, com privacidade e responsável; não implantar automações n8n/Make nem promover contratação."
    }
  },
  "diferenca-llm-machine-learning-deep-learning": {
    temaId: "fundamentos",
    porQue: "Conceitos e taxonomia técnica com exemplos, sem orientar treinamento, instalação de modelos ou uso de ferramentas específicas.",
    proximoPasso: {
      rotulo: "O que é informática? Significado, áreas, exemplos e diferença para TI e computação",
      to: "/blog/o-que-e-informatica",
      contexto: "Conceitos e taxonomia técnica com exemplos, sem orientar treinamento, instalação de modelos ou uso de ferramentas específicas."
    }
  },
  "office-365-vs-office-tradicional": {
    temaId: "informatica-empresas",
    porQue: "Comparação de direito de uso entre assinatura e compra única, incluindo ciclo de suporte; não planejamento de migração empresarial ou configuração de e-mail.",
    proximoPasso: {
      rotulo: "Organização de TI para pequenos escritórios: inventário, contas, backup e rotina sem burocracia",
      to: "/blog/organizacao-de-ti-para-pequenos-escritorios",
      contexto: "Comparação de direito de uso entre assinatura e compra única, incluindo ciclo de suporte; não planejamento de migração empresarial ou configuração de e-mail."
    }
  },
  "configurar-email-outlook-office-365": {
    temaId: "informatica-empresas",
    porQue: "Configurar cliente Outlook em caixa postal existente e verificar conta/conexão; não decidir plano/licença ou executar migração geral de domínio.",
    proximoPasso: {
      rotulo: "Organização de TI para pequenos escritórios: inventário, contas, backup e rotina sem burocracia",
      to: "/blog/organizacao-de-ti-para-pequenos-escritorios",
      contexto: "Configurar cliente Outlook em caixa postal existente e verificar conta/conexão; não decidir plano/licença ou executar migração geral de domínio."
    }
  },
  "como-transferir-dados-celular-novo": {
    temaId: "dados-backup",
    porQue: "Migração pontual entre dispositivos e aceite antes de apagar o aparelho anterior; backup contínuo e gerenciamento de biblioteca de fotos permanecem separados.",
    proximoPasso: {
      rotulo: "Como migrar arquivos para um computador novo sem perder nada",
      to: "/blog/como-migrar-arquivos-para-um-computador-novo",
      contexto: "Migração pontual entre dispositivos e aceite antes de apagar o aparelho anterior; backup contínuo e gerenciamento de biblioteca de fotos permanecem separados."
    }
  },
  "como-recuperar-conta-google-bloqueada": {
    temaId: "seguranca-privacidade",
    porQue: "Recuperação reativa e legítima do titular de Conta Google por meios oficiais; prevenção 2FA, incidente de invasão e desbloqueio de aparelhos são intenções distintas.",
    proximoPasso: {
      rotulo: "Como Configurar 2FA e MFA sem Perder o Acesso",
      to: "/blog/como-configurar-2fa-em-tudo",
      contexto: "Recuperação reativa e legítima do titular de Conta Google por meios oficiais; prevenção 2FA, incidente de invasão e desbloqueio de aparelhos são intenções distintas."
    }
  },
  "como-usar-google-fotos-iniciantes": {
    temaId: "dados-backup",
    porQue: "Gerenciar a biblioteca de fotos/vídeos, exclusão, cópia e espaço local; não fazer backup completo do Android ou migrar telefone.",
    proximoPasso: {
      rotulo: "Como fazer backup de fotos no Windows e comprovar que a cópia funciona",
      to: "/blog/como-fazer-backup-fotos-windows-iniciantes",
      contexto: "Gerenciar a biblioteca de fotos/vídeos, exclusão, cópia e espaço local; não fazer backup completo do Android ou migrar telefone."
    }
  },
  "wifi-lento-como-melhorar": {
    temaId: "redes-wifi",
    porQue: "Diagnóstico de desempenho mensurável de conexão que permanece conectada; cobertura residencial, desconexões e configuração inicial têm owners distintos.",
    proximoPasso: {
      rotulo: "Como configurar um roteador Wi-Fi do zero, sem complicação",
      to: "/blog/como-configurar-roteador-wifi-iniciantes",
      contexto: "Diagnóstico de desempenho mensurável de conexão que permanece conectada; cobertura residencial, desconexões e configuração inicial têm owners distintos."
    }
  },
  "como-configurar-rede-wifi-empresarial": {
    temaId: "redes-wifi",
    porQue: "Planejamento, implantação e aceite de Wi-Fi empresarial; não substitui guia de regras VLAN ou hardening específico.",
    proximoPasso: {
      rotulo: "Como Proteger a Rede Wi-Fi da Sua Empresa: Guia Técnico",
      to: "/blog/como-proteger-rede-wifi-empresa",
      contexto: "Planejamento, implantação e aceite de Wi-Fi empresarial; não substitui guia de regras VLAN ou hardening específico."
    }
  },
  "como-crimpar-cabo-de-rede-rj45": {
    temaId: "redes-wifi",
    porQue: "Terminação física de cabo Ethernet de cobre e prova do mapa de fios, não diagnóstico de internet ou projeto de rack.",
    proximoPasso: {
      rotulo: "Computador não conecta na internet por cabo: o que verificar",
      to: "/blog/computador-nao-conecta-na-internet-por-cabo",
      contexto: "Terminação física de cabo Ethernet de cobre e prova do mapa de fios, não diagnóstico de internet ou projeto de rack."
    }
  },
  "como-montar-rack-de-rede": {
    temaId: "redes-wifi",
    porQue: "Infraestrutura física, fixação, organização e documentação; não configura lógico VLAN nem promete certificação.",
    proximoPasso: {
      rotulo: "Como configurar Wi-Fi empresarial: projeto, capacidade e aceite",
      to: "/blog/como-configurar-rede-wifi-empresarial",
      contexto: "Infraestrutura física, fixação, organização e documentação; não configura lógico VLAN nem promete certificação."
    }
  },
  "como-configurar-vlan-rede-corporativa": {
    temaId: "redes-wifi",
    porQue: "Implementação lógica de segmentação 802.1Q e regras inter-VLAN, sem repetir planejamento Wi-Fi ou gestão de segurança geral.",
    proximoPasso: {
      rotulo: "Como Proteger a Rede Wi-Fi da Sua Empresa: Guia Técnico",
      to: "/blog/como-proteger-rede-wifi-empresa",
      contexto: "Implementação lógica de segmentação 802.1Q e regras inter-VLAN, sem repetir planejamento Wi-Fi ou gestão de segurança geral."
    }
  },
  "como-usar-rede-wifi-para-visitas": {
    temaId: "redes-wifi",
    porQue: "Ativação e teste de isolamento de hóspedes em rede doméstica ou pequena recepção, não gestão corporativa de VLAN nem troca de senha principal.",
    proximoPasso: {
      rotulo: "Como configurar um roteador Wi-Fi do zero, sem complicação",
      to: "/blog/como-configurar-roteador-wifi-iniciantes",
      contexto: "Ativação e teste de isolamento de hóspedes em rede doméstica ou pequena recepção, não gestão corporativa de VLAN nem troca de senha principal."
    }
  },
  "como-mudar-nome-rede-wifi": {
    temaId: "redes-wifi",
    porQue: "Renomeação controlada de SSID e reconexão de clientes; não troca de senha, reparo de sinal ou configuração inicial de roteador.",
    proximoPasso: {
      rotulo: "Como configurar um roteador Wi-Fi do zero, sem complicação",
      to: "/blog/como-configurar-roteador-wifi-iniciantes",
      contexto: "Renomeação controlada de SSID e reconexão de clientes; não troca de senha, reparo de sinal ou configuração inicial de roteador."
    }
  },
  "como-deixar-computador-mais-rapido": {
    temaId: "hardware-upgrades",
    porQue: "Ensaio de melhoria de computador funcional, uma mudança por vez e medição antes/depois; defeitos e lentidão no Windows 11 têm owners separados.",
    proximoPasso: {
      rotulo: "Windows 11 lento: como deixar o PC mais rápido sem truques",
      to: "/blog/como-deixar-windows-11-mais-rapido-iniciantes",
      contexto: "Ensaio de melhoria de computador funcional, uma mudança por vez e medição antes/depois; defeitos e lentidão no Windows 11 têm owners separados."
    }
  },
  "quando-trocar-computador-ou-reparar": {
    temaId: "hardware-upgrades",
    porQue: "Planejamento de ciclo de vida: custo total, compatibilidade, suporte e continuidade. A avaliação comercial de consertar ou não e o defeito isolado mantêm seus próprios owners.",
    proximoPasso: {
      rotulo: "Windows 11 vale a pena em 2026? Como decidir antes de migrar",
      to: "/blog/windows-11-vale-a-pena-atualizar",
      contexto: "Planejamento de ciclo de vida: custo total, compatibilidade, suporte e continuidade. A avaliação comercial de consertar ou não e o defeito isolado mantêm seus próprios owners."
    }
  },
  "como-imprimir-pdf-windows": {
    temaId: "windows-inicializacao",
    porQue: "Saída de documento em PDF por impressão virtual ou exportação preservando estrutura e acessibilidade; não instalação de impressora física nem gestão de Microsoft 365.",
    proximoPasso: {
      rotulo: "Instalar impressora no Windows: por que ela some da rede e como deixar a instalação estável",
      to: "/blog/como-instalar-impressora-windows-passo-a-passo",
      contexto: "Saída de documento em PDF por impressão virtual ou exportação preservando estrutura e acessibilidade; não instalação de impressora física nem gestão de Microsoft 365."
    }
  },
  "como-trocar-papel-de-parede-tela-bloqueio-windows": {
    temaId: "windows-inicializacao",
    porQue: "Personalização visual de fundo e bloqueio, ajuste de imagem, monitores e limites de política organizacional; não abordar configuração de autenticação ou recuperação de conta.",
    proximoPasso: {
      rotulo: "Windows 11 vale a pena em 2026? Como decidir antes de migrar",
      to: "/blog/windows-11-vale-a-pena-atualizar",
      contexto: "Personalização visual de fundo e bloqueio, ajuste de imagem, monitores e limites de política organizacional; não abordar configuração de autenticação ou recuperação de conta."
    }
  },
  "windows-11-atualizacao-kb5074105-novidades": {
    temaId: "windows-inicializacao",
    porQue: "Arquivo técnico da KB5074105 opcional de 29/01/2026 e revisões documentadas, não recomendação de instalar pacote antigo nem guia genérico de Windows Update.",
    proximoPasso: {
      rotulo: "Como atualizar o Windows 11 com segurança e o que fazer quando falha",
      to: "/blog/como-atualizar-windows-corretamente",
      contexto: "Arquivo técnico da KB5074105 opcional de 29/01/2026 e revisões documentadas, não recomendação de instalar pacote antigo nem guia genérico de Windows Update."
    }
  },
  "diagnostico-tecnico-por-que-e-pago": {
    temaId: "manutencao-preventiva",
    porQue: "Método de investigação e interpretação de evidências, o que pedir na conclusão e como validar resultados. Condições comerciais são exclusivas da página canônica.",
    proximoPasso: {
      rotulo: "Como monitorar a temperatura do computador (e quando ela é problema)",
      to: "/blog/como-monitorar-temperatura-do-computador",
      contexto: "Método de investigação e interpretação de evidências, o que pedir na conclusão e como validar resultados. Condições comerciais são exclusivas da página canônica."
    }
  },
  "office-365-guia-completo-empresas": {
    temaId: "informatica-empresas",
    porQue: "Seleção de licença, implantação e aceitação empresarial de Microsoft 365; não configuração de uma conta Outlook nem comparação pessoal de assinatura.",
    proximoPasso: {
      rotulo: "Organização de TI para pequenos escritórios",
      to: "/blog/organizacao-de-ti-para-pequenos-escritorios",
      contexto: "Seleção de licença, implantação e aceitação empresarial de Microsoft 365; não configuração de uma conta Outlook nem comparação pessoal de assinatura."
    }
  },
  "como-rodar-ia-localmente-no-pc": {
    temaId: "hardware-upgrades",
    porQue: "Dimensionamento do hardware, preparação e verificação offline da inferência local; não geração de imagem ou ajuste de parâmetros.",
    proximoPasso: {
      rotulo: "Dimensionamento de workstation",
      to: "/blog/como-escolher-uma-workstation",
      contexto: "Dimensionamento do hardware, preparação e verificação offline da inferência local; não geração de imagem ou ajuste de parâmetros."
    }
  },
  "automatizar-tarefas-com-ia-n8n-make": {
    temaId: "informatica-empresas",
    porQue: "Implantação de fluxo de automação controlado com revisão humana, custos e contingência; não fine-tuning nem uso geral de IA.",
    proximoPasso: {
      rotulo: "Organização de TI para pequenos escritórios",
      to: "/blog/organizacao-de-ti-para-pequenos-escritorios",
      contexto: "Implantação de fluxo de automação controlado com revisão humana, custos e contingência; não fine-tuning nem uso geral de IA."
    }
  },
  "como-treinar-ia-customizada-fine-tuning": {
    temaId: "informatica-empresas",
    porQue: "Decidir, preparar e avaliar ajuste de parâmetros, em contraste com prompts e RAG; não ensinar download de modelos nem prometer disponibilidade. Rever cronograma após a data documentada.",
    proximoPasso: {
      rotulo: "Inferência local e limites",
      to: "/blog/como-rodar-ia-localmente-no-pc",
      contexto: "Decidir, preparar e avaliar ajuste de parâmetros, em contraste com prompts e RAG; não ensinar download de modelos nem prometer disponibilidade. Rever cronograma após a data documentada."
    }
  },
  "como-fazer-backup-celular-android": {
    temaId: "dados-backup",
    porQue: "Backup contínuo, cobertura de aplicativos e prova de restauração em Android; distinto de migração pontual e backup exclusivo de fotografias.",
    proximoPasso: {
      rotulo: "Princípios de backup",
      to: "/blog/backup-como-proteger-seus-arquivos",
      contexto: "Backup contínuo, cobertura de aplicativos e prova de restauração em Android; distinto de migração pontual e backup exclusivo de fotografias."
    }
  },
  "como-configurar-backup-automatizado": {
    temaId: "dados-backup",
    porQue: "Planeje cópias automáticas separadas, configure o Histórico de Arquivos ou o OneDrive conforme o objetivo e confira se consegue restaurar versões.",
    proximoPasso: { rotulo: "Teste de restauração de backup", to: "/blog/como-testar-restauracao-de-backup", contexto: "Verifique se as cópias permitem restaurar os arquivos." },
  },
  "como-fazer-manutencao-impressora": {
    "temaId": "manutencao-preventiva",
    "porQue": "Qualidade de impressão, papel e manutenção física permitida pelo fabricante; configuração e fila têm owners próprios.",
    "proximoPasso": {
      "rotulo": "Instalação da impressora no Windows",
      "to": "/blog/como-instalar-impressora-windows-passo-a-passo",
      "contexto": "Qualidade de impressão, papel e manutenção física permitida pelo fabricante; configuração e fila têm owners próprios."
    }
  },
  "como-fazer-overclock-cpu-com-seguranca": {
    "temaId": "hardware-upgrades",
    "porQue": "Decisão sobre alteração fora do funcionamento padrão e limites de garantia e estabilidade; temperatura sozinha ou montagem gamer não são o mesmo objetivo.",
    "proximoPasso": {
      "rotulo": "Temperatura e sinais de limite",
      "to": "/blog/como-monitorar-temperatura-do-computador",
      "contexto": "Decisão sobre alteração fora do funcionamento padrão e limites de garantia e estabilidade; temperatura sozinha ou montagem gamer não são o mesmo objetivo."
    }
  },
  "como-instalar-windows-11-pc-antigo": {
    "temaId": "windows-inicializacao",
    "porQue": "A leitura identifica o requisito que bloqueia um PC específico; o guia de migração decide se vale atualizar, e o de instalação limpa assume compatibilidade já confirmada.",
    "proximoPasso": {
      "rotulo": "Windows 11: avaliar a migração",
      "to": "/blog/windows-11-vale-a-pena-atualizar",
      "contexto": "A leitura identifica o requisito que bloqueia um PC específico; o guia de migração decide se vale atualizar, e o de instalação limpa assume compatibilidade já confirmada."
    }
  },
  "como-montar-pc-do-zero-guia-completo": {
    "temaId": "hardware-upgrades",
    "porQue": "Executa montagem de peças já selecionadas e primeiro POST; planejamento gamer escolhe peças antes e diagnóstico de placa trata falha existente.",
    "proximoPasso": {
      "rotulo": "Planejamento de configuração",
      "to": "/blog/como-montar-pc-gamer-2026",
      "contexto": "Executa montagem de peças já selecionadas e primeiro POST; planejamento gamer escolhe peças antes e diagnóstico de placa trata falha existente."
    }
  },
  "como-montar-pc-gamer-2026": {
    "temaId": "hardware-upgrades",
    "porQue": "Escolha do conjunto por carga real e orçamento, não sequência física, não promessa de FPS nem oferta comercial.",
    "proximoPasso": {
      "rotulo": "Montagem física e primeiro POST",
      "to": "/blog/como-montar-pc-do-zero-guia-completo",
      "contexto": "Escolha do conjunto por carga real e orçamento, não sequência física, não promessa de FPS nem oferta comercial."
    }
  },
  "dicas-manter-notebook-funcionando-bem": {
    "temaId": "manutencao-preventiva",
    "porQue": "Conservação diária antes de aparecer defeito; não é tutorial de desmontagem nem diagnóstico de bateria que não carrega.",
    "proximoPasso": {
      "rotulo": "Limpeza interna do notebook",
      "to": "/blog/como-limpar-notebook-por-dentro",
      "contexto": "Conservação diária antes de aparecer defeito; não é tutorial de desmontagem nem diagnóstico de bateria que não carrega."
    }
  },
  "manutencao-preventiva-computador-guia": {
    "temaId": "manutencao-preventiva",
    "porQue": "Rotina periódica do desktop funcional, histórico e critérios de mudança; não diagnostica um computador já defeituoso.",
    "proximoPasso": {
      "rotulo": "Monitoramento térmico",
      "to": "/blog/como-monitorar-temperatura-do-computador",
      "contexto": "Rotina periódica do desktop funcional, histórico e critérios de mudança; não diagnostica um computador já defeituoso."
    }
  },
  "phishing-como-identificar-golpes": {
    temaId: "seguranca-privacidade",
    porQue: "Aprenda a verificar links e remetentes sem abrir mensagens suspeitas e saiba o que fazer após clicar, informar senha ou instalar um arquivo.",
    proximoPasso: {
      rotulo: "como configurar 2fa em tudo",
      to: "/blog/como-configurar-2fa-em-tudo",
      contexto: "Revise o procedimento relacionado para complementar a decisão.",
    },
  },
  "como-criar-script-bash-iniciantes": {
    temaId: "fundamentos",
    porQue: "Escreva e valide um script Bash que recebe argumentos, verifica arquivos e retorna erros sem alterar dados reais.",
    proximoPasso: {
      rotulo: "Comandos essenciais do Linux",
      to: "/blog/comandos-linux-essenciais-iniciantes",
      contexto: "Revise o procedimento relacionado antes de avançar para um ambiente real.",
    },
  },
  "como-configurar-servidor-web-apache-nginx-linux": {
    temaId: "informatica-empresas",
    porQue: "Prepare um servidor web em laboratório, identifique a porta, valide hosts virtuais e faça rollback sem expor serviços desnecessários.",
    proximoPasso: {
      rotulo: "Diagnóstico de serviços systemd",
      to: "/blog/como-usar-systemd-linux",
      contexto: "Revise o procedimento relacionado antes de avançar para um ambiente real.",
    },
  },
  "como-instalar-lamp-stack-ubuntu": {
    temaId: "informatica-empresas",
    porQue: "Monte a pilha LAMP em ambiente isolado e valide separadamente HTTP, PHP, banco, permissões e restauração.",
    proximoPasso: {
      rotulo: "Configuração de servidores HTTP",
      to: "/blog/como-configurar-servidor-web-apache-nginx-linux",
      contexto: "Revise o procedimento relacionado antes de avançar para um ambiente real.",
    },
  },
  "como-instalar-linux-dual-boot-windows": {
    temaId: "dados-backup",
    porQue: "Confira backup, criptografia, modo de boot e espaço antes de instalar Ubuntu ao lado do Windows; saiba quando interromper.",
    proximoPasso: {
      rotulo: "Instalação de Ubuntu",
      to: "/blog/como-instalar-ubuntu-do-zero",
      contexto: "Revise o procedimento relacionado antes de avançar para um ambiente real.",
    },
  },
  "como-trocar-tela-notebook-passo-a-passo": {
    temaId: "hardware-upgrades",
    porQue: "A compatibilidade do painel e o caminho do sinal precisam ser confirmados antes de substituir a tela.",
    proximoPasso: {
      rotulo: "Monitor sem sinal",
      to: "/blog/monitor-sem-sinal-o-que-verificar",
      contexto: "Separe ausência de imagem de problema de inicialização antes de escolher uma peça.",
    },
  },
  "fila-de-impressao-travada-spooler-windows": {
    temaId: "informatica-empresas",
    porQue: "Uma fila travada pode comprometer várias estações de trabalho sem indicar defeito físico da impressora.",
    proximoPasso: {
      rotulo: "Impressora não imprime",
      to: "/problemas/impressora-nao-imprime",
      contexto: "Diferencie fila de software, conexão e falha do equipamento.",
    },
  },
  "fone-de-ouvido-nao-e-reconhecido-no-pc": {
    temaId: "hardware-upgrades",
    porQue: "A seleção da saída e o tipo de conexão precisam ser separados de defeitos de porta ou periférico.",
    proximoPasso: {
      rotulo: "Computador sem som",
      to: "/blog/computador-sem-som-o-que-verificar",
      contexto: "Investigue se o problema afeta apenas um periférico ou todas as saídas.",
    },
  },
  "servico-de-audio-do-windows-nao-esta-em-execucao": {
    temaId: "windows-inicializacao",
    porQue: "O estado do serviço do sistema não substitui a conferência de dispositivo e driver.",
    proximoPasso: {
      rotulo: "Computador sem som",
      to: "/blog/computador-sem-som-o-que-verificar",
      contexto: "Separe a falha do serviço da ausência de saída de áudio.",
    },
  },
  "permissoes-de-camera-no-windows": {
    temaId: "seguranca-privacidade",
    porQue: "A câmera depende de camadas de autorização; liberar acesso indiscriminadamente não é diagnóstico.",
    proximoPasso: {
      rotulo: "Webcam não funciona",
      to: "/blog/webcam-nao-funciona-o-que-verificar",
      contexto: "Se o dispositivo não funciona nem no aplicativo de teste, volte à detecção e ao driver.",
    },
  },
  "limpar-cache-do-windows-update-softwaredistribution": {
    temaId: "windows-inicializacao",
    porQue: "Reconstruir arquivos temporários exige distinguir erro de atualização de falha de rede ou armazenamento.",
    proximoPasso: {
      rotulo: "Windows Update não funciona",
      to: "/blog/windows-update-nao-funciona-o-que-verificar",
      contexto: "Comece pelo erro e pelo estágio real antes de mexer no cache.",
    },
  },
  "ordem-de-boot-na-bios-como-configurar": {
    temaId: "windows-inicializacao",
    porQue: "A seleção de mídia temporária e a prioridade permanente têm efeitos distintos na inicialização.",
    proximoPasso: {
      rotulo: "Roteiro de falha de inicialização",
      to: "/ferramentas/roteiro-falha-de-inicializacao",
      contexto: "Registre o estágio do problema e evite mudanças cumulativas de firmware.",
    },
  },
  "windows-reparo-automatico-em-loop": {
    temaId: "windows-inicializacao",
    porQue: "Um laço na recuperação exige preservar dados e chave de criptografia antes de procedimentos de escrita.",
    proximoPasso: {
      rotulo: "Formatar ou reparar",
      to: "/decisoes/formatar-ou-reparar",
      contexto: "Decida pelo estágio da falha e pela possibilidade de retorno.",
    },
  },
  "windows-11-vale-a-pena-atualizar": {
    temaId: "windows-inicializacao",
    porQue: "A migração depende de suporte, compatibilidade, aplicações, backup testado e possibilidade de retorno.",
    proximoPasso: {
      rotulo: "Matriz de decisão Windows 11",
      to: "/decisoes/atualizar-para-windows-11",
      contexto: "Use a decisão resumida antes de preparar a janela de migração.",
    },
  },
  "como-configurar-cron-jobs-linux": {
    temaId: "dados-backup",
    porQue: "Uma rotina de cópia agendada precisa de identidade, ambiente, verificação de saída e teste de restauração.",
    proximoPasso: {
      rotulo: "Rsync: cópia e sincronização",
      to: "/blog/como-usar-rsync-backup-linux",
      contexto: "Separe a execução periódica do conteúdo e da integridade de cada cópia.",
    },
  },
  "como-configurar-rede-linux-netplan": {
    temaId: "redes-wifi",
    porQue: "Mudanças no endereço e na rota exigem validar o gerenciador da rede e planejar recuperação de acesso.",
    proximoPasso: {
      rotulo: "SSH com acesso controlado",
      to: "/blog/como-configurar-ssh-seguro-linux",
      contexto: "Proteja o acesso administrativo antes de alterar a rede de uma máquina remota.",
    },
  },
  "como-usar-systemd-linux": {
    temaId: "informatica-empresas",
    porQue: "O estado da unidade, a configuração efetiva e os registros ajudam a investigar falhas sem reiniciar de imediato.",
    proximoPasso: {
      rotulo: "Comandos Linux essenciais",
      to: "/blog/comandos-linux-essenciais-iniciantes",
      contexto: "Revise a operação de processos e arquivos antes de intervir em unidades de serviço.",
    },
  },
  "como-monitorar-servidor-linux": {
    temaId: "informatica-empresas",
    porQue: "Sinais de infraestrutura e testes funcionais devem ser interpretados em conjunto, inclusive quando faltam métricas.",
    proximoPasso: {
      rotulo: "Organização de TI de escritório",
      to: "/blog/organizacao-de-ti-para-pequenos-escritorios",
      contexto: "Defina responsável, inventário e critérios de continuidade antes de escolher alertas.",
    },
  },
  "como-instalar-postgresql-linux": {
    temaId: "dados-backup",
    porQue: "Um banco precisa de acesso mínimo, cópias coerentes e restauração verificada antes de operar dados importantes.",
    proximoPasso: {
      rotulo: "Teste de restauração",
      to: "/blog/como-testar-restauracao-de-backup",
      contexto: "Comprove a capacidade de recuperar os dados, não apenas a criação de um arquivo.",
    },
  },
  "como-usar-docker-linux-guia-completo": {
    temaId: "informatica-empresas",
    porQue: "O contêiner não dispensa controle de acesso, armazenamento persistente e recuperação da aplicação.",
    proximoPasso: {
      rotulo: "Firewall no Linux",
      to: "/blog/como-configurar-firewall-ufw-linux",
      contexto: "Verifique limites de exposição e diferenças da publicação de portas antes de tornar um serviço acessível.",
    },
  },
  "comandos-linux-essenciais-iniciantes": {
    temaId: "fundamentos",
    porQue:
      "O terminal é uma interface para operar arquivos, processos e rede; a trilha de fundamentos ajuda a entender primeiro o efeito do comando e só depois memorizar sintaxe.",
    proximoPasso: {
      rotulo: "Informática básica",
      to: "/blog/informatica-basica",
      contexto: "Conecte os comandos ao vocabulário de arquivos, sistema, rede e segurança.",
    },
  },
  "como-gerenciar-pacotes-apt-dnf-linux": {
    temaId: "fundamentos",
    porQue:
      "Gerenciadores de pacotes controlam origem, dependências, atualização e remoção de software; entender a distribuição e o repositório vem antes do comando.",
    proximoPasso: {
      rotulo: "Trocar Windows por Linux vale a pena?",
      to: "/blog/trocar-windows-por-linux-vale-a-pena",
      contexto: "Veja como disponibilidade de aplicativos e suporte entram na decisão de plataforma.",
    },
  },
  "como-configurar-ssh-seguro-linux": {
    temaId: "seguranca-privacidade",
    porQue:
      "SSH expõe uma superfície de autenticação remota. A trilha de segurança coloca identidade, chaves, acesso mínimo, firewall e recuperação antes de receitas de hardening.",
    proximoPasso: {
      rotulo: "Firewall UFW no Linux",
      to: "/blog/como-configurar-firewall-ufw-linux",
      contexto: "Restrinja a superfície de rede sem perder o caminho de administração.",
    },
  },
  "como-usar-rsync-backup-linux": {
    temaId: "dados-backup",
    porQue:
      "Rsync é uma ferramenta de cópia e sincronização; backup exige também independência, retenção e teste de restauração. A trilha de dados mantém essa distinção explícita.",
    proximoPasso: {
      rotulo: "Nuvem ou HD externo",
      to: "/decisoes/nuvem-ou-hd-externo",
      contexto: "Escolha onde manter uma cópia independente do sistema de origem.",
    },
  },

  "hd-nao-e-reconhecido-na-bios-o-que-fazer": {
    temaId: "dados-backup",
    porQue:
      "Disco que some da BIOS não é só um problema de inicialização: pode envolver energia, conexão, controladora ou falha da própria mídia. O Atlas coloca preservação de dados antes de qualquer tentativa que escreva no disco.",
    proximoPasso: {
      rotulo: "SMART e setores defeituosos",
      to: "/blog/disco-com-setores-defeituosos-smart-o-que-fazer",
      contexto:
        "Entenda quais sinais de saúde do disco ajudam a separar falha lógica de degradação física.",
    },
  },
  "o-que-e-informatica": {
    temaId: "fundamentos",
    porQue:
      "Entender o que é informática vem antes de escolher ferramenta, curso ou serviço. O Atlas organiza esse campo amplo em fundamentos, sistemas, hardware, redes, segurança, dados e decisões práticas, sem misturar definição com atendimento.",
    proximoPasso: {
      rotulo: "Informática básica",
      to: "/blog/informatica-basica",
      contexto:
        "Transforme a definição geral em conceitos e habilidades que aparecem no uso diário do computador.",
    },
  },
  "informatica-basica": {
    temaId: "fundamentos",
    porQue:
      "Informática básica é a camada de vocabulário e operação que sustenta todo o restante: arquivos, sistema, programas, armazenamento e rede. O Atlas conecta esses fundamentos aos sintomas reais e às verificações seguras.",
    proximoPasso: {
      rotulo: "Como aprender informática",
      to: "/blog/como-aprender-informatica",
      contexto:
        "Organize uma sequência de estudo em vez de acumular dicas isoladas.",
    },
  },
  "como-aprender-informatica": {
    temaId: "fundamentos",
    porQue:
      "Aprender informática fica mais eficiente quando o estudo segue uma ordem: conceito, uso, sintoma, verificação e decisão. O Atlas oferece essa estrutura e evita que a aprendizagem vire uma coleção de tutoriais desconectados.",
    proximoPasso: {
      rotulo: "Guia do técnico de informática",
      to: "/guia-tecnico-informatica#profissao",
      contexto:
        "Veja como os fundamentos se relacionam com a atuação profissional, suporte e diagnóstico técnico.",
    },
  },
  "manutencao-preventiva-de-computador-guia-completo": {
    temaId: "manutencao-preventiva",
    porQue:
      "Prevenção só funciona como rotina com frequência definida: o que é mensal, o que é anual e o que nunca deveria ser feito por reflexo. A trilha de manutenção preventiva organiza essa cadência e evita a intervenção sem sintoma, que introduz risco em vez de eliminar causa.",
    proximoPasso: {
      rotulo: "Backup antes da manutenção",
      to: "/decisoes/backup-antes-da-manutencao",
      contexto:
        "Critério para decidir o que copiar antes de abrir ou reinstalar o equipamento.",
    },
  },
  "dispositivo-usb-nao-reconhecido-o-que-fazer": {
    temaId: "fundamentos",
    porQue:
      "A falha de reconhecimento acontece antes de qualquer driver entrar em cena: o aparelho precisa se apresentar ao sistema e informar o consumo de energia. A trilha de fundamentos mostra por que porta, cabo e alimentação vêm antes de software na ordem de investigação.",
    proximoPasso: {
      rotulo: "Diagnóstico técnico",
      to: "/diagnostico-tecnico",
      contexto:
        "Quando os testes de isolamento não fecham a causa e a avaliação precisa ser presencial.",
    },
  },
  "como-testar-restauracao-de-backup": {
    temaId: "dados-backup",
    porQue:
      "Ter cópia e conseguir restaurar são coisas diferentes: mídia falha em silêncio, rotina para sem aviso e sincronização propaga o estado ruim. A trilha de dados e backup trata a verificação periódica como parte da própria estratégia de cópia.",
    proximoPasso: {
      rotulo: "Nuvem ou HD externo",
      to: "/decisoes/nuvem-ou-hd-externo",
      contexto:
        "Onde guardar cada cópia, com o critério de risco de cada destino.",
    },
  },
  "como-monitorar-temperatura-do-computador": {
    temaId: "manutencao-preventiva",
    porQue:
      "Temperatura só significa alguma coisa quando é medida do mesmo jeito, em datas diferentes, com o ambiente anotado. A trilha de manutenção preventiva usa a tendência — e não o número isolado — para decidir quando intervir.",
    proximoPasso: {
      rotulo: "Backup antes da manutenção",
      to: "/decisoes/backup-antes-da-manutencao",
      contexto:
        "O que copiar antes de abrir o equipamento para limpeza ou troca de peça.",
    },
  },
  "pendrive-somente-leitura-protegido-contra-gravacao": {
    temaId: "fundamentos",
    porQue:
      "Mídia flash envelhece por escrita e avisa entrando em somente leitura. A trilha de fundamentos explica por que a ordem correta é preservar o conteúdo primeiro e só depois tentar corrigir a estrutura.",
    proximoPasso: {
      rotulo: "Diagnóstico técnico",
      to: "/diagnostico-tecnico",
      contexto:
        "Quando há arquivo insubstituível e a tentativa doméstica passa a ser risco.",
    },
  },
  "historico-de-arquivos-windows-como-configurar": {
    temaId: "dados-backup",
    porQue:
      "Versionar é diferente de espelhar: guardar o estado anterior é o que salva um documento sobrescrito. A trilha de dados e backup posiciona o versionamento como camada, não como estratégia completa.",
    proximoPasso: {
      rotulo: "Nuvem ou HD externo",
      to: "/decisoes/nuvem-ou-hd-externo",
      contexto:
        "Onde manter a cópia fora do local, complementando as versões locais.",
    },
  },
  "teclado-de-notebook-nao-funciona-o-que-verificar": {
    temaId: "fundamentos",
    porQue:
      "A comparação entre programas, layout e teclado USB ajuda a separar configuração de falha restrita ao teclado interno sem abrir o notebook.",
    proximoPasso: {
      rotulo: "USB não reconhecido",
      to: "/blog/dispositivo-usb-nao-reconhecido-o-que-fazer",
      contexto:
        "Se um teclado USB que funciona em outro computador também falhar, verifique o reconhecimento do periférico antes de suspeitar de uma peça.",
    },
  },
  "computador-desliga-sozinho-o-que-verificar": {
    temaId: "manutencao-preventiva",
    porQue:
      "Desligamento repentino costuma ter origem térmica ou elétrica — exatamente o que a manutenção preventiva evita. Ler o padrão do desligamento vale mais que trocar peça por eliminação.",
    proximoPasso: {
      rotulo: "Backup antes da manutenção",
      to: "/decisoes/backup-antes-da-manutencao",
      contexto:
        "Antes de abrir a máquina ou testar fonte, garanta que os dados estejam copiados.",
    },
  },
  "computador-nao-conecta-na-internet-por-cabo": {
    temaId: "redes-wifi",
    porQue:
      "Cabo ligado sem internet é um problema de cadeia: enlace físico, endereçamento e provedor. A trilha de redes mostra por que testar na ordem evita trocar o que está bom.",
    proximoPasso: {
      rotulo: "Redes e Wi-Fi",
      to: "/servicos/redes-e-wifi",
      contexto:
        "Quando o problema é o cabeamento da casa ou do escritório e exige intervenção no ponto de rede.",
    },
  },
  "ventoinha-do-computador-fazendo-barulho-o-que-verificar": {
    temaId: "manutencao-preventiva",
    porQue:
      "Ruído é informação: a ventoinha acelera porque precisa dissipar mais calor, ou range porque o rolamento chegou ao fim. A trilha de manutenção preventiva mostra por que ouvir o equipamento antecipa a falha.",
    proximoPasso: {
      rotulo: "Diagnóstico técnico",
      to: "/diagnostico-tecnico",
      contexto:
        "Quando o ruído persiste após limpeza ou vem acompanhado de temperatura alta e desligamentos.",
    },
  },
  "rede-wifi-nao-aparece-na-lista-o-que-verificar": {
    temaId: "redes-wifi",
    porQue:
      "Não enxergar a rede é diferente de enxergar e não navegar. A trilha de redes explica banda, canal e alcance — o que decide se o problema é do adaptador, do roteador ou da distância.",
    proximoPasso: {
      rotulo: "Redes e Wi-Fi",
      to: "/servicos/redes-e-wifi",
      contexto:
        "Quando a rede some para todos os dispositivos ou o ponto de acesso precisa de reconfiguração.",
    },
  },
  "arquivo-corrompido-nao-abre-o-que-fazer": {
    temaId: "dados-backup",
    porQue:
      "Uma versão íntegra pode evitar o reparo. A trilha mostra como preservar o original e quando parar se a unidade apresentar erros de leitura.",
    proximoPasso: {
      rotulo: "Backup antes da manutenção",
      to: "/decisoes/backup-antes-da-manutencao",
      contexto:
        "Antes de qualquer tentativa de reparo, preserve o original e trabalhe sobre uma cópia.",
    },
  },
  "monitor-sem-sinal-o-que-verificar": {
    temaId: "fundamentos",
    porQue:
      "Uma mensagem na tela já é informação: monitor que exibe o próprio aviso está funcionando. A trilha de fundamentos ensina a ler o sintoma antes de eleger um culpado e trocar peça no escuro.",
    proximoPasso: {
      rotulo: "Diagnóstico técnico",
      to: "/diagnostico-tecnico",
      contexto:
        "Quando nenhuma saída de vídeo responde e o teste com peça sobressalente vira necessidade.",
    },
  },
  "bateria-de-notebook-nao-carrega-o-que-verificar": {
    temaId: "manutencao-preventiva",
    porQue:
      "Bateria de íon-lítio perde capacidade por ciclo e por calor — e isso é medível, não é impressão. A trilha de manutenção preventiva trata autonomia como indicador acompanhado ao longo do tempo.",
    proximoPasso: {
      rotulo: "Backup antes da manutenção",
      to: "/decisoes/backup-antes-da-manutencao",
      contexto:
        "O que copiar antes de abrir o notebook para troca de bateria ou de conector.",
    },
  },
  "como-migrar-arquivos-para-um-computador-novo": {
    temaId: "dados-backup",
    porQue:
      "Migração é o momento em que os dados existem em dois lugares e ninguém confere nenhum. A trilha de dados e backup transforma a troca de equipamento em oportunidade de montar rotina, não em risco pontual.",
    proximoPasso: {
      rotulo: "Nuvem ou HD externo",
      to: "/decisoes/nuvem-ou-hd-externo",
      contexto:
        "Onde manter a cópia depois que o equipamento novo já é o principal.",
    },
  },
  "computador-lento-causas-solucoes": {
    temaId: "hardware-upgrades",
    porQue:
      "Lentidão raramente tem uma causa única: pode ser disco mecânico no limite, memória insuficiente, temperatura alta ou inicialização cheia. A trilha de hardware e upgrades organiza essa separação antes de qualquer compra de peça.",
    proximoPasso: {
      rotulo: "SSD ou memória RAM: por onde começar",
      to: "/decisoes/ssd-ou-memoria-ram",
      contexto:
        "Guia de decisão independente, com o critério para cada cenário de uso.",
    },
  },
  "notebook-nao-liga-o-que-fazer": {
    temaId: "windows-inicializacao",
    porQue:
      '"Não liga" descreve estados muito diferentes: sem reação nenhuma, liga e apaga, liga sem imagem. A trilha de Windows e inicialização mostra como identificar o estágio exato em que a partida para — o dado que muda o diagnóstico inteiro.',
    proximoPasso: {
      rotulo: "Roteiro de falha de inicialização",
      to: "/ferramentas/roteiro-falha-de-inicializacao",
      contexto: "Checklist de verificação segura, sem abrir o equipamento.",
    },
  },
  "como-resolver-tela-azul-windows": {
    temaId: "windows-inicializacao",
    porQue:
      "O código da tela azul é a pista principal: repetir sempre igual aponta driver ou componente definido; variar a cada ocorrência aponta memória ou alimentação. A trilha de inicialização explica como usar essa leitura em vez de formatar por reflexo.",
    proximoPasso: {
      rotulo: "Tela azul: entrada pelo sintoma",
      to: "/problemas/tela-azul",
      contexto:
        "Verificações seguras e o ponto em que insistir agrava o quadro.",
    },
  },
  "como-recuperar-dados-hd-com-defeito": {
    temaId: "dados-backup",
    porQue:
      "Recuperação de dados é uma corrida contra o próprio uso do disco: cada gravação nova reduz a chance de resgate. A trilha de dados e backup trata disso como disciplina permanente, não como reação à perda.",
    proximoPasso: {
      rotulo: "Verificador de backup",
      to: "/ferramentas/verificador-de-backup",
      contexto: "Confere se a cópia que você tem é realmente restaurável.",
    },
  },
  "backup-como-proteger-seus-arquivos": {
    temaId: "dados-backup",
    porQue:
      "Backup só existe quando a restauração foi testada. A trilha de dados e backup conecta a rotina doméstica ao que muda em ambiente de escritório, onde a perda tem custo operacional.",
    proximoPasso: {
      rotulo: "Backup antes da manutenção",
      to: "/decisoes/backup-antes-da-manutencao",
      contexto:
        "O que copiar antes de entregar o equipamento para qualquer serviço.",
    },
  },
  "como-melhorar-sinal-wifi-em-casa": {
    temaId: "redes-wifi",
    porQue:
      "Sinal fraco costuma ser propagação e canal, não defeito de aparelho. A trilha de redes e Wi-Fi ensina a separar o que é do provedor, do roteador e do dispositivo antes de trocar equipamento.",
    proximoPasso: {
      rotulo: "Roteiro de Wi-Fi instável",
      to: "/ferramentas/roteiro-wifi-instavel",
      contexto:
        "Sequência de testes que isola a camada responsável pela queda.",
    },
  },
  "como-saber-se-pc-tem-virus-malware": {
    temaId: "seguranca-privacidade",
    porQue:
      "Nem toda lentidão é infecção e nem toda infecção deixa sinal visível. A trilha de segurança e privacidade estabelece o que é verificável pelo usuário e onde a investigação passa a exigir ferramenta específica.",
    proximoPasso: {
      rotulo: "Segurança dos dados",
      to: "/seguranca-dos-dados",
      contexto: "Como o portal trata dados durante um atendimento técnico.",
    },
  },
  "notebook-superaquecendo-o-que-fazer": {
    temaId: "manutencao-preventiva",
    porQue:
      "Superaquecimento é o sintoma preventivo por excelência: aparece muito antes do desligamento e da perda de desempenho. A trilha de manutenção preventiva mostra o que observar em intervalos regulares.",
    proximoPasso: {
      rotulo: "Computador esquentando",
      to: "/problemas/computador-esquentando",
      contexto:
        "Verificações seguras e o limite a partir do qual desligar é o correto.",
    },
  },
  "organizacao-de-ti-para-pequenos-escritorios": {
    temaId: "informatica-empresas",
    porQue:
      "Em escritório pequeno o problema técnico vira parada operacional. A trilha de informática para empresas organiza inventário, backup e padronização como base — antes de discutir contrato de suporte.",
    proximoPasso: {
      rotulo: "Empresa de TI em Curitiba",
      to: "/empresa-de-ti-curitiba",
      contexto:
        "Escopo, modalidades e o que fica definido antes de qualquer execução.",
    },
  },
  "quando-trocar-hd-por-ssd": {
    temaId: "decisoes-compra-reparo",
    porQue:
      "A troca de disco é o caso mais claro em que reparar e substituir competem pelo mesmo orçamento. A trilha de decisões entre compra e reparo dá o critério para os dois lados da conta.",
    proximoPasso: {
      rotulo: "Consertar ou substituir",
      to: "/decisoes/consertar-ou-substituir",
      contexto:
        "Critério de decisão por idade, uso e custo real do equipamento.",
    },
  },
  "como-configurar-2fa-em-tudo": {
    temaId: "seguranca-privacidade",
    porQue:
      "Autenticação multifator é a camada que limita o dano quando uma senha vaza. A trilha de segurança organiza senha exclusiva, fator resistente a phishing, recuperação e revisão de sessões como partes do mesmo controle de identidade.",
    proximoPasso: {
      rotulo: "Proteção contra golpes e phishing",
      to: "/blog/como-proteger-computador-golpes-internet",
      contexto:
        "Aprenda a reconhecer o golpe que tenta capturar senha e segundo fator antes de qualquer alteração na conta.",
    },
  },
  "como-proteger-rede-wifi-empresa": {
    temaId: "redes-wifi",
    porQue:
      "Wi-Fi empresarial é infraestrutura de acesso: criptografia, segmentação, administração e ciclo de firmware precisam funcionar juntos. A trilha de redes separa cobertura, desempenho e segurança para evitar que uma correção esconda outro problema.",
    proximoPasso: {
      rotulo: "Redes e Wi-Fi",
      to: "/servicos/redes-e-wifi",
      contexto:
        "Quando o desenho exige medição no local, cabeamento, novos pontos de acesso ou segmentação aplicada.",
    },
  },
  "como-configurar-firewall-pfsense": {
    temaId: "redes-wifi",
    porQue:
      "Firewall transforma o desenho lógico da rede em regras verificáveis: quem inicia tráfego, para onde e por qual serviço. A trilha de redes ajuda a definir segmentos antes de escrever regras e NAT.",
    proximoPasso: {
      rotulo: "Proteger o Wi-Fi da empresa",
      to: "/blog/como-proteger-rede-wifi-empresa",
      contexto:
        "Organize SSIDs, visitantes, IoT e administração antes de aplicar o controle entre redes no firewall.",
    },
  },
  "como-configurar-active-directory": {
    temaId: "informatica-empresas",
    porQue:
      "Active Directory só entrega controle quando identidade, DNS, privilégio, políticas e recuperação são operados como uma rotina. A trilha empresarial coloca o diretório dentro da organização de TI, em vez de tratá-lo como instalação isolada de servidor.",
    proximoPasso: {
      rotulo: "Organização de TI para pequenos escritórios",
      to: "/blog/organizacao-de-ti-para-pequenos-escritorios",
      contexto:
        "Conecte identidade e políticas ao inventário, dados, responsáveis e continuidade do ambiente.",
    },
  },
  "como-deixar-celular-android-mais-rapido": {
    temaId: "fundamentos",
    porQue:
      "Lentidão em Android também exige separar armazenamento, aplicativo, conexão, temperatura e limite do hardware. A trilha de fundamentos aplica o mesmo princípio de diagnóstico: observar a camada responsável antes de instalar ferramenta de limpeza.",
    proximoPasso: {
      rotulo: "Diagnóstico técnico",
      to: "/diagnostico-tecnico",
      contexto:
        "Quando há aquecimento, reinicialização, risco para dados ou o teste por eliminação não identifica a causa.",
    },
  },

  "como-configurar-repetidor-wifi": {
    temaId: "redes-wifi",
    porQue:
      "Extensor de alcance só ajuda quando o problema real é cobertura e o ponto escolhido ainda recebe um sinal útil. A trilha de redes ensina a separar provedor, roteador, interferência, cobertura e arquitetura antes de adicionar equipamentos.",
    proximoPasso: {
      rotulo: "Internet lenta: provedor ou roteador",
      to: "/blog/internet-lenta-provedor-ou-roteador",
      contexto:
        "Confirme se a origem da lentidão está na cobertura Wi-Fi ou já existe perto do roteador.",
    },
  },
  "trocar-windows-por-linux-vale-a-pena": {
    temaId: "sistemas-operacionais",
    porQue:
      "Migrar de sistema operacional é uma decisão de compatibilidade: aplicativos, hardware, boot, criptografia e recuperação precisam ser testados antes de alterar o disco.",
    proximoPasso: {
      rotulo: "Checklist antes de formatar",
      to: "/ferramentas/checklist-antes-de-formatar",
      contexto:
        "Garanta dados, contas e chaves antes de instalar outro sistema ou reparticionar.",
    },
  },
  "erros-comuns-upgrade-computador": {
    temaId: "hardware-upgrades",
    porQue:
      "Upgrade seguro começa por compatibilidade elétrica, física, lógica e de firmware. A trilha de hardware ajuda a decidir se RAM, SSD, GPU ou fonte resolvem o gargalo real.",
    proximoPasso: {
      rotulo: "Upgrade de SSD e RAM",
      to: "/servicos/upgrade-ssd-ram",
      contexto:
        "Quando a compatibilidade está confirmada e o objetivo é executar a troca com validação.",
    },
  },
  "como-configurar-vpn-empresarial": {
    temaId: "redes-wifi",
    porQue:
      "VPN cria um caminho autenticado para dentro da rede; identidade, rotas, DNS, segmentação, firewall e revogação precisam ser planejados juntos.",
    proximoPasso: {
      rotulo: "Firewall pfSense",
      to: "/blog/como-configurar-firewall-pfsense",
      contexto:
        "Defina regras e segmentação do gateway antes de ampliar acesso remoto.",
    },
  },
  "como-recuperar-conta-hackeada": {
    temaId: "seguranca-privacidade",
    porQue:
      "Recuperar uma conta é só a primeira parte. A trilha de segurança conecta sessão, dispositivo, senha, MFA, recuperação e prevenção de phishing para impedir reentrada.",
    proximoPasso: {
      rotulo: "Configurar 2FA/MFA",
      to: "/blog/como-configurar-2fa-em-tudo",
      contexto:
        "Depois de retomar controle, fortaleça autenticação e prepare métodos de recuperação.",
    },
  },

  "como-deixar-windows-11-mais-rapido-iniciantes": {
    temaId: "hardware-upgrades",
    porQue:
      "Desempenho no Windows precisa ser medido por recurso: CPU, memória, disco, inicialização e temperatura. A trilha de hardware evita transformar toda lentidão em formatação ou compra de peça.",
    proximoPasso: {
      rotulo: "SSD ou memória RAM",
      to: "/decisoes/ssd-ou-memoria-ram",
      contexto: "Compare o gargalo real antes de decidir qual upgrade faz sentido.",
    },
  },
  "como-fazer-backup-fotos-windows-iniciantes": {
    temaId: "dados-backup",
    porQue:
      "Fotos precisam sobreviver à falha do computador, à exclusão e à perda física. A trilha de dados separa cópia, sincronização, versionamento e restauração.",
    proximoPasso: {
      rotulo: "Testar restauração de backup",
      to: "/blog/como-testar-restauracao-de-backup",
      contexto: "Comprove que a cópia abre e pode ser restaurada antes de depender dela.",
    },
  },
  "como-atualizar-windows-corretamente": {
    temaId: "sistemas-operacionais",
    porQue:
      "Atualização é manutenção do sistema operacional: preparação, canal oficial, reinício e validação reduzem risco e tornam falhas reproduzíveis.",
    proximoPasso: {
      rotulo: "Windows Update não funciona",
      to: "/blog/windows-update-nao-funciona-o-que-verificar",
      contexto: "Use a trilha de diagnóstico quando a atualização falha ou retorna código de erro.",
    },
  },
  "como-recuperar-arquivos-apagados-windows": {
    temaId: "dados-backup",
    porQue:
      "Recuperação depende de preservar a mídia e reduzir novas gravações. A trilha de dados mostra quando restaurar backup, quando tentar recuperação lógica e quando parar.",
    proximoPasso: {
      rotulo: "Recuperação de dados",
      to: "/servicos/recuperacao-de-dados",
      contexto: "Entenda o limite entre exclusão lógica, mídia instável e defeito físico.",
    },
  },
  "como-fazer-teste-velocidade-internet": {
    temaId: "redes-wifi",
    porQue:
      "Velocidade é só uma parte da experiência de rede. A trilha de redes conecta download, upload, latência, jitter, perda, Ethernet e Wi-Fi ao ponto real da falha.",
    proximoPasso: {
      rotulo: "Internet lenta: provedor ou roteador",
      to: "/blog/internet-lenta-provedor-ou-roteador",
      contexto: "Transforme os resultados do teste em diagnóstico de provedor versus rede interna.",
    },
  },


  "como-resetar-senha-windows": {
    temaId: "sistemas-operacionais",
    porQue:
      "Recuperação de acesso exige identificar a credencial certa antes de alterar qualquer coisa. A trilha de sistemas conecta conta, Windows Hello, recuperação, BitLocker e preservação de dados.",
    proximoPasso: {
      rotulo: "Segurança dos dados",
      to: "/seguranca-dos-dados",
      contexto: "Revise credenciais, chaves de recuperação e cópias antes de qualquer reinstalação.",
    },
  },
  "como-organizar-arquivos-windows-iniciantes": {
    temaId: "dados-backup",
    porQue:
      "Organização só é confiável quando localização, sincronização e recuperação são entendidas juntas. A trilha de dados separa estrutura de pastas, nuvem e backup.",
    proximoPasso: {
      rotulo: "Testar restauração de backup",
      to: "/blog/como-testar-restauracao-de-backup",
      contexto: "Confirme que os arquivos organizados podem ser recuperados se o computador falhar.",
    },
  },
  "como-trocar-senha-wifi": {
    temaId: "redes-wifi",
    porQue:
      "A senha é uma das camadas da rede. A trilha de redes conecta autenticação, firmware, segmentação, cobertura e diagnóstico sem transformar reset de fábrica em rotina.",
    proximoPasso: {
      rotulo: "Proteger o Wi-Fi da empresa",
      to: "/blog/como-proteger-rede-wifi-empresa",
      contexto: "Avance de uma credencial doméstica para segmentação, administração e ciclo de firmware.",
    },
  },

  "como-configurar-bios-uefi-corretamente": {
    temaId: "sistemas-operacionais",
    porQue: "Firmware, boot, Secure Boot, TPM, armazenamento e Windows formam uma mesma cadeia de inicialização. A trilha evita tratar cada opção da UEFI como ajuste isolado.",
    proximoPasso: { rotulo: "Roteiro de falha de inicialização", to: "/ferramentas/roteiro-falha-de-inicializacao", contexto: "Use um roteiro reversível quando a máquina deixa de encontrar o sistema ou muda de comportamento após o firmware." },
  },
  "como-configurar-servidor-de-arquivos": {
    temaId: "informatica-empresas",
    porQue: "Servidor de arquivos une identidade, permissões, rede, continuidade e suporte. A trilha empresarial coloca SMB/Samba dentro da operação de TI, e não como uma pasta isolada.",
    proximoPasso: { rotulo: "Organização de TI para pequenos escritórios", to: "/blog/organizacao-de-ti-para-pequenos-escritorios", contexto: "Conecte compartilhamentos a inventário, responsáveis, acessos e rotina de backup." },
  },
  "como-configurar-firewall-ufw-linux": {
    temaId: "redes-wifi",
    porQue: "UFW controla o tráfego do host, mas precisa respeitar a arquitetura de serviços, administração remota e demais camadas de firewall. A trilha de redes ajuda a modelar origem, destino e acesso.",
    proximoPasso: { rotulo: "Firewall pfSense", to: "/blog/como-configurar-firewall-pfsense", contexto: "Quando o problema deixa de ser um único host e passa a envolver várias redes, NAT, VPN e segmentação." },
  },

  "como-instalar-ubuntu-do-zero": {
    temaId: "sistemas-operacionais",
    porQue:
      "Instalar um sistema operacional é uma decisão de armazenamento e inicialização antes de ser um procedimento de software. A trilha conecta backup, firmware, disco, dual boot, criptografia e validação pós-instalação.",
    proximoPasso: {
      rotulo: "Trocar Windows por Linux: vale a pena?",
      to: "/blog/trocar-windows-por-linux-vale-a-pena",
      contexto:
        "Compare compatibilidade, aplicativos e rotina de uso antes de transformar um teste do Ubuntu em migração definitiva.",
    },
  },

};

export interface AtlasPonteArtigoResolvida extends AtlasPonteArtigo {
  tema: AtlasTema;
  hubHref: string;
}

/** Resolve a ponte de um artigo. Sem ponte declarada, retorna null (fail-closed). */
export function atlasPonteDoArtigo(
  slug: string,
): AtlasPonteArtigoResolvida | null {
  const ponte = ATLAS_PONTES_ARTIGOS[slug];
  if (!ponte) return null;
  const tema = ATLAS_TEMAS.find((t) => t.id === ponte.temaId);
  if (!tema) return null;
  return {
    ...ponte,
    tema,
    hubHref: `/guia-tecnico-informatica#tema-${tema.id}`,
  };
}
