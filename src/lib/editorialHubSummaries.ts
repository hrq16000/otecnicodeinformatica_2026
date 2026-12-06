/**
 * Índice leve do hub editorial. Mantém título, resumo e tema no HTML inicial
 * de /blog sem transferir o corpo completo de cada artigo para a página-hub.
 * Atualizar junto de blogPostsContent.tsx/blogSupplementalPosts.tsx e do registro editorial.
 */
export type EditorialHubSummary = {
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
};

const rows: Array<EditorialHubSummary & { slug: string }> = [
  {
    slug: "como-economizar-bateria-celular",
    title: "Como economizar bateria do celular: descubra o que consome energia",
    excerpt: "Identifique consumo de tela, aplicativos e sinal no Android e iPhone; diferencie ajuste de software de um problema físico de bateria.",
    date: "2026-04-29",
    readTime: "4 min",
    category: "Tutoriais Domésticos",
  },
  {
    slug: "como-instalar-aplicativos-celular-com-seguranca",
    title: "Como instalar aplicativos no celular com segurança",
    excerpt: "Verifique desenvolvedor, loja, permissões, atualização e sinais de fraude; mantenha as proteções do Android e do iPhone.",
    date: "2026-04-29",
    readTime: "5 min",
    category: "Tutoriais Domésticos",
  },
  {
    slug: "linux-vs-windows-diferencas-qual-escolher",
    title: "Linux vs Windows: diferenças de funcionamento, programas e manutenção",
    excerpt: "Compare distribuições Linux e Windows pela organização do sistema, instalação de programas, permissões, atualizações, suporte e compatibilidade; entenda quando WSL é suficiente.",
    date: "2026-04-13",
    category: "Linux",
    readTime: "6 min"
  },
  {
    slug: "distribuicoes-linux-qual-melhor-para-voce",
    title: "Distribuições Linux: como escolher pelo suporte, desktop e manutenção",
    excerpt: "Compare Ubuntu, Mint, Debian, Fedora e Arch por ciclo de suporte, ambiente gráfico, pacotes e perfil de manutenção, sem ranking universal.",
    date: "2026-04-13",
    category: "Linux",
    readTime: "6 min"
  },
  {
    slug: "linux-para-pc-antigo-leve-rapido",
    title: "Linux para PC antigo: teste de viabilidade antes de instalar",
    excerpt: "Descubra se um computador antigo pode usar Linux com segurança: arquitetura, suporte, saúde do disco, sessão live, memória e tarefas reais.",
    date: "2026-04-13",
    category: "Linux",
    readTime: "6 min"
  },
  {
    slug: "como-criar-conta-usuario-windows-criancas",
    title: "Como criar uma conta infantil no Windows 11 e configurar o Family Safety",
    excerpt: "Separe contas de criança e responsável, configure a família Microsoft, teste limites de tempo e filtros e entenda as limitações do controle parental.",
    date: "2026-04-29",
    category: "Tutoriais Domésticos",
    readTime: "6 min"
  },
  {
    title: "Manutenção de nobreak: inspeção externa, alarmes e limites de segurança",
    excerpt: "Entenda os sinais de bateria fraca, sobrecarga e falha de autonomia em nobreaks e quais verificações externas podem ser realizadas sem abrir o gabinete, mesmo fora da tomada.",
    date: "2026-04-13",
    readTime: "6 min",
    category: "Procedimentos Técnicos",
    slug: "como-fazer-manutencao-nobreak"
  },
  {
    slug: "melhores-ferramentas-ia-gratuitas-2026",
    title: "Ferramentas de IA gratuitas em 2026: como escolher e entender os limites",
    excerpt: "Compare acesso básico ao ChatGPT, Gemini e Copilot e opções locais sem confundir gratuidade, assinatura e consumo de API.",
    date: "2026-04-13",
    readTime: "5 min",
    category: "Inteligência Artificial"
  },
  {
    slug: "melhores-ias-para-programacao-2026",
    title: "IA para programação em 2026: Copilot, Grok Build (Cursor) e assistentes de código",
    excerpt: "Compare modalidades de assistência e planos de acesso; avalie com testes, revisão e política do repositório.",
    date: "2026-04-20",
    readTime: "5 min",
    category: "Inteligência Artificial"
  },
  {
    slug: "sinais-computador-com-virus",
    title: "Sinais de vírus no computador: o que fazer nos primeiros minutos",
    excerpt: "Classifique o risco por sinais de urgência, contenha atividade suspeita, proteja contas em outro aparelho e prepare evidências antes de iniciar uma limpeza.",
    date: "2024-01-08",
    readTime: "5 min",
    category: "Segurança"
  },
  {
    slug: "seguranca-digital-empresas-guia-2024",
    title: "Segurança digital para pequenas empresas: controles prioritários e resposta",
    excerpt: "Organize identidades, ativos, acesso, atualização, cópias recuperáveis e resposta a incidentes com responsáveis e evidências, sem depender de uma ferramenta única.",
    date: "2024-01-08",
    readTime: "5 min",
    category: "Segurança"
  },
  {
    slug: "como-detectar-invasao-rede",
    title: "Como detectar possível invasão na rede: logs, alertas e investigação segura",
    excerpt: "Investigue eventos de firewall, autenticação, DNS e endpoints por contexto e horário; diferencie suspeita de confirmação, preserve evidências e aplique contenção autorizada.",
    date: "2026-04-20",
    readTime: "5 min",
    category: "Segurança e Redes"
  },
  {
    slug: "melhores-antivirus-2026-comparativo",
    title: "Antivírus em 2026: comparativo por recursos, gestão e compatibilidade",
    excerpt: "Compare o Defender integrado, soluções domésticas e proteção gerenciada de endpoints pelos requisitos reais, sem ranking inventado, promessas de detecção ou desativação de proteções.",
    date: "2026-04-20",
    readTime: "5 min",
    category: "Segurança e Redes"
  },
  {
    slug: "como-fazer-pentest-basico-rede",
    title: "Pentest básico de rede: escopo, laboratório autorizado e relatório",
    excerpt: "Aprenda a estruturar uma avaliação de segurança em laboratório próprio isolado, definir regras de engajamento, verificar controles e registrar achados sem atingir sistemas reais.",
    date: "2026-04-20",
    readTime: "5 min",
    category: "Segurança e Redes"
  },
  {
    slug: "como-recuperar-dados-hd-defeituoso",
    title: "HD defeituoso: imagem de resgate, cópias e critérios de interrupção",
    excerpt: "Entenda o fluxo de trabalho de recuperação por imagem, identificação de origem e destino, preservação de mapa e cópia mestre, sem executar comandos destrutivos.",
    date: "2026-04-07",
    readTime: "5 min",
    category: "Procedimentos Técnicos"
  },
  {
    slug: "como-fazer-backup-completo-windows-11",
    title: "Backup completo no Windows 11: plano de arquivos, sistema e recuperação",
    excerpt: "Separe backup de arquivos e preferências, mídia de recuperação, imagem quando necessária e chave BitLocker; teste restauração em destino separado antes de manutenção.",
    date: "2026-04-20",
    readTime: "5 min",
    category: "Procedimentos Técnicos"
  },
  {
    slug: "como-criar-prompts-eficazes-chatgpt",
    title: "Como escrever prompts eficazes no ChatGPT: contexto, formato e verificação",
    excerpt: "Aprenda a transformar instruções vagas em pedidos verificáveis, com exemplos para texto, análise de documentos e código.",
    date: "2026-04-20",
    readTime: "5 min",
    category: "Inteligência Artificial"
  },
  {
    slug: "ia-para-pequenas-empresas-como-comecar",
    title: "IA para pequenas empresas: piloto seguro com resultados mensuráveis",
    excerpt: "Planeje uma adoção pequena: escolha tarefa, limite dados, valide qualidade e controle custo antes de automatizar.",
    date: "2026-04-13",
    readTime: "4 min",
    category: "Inteligência Artificial"
  },
  {
    slug: "diferenca-llm-machine-learning-deep-learning",
    title: "Machine learning, deep learning e LLM: diferenças com exemplos",
    excerpt: "Entenda a relação entre aprendizado de máquina, redes profundas e modelos de linguagem, sem confundir IA com autonomia.",
    date: "2026-04-20",
    readTime: "5 min",
    category: "Inteligência Artificial"
  },
  {
    slug: "office-365-vs-office-tradicional",
    title: "Microsoft 365 ou Office 2024: diferenças entre assinatura e compra única",
    excerpt: "Compare modalidades de licença, atualização, colaboração, aplicativo instalado, suporte e custo total para o seu cenário.",
    date: "2024-01-10",
    readTime: "5 min",
    category: "Office 365"
  },
  {
    slug: "configurar-email-outlook-office-365",
    title: "Como configurar e-mail Microsoft 365 no Outlook e diagnosticar falhas",
    excerpt: "Adicione uma conta autorizada, valide autenticação e separe falhas de aplicativo, licença, serviço e DNS.",
    date: "2024-01-09",
    readTime: "5 min",
    category: "Office 365"
  },
  {
    slug: "como-transferir-dados-celular-novo",
    title: "Como transferir dados para um celular novo e conferir a migração",
    excerpt: "Planeje a mudança entre aparelhos, escolha o método oficial e valide contas, fotos, mensagens e autenticação antes de apagar o antigo.",
    date: "2026-04-29",
    readTime: "5 min",
    category: "Tutoriais Domésticos"
  },
  {
    slug: "como-recuperar-conta-google-bloqueada",
    title: "Conta Google bloqueada: recuperação oficial e proteção contra golpes",
    excerpt: "Identifique o tipo de problema de login, use a recuperação oficial e saiba quando procurar o administrador da conta.",
    date: "2026-04-29",
    readTime: "5 min",
    category: "Tutoriais Domésticos"
  },
  {
    slug: "como-usar-google-fotos-iniciantes",
    title: "Google Fotos para iniciantes: backup, pastas, espaço e exclusão segura",
    excerpt: "Aprenda a conferir a conta e o status do backup e entenda a diferença entre liberar espaço local e excluir da biblioteca.",
    date: "2026-04-29",
    readTime: "5 min",
    category: "Tutoriais Domésticos"
  },
  {
    slug: "wifi-lento-como-melhorar",
    title: "Wi-Fi lento: como identificar o gargalo antes de melhorar a velocidade",
    excerpt: "Compare cabo, Wi-Fi, dispositivos e horários para separar lentidão do provedor, interferência, saturação e limitações do aparelho, sem comprar equipamento por tentativa.",
    date: "2023-12-25",
    readTime: "5 min",
    category: "Redes"
  },
  {
    slug: "como-configurar-rede-wifi-empresarial",
    title: "Como configurar Wi-Fi empresarial: projeto, capacidade e aceite",
    excerpt: "Planeje pontos de acesso, capacidade por área, autenticação, segmentação e testes de aceitação, com implantação em etapas e plano de retorno.",
    date: "2026-04-07",
    readTime: "5 min",
    category: "Procedimentos Técnicos"
  },
  {
    slug: "como-crimpar-cabo-de-rede-rj45",
    title: "Como crimpar cabo de rede RJ45: pinagem T568A, T568B e teste",
    excerpt: "Veja a ordem dos oito pinos, compatibilidade do conector, preparação sem dano e a diferença entre continuidade, qualificação e certificação do cabeamento.",
    date: "2026-04-08",
    readTime: "5 min",
    category: "Procedimentos Técnicos"
  },
  {
    slug: "como-montar-rack-de-rede",
    title: "Como montar rack de rede: dimensionamento, segurança e documentação",
    excerpt: "Escolha o rack por peso, profundidade, unidades, ventilação e energia; organize patch panels e switches com identificação e critérios de aceite.",
    date: "2026-04-13",
    readTime: "5 min",
    category: "Procedimentos Técnicos"
  },
  {
    slug: "como-configurar-vlan-rede-corporativa",
    title: "Como configurar VLAN em rede corporativa: portas, DHCP, regras e testes",
    excerpt: "Monte uma segmentação verificável com IDs, portas access e trunk, endereçamento, roteamento e matriz de permissões, mantendo acesso administrativo e rollback.",
    date: "2026-04-20",
    readTime: "5 min",
    category: "Segurança e Redes"
  },
  {
    slug: "como-usar-rede-wifi-para-visitas",
    title: "Como criar Wi-Fi de visitantes e confirmar isolamento da rede principal",
    excerpt: "Configure um SSID de convidados com senha própria, valide internet e bloqueio de recursos privados, compartilhe com segurança e saiba quando o roteador não suporta a separação.",
    date: "2026-04-29",
    readTime: "5 min",
    category: "Tutoriais Domésticos"
  },
  {
    slug: "como-mudar-nome-rede-wifi",
    title: "Como mudar o nome da rede Wi-Fi (SSID) sem perder a configuração",
    excerpt: "Localize o painel oficial, preserve a configuração, renomeie a rede e reconecte dispositivos com um plano de retorno, sem misturar senha, ocultação e segurança.",
    date: "2026-04-29",
    readTime: "5 min",
    category: "Tutoriais Domésticos"
  },
  {
    title: "Como deixar um computador funcional mais rápido: ajustes reversíveis e medição",
    excerpt: "Compare o desempenho antes e depois de ajustes de inicialização, armazenamento e aplicativos no Windows, sem desativar proteções nem usar limpadores de registro.",
    date: "2024-01-10",
    readTime: "6 min",
    category: "Dicas",
    slug: "como-deixar-computador-mais-rapido"
  },
  {
    title: "Reparar, fazer upgrade ou trocar o computador? Como comparar as três decisões",
    excerpt: "Compare funcionamento, suporte do sistema, tarefas reais, compatibilidade e custo total antes de decidir entre reparo, upgrade ou substituição de um computador.",
    date: "2026-04-06",
    readTime: "6 min",
    category: "Manutenção",
    slug: "quando-trocar-computador-ou-reparar"
  },
  {
    title: "Como salvar ou imprimir em PDF no Windows sem impressora física",
    excerpt: "Use a impressão virtual ou a exportação de documentos para PDF e confira páginas, margens e conteúdo antes de enviar o arquivo.",
    date: "2026-04-29",
    readTime: "6 min",
    category: "Tutoriais Domésticos",
    slug: "como-imprimir-pdf-windows"
  },
  {
    title: "Como mudar papel de parede e tela de bloqueio no Windows 10 e 11",
    excerpt: "Personalize fundo da área de trabalho e tela de bloqueio pelo menu oficial, com opções de ajuste da imagem, apresentação de slides e limites de dispositivos gerenciados.",
    date: "2026-04-29",
    readTime: "6 min",
    category: "Tutoriais Domésticos",
    slug: "como-trocar-papel-de-parede-tela-bloqueio-windows"
  },
  {
    title: "Windows 11 KB5074105: histórico da atualização opcional de janeiro de 2026",
    excerpt: "Entenda a KB5074105 de 29/01/2026, as builds de Windows 11 24H2 e 25H2, a diferença entre prévia e atualização cumulativa e como verificar seu histórico hoje.",
    date: "2026-01-30",
    readTime: "6 min",
    category: "Windows 11",
    slug: "windows-11-atualizacao-kb5074105-novidades"
  },
  {
    title: "Por que o diagnóstico técnico exige trabalho: como avaliar evidências antes do reparo",
    excerpt: "Entenda o que diferencia observação, teste, hipótese e confirmação em um diagnóstico de computador, o que pedir no relatório e como decidir antes de autorizar um reparo.",
    date: "2026-04-05",
    readTime: "6 min",
    category: "Atendimento",
    slug: "diagnostico-tecnico-por-que-e-pago"
  },
  {
    slug: "office-365-guia-completo-empresas",
    title: "Microsoft 365 para empresas: escolha de licença, implantação e suporte",
    excerpt: "Entenda as diferenças entre planos empresariais, contas de trabalho, e-mail, aplicativos e administração antes de contratar.",
    date: "2024-01-11",
    readTime: "4 min",
    category: "Office 365"
  },
  {
    slug: "como-rodar-ia-localmente-no-pc",
    title: "Como rodar IA localmente no PC: requisitos, configuração e limites",
    excerpt: "Aprenda a escolher um modelo local, medir consumo de memória e testar a execução offline com segurança.",
    date: "2026-04-20",
    readTime: "4 min",
    category: "Inteligência Artificial"
  },
  {
    slug: "automatizar-tarefas-com-ia-n8n-make",
    title: "Automação com IA no n8n e Make: fluxo de teste, custos e segurança",
    excerpt: "Aprenda a desenhar automações com dados fictícios, revisões humanas, limites de consumo e contingência.",
    date: "2026-04-20",
    readTime: "4 min",
    category: "Inteligência Artificial"
  },
  {
    slug: "como-treinar-ia-customizada-fine-tuning",
    title: "Fine-tuning de IA: quando adaptar um modelo e como avaliar resultados",
    excerpt: "Entenda a diferença entre prompt, recuperação de documentos e ajuste de parâmetros; prepare dados, testes e limites sem inventar custos.",
    date: "2026-04-20",
    readTime: "4 min",
    category: "Inteligência Artificial"
  },
  {
    slug: "como-fazer-backup-celular-android",
    title: "Backup Android: copie dados e confira a restauração antes de precisar",
    excerpt: "Entenda backup da conta Google, fotos, arquivos locais e aplicativos; comprove o que pode restaurar antes de redefinir o telefone.",
    date: "2026-04-29",
    readTime: "4 min",
    category: "Tutoriais Domésticos"
  },
  {
    "slug": "como-configurar-backup-automatizado",
    "title": "Como configurar backup automatizado e testar a restauração",
    "excerpt": "Planeje cópias automáticas separadas, configure o Histórico de Arquivos ou o OneDrive conforme o objetivo e confira se consegue restaurar versões.",
    "date": "2026-04-08",
    "readTime": "7 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-fazer-manutencao-impressora",
    "title": "Manutenção de impressora jato de tinta e laser: o que pode verificar com segurança",
    "excerpt": "Aprenda a identificar falhas de alimentação de papel, manchas, linhas e qualidade de impressão, distinguindo cuidados em impressoras jato de tinta e laser.",
    "date": "2026-04-13",
    "readTime": "5 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-fazer-overclock-cpu-com-seguranca",
    "title": "Overclock de CPU: compatibilidade, ganhos possíveis e riscos antes de alterar frequência",
    "excerpt": "Entenda quando overclock de CPU é suportado, o que medir primeiro, como interpretar temperatura e estabilidade e por que não existe ajuste universal de tensão.",
    "date": "2026-04-20",
    "readTime": "5 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-instalar-windows-11-pc-antigo",
    "title": "Windows 11 em PC antigo: como verificar compatibilidade antes de instalar",
    "excerpt": "Descubra se seu PC antigo pode receber Windows 11 por um caminho suportado, como avaliar TPM, processador, UEFI e as alternativas quando não atende aos requisitos.",
    "date": "2024-01-14",
    "readTime": "5 min",
    "category": "Windows 11"
  },
  {
    "slug": "como-montar-pc-do-zero-guia-completo",
    "title": "Como montar um PC do zero: sequência, compatibilidade e primeiro boot",
    "excerpt": "Guia de montagem física de desktop: preparação da bancada, placa-mãe, processador, memória, armazenamento, alimentação, refrigeração e validação do primeiro POST.",
    "date": "2026-04-08",
    "readTime": "5 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-montar-pc-gamer-2026",
    "title": "Como planejar um PC gamer em 2026: escolha de componentes sem gargalo presumido",
    "excerpt": "Planeje o PC gamer pela resolução, jogos, taxa de quadros, compatibilidade de peças, consumo e margem de expansão, sem configuração universal nem preços inventados.",
    "date": "2026-04-20",
    "readTime": "5 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "dicas-manter-notebook-funcionando-bem",
    "title": "Como cuidar do notebook no dia a dia: bateria, transporte e ventilação",
    "excerpt": "Rotina prática para preservar notebook, tela, bateria, conectores e ventilação, com sinais que exigem interromper o uso e procurar assistência.",
    "date": "2024-02-01",
    "readTime": "5 min",
    "category": "Manutenção"
  },
  {
    "slug": "manutencao-preventiva-computador-guia",
    "title": "Manutenção preventiva de computador: rotina segura para desktop",
    "excerpt": "Checklist de manutenção preventiva de PC de mesa: ventilação, conexões, armazenamento, atualizações, registro de sintomas e limites da limpeza doméstica.",
    "date": "2026-04-06",
    "readTime": "5 min",
    "category": "Manutenção"
  },
  {
    "slug": "phishing-como-identificar-golpes",
    "title": "Phishing: como reconhecer mensagens falsas e proteger contas",
    "excerpt": "Aprenda a verificar links e remetentes sem abrir mensagens suspeitas e saiba o que fazer após clicar, informar senha ou instalar um arquivo.",
    "date": "2024-01-06",
    "readTime": "6 min",
    "category": "Segurança"
  },
  {
    "slug": "como-criar-script-bash-iniciantes",
    "title": "Scripts Bash para iniciantes: argumentos, testes e automação segura no Linux",
    "excerpt": "Escreva e valide um script Bash que recebe argumentos, verifica arquivos e retorna erros sem alterar dados reais.",
    "date": "2026-04-20",
    "readTime": "9 min",
    "category": "Linux"
  },
  {
    "slug": "como-configurar-servidor-web-apache-nginx-linux",
    "title": "Apache e Nginx no Linux: configurar sites, testar portas e recarregar com segurança",
    "excerpt": "Prepare um servidor web em laboratório, identifique a porta, valide hosts virtuais e faça rollback sem expor serviços desnecessários.",
    "date": "2026-04-13",
    "readTime": "9 min",
    "category": "Linux"
  },
  {
    "slug": "como-instalar-lamp-stack-ubuntu",
    "title": "LAMP no Ubuntu: instalar Apache, MySQL e PHP em laboratório seguro",
    "excerpt": "Monte a pilha LAMP em ambiente isolado e valide separadamente HTTP, PHP, banco, permissões e restauração.",
    "date": "2026-04-20",
    "readTime": "9 min",
    "category": "Linux"
  },
  {
    "slug": "como-instalar-linux-dual-boot-windows",
    "title": "Dual boot Ubuntu e Windows: planejar instalação sem arriscar os dados",
    "excerpt": "Confira backup, criptografia, modo de boot e espaço antes de instalar Ubuntu ao lado do Windows; saiba quando interromper.",
    "date": "2026-04-08",
    "readTime": "9 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "windows-11-vale-a-pena-atualizar",
    "title": "Windows 11 vale a pena em 2026? Como decidir antes de migrar",
    "excerpt": "Decida pela compatibilidade do equipamento, programas essenciais, backup restaurável, chave BitLocker e plano de retorno — não por promessa de velocidade.",
    "date": "2026-01-15",
    "readTime": "12 min",
    "category": "Windows 11"
  },
  {
    "slug": "como-configurar-cron-jobs-linux",
    "title": "Agendar tarefas com cron no Linux: horários, logs e teste seguro",
    "excerpt": "Entenda a sintaxe do crontab, a identidade de execução, o ambiente reduzido e como verificar uma rotina sem comprometer arquivos.",
    "date": "2026-04-20",
    "readTime": "8 min",
    "category": "Linux"
  },
  {
    "slug": "como-configurar-rede-linux-netplan",
    "title": "Netplan no Linux: DHCP, IP fixo e mudança de rede sem perder acesso",
    "excerpt": "Aprenda a identificar interfaces e o gerenciador de rede, validar YAML e usar o modo de teste com plano de retorno.",
    "date": "2026-04-20",
    "readTime": "8 min",
    "category": "Linux"
  },
  {
    "slug": "como-usar-systemd-linux",
    "title": "systemd no Linux: diagnosticar serviços, ler logs e aplicar mudanças",
    "excerpt": "Aprenda a separar estado de execução e inicialização automática, entender unidades e escolher alterações reversíveis.",
    "date": "2026-04-20",
    "readTime": "8 min",
    "category": "Linux"
  },
  {
    "slug": "como-monitorar-servidor-linux",
    "title": "Monitoramento de servidor Linux: estado, logs e alertas que ajudam",
    "excerpt": "Defina uma medida funcional, use os registros do sistema e planeje coleta de métricas sem expor dados internos.",
    "date": "2026-04-20",
    "readTime": "8 min",
    "category": "Linux"
  },
  {
    "slug": "como-instalar-postgresql-linux",
    "title": "PostgreSQL no Linux: preparação, acessos restritos e backup restaurável",
    "excerpt": "Um roteiro seguro para instalar, separar usuários de aplicações, controlar conexão e verificar a recuperação de um banco.",
    "date": "2026-04-20",
    "readTime": "9 min",
    "category": "Linux"
  },
  {
    "slug": "como-usar-docker-linux-guia-completo",
    "title": "Docker no Linux: instalação, persistência e rede com segurança",
    "excerpt": "Aprenda a preparar um ambiente de laboratório, separar dados de contêineres e verificar portas antes de qualquer implantação.",
    "date": "2026-04-13",
    "readTime": "8 min",
    "category": "Linux"
  },
  {
    "slug": "organizacao-de-ti-para-pequenos-escritorios",
    "title": "Organização de TI para pequenos escritórios: o guia prático",
    "excerpt": "Como organizar equipamentos, arquivos, acessos e rotina de manutenção em um escritório pequeno, sem contratar estrutura de TI que não cabe no negócio.",
    "date": "2026-08-06",
    "readTime": "10 min",
    "category": "Empresas"
  },
  {
    "slug": "como-escolher-uma-workstation",
    "title": "Como escolher uma workstation: checklist de requisitos",
    "excerpt": "Checklist prático para dimensionar uma estação de trabalho profissional: o que levantar antes de comprar peça.",
    "date": "2026-08-06",
    "readTime": "11 min",
    "category": "Hardware"
  },
  {
    "slug": "computador-lento-causas-solucoes",
    "title": "Computador lento: causas possíveis e como decidir o próximo passo",
    "excerpt": "Entenda por que um computador fica lento, o que dá para verificar com segurança e quando formatar, fazer upgrade ou buscar manutenção realmente faz diferença.",
    "date": "2026-04-06",
    "readTime": "11 min",
    "category": "Manutenção"
  },
  {
    "slug": "como-saber-se-pc-tem-virus-malware",
    "title": "Como saber se o computador está com vírus ou malware",
    "excerpt": "Pop-ups, navegador alterado, lentidão repentina ou arquivos bloqueados? Veja os sinais de infecção.",
    "date": "2026-04-05",
    "readTime": "10 min",
    "category": "Segurança"
  },
  {
    "slug": "notebook-nao-liga-o-que-fazer",
    "title": "Notebook não liga: o que verificar antes da assistência",
    "excerpt": "Veja verificações seguras para um notebook que não liga, liga sem imagem ou desliga sozinho e saiba quando interromper os testes.",
    "date": "2026-04-04",
    "readTime": "10 min",
    "category": "Manutenção"
  },
  {
    "slug": "como-escolher-um-bom-antivirus",
    "title": "Como escolher um antivírus: o que muda de verdade na proteção",
    "excerpt": "Critérios técnicos para escolher a proteção do Windows: o que o antivírus do sistema já cobre, quando um pago faz diferença, o que é só marketing e como reconhecer falso antivírus.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Segurança"
  },
  {
    "slug": "quando-trocar-hd-por-ssd",
    "title": "Vale a pena trocar o HD por SSD? Como avaliar o upgrade",
    "excerpt": "O SSD acelera a inicialização e a abertura de programas, mas não resolve tudo. Veja o que muda.",
    "date": "2024-01-05",
    "readTime": "9 min",
    "category": "Hardware"
  },
  {
    "slug": "backup-como-proteger-seus-arquivos",
    "title": "Como evitar perder arquivos: guia de backup preventivo",
    "excerpt": "Backup não é copiar arquivos para outra pasta do mesmo disco. Entenda cópias local, externa e em nuvem.",
    "date": "2024-01-02",
    "readTime": "9 min",
    "category": "Segurança"
  },
  {
    "slug": "notebook-superaquecendo-o-que-fazer",
    "title": "Notebook superaquecendo: sinais, prevenção e o que fazer",
    "excerpt": "Aquecimento normal ou comportamento de risco? Veja o que observar no superaquecimento, o que fazer com segurança e os sinais que pedem desligar o equipamento.",
    "date": "2023-12-28",
    "readTime": "9 min",
    "category": "Manutenção"
  },
  {
    "slug": "como-proteger-computador-golpes-internet",
    "title": "Como se proteger de golpes na internet: o que checar antes de clicar",
    "excerpt": "Phishing, sites clonados, falso suporte técnico e extensões maliciosas: como reconhecer cada padrão, o que verificar antes de clicar e o que fazer nas primeiras horas depois de cair em um golpe.",
    "date": "2026-08-12",
    "readTime": "12 min",
    "category": "Segurança"
  },
  {
    "slug": "windows-11-lento-como-resolver",
    "title": "Windows 11 lento: como descobrir a causa antes de sair otimizando",
    "excerpt": "Lentidão no Windows 11 quase nunca tem uma causa única. Como ler os sinais, separar limite de hardware de software mal configurado e decidir entre ajuste, upgrade e reinstalação.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "ransomware-como-proteger-empresa",
    "title": "Ransomware em pequenas empresas: como o ataque entra e o que realmente segura o prejuízo",
    "excerpt": "Por onde o ransomware entra numa empresa pequena, por que o backup comum costuma ser criptografado junto, o que fazer nas primeiras horas e quais medidas realmente reduzem o risco.",
    "date": "2026-08-12",
    "readTime": "12 min",
    "category": "Segurança"
  },
  {
    "slug": "backup-nuvem-empresas-qual-escolher",
    "title": "Backup em nuvem para empresas: o que diferencia sincronização de backup de verdade",
    "excerpt": "Por que pasta sincronizada não é backup, quais critérios comparar antes de contratar, como estruturar cópias em camadas e o teste que revela se a rotina realmente funciona.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Segurança"
  },
  {
    "slug": "como-trocar-pasta-termica-notebook",
    "title": "Troca de pasta térmica no notebook: quando faz sentido e como não errar",
    "excerpt": "O que a pasta térmica faz, como saber se ela é mesmo a causa do aquecimento, a sequência correta de remoção e aperto do dissipador e os erros que danificam a placa.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Manutenção"
  },
  {
    "slug": "como-clonar-hd-para-ssd",
    "title": "Clonar HD para SSD: quando clonar, quando reinstalar e onde o processo falha",
    "excerpt": "A diferença real entre clonar e reinstalar, como saber se o disco de origem aguenta a clonagem, os pontos em que o processo trava e o que conferir antes de apagar o disco antigo.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Manutenção"
  },
  {
    "slug": "como-testar-fonte-de-alimentacao-pc",
    "title": "Testar a fonte do PC: o que o teste prova, o que ele não prova e quando trocar",
    "excerpt": "Como separar defeito de fonte de defeito de placa antes de comprar peça: o que cada teste mede, por que fonte que liga pode estar ruim e quais sinais fecham a decisão de troca.",
    "date": "2026-08-12",
    "readTime": "10 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-limpar-notebook-por-dentro",
    "title": "Limpeza interna de notebook: o que muda de verdade e onde estão os riscos",
    "excerpt": "Como a poeira compromete a refrigeração de um notebook, o que dá para verificar sem abrir o equipamento, o que a limpeza interna resolve, o que ela não resolve e quais erros custam caro na bancada.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Manutenção"
  },
  {
    "slug": "como-diagnosticar-placa-mae-defeituosa",
    "title": "Placa-mãe defeituosa: como confirmar antes de trocar a peça errada",
    "excerpt": "Inspeção visual, teste mínimo e eliminação sistemática para distinguir falha de placa-mãe de falha de memória, fonte ou refrigeração — e quando reparo eletrônico ainda faz sentido.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-instalar-segundo-ssd-notebook",
    "title": "Segundo SSD no notebook: quando cabe, quando não cabe e o que muda",
    "excerpt": "Como descobrir se o notebook aceita um segundo disco, a diferença entre slot M.2 livre e caddy no lugar do leitor óptico, os limites de cada caminho e o que fazer depois da instalação.",
    "date": "2026-08-12",
    "readTime": "10 min",
    "category": "Manutenção"
  },
  {
    "slug": "como-fazer-upgrade-ssd-nvme",
    "title": "Upgrade para SSD NVMe: quando compensa e como é feito",
    "excerpt": "Como saber se a sua placa aceita NVMe, o que muda de verdade no uso diário e quais são as etapas do serviço feito em bancada.",
    "date": "2026-04-20",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-recuperar-dados-hd-com-defeito",
    "title": "Recuperação de dados de HD com defeito: o que é possível",
    "excerpt": "Como diferenciar falha lógica de falha mecânica, o que fazer nos primeiros minutos e por que insistir em ligar o disco reduz a chance de recuperar.",
    "date": "2026-04-20",
    "readTime": "12 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-trocar-tela-notebook-passo-a-passo",
    "title": "Como Trocar a Tela do Notebook: Passo a Passo Profissional",
    "excerpt": "Guia técnico para identificar a tela correta, desmontar com segurança e instalar a nova sem danificar o flat cable.",
    "date": "2026-04-20",
    "readTime": "10 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-instalar-windows-11-do-zero",
    "title": "Como preparar uma instalação limpa do Windows 11",
    "excerpt": "Entenda backup, requisitos, mídia oficial, licença, drivers e riscos antes de fazer uma instalação limpa do Windows 11.",
    "date": "2026-04-20",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-resolver-tela-azul-windows",
    "title": "Como Resolver Tela Azul do Windows (BSOD): Diagnóstico e Solução",
    "excerpt": "Análise de códigos de erro, dump de memória, drivers problemáticos e procedimento profissional de correção.",
    "date": "2026-04-20",
    "readTime": "10 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-instalar-impressora-windows-passo-a-passo",
    "title": "Instalar impressora no Windows: por que ela some da rede e como deixar a instalação estável",
    "excerpt": "O que muda entre instalar por cabo e instalar em rede, por que a impressora desaparece depois de reiniciar o roteador e como fixar o endereço para a instalação parar de se perder.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Redes"
  },
  {
    "slug": "como-remover-virus-windows-iniciantes",
    "title": "Remover vírus e adware do Windows: o que funciona, o que só disfarça",
    "excerpt": "Como reconhecer infecção de verdade, limpar sem quebrar o sistema, entender por que o problema volta e saber a hora em que remoção deixa de ser a resposta certa.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-melhorar-sinal-wifi-em-casa",
    "title": "Wi-Fi caindo ou com sinal fraco: como diagnosticar",
    "excerpt": "Wi-Fi que cai, fica lento ou não chega em alguns cômodos? Veja como separar problema da rede local e falha da operadora.",
    "date": "2026-04-29",
    "readTime": "9 min",
    "category": "Tutoriais Domésticos"
  },
  {
    "slug": "como-configurar-roteador-wifi-iniciantes",
    "title": "Como configurar um roteador Wi-Fi do zero, sem complicação",
    "excerpt": "Ordem correta das etapas, o que mudar na primeira configuração e os ajustes que evitam a maior parte dos problemas de sinal depois.",
    "date": "2026-04-22",
    "readTime": "11 min",
    "category": "Redes e Wi-Fi"
  },
  {
    "slug": "como-saber-quem-esta-usando-meu-wifi",
    "title": "Como saber quem está usando o seu Wi-Fi (e o que fazer)",
    "excerpt": "Como listar os dispositivos conectados, identificar cada um pelo nome e pelo endereço físico e retomar o controle da rede sem quebrar o que funciona.",
    "date": "2026-04-22",
    "readTime": "10 min",
    "category": "Redes e Wi-Fi"
  },
  {
    "slug": "como-conectar-wifi-tv-nao-conecta",
    "title": "Smart TV não conecta no Wi-Fi: como separar problema de rede de defeito da TV",
    "excerpt": "Como descobrir se a Smart TV não conecta por causa da rede, da faixa de 5 GHz, do isolamento do roteador ou de falha no módulo Wi-Fi do aparelho — e o que fazer em cada caso.",
    "date": "2026-08-12",
    "readTime": "11 min",
    "category": "Redes"
  },
  {
    "slug": "como-formatar-pc-sem-perder-arquivos",
    "title": "Como formatar o PC ou notebook sem perder arquivos",
    "excerpt": "O que decidir antes de formatar: quando a reinstalação resolve, quando não resolve, como preservar arquivos, contas e licenças, e a diferença entre redefinir o sistema e instalar do zero.",
    "date": "2026-08-14",
    "readTime": "12 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "quanto-custa-formatar-um-computador",
    "title": "Quanto custa formatar um computador?",
    "excerpt": "O que entra no valor de uma formatação: tempo técnico, modalidade de atendimento, backup, licença e peças. Os valores praticados aqui e o que não está incluso.",
    "date": "2026-08-14",
    "readTime": "8 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "o-que-e-informatica",
    "title": "O que é informática? Significado, definição e exemplos",
    "excerpt": "Informática é o processamento automático da informação com computadores. Entenda hardware, software, redes, dados e a diferença entre informática, computação e TI.",
    "date": "2026-08-15",
    "readTime": "10 min",
    "category": "Fundamentos"
  },
  {
    "slug": "informatica-basica",
    "title": "Informática básica: conteúdos, noções e conhecimentos essenciais",
    "excerpt": "Informática básica reúne sistema operacional, arquivos, internet, e-mail, texto, planilhas, segurança e hardware. Veja os conhecimentos essenciais para iniciantes.",
    "date": "2026-08-15",
    "readTime": "12 min",
    "category": "Fundamentos"
  },
  {
    "slug": "como-aprender-informatica",
    "title": "Como Aprender Informática do Zero: Guia Prático para Iniciantes",
    "excerpt": "Como aprender informática do zero: roteiro passo a passo em 4 fases, com plano de 30 dias, exercícios práticos e objetivos para trabalho ou concurso.",
    "date": "2026-08-15",
    "readTime": "13 min",
    "category": "Fundamentos"
  },
  {
    "slug": "computador-entra-direto-na-bios",
    "title": "Meu computador entra direto na BIOS: guia de diagnóstico e solução",
    "excerpt": "Por que o PC abre a tela de configuração em vez do Windows: disco não detectado, conflito UEFI/Legacy (CSM), bateria CMOS e Fast Boot. Diagnóstico em ordem.",
    "date": "2026-08-25",
    "readTime": "14 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "erro-no-bootable-device-como-resolver",
    "title": "Erro \"No Bootable Device\": como verificar sem formatar",
    "excerpt": "Como conferir detecção, ordem de boot, BitLocker e partição EFI antes de reparar a inicialização do Windows ou pensar em formatar.",
    "date": "2026-08-25",
    "readTime": "12 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "troquei-o-ssd-e-o-pc-so-abre-a-bios",
    "title": "Troquei o HD/SSD e o PC só abre a BIOS: o que fazer",
    "excerpt": "Disco novo vem vazio: sem sistema instalado, o computador para no Setup. Como confirmar a detecção do M.2, resolver conflito de portas e instalar o Windows do zero.",
    "date": "2026-08-25",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "limpar-arquivos-temporarios-windows",
    "title": "Como limpar arquivos temporários e liberar espaço no Windows",
    "excerpt": "Onde o Windows guarda arquivos temporários, quanto isso realmente pesa no desempenho e como limpar com segurança — sem programas de faxina e sem apagar o que faz falta.",
    "date": "2026-08-25",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "memoria-ram-insuficiente-sintomas",
    "title": "Memória RAM insuficiente: sintomas, como confirmar e quando fazer upgrade",
    "excerpt": "Como distinguir falta de memória de disco lento ou vírus, ler o Gerenciador de Tarefas sem se enganar e decidir se o upgrade de RAM resolve o seu caso.",
    "date": "2026-08-25",
    "readTime": "12 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "codigos-de-erro-tela-azul-windows",
    "title": "Códigos de erro da tela azul: como ler e o que cada um indica",
    "excerpt": "O que significam MEMORY_MANAGEMENT, IRQL_NOT_LESS_OR_EQUAL, CRITICAL_PROCESS_DIED e outros códigos — e como usá-los para separar defeito de driver, memória ou disco.",
    "date": "2026-08-25",
    "readTime": "13 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "testar-memoria-ram-memtest86",
    "title": "Como testar a memória RAM com Memtest86+ (passo a passo)",
    "excerpt": "Quando testar a memória, como criar a mídia de inicialização, quantas passagens fazer e como interpretar erros para saber qual módulo trocar.",
    "date": "2026-08-25",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "botao-power-nao-funciona-jump-start-placa-mae",
    "title": "Botão power não funciona: como ligar o PC pelo conector da placa-mãe",
    "excerpt": "Como separar defeito do botão frontal de falha de fonte ou placa, e como acionar a partida pelo conector do painel frontal para confirmar o diagnóstico.",
    "date": "2026-08-26",
    "readTime": "9 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "curto-circuito-placa-mae-como-identificar",
    "title": "Curto-circuito na placa-mãe: como identificar e isolar o problema",
    "excerpt": "Como reconhecer um curto de alimentação, isolar componente por componente com o teste fora do gabinete e saber quando o reparo deixa de ser viável.",
    "date": "2026-08-26",
    "readTime": "10 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "bios-corrompida-reset-cmos-atualizacao",
    "title": "BIOS corrompida: reset de CMOS e recuperação de firmware",
    "excerpt": "Quando o reset de CMOS resolve, como fazer pelo jumper ou pela bateria e o que muda quando o firmware realmente corrompeu durante uma atualização.",
    "date": "2026-08-26",
    "readTime": "10 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "internet-lenta-provedor-ou-roteador",
    "title": "Internet lenta: é o provedor ou o seu roteador?",
    "excerpt": "Como separar, com dois testes objetivos, a lentidão que vem da operadora da lentidão que nasce dentro de casa — e o que fazer em cada caso.",
    "date": "2026-08-26",
    "readTime": "9 min",
    "category": "Redes e Wi-Fi"
  },
  {
    "slug": "impressora-offline-como-resolver",
    "title": "Impressora offline: por que aparece assim e como resolver",
    "excerpt": "O que o status offline significa no Windows e como separar endereço de rede perdido, fila pausada e falha de conexão antes de reinstalar.",
    "date": "2026-08-26",
    "readTime": "9 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "fila-de-impressao-travada-spooler-windows",
    "title": "Fila de impressão travada: como destravar o spooler do Windows",
    "excerpt": "O que é o serviço de spooler, por que a fila trava com documentos presos em \"excluindo\" e o procedimento correto para limpar sem reinstalar a impressora.",
    "date": "2026-08-26",
    "readTime": "8 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "hd-nao-e-reconhecido-na-bios-o-que-fazer",
    "title": "HD ou SSD não é reconhecido na BIOS: o que verificar antes de trocar",
    "excerpt": "Quando o disco some do Setup, o problema quase nunca é o Windows. Sequência de verificação por energia, cabo, porta e detecção — e o que NÃO fazer quando há dados importantes.",
    "date": "2026-08-26",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "ssd-nvme-nao-aparece-no-gerenciador-de-discos",
    "title": "SSD aparece na BIOS mas não no Windows: como investigar sem perder dados",
    "excerpt": "Disco novo chega sem inicialização, sem partição e sem letra. O que fazer no Gerenciamento de Disco, como escolher GPT ou MBR e o cuidado antes de mexer em disco com dados.",
    "date": "2026-08-26",
    "readTime": "9 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "disco-com-setores-defeituosos-smart-o-que-fazer",
    "title": "Setores defeituosos e SMART com alerta: o que fazer (e o que não fazer)",
    "excerpt": "Como ler os indicadores SMART, por que CHKDSK não é a resposta padrão para disco suspeito de falha física e qual é a ordem correta: copiar primeiro, investigar depois.",
    "date": "2026-08-26",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "computador-sem-som-o-que-verificar",
    "title": "Computador sem som: sequência de verificação do alto-falante ao driver",
    "excerpt": "Do volume e do dispositivo de saída errado até driver e conector: como isolar a causa do silêncio no Windows sem reinstalar o sistema.",
    "date": "2026-08-26",
    "readTime": "9 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "fone-de-ouvido-nao-e-reconhecido-no-pc",
    "title": "Fone de ouvido não é reconhecido no PC: entrada frontal, detecção e microfone",
    "excerpt": "Por que o fone toca na entrada de trás e não na da frente, o que é detecção de conector, a diferença entre P2 combo e duas entradas e como resolver o microfone mudo.",
    "date": "2026-08-26",
    "readTime": "8 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "servico-de-audio-do-windows-nao-esta-em-execucao",
    "title": "Serviço de áudio do Windows não está em execução: como reativar",
    "excerpt": "O que são os serviços Windows Audio e Audio Endpoint Builder, como reiniciá-los na ordem correta, quando reinstalar o driver e como distinguir falha de serviço de falha de hardware.",
    "date": "2026-08-26",
    "readTime": "8 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "webcam-nao-funciona-o-que-verificar",
    "title": "Webcam não funciona: como separar privacidade, aplicativo, driver e hardware",
    "excerpt": "Cinco perguntas isolam a causa quando a câmera não funciona: ela existe no sistema, o Windows libera, o aplicativo tem permissão, o driver está sadio ou o módulo falhou.",
    "date": "2026-08-26",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "permissoes-de-camera-no-windows",
    "title": "Permissões de câmera no Windows: quando é o sistema que bloqueia e quando é o aplicativo",
    "excerpt": "Acesso global, acesso por aplicativo, programas de área de trabalho e permissão de site no navegador são camadas diferentes. Entender qual está fechada resolve a maioria dos casos de câmera bloqueada.",
    "date": "2026-08-26",
    "readTime": "8 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "webcam-usb-nao-e-detectada",
    "title": "Webcam USB não é detectada: porta, cabo, alimentação e driver",
    "excerpt": "Roteiro de eliminação para webcam externa que o Windows não enxerga: teste de porta, hub sem alimentação, cabo, dispositivo desconhecido no Gerenciador e teste cruzado em outro computador.",
    "date": "2026-08-26",
    "readTime": "8 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "windows-update-nao-funciona-o-que-verificar",
    "title": "Windows Update não funciona: como descobrir em qual estágio a atualização falha",
    "excerpt": "Verificação, download, preparação, instalação e reinicialização são estágios distintos. Identificar onde a atualização para elimina metade dos procedimentos inúteis.",
    "date": "2026-08-26",
    "readTime": "11 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "limpar-cache-do-windows-update-softwaredistribution",
    "title": "Cache do Windows Update: o que é a SoftwareDistribution e como tratá-la sem risco",
    "excerpt": "A pasta guarda downloads e histórico do Update. Renomear é reversível, apagar não é. Quando o procedimento ajuda, o que ele custa e por que não é solução universal.",
    "date": "2026-08-26",
    "readTime": "9 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "windows-update-travado-desfazendo-alteracoes",
    "title": "Windows Update travado ou \"desfazendo alterações\"",
    "excerpt": "Como distinguir interface parada de processo realmente parado, por que o Windows reverte uma atualização e o que fazer antes de desligar a máquina no botão.",
    "date": "2026-08-26",
    "readTime": "9 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "boot-uefi-ou-legacy-como-identificar",
    "title": "UEFI ou Legacy: como identificar o modo de inicialização do seu PC",
    "excerpt": "Como descobrir em qual modo o Windows foi instalado, por que GPT e MBR importam e o que muda ao alternar entre UEFI e Legacy sem preparar o disco.",
    "date": "2026-08-31",
    "readTime": "9 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "ordem-de-boot-na-bios-como-configurar",
    "title": "Ordem de boot na BIOS: como configurar sem quebrar a inicialização",
    "excerpt": "Para que serve a prioridade de inicialização, quando usar o menu de boot temporário e por que Fast Boot e portas USB atrapalham o reconhecimento do pendrive.",
    "date": "2026-08-31",
    "readTime": "8 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "windows-reparo-automatico-em-loop",
    "title": "Reparo automático em laço: o que fazer quando o Windows não sai dessa tela",
    "excerpt": "Por que o Windows entra em reparo automático repetido, o que observar antes de tentar qualquer comando e em que ponto a prioridade passa a ser salvar os arquivos.",
    "date": "2026-08-31",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "manutencao-preventiva-de-computador-guia-completo",
    "title": "Manutenção preventiva de computador: o guia completo",
    "excerpt": "O que realmente precisa ser verificado, com que frequência e em que ordem — do calor e da poeira ao estado do armazenamento — sem trocar peça por precaução.",
    "date": "2026-09-03",
    "readTime": "12 min",
    "category": "Manutenção"
  },
  {
    "slug": "dispositivo-usb-nao-reconhecido-o-que-fazer",
    "title": "Dispositivo USB não reconhecido: como descobrir a causa",
    "excerpt": "Como separar defeito do aparelho, da porta, do cabo, da alimentação e do driver — em uma sequência de testes que não exige abrir o computador.",
    "date": "2026-09-03",
    "readTime": "11 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "como-testar-restauracao-de-backup",
    "title": "Como testar se o backup realmente funciona",
    "excerpt": "Cópia nunca restaurada é suposição. O roteiro de teste de restauração, o que registrar e os erros que só aparecem no dia em que o arquivo faz falta.",
    "date": "2026-09-03",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-monitorar-temperatura-do-computador",
    "title": "Como monitorar a temperatura do computador (e quando ela é problema)",
    "excerpt": "Quais temperaturas medir, o que é normal sob carga, como reconhecer throttling e em que ponto o calor deixa de ser característica e vira defeito.",
    "date": "2026-09-03",
    "readTime": "11 min",
    "category": "Manutenção"
  },
  {
    "slug": "pendrive-somente-leitura-protegido-contra-gravacao",
    "title": "Pendrive somente leitura: por que aparece \"protegido contra gravação\"",
    "excerpt": "Como separar trava física, política do sistema, sistema de arquivos danificado e memória em fim de vida — e por que copiar os arquivos vem antes de qualquer tentativa de conserto.",
    "date": "2026-09-03",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "historico-de-arquivos-windows-como-configurar",
    "title": "Histórico de Arquivos do Windows: como configurar versões de verdade",
    "excerpt": "O recurso nativo que guarda versões anteriores dos seus arquivos: o que ele cobre, o que ele não cobre e como configurá-lo sem confundir versionamento com backup completo.",
    "date": "2026-09-03",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "monitor-sem-sinal-o-que-verificar",
    "title": "Monitor sem sinal: o que verificar antes de trocar de peça",
    "excerpt": "\"Sem sinal\" na tela não quer dizer monitor queimado. A sequência para separar cabo, entrada errada, saída de vídeo e computador que nem chegou a iniciar.",
    "date": "2026-09-03",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "bateria-de-notebook-nao-carrega-o-que-verificar",
    "title": "Bateria de notebook não carrega: o que verificar antes de comprar outra",
    "excerpt": "\"Conectado, não carregando\" tem mais de uma causa. Como separar fonte, conector, bateria em fim de vida e limite de carga configurado — sem trocar peça no escuro.",
    "date": "2026-09-03",
    "readTime": "11 min",
    "category": "Manutenção"
  },
  {
    "slug": "como-migrar-arquivos-para-um-computador-novo",
    "title": "Como migrar arquivos para um computador novo sem perder nada",
    "excerpt": "Inventário, método de transferência, conferência e só então o descarte do equipamento antigo. O roteiro que evita a descoberta tardia de que faltou alguma coisa.",
    "date": "2026-09-03",
    "readTime": "11 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "teclado-de-notebook-nao-funciona-o-que-verificar",
    "title": "Teclado de notebook não funciona: o que verificar antes de trocar",
    "excerpt": "Teclas sem resposta, caracteres trocados ou teclado inteiro parado? Faça testes sem abrir o notebook e saiba quando interrompê-los após contato com líquido.",
    "date": "2026-09-03",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "computador-desliga-sozinho-o-que-verificar",
    "title": "Computador desliga sozinho: o que verificar antes de trocar peça",
    "excerpt": "Desligamento repentino tem causas bem distintas: temperatura, fonte, energia elétrica e memória. Como identificar qual delas é a sua sem sair trocando componentes.",
    "date": "2026-09-03",
    "readTime": "11 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "computador-nao-conecta-na-internet-por-cabo",
    "title": "Computador não conecta na internet por cabo: o que verificar",
    "excerpt": "Cabo ligado e nada de internet. Como separar cabo rompido, porta do roteador, placa de rede e falha do provedor — com testes na ordem certa.",
    "date": "2026-09-03",
    "readTime": "10 min",
    "category": "Redes"
  },
  {
    "slug": "ventoinha-do-computador-fazendo-barulho-o-que-verificar",
    "title": "Ventoinha fazendo barulho: o que o som indica antes de trocar peça",
    "excerpt": "Chiado, estalo, zumbido grave ou rangido são ruídos com causas diferentes. Como usar o tipo de som e o momento em que ele aparece para descobrir a origem sem trocar componente à toa.",
    "date": "2026-09-03",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "rede-wifi-nao-aparece-na-lista-o-que-verificar",
    "title": "Rede Wi-Fi não aparece na lista: o que verificar antes de trocar o roteador",
    "excerpt": "Sumir da lista é diferente de conectar e não navegar. Como separar adaptador desligado, banda de 5 GHz, rede oculta e roteador fora do ar em poucos testes.",
    "date": "2026-09-03",
    "readTime": "10 min",
    "category": "Redes"
  },
  {
    "slug": "arquivo-corrompido-nao-abre-o-que-fazer",
    "title": "Arquivo corrompido não abre: o que fazer sem piorar o caso",
    "excerpt": "Antes de tentar qualquer reparo, preserve o original. Como separar arquivo realmente danificado de programa incompatível e quando o caso vira recuperação de dados.",
    "date": "2026-09-03",
    "readTime": "11 min",
    "category": "Dados"
  },
  {
    "slug": "como-fazer-backup-na-nuvem",
    "title": "Backup na nuvem: como montar uma cópia que você consegue restaurar",
    "excerpt": "Sincronizar não basta: organize arquivos, mantenha cópia independente, confirme versionamento e teste a restauração antes de confiar no backup.",
    "date": "2026-09-26",
    "readTime": "11 min",
    "category": "Segurança"
  },
  {
    "slug": "wifi-caindo-toda-hora",
    "title": "Wi-Fi caindo toda hora: como descobrir se é sinal, roteador ou provedor",
    "excerpt": "Wi-Fi desconecta em um aparelho ou na casa inteira? Compare cabo, distância, banda e dispositivos antes de trocar roteador ou culpar o provedor.",
    "date": "2026-09-26",
    "readTime": "10 min",
    "category": "Redes"
  },
  {
    "slug": "pc-nao-liga-o-que-fazer",
    "title": "PC não liga: como separar energia, vídeo e inicialização com segurança",
    "excerpt": "PC sem sinal, com ventoinha sem vídeo ou reiniciando? Separe energia, POST e imagem antes de abrir a máquina ou trocar peças.",
    "date": "2026-09-26",
    "readTime": "10 min",
    "category": "Diagnóstico"
  },
  {
    "slug": "ssd-nao-aparece-no-instalador-do-windows",
    "title": "SSD não aparece no instalador do Windows: como diagnosticar sem apagar dados",
    "excerpt": "A BIOS reconhece o SSD, mas o Windows Setup não mostra nenhuma unidade? Separe firmware, controlador, driver e compatibilidade antes de mudar VMD, RAID ou apagar partições.",
    "date": "2026-09-26",
    "readTime": "12 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-instalar-ubuntu-do-zero",
    "title": "Como instalar Ubuntu do zero: guia seguro para PC e notebook",
    "excerpt": "Pendrive, backup, disco, dual boot, BitLocker e atualização pós-instalação organizados na ordem certa para instalar Ubuntu sem apagar dados por engano.",
    "date": "2026-09-26",
    "readTime": "13 min",
    "category": "Linux"
  },
  {
    "slug": "como-usar-rsync-backup-linux",
    "title": "Como usar rsync para backup no Linux sem apagar arquivos por engano",
    "excerpt": "Cópia local e remota, barra final, dry-run, --delete, automação e teste de restauração — com a diferença entre sincronização e backup explícita.",
    "date": "2026-09-27",
    "readTime": "13 min",
    "category": "Linux"
  },
  {
    "slug": "como-configurar-ssh-seguro-linux",
    "title": "Como configurar SSH com segurança no Linux sem perder acesso",
    "excerpt": "Chaves, sshd_config, validação antes do reload e rollback: endureça o OpenSSH em etapas sem transformar hardening em lockout.",
    "date": "2026-09-27",
    "readTime": "13 min",
    "category": "Linux"
  },
  {
    "slug": "como-gerenciar-pacotes-apt-dnf-linux",
    "title": "APT e DNF no Linux: instalar, atualizar e remover pacotes com segurança",
    "excerpt": "Identifique a distribuição, revise transações, diferencie APT de DNF/DNF5 e trate repositórios e automação sem comandos destrutivos por reflexo.",
    "date": "2026-09-27",
    "readTime": "13 min",
    "category": "Linux"
  },
  {
    "slug": "comandos-linux-essenciais-iniciantes",
    "title": "Comandos Linux para iniciantes: terminal seguro sem decorar uma lista",
    "excerpt": "Navegação, arquivos, grep, pipes, permissões e processos explicados pelo efeito de cada comando, com limites claros para sudo e operações destrutivas.",
    "date": "2026-09-27",
    "readTime": "12 min",
    "category": "Linux"
  },
  // Onda editorial: metadados de artigos já aprovados, conferidos no site público.
  {
    "slug": "como-configurar-2fa-em-tudo",
    "title": "Como Configurar 2FA (Autenticação de Dois Fatores) em Tudo",
    "excerpt": "Guia prático para ativar 2FA em e-mail, redes sociais, bancos, servidores e aplicações empresariais.",
    "date": "2026-04-20",
    "readTime": "10 min",
    "category": "Segurança e Redes"
  },
  {
    "slug": "como-proteger-rede-wifi-empresa",
    "title": "Como Proteger a Rede Wi-Fi da Sua Empresa: Guia Técnico",
    "excerpt": "WPA3, segregação de redes (VLAN), captive portal, RADIUS e monitoramento — segurança real para SMB.",
    "date": "2026-04-20",
    "readTime": "12 min",
    "category": "Segurança e Redes"
  },
  {
    "slug": "como-configurar-firewall-pfsense",
    "title": "Como Configurar Firewall pfSense: Guia Completo Para Redes Empresariais",
    "excerpt": "Instalação, regras de firewall, NAT, VPN e monitoramento com pfSense em redes de pequenas empresas.",
    "date": "2026-04-13",
    "readTime": "16 min",
    "category": "Procedimentos Técnicos"
  },
  {
    "slug": "como-configurar-active-directory",
    "title": "Servidor AD: como planejar e configurar Active Directory sem depender de um assistente de versão",
    "excerpt": "Antes de promover um Windows Server a controlador de domínio, planeje nome DNS, IP, DNS, contas administrativas, controlador adicional, GPO e backup. Veja uma sequência segura para um servidor AD.",
    "date": "2026-10-01",
    "readTime": "16 min",
    "category": "Infraestrutura e Servidores"
  },
  {
    "slug": "como-deixar-celular-android-mais-rapido",
    "title": "Celular Android lento: o que realmente testar antes de instalar um app de limpeza",
    "excerpt": "Apps de limpeza não consertam todo tipo de lentidão. Veja como separar falta de espaço, aplicativo com falha, atualização pendente e limite do aparelho.",
    "date": "2026-08-31",
    "readTime": "10 min",
    "category": "Celular e aplicativos"
  },
  {
    "slug": "como-configurar-repetidor-wifi",
    "title": "Como configurar repetidor Wi-Fi sem piorar a rede: posição, WPS e teste",
    "excerpt": "Guia prático para configurar um extensor Wi-Fi, escolher a posição correta, validar sinal e velocidade e saber quando repetidor deixa de ser a solução.",
    "date": "2026-09-25",
    "readTime": "10 min",
    "category": "Redes e Wi-Fi"
  },
  {
    "slug": "trocar-windows-por-linux-vale-a-pena",
    "title": "Trocar Windows por Linux vale a pena? Checklist de compatibilidade antes de migrar",
    "excerpt": "Decida com base em aplicativos, periféricos, arquivos, jogos e suporte do hardware. Veja como testar Linux por USB antes de alterar o disco.",
    "date": "2026-09-25",
    "readTime": "11 min",
    "category": "Linux"
  },
  {
    "slug": "erros-comuns-upgrade-computador",
    "title": "Compatibilidade de PC antes do upgrade: RAM, SSD, GPU, fonte e BIOS sem comprar peça errada",
    "excerpt": "Antes de trocar RAM, SSD, placa de vídeo ou processador, valide padrão, slot, firmware, energia, espaço físico e suporte do sistema. Use esta matriz para evitar os erros mais comuns de upgrade.",
    "date": "2026-10-01",
    "readTime": "14 min",
    "category": "Hardware e Upgrades"
  },
  {
    "slug": "como-configurar-vpn-empresarial",
    "title": "VPN empresarial: como planejar acesso remoto seguro sem expor a rede",
    "excerpt": "Arquitetura e checklist para VPN de acesso remoto: identidade, MFA, rotas, segmentação, WireGuard/OpenVPN, logs, revogação e teste de recuperação.",
    "date": "2026-09-25",
    "readTime": "12 min",
    "category": "Redes e Infraestrutura"
  },
  {
    "slug": "como-recuperar-conta-hackeada",
    "title": "Conta hackeada: como recuperar acesso e fechar as portas usadas pelo invasor",
    "excerpt": "Procedimento seguro para conta comprometida: usar recuperação oficial, revisar sessões e dados de segurança, trocar senha, ativar MFA e proteger o e-mail principal.",
    "date": "2026-09-25",
    "readTime": "11 min",
    "category": "Segurança"
  },
  {
    "slug": "como-deixar-windows-11-mais-rapido-iniciantes",
    "title": "Windows 11 lento: como deixar o PC mais rápido sem truques",
    "excerpt": "Diagnóstico prático para Windows 11 lento: inicialização, armazenamento, processos, atualizações e sinais de limite de hardware antes de instalar otimizadores.",
    "date": "2026-09-25",
    "readTime": "11 min",
    "category": "Windows"
  },
  {
    "slug": "como-fazer-backup-fotos-windows-iniciantes",
    "title": "Como fazer backup de fotos no Windows e comprovar que a cópia funciona",
    "excerpt": "Método seguro para proteger fotos no Windows usando disco externo, Histórico de Arquivos e nuvem — com verificação de restauração e sem confundir sincronização com backup.",
    "date": "2026-09-25",
    "readTime": "10 min",
    "category": "Backup e Dados"
  },
  {
    "slug": "como-atualizar-windows-corretamente",
    "title": "Como atualizar o Windows 11 com segurança e o que fazer quando falha",
    "excerpt": "Passo a passo para preparar, instalar e validar atualizações do Windows 11, com backup, energia, espaço, reinício e diagnóstico oficial quando o Windows Update falha.",
    "date": "2026-09-25",
    "readTime": "10 min",
    "category": "Windows"
  },
  {
    "slug": "como-recuperar-arquivos-apagados-windows",
    "title": "Como recuperar arquivos apagados no Windows sem reduzir a chance de recuperação",
    "excerpt": "Lixeira, versões de backup e Windows File Recovery: uma ordem segura para tentar recuperar arquivos apagados e reduzir o uso do disco após a exclusão.",
    "date": "2026-09-25",
    "readTime": "10 min",
    "category": "Backup e Dados"
  },
  {
    "slug": "como-fazer-teste-velocidade-internet",
    "title": "Como fazer teste de velocidade da internet: download, upload, ping, jitter e perda sem interpretar errado",
    "excerpt": "Teste a internet de forma comparável: controle Wi‑Fi e outros usos, repita medições e interprete download, upload, latência, jitter e perda. Veja também a diferença entre a antiga referência EAQ e as ferramentas atuais da ESAQ/Anatel.",
    "date": "2026-10-01",
    "readTime": "14 min",
    "category": "Redes e Wi-Fi"
  },
  {
    "slug": "como-resetar-senha-windows",
    "title": "Esqueceu a senha do Windows? Como recuperar o acesso pelos métodos oficiais",
    "excerpt": "Como diferenciar PIN, senha da conta Microsoft e senha local, usar os fluxos oficiais de recuperação do Windows e saber quando parar — sem bypass de autenticação.",
    "date": "2026-09-25",
    "readTime": "11 min",
    "category": "Windows e Segurança"
  },
  {
    "slug": "como-organizar-arquivos-windows-iniciantes",
    "title": "Como organizar arquivos no computador: pastas, nomes, busca, backup e rotina simples",
    "excerpt": "Organizar arquivos no computador não é criar dezenas de pastas: é conseguir encontrar, entender e proteger cada documento. Veja uma estrutura simples, regras de nome, busca, OneDrive e backup sem mover tudo por impulso.",
    "date": "2026-10-01",
    "readTime": "14 min",
    "category": "Windows"
  },
  {
    "slug": "como-trocar-senha-wifi",
    "title": "Como trocar a senha do Wi-Fi com segurança sem perder a configuração do roteador",
    "excerpt": "Passo a passo seguro para alterar a senha da rede Wi-Fi, identificar o painel correto, escolher WPA2/WPA3, reconectar dispositivos e saber quando não fazer reset do roteador.",
    "date": "2026-09-25",
    "readTime": "12 min",
    "category": "Redes e Segurança"
  },
  {
    "slug": "como-configurar-bios-uefi-corretamente",
    "title": "Como configurar BIOS/UEFI corretamente: baseline, Secure Boot, TPM, armazenamento e rollback",
    "excerpt": "Configurar BIOS/UEFI com segurança é mudar somente o que o objetivo exige. Registre o baseline, proteja a chave BitLocker, preserve o modo de boot compatível e valide cada alteração antes de seguir.",
    "date": "2026-10-01",
    "readTime": "16 min",
    "category": "BIOS e UEFI"
  },
  {
    "slug": "como-configurar-servidor-de-arquivos",
    "title": "Servidor de arquivos: como planejar SMB no Windows ou Samba sem expor dados",
    "excerpt": "Guia técnico para decidir arquitetura, usuários, grupos, permissões, compartilhamentos SMB/Samba, firewall, backup e restauração sem expor dados.",
    "date": "2026-09-25",
    "readTime": "17 min",
    "category": "Redes e Infraestrutura"
  },
  {
    "slug": "como-configurar-firewall-ufw-linux",
    "title": "UFW no Linux: firewall host sem se trancar fora do servidor",
    "excerpt": "Como planejar, testar e aplicar regras UFW em Ubuntu: SSH, portas, origem por rede, perfis de aplicação, logs, exclusão de regras e critérios de parada.",
    "date": "2026-09-25",
    "readTime": "14 min",
    "category": "Segurança e Redes"
  },
];

export const EDITORIAL_HUB_SUMMARIES: Record<string, EditorialHubSummary> = Object.fromEntries(
  rows.map(({ slug, ...summary }) => [slug, summary]),
);
