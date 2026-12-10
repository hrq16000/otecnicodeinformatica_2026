import type { ServiceFaq } from "@/components/ServiceLandingSchema";
import { VALOR_DIAGNOSTICO_LABEL } from "@/lib/precosConfig";

// ─────────────────────────────────────────────────────────────
// Camada de SEO LOCAL dos serviços core.
// Conteúdo aprofundado (headings + parágrafos), FAQ de intenção local
// e links internos contextuais (bairros, cidades e problemas próximos).
// Sem inventar rating, endereço físico, equipe fixa por bairro ou
// tempo de chegada garantido. Mantém a linguagem honesta do site.
// ─────────────────────────────────────────────────────────────

export interface ServicoLocalData {
  blocoLocal: { titulo: string; paragrafos: string[] }[];
  faqsLocais: ServiceFaq[];
  linksLocais: { label: string; to: string }[];
}

// Regiões âncora reutilizadas (bairros indexáveis + cidades da RMC).
const REGIOES = [
  { label: "O Técnico de Informática", to: "/tecnico-informatica-curitiba" },
  { label: "Empresa de TI em Curitiba", to: "/empresa-de-ti-curitiba" },
  { label: "Técnico no Batel", to: "/bairros/batel" },
  { label: "Técnico no CIC", to: "/bairros/cic" },
  { label: "Técnico no Água Verde", to: "/bairros/agua-verde" },
  { label: "Técnico no Centro", to: "/bairros/centro" },
  { label: "Técnico no Portão", to: "/bairros/portao" },
  { label: "São José dos Pinhais", to: "/tecnico-informatica-sao-jose-pinhais" },
  { label: "Pinhais", to: "/tecnico-informatica-pinhais" },
  { label: "Colombo", to: "/tecnico-informatica-colombo" },
  { label: "Araucária", to: "/tecnico-informatica-araucaria" },
];

export const COBERTURA_COMERCIAL_R2 =
  "Para atendimento presencial em Curitiba e Região Metropolitana, consultamos a operação própria conforme endereço, tipo de serviço e agenda. Nas demais localidades, quando necessário, consultamos a disponibilidade de parceiros; não há confirmação automática de visita.";

export const SERVICOS_LOCAL: Record<string, ServicoLocalData> = {
  // 1 ── FORMATAÇÃO ────────────────────────────────────────────
  formatacao: {
    blocoLocal: [
      {
        titulo: "O que informar antes de autorizar a reinstalação",
        paragrafos: [
          "Tela azul depois de atualizar, aplicativo que não abre e Windows que não inicia não justificam automaticamente apagar o sistema. Informe a versão instalada, quando começou a falha e se o equipamento ainda inicia em modo normal. Se houver falha de leitura, ruído de disco ou pedido inesperado de chave BitLocker, preserve a mídia e a chave de recuperação antes de qualquer tentativa.",
          "Reparo de inicialização, reinstalação preservando arquivos e instalação limpa têm consequências diferentes. Conferimos a compatibilidade do modelo com o sistema, os drivers, o direito de uso da licença e os programas que dependem de instalador próprio. Backup não é sinônimo de reinstalar sem risco: a cópia precisa ser legível, armazenada separadamente e conferida com o cliente.",
          "Para avaliar o orçamento, descreva volume de dados, software de trabalho, necessidade de migração, licenças disponíveis e período em que pode ficar sem a máquina. Se o sistema liga e a conexão é estável, uma avaliação remota pode indicar reparo; reinstalação completa, disco instável ou testes físicos dependem de visita compatível ou bancada. Combine o que será restaurado e testado na entrega.",
          COBERTURA_COMERCIAL_R2,
        ],
      },
      {
        titulo: "Formatação de computador em Curitiba com backup dos arquivos",
        paragrafos: [
          "Se você procura formatação de computador em Curitiba feita com cuidado, o ponto de partida é sempre o backup. Antes de reinstalar o Windows, copiamos documentos, fotos, planilhas e o que mais for importante para você, e só depois começamos a formatação de fato. A cópia é conferida quando a mídia permite leitura; se os dados não puderem ser preservados, a reinstalação fica condicionada à avaliação e à autorização do cliente.",
          "Na entrega da formatação de PC ou notebook, combine a conferência da inicialização, ativação com licença válida, programas e periféricos acordados e abertura de uma amostra dos arquivos restaurados. Se um driver ou programa antigo não tiver suporte na versão escolhida, esclarecemos a limitação antes de reinstalar. Atendimento em Curitiba e RMC conforme modalidade e agenda.",
        ],
      },
      {
        titulo: "Quando formatar resolve — e quando não vale a pena",
        paragrafos: [
          "Formatar costuma resolver lentidão por acúmulo de programas, sistema corrompido, infecções persistentes e travamentos de software. Combinada com um SSD, a diferença de velocidade fica bem perceptível. Ainda assim, não prometemos porcentagem fixa de ganho: o resultado depende do hardware da máquina.",
          "Quando o problema é físico (HD com falha, superaquecimento, fonte instável), a formatação sozinha não resolve. Nesses casos, explicamos com honestidade o que está acontecendo e indicamos o serviço correto — manutenção, upgrade de SSD ou recuperação de dados — sem empurrar reinstalação desnecessária.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Vocês fazem formatação de computador em domicílio em Curitiba?", answer: "Sim. Fazemos formatação a domicílio em Curitiba e região, com horário agendado, ou por coleta e entrega do equipamento quando você preferir. Em ambos os casos, a cópia e a conferência dependem da leitura da mídia; não reinstalamos antes de esclarecer o risco e a autorização." },
      { question: "Qual o valor da formatação de PC ou notebook em Curitiba?", answer: `Quando aplicável, o diagnóstico parte de ${VALOR_DIAGNOSTICO_LABEL} e o valor final da formatação depende do volume de backup, do tipo de equipamento e dos programas específicos que você usa. Você aprova o valor antes de qualquer serviço.` },
      { question: "A formatação inclui a instalação do Windows e dos programas?", answer: "A instalação usa versão compatível, drivers suportados e licença válida. Programas e licenças são conferidos conforme o escopo aprovado." },
    ],
    linksLocais: [
      { label: "Formatação: backup e logística em Curitiba", to: "/servicos/formatacao-computador/curitiba" },
      ...REGIOES,
      { label: "Manutenção de computador", to: "/servicos/manutencao-de-computador" },
      { label: "Upgrade de SSD e RAM", to: "/servicos/upgrade-ssd-ram" },
      { label: "Remoção de vírus", to: "/servicos/remocao-de-virus" },
    ],
  },

  // 2 ── MANUTENÇÃO DE NOTEBOOK ────────────────────────────────
  "manutencao-de-notebook": {
    blocoLocal: [
      {
        titulo: "Diagnóstico de notebook: energia, tela, estrutura e dados",
        paragrafos: [
          "Não carrega mesmo conectado, liga mas não mostra imagem, desliga durante o uso ou apresenta folga na dobradiça: descreva qual sinal aparece antes da falha. Informe modelo completo, comportamento do LED, carregador que acompanha o aparelho e se houve queda ou contato com líquido. Não force a abertura de uma tampa danificada nem energize equipamento molhado.",
          "Um problema de carregamento não comprova bateria ruim: alimentação, conector e circuito de entrada precisam ser isolados. A troca de tela exige painel e conector compatíveis; teclado e dobradiça variam por chassi. Em modelos com componentes soldados, nem todo defeito permite substituição simples. Preservar arquivos tem prioridade quando o armazenamento está em risco.",
          "Configuração de software pode ser avaliada remotamente se a máquina funciona; desmontagem, teste elétrico e reparo de placa exigem condições de bancada e transporte acordado. Confirme modelo, urgência, possibilidade de ficar sem o notebook, disponibilidade de peça e se a proposta discrimina diagnóstico, mão de obra, insumos e condições de entrega. Não compre peça somente com base no sintoma.",
          COBERTURA_COMERCIAL_R2,
        ],
      },
      {
        titulo: "Conserto e assistência técnica de notebook em Curitiba",
        paragrafos: [
          "Precisa de conserto de notebook em Curitiba com diagnóstico honesto? Antes de trocar qualquer peça, avaliamos hardware e software para descobrir a causa real do problema. Notebook esquentando, lento, com tela, teclado ou bateria com defeito passam pelo mesmo processo: primeiro entender, depois avaliar o valor — nunca o contrário.",
          "Nossa assistência técnica de notebook em Curitiba cobre as marcas mais comuns do mercado (Dell, Acer, Lenovo, Samsung, Positivo, HP, Asus, entre outras) e atende tanto residências quanto profissionais em home office. O atendimento é feito em domicílio ou por coleta e entrega em Curitiba e região metropolitana.",
        ],
      },
      {
        titulo: "Onde consertar notebook em Curitiba e região",
        paragrafos: [
          "Atendemos os principais bairros de Curitiba — Batel, Água Verde, Centro, Bigorrilho, Cabral, Boa Vista, CIC e Boqueirão — além de São José dos Pinhais, Pinhais, Colombo e Araucária. Você fala pelo WhatsApp, descreve o sintoma do notebook e combinamos o formato de atendimento mais prático para o seu caso.",
          "Os serviços mais procurados são limpeza interna com troca de pasta térmica (para notebook que esquenta e desliga sozinho), troca de tela e dobradiça, substituição de teclado e bateria, e upgrade de SSD e memória para ganho de desempenho. Reparos de bancada, como conserto de placa, têm prazo e valor informados antes de retirar o equipamento.",
        ],
      },
      {
        titulo: "Compatibilidade e critérios de entrega do notebook",
        paragrafos: [
          "Informe o modelo exato e se houve queda, contato com líquido ou tentativa de reparo. Uma tela compatível precisa respeitar conector, resolução e fixação; em problemas de carga, é preciso distinguir carregador, entrada, bateria e circuito. Bateria estufada exige interromper o uso e evitar pressionar ou perfurar o conjunto.",
          "Dell, Lenovo, Acer, Samsung, HP, Asus, Positivo, LG e Vaio: a possibilidade de reparo depende do modelo e da disponibilidade de peça. Após sua aprovação, a conferência final deve corresponder ao defeito: imagem em diferentes níveis de brilho, carga com fonte compatível, abertura da dobradiça ou funcionamento das teclas substituídas, conforme o serviço. Defeitos não reproduzidos e limitações ficam registrados.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Onde consertar meu notebook em Curitiba?", answer: "Para Curitiba e região metropolitana, a operação própria confirma domicílio ou coleta e entrega conforme endereço, modelo, escopo e agenda. Descreva o problema pelo WhatsApp para combinar a modalidade." },
      { question: "Quanto custa a assistência técnica de notebook em Curitiba?", answer: `Quando aplicável, o diagnóstico parte de ${VALOR_DIAGNOSTICO_LABEL}. O valor final depende do modelo do notebook, da peça necessária (tela, teclado, bateria, dobradiça) e da complexidade do reparo. Você só aprova depois de saber o valor.` },
      { question: "Qual assistência técnica de notebook atende a minha marca?", answer: "Atendemos as principais marcas do mercado — Dell, Lenovo, Acer, Samsung, HP, Asus, Positivo, LG e Vaio — para os defeitos mais comuns de tela, teclado, bateria, aquecimento e desempenho. Modelos e peças específicas são confirmados no diagnóstico." },
      { question: "O conserto de notebook é feito conforme a disponibilidade da agenda?", answer: "Serviços simples, como limpeza interna e troca de pasta térmica, muitas vezes saem conforme a disponibilidade da agenda. Reparos que dependem de peça específica levam mais tempo, e informamos o prazo junto com o valor." },
    ],
    linksLocais: [
      { label: "Conserto de notebook: visita e coleta em São José dos Pinhais", to: "/servicos/conserto-notebook/sao-jose-dos-pinhais" },
      ...REGIOES,
      { label: "Upgrade de SSD e RAM", to: "/servicos/upgrade-ssd-ram" },
      { label: "Formatação", to: "/servicos/formatacao" },
      { label: "Coleta e entrega", to: "/coleta-e-entrega" },
    ],
  },

  // 3 ── MANUTENÇÃO DE COMPUTADOR ──────────────────────────────
  "manutencao-de-computador": {
    blocoLocal: [
      {
        titulo: "PC de mesa instável: separar a falha antes de substituir",
        paragrafos: [
          "Quando o desktop não dá imagem, observe se há alimentação, se os ventiladores iniciam e se o monitor mostra sua própria mensagem. Reinícios em carga, travamento em repouso ou falha logo depois de trocar uma peça são pistas diferentes. Anote a configuração, alterações recentes e os periféricos envolvidos; cheiro de queimado exige desligar e não insistir.",
          "O teste de fonte deve considerar conectores e capacidade para a configuração; memória, placa de vídeo e armazenamento precisam ser compatíveis e avaliados separadamente. Limpeza ou pasta térmica não substituem o teste de estabilidade, e trocar a placa-mãe sem confirmar a falha pode inviabilizar a plataforma inteira. A decisão entre reparo, troca e upgrade depende do diagnóstico e da finalidade do PC.",
          "No endereço é possível verificar cabos, monitor e configurações compatíveis; se a falha exigir peças de teste, desmontagem ou medição elétrica, combine a coleta do gabinete e os acessórios indispensáveis. A proposta separa mão de obra, peça, transporte e teste final sob a carga que falhava. Informe a janela de parada e se há dados a preservar antes de qualquer intervenção.",
          COBERTURA_COMERCIAL_R2,
        ],
      },
      {
        titulo: "Manutenção e conserto de computador de mesa em Curitiba",
        paragrafos: [
          "Para manutenção de computador em Curitiba, o diagnóstico vem primeiro. Desktop que trava, reinicia sozinho, não dá vídeo ou faz barulho pode ter causas bem diferentes — fonte, memória, armazenamento, placa-mãe ou superaquecimento. Testamos cada parte para isolar o problema real antes de indicar qualquer troca de peça.",
          "Atendemos PCs de casa, de escritório e estações de trabalho de empresas em Curitiba e região metropolitana, com atendimento em domicílio ou coleta e entrega quando o reparo precisa de bancada. A ideia é sempre a mesma: resolver o que precisa ser resolvido, sem custo desnecessário.",
        ],
      },
      {
        titulo: "Computador lento ou travando: quando é manutenção e quando é upgrade",
        paragrafos: [
          "Nem todo computador lento precisa de reparo caro. Muitas vezes, a lentidão vem de HD mecânico antigo, pouca memória ou sistema sobrecarregado — casos que se resolvem com limpeza, formatação ou upgrade de SSD e RAM. Avaliamos e explicamos a opção com melhor custo-benefício para a sua máquina.",
          "Travamentos, desligamentos e telas azuis também podem decorrer de drivers, armazenamento ou software. O diagnóstico deve distinguir a hipótese térmica de falha elétrica e lógica, sem aplicar carga prolongada a uma máquina que já apresenta sinais de risco. A simples limpeza não confirma a solução.",
        ],
      },
      {
        titulo: "Assistência técnica de computador para casa e empresa",
        paragrafos: [
          "Em desktops, módulos como fonte, memória, armazenamento e placa de vídeo podem ser avaliados separadamente quando a plataforma permite. Para concluir o reparo, vale repetir o cenário que provocava a falha, conferir a inicialização a frio e testar os dispositivos afetados. A troca só faz sentido se o componente e a plataforma forem compatíveis e o custo justificar a intervenção.",
          "Atendemos assistência técnica de computador tanto para uso doméstico quanto para empresas de Curitiba e região, com montagem, upgrade e manutenção preventiva. Você aprova o valor antes de qualquer intervenção, e priorizamos sempre a solução com melhor custo-benefício: às vezes um upgrade de SSD resolve o que parecia exigir uma máquina nova.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Vocês fazem manutenção de computador a domicílio em Curitiba?", answer: "Sim. Atendemos em domicílio em Curitiba e região com horário agendado, e também por coleta e entrega quando o reparo exige bancada." },
      { question: "Meu PC vive travando em Curitiba, o que pode ser?", answer: "Travamentos costumam estar ligados a superaquecimento, fonte instável, memória ou software. Fazemos o diagnóstico para identificar a causa correta antes de informar qualquer valor." },
      { question: "A assistência técnica de computador atende empresas?", answer: "Sim. Atendemos residências e também empresas, com manutenção de estações de trabalho, rede, impressoras e rotinas de backup, de forma pontual ou recorrente sob consulta." },
      { question: "Quanto custa a manutenção de computador em Curitiba?", answer: `Quando aplicável, o diagnóstico parte de ${VALOR_DIAGNOSTICO_LABEL} e o valor final depende do componente afetado e da necessidade de peça. Nada é executado sem a sua aprovação.` },
    ],
    linksLocais: [
      { label: "Conserto de PC: avaliação e logística em Curitiba", to: "/servicos/conserto-pc/curitiba" },
      { label: "Conserto de PC: avaliação e logística em São José dos Pinhais", to: "/servicos/conserto-pc/sao-jose-dos-pinhais" },
      ...REGIOES,
      { label: "Formatação", to: "/servicos/formatacao" },
      { label: "Upgrade de SSD e RAM", to: "/servicos/upgrade-ssd-ram" },
      { label: "Atendimento em domicílio", to: "/atendimento-domicilio" },
    ],
  },

  // 4 ── UPGRADE SSD/RAM ───────────────────────────────────────
  "upgrade-ssd-ram": {
    blocoLocal: [
      {
        titulo: "Upgrade de SSD e memória RAM em Curitiba",
        paragrafos: [
          "O upgrade de SSD e memória em Curitiba começa pela identificação do gargalo. Um HD mecânico pode limitar a inicialização e a abertura de programas; já a falta de RAM aparece com frequência ao usar vários aplicativos juntos. Se a lentidão vier de temperatura, sistema ou defeito físico, comprar uma peça sem avaliar pode não resolver o problema.",
          "Informe a marca e o modelo completo do notebook ou da placa-mãe, o armazenamento atual e o uso pretendido. Verificamos SATA ou NVMe, espaço físico, padrão e limite de memória e se existe slot livre; memória soldada pode impedir ampliação. A clonagem do Windows e a preservação de programas dependem da leitura do disco de origem e da integridade do sistema, com backup conferido antes da mudança.",
        ],
      },
      {
        titulo: "Vale a pena dar upgrade no seu computador?",
        paragrafos: [
          "Em uma máquina com processador adequado ao trabalho, ampliar a memória ou trocar o HD por SSD pode evitar uma substituição desnecessária. Antes de autorizar o orçamento, confira se estão discriminados peça, instalação, backup e migração ou reinstalação. Combine também quando a máquina poderá ser usada novamente e se os arquivos e programas essenciais serão conferidos na entrega. Em equipamentos antigos ou com outro defeito, a avaliação pode indicar que o investimento não compensa.",
          "Para notebooks e desktops em Curitiba e região metropolitana, informe o município, se já possui as peças e quanto tempo pode ficar sem a máquina. Domicílio ou coleta e entrega dependem da compatibilidade, dos testes necessários e da disponibilidade confirmada. A instalação de peça fornecida pelo cliente também começa pela conferência do modelo; não compre outra peça apenas para tentar corrigir um sintoma.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Onde fazer upgrade de SSD em Curitiba?", answer: "Fazemos upgrade de SSD e memória em Curitiba e região, em domicílio ou por coleta e entrega. Avaliamos a compatibilidade do seu equipamento antes de indicar as peças." },
      { question: "O upgrade de SSD deixa o computador mais rápido mesmo?", answer: "Um SSD pode reduzir o tempo de inicialização e abertura de arquivos quando o armazenamento é o gargalo. Se a limitação for memória, processador, refrigeração ou software, a prioridade pode ser outra. Avaliamos a compatibilidade e a causa antes de indicar a compra." },
      { question: "Vou perder meus arquivos ao trocar para SSD?", answer: "Quando o disco antigo está legível, fazemos a clonagem ou o backup e a transferência dos dados. Backup prévio é sempre recomendado." },
    ],
    linksLocais: [
      ...REGIOES,
      { label: "Upgrade em Curitiba: peças e migração", to: "/servicos/upgrade-ssd/curitiba" },
      { label: "Upgrade em São José dos Pinhais: avaliação e agendamento", to: "/servicos/upgrade-ssd/sao-jose-dos-pinhais" },
      { label: "SSD ou memória RAM: critérios de decisão", to: "/decisoes/ssd-ou-memoria-ram" },
      { label: "Manutenção de notebook", to: "/servicos/manutencao-de-notebook" },
      { label: "Manutenção de computador", to: "/servicos/manutencao-de-computador" },
      { label: "Recuperação de dados", to: "/servicos/recuperacao-de-dados" },
    ],
  },

  // 5 ── REMOÇÃO DE VÍRUS ──────────────────────────────────────
  "remocao-de-virus": {
    blocoLocal: [
      {
        titulo: "Contenção, limpeza e recuperação de confiança no sistema",
        paragrafos: [
          "Lentidão repentina acompanhada de extensões desconhecidas e anúncios é diferente de arquivos que passam a exigir resgate ou contas que enviam mensagens sem autorização. Se houver indício de criptografia maliciosa, interrompa a conexão da máquina com a rede e evite conectar discos de backup; não envie arquivos particulares, códigos de autenticação ou senhas para a triagem.",
          "Uma limpeza direcionada pode remover extensões, tarefas e configurações alteradas. Quando há evidência de comprometimento mais amplo, a decisão pode exigir reinstalação autorizada e revisão das contas em dispositivo confiável. Remover o programa não recupera necessariamente os arquivos nem invalida automaticamente sessões roubadas. Alterações em conta corporativa dependem de autorização do responsável.",
          "Informe sistema, alertas observados, momento da infecção, outros computadores afetados e se a rede ainda é utilizável. Sessão remota acompanhada só é indicada se o sistema funciona e a conexão é estável; contenção de rede e máquina que não inicia podem exigir visita ou bancada. O orçamento distingue limpeza, reinstalação, cópia segura, licenças e eventual recuperação de dados. Combine verificação de reincidência sem promessa de imunidade.",
          COBERTURA_COMERCIAL_R2,
        ],
      },
      {
        titulo: "Remoção de vírus e malware em Curitiba",
        paragrafos: [
          "Pop-ups sem parar, navegador com página inicial trocada, lentidão repentina ou avisos estranhos pedindo pagamento? Fazemos remoção de vírus e malware em Curitiba com atenção aos seus dados. A limpeza é direcionada para preservar seus arquivos sempre que o estado do sistema permite.",
          "Além de remover a infecção, reconfiguramos o navegador, tiramos extensões e redirecionamentos maliciosos e deixamos o antivírus e as boas práticas de segurança em ordem — para reduzir o risco de reincidência, sem garantia de imunidade. Atendemos residências e empresas em Curitiba e região, em domicílio ou por coleta e entrega.",
        ],
      },
      {
        titulo: "Nem todo vírus exige formatação",
        paragrafos: [
          "Nem toda infecção exige formatação. A limpeza específica pode preservar arquivos quando o nível de comprometimento e a integridade do sistema permitem. A formatação só entra quando o sistema está comprometido demais — e, mesmo nesse cenário, priorizamos o backup dos seus dados antes de qualquer coisa.",
          "Se você recebeu um aviso pedindo pagamento urgente ou uma ligação para 'resolver' o computador, desconfie: normalmente é golpe. Não pague nem ligue. Avaliamos o equipamento com segurança e orientamos o caminho certo.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Vocês fazem remoção de vírus a domicílio em Curitiba?", answer: "Sim. Atendemos em domicílio em Curitiba e região, e também por coleta e entrega. A limpeza é feita preservando seus dados sempre que possível." },
      { question: "Preciso formatar para remover o vírus?", answer: "Não necessariamente. Muitos casos são resolvidos com limpeza direcionada. A reinstalação só é indicada após avaliar comprometimento e risco aos arquivos; a cópia precisa ser preservada e conferida quando a mídia permite." },
      { question: "Meu navegador foi sequestrado, dá para resolver em Curitiba?", answer: "Avaliamos extensões, redirecionamentos e configurações alteradas. Após a limpeza, conferimos o comportamento do navegador e as proteções disponíveis. Se houver suspeita de roubo de credenciais, a troca de senhas deve ocorrer em um dispositivo confiável; a limpeza não garante imunidade a novos ataques." },
    ],
    linksLocais: [
      { label: "Remoção de vírus: combinar contenção e atendimento em Curitiba", to: "/servicos/remocao-virus/curitiba" },
      ...REGIOES,
      { label: "Formatação", to: "/servicos/formatacao" },
      { label: "Recuperação de dados", to: "/servicos/recuperacao-de-dados" },
      { label: "Atendimento remoto", to: "/atendimento-remoto" },
    ],
  },

  // 6 ── RECUPERAÇÃO DE DADOS ──────────────────────────────────
  "recuperacao-de-dados": {
    blocoLocal: [
      {
        titulo: "Recuperação de dados em Curitiba: HD, SSD, pendrive e cartão",
        paragrafos: [
          "A avaliação de recuperação de dados em Curitiba se destina a HD, SSD, pendrive ou cartão que contém arquivos já perdidos ou inacessíveis. Não é a mesma contratação de um backup preventivo. Informe qual mídia falhou, o último momento em que os dados estavam acessíveis e se houve exclusão, formatação, queda ou falta de reconhecimento. Não continue usando o dispositivo para tentar confirmar o defeito.",
          "Na avaliação, diferenciamos falha lógica, como exclusão e corrupção, de indícios de dano físico, como ruídos e queda. O estado da mídia define se é possível tentar uma cópia sem agravar a falha ou se será necessário encaminhamento especializado. A recuperação não é garantida: o escopo, os riscos e a possibilidade de tentativa são apresentados antes de autorizar qualquer intervenção.",
        ],
      },
      {
        titulo: "O que fazer ao perder arquivos importantes",
        paragrafos: [
          "Se os arquivos foram apagados, evite instalar programas de recuperação no próprio dispositivo, formatá-lo ou gravar novos dados nele. Se o HD faz ruído anormal ou sofreu impacto, não insista em ligar. Para a triagem, descreva o sintoma e os tipos de arquivo prioritários, sem enviar arquivos particulares nem senhas.",
          "Em Curitiba e região metropolitana, confirme a forma de coleta ou entrega da mídia para avaliação, conforme município e disponibilidade. Combine a prioridade de pastas, a mídia de destino separada, os critérios de conferência dos arquivos recuperados e a devolução do dispositivo original. A entrega depende do resultado da tentativa; depois, uma rotina de backup em mídia externa e nuvem pode reduzir o risco de nova perda.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Onde recuperar dados de HD ou SSD em Curitiba?", answer: "Fazemos a avaliação em Curitiba e região. Trazemos o dispositivo para análise, explicamos as chances reais e só então seguimos com a tentativa de recuperação." },
      { question: "A recuperação de dados tem garantia?", answer: "Não. Nenhum serviço sério garante 100% de recuperação. Fazemos a avaliação, explicamos as chances com honestidade e trabalhamos para não piorar o estado do dispositivo." },
      { question: "Apaguei arquivos importantes, o que faço agora?", answer: "Pare de usar o dispositivo imediatamente para não sobrescrever os dados e traga para avaliação o quanto antes. Quanto menos uso após a perda, maiores as chances." },
    ],
    linksLocais: [
      ...REGIOES,
      { label: "Recuperação em Curitiba: coleta e preservação da mídia", to: "/servicos/backup-recuperacao/curitiba" },
      { label: "Recuperação em São José dos Pinhais: triagem e transporte", to: "/servicos/backup-recuperacao/sao-jose-dos-pinhais" },
      { label: "Arquivos apagados: primeiros cuidados", to: "/problemas/arquivos-apagados" },
      { label: "HD fazendo barulho: quando interromper o uso", to: "/problemas/hd-fazendo-barulho" },
      { label: "Manutenção de computador", to: "/servicos/manutencao-de-computador" },
      { label: "Coleta e entrega", to: "/coleta-e-entrega" },
      { label: "Formatação", to: "/servicos/formatacao" },
    ],
  },

  // 7 ── REDES E WI-FI ─────────────────────────────────────────
  "redes-e-wifi": {
    blocoLocal: [
      {
        titulo: "Configuração de redes e Wi-Fi em Curitiba",
        paragrafos: [
          "A contratação de configuração de redes e Wi-Fi em Curitiba começa pelos pontos onde a conexão falha: toda a casa, um cômodo, uma estação ou vários dispositivos no escritório. Informe o modelo do roteador, quais aparelhos apresentam o sintoma e se ele também ocorre por cabo. A comparação ajuda a distinguir limitação do provedor, cobertura, interferência e falhas do equipamento antes de comprar outro roteador.",
          "A avaliação pode indicar ajuste do roteador, repetidor, sistema mesh ou cabeamento para casas, apartamentos, escritórios e empresas. Para Curitiba e região metropolitana, confirme município, tipo de imóvel, pontos de uso e disponibilidade para medição presencial quando necessária. Configuração de equipamento existente e instalação de infraestrutura nova são escopos diferentes.",
        ],
      },
      {
        titulo: "Repetidor, mesh ou cabo: o que resolve o seu caso",
        paragrafos: [
          "Um repetidor depende de receber sinal suficiente para retransmitir; mesh pode facilitar a circulação entre pontos de acesso, mas a comunicação entre os nós também precisa ser avaliada. Cabeamento pode ser mais adequado para equipamentos fixos e pontos que exigem estabilidade, sujeito às condições do imóvel. Não há um equipamento que garanta cobertura em qualquer planta.",
          "Antes de aprovar o trabalho, diferencie ajustes de configuração, equipamentos, passagem de cabos e materiais. Para empresas, informe ainda os horários em que uma interrupção de rede causaria menor impacto. Combine os pontos de teste e os critérios de validação após a execução; a comparação nos mesmos locais ajuda a verificar se a intervenção resolveu o problema. Atendimento pontual ou recorrente depende do escopo e da disponibilidade.",
        ],
      },
      {
        titulo: "Impressoras e periféricos conectados à rede",
        paragrafos: [
          "O atendimento de impressoras e periféricos nesta página se limita à configuração, comunicação e compartilhamento em rede. Defeitos mecânicos ou eletrônicos dependem de assistência específica para o equipamento. Isso significa que trabalhamos com o aparelho que já funciona e precisa ser encontrado, compartilhado ou reconectado — não com reparo do equipamento em si.",
          "O que resolvemos: impressora já funcional que sumiu da rede, compartilhamento entre os computadores da casa ou do escritório, instalação do driver oficial do fabricante, fila de impressão travada, endereço IP fixo para o aparelho parar de trocar de número, descoberta na rede quando um computador enxerga e o outro não, comunicação entre dispositivos e reconexão depois da troca de roteador ou de senha do Wi-Fi. Quando o modelo suporta, também configuramos a conexão Wi-Fi do próprio aparelho e a digitalização em rede.",
          "Armazenamento simples em rede — uma pasta compartilhada entre as estações ou um disco ligado ao roteador — entra no mesmo escopo de conectividade, dentro do que a estrutura atual permite. Estruturas maiores, com servidor de arquivos e controle de permissões por setor, são avaliadas no suporte técnico empresarial.",
          "Antes de alterar a rede, uma página de autoteste da impressora, quando o modelo permite, ajuda a distinguir falha do equipamento de falha de comunicação. Depois, verifique endereço, driver e fila e combine uma impressão de teste a partir da estação afetada. Reparo mecânico ou eletrônico, cabeçote, fusor, placa, plotter, recarga e consumíveis não fazem parte do serviço de redes. Para suspeita de defeito físico, consulte a assistência específica de impressoras, com escopo e disponibilidade confirmados, ou o fabricante.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Vocês configuram Wi-Fi a domicílio em Curitiba?", answer: "Sim. Avaliamos o ambiente no local em Curitiba e região e configuramos roteador, repetidores ou mesh para melhorar cobertura e estabilidade." },
      { question: "Meu Wi-Fi não pega em todos os cômodos, tem solução?", answer: "Sim. Avaliamos posicionamento do roteador, interferências e indicamos repetidor ou sistema mesh conforme o tamanho e o layout do seu ambiente." },
      { question: "Vocês configuram rede de empresa em Curitiba?", answer: "Sim. Trabalhamos estabilidade, segurança e organização de redes empresariais, com atendimento pontual ou recorrente sob consulta." },
    ],
    linksLocais: [
      ...REGIOES,
      { label: "Redes em Curitiba: avaliação no imóvel", to: "/servicos/redes-wifi/curitiba" },
      { label: "Redes em São José dos Pinhais: diagnóstico no endereço", to: "/servicos/redes-wifi/sao-jose-dos-pinhais" },
      { label: "Wi-Fi instável: investigar o sintoma", to: "/problemas/wifi-instavel" },
      { label: "Impressora não imprime: identificar se é conexão", to: "/problemas/impressora-nao-imprime" },
      { label: "Suporte empresarial", to: "/servicos/suporte-tecnico-empresarial" },
      { label: "Suporte para home office", to: "/servicos/suporte-home-office" },
      { label: "Equipamentos atendidos", to: "/equipamentos-atendidos" },
      { label: "Atendimento em domicílio", to: "/atendimento-domicilio" },
      { label: "Atendimento remoto", to: "/atendimento-remoto" },
    ],
  },

  // 8 ── SUPORTE EMPRESARIAL ───────────────────────────────────
  "suporte-tecnico-empresarial": {
    blocoLocal: [
      {
        titulo: "Chamado empresarial: restabelecimento, causa e responsabilidade",
        paragrafos: [
          "Se uma impressora compartilhada parou, uma estação perdeu acesso ou vários usuários ficaram sem rede, registre quantos postos foram afetados, desde quando e o que mudou. Informe o responsável que pode autorizar acesso e qual processo está interrompido, sem enviar credenciais ou dados de clientes. Uma falha individual não deve ser tratada como indisponibilidade de toda a infraestrutura.",
          "O suporte avulso tem um objetivo delimitado de restabelecimento; a manutenção preventiva planeja inspeções, e a rotina de backup tem critérios próprios de retenção e restauração. Para software de terceiro, isolamos o ponto de falha dentro do acesso autorizado e registramos o que depende do fornecedor, sem prometer acesso a sistemas alheios ou contornar políticas da empresa.",
          "Na contratação, combine responsáveis, quantidade de estações, permissões, janela de impacto e critério de aceite. Acesso remoto acompanhado exige sistema e conexão funcionais; alteração física de rede ou equipamentos depende de visita ou bancada. Orçamento pontual ou recorrente discrimina escopo, tempo contratado, materiais, deslocamento e adicionais; recorrência não significa atendimento ilimitado nem prazo de resposta garantido.",
          COBERTURA_COMERCIAL_R2,
        ],
      },
      {
        titulo: "Suporte técnico de informática para empresas em Curitiba",
        paragrafos: [
          "Empresa parada custa caro. Damos suporte técnico de TI para empresas em Curitiba: estações de trabalho da equipe, rede interna, impressoras compartilhadas e rotinas de backup. O atendimento pode ser pontual, para resolver uma emergência, ou recorrente, para prevenir problemas antes que eles parem a operação.",
          "Atendemos principalmente autônomos, escritórios e micro e pequenas empresas em Curitiba e região metropolitana — do Batel ao CIC, passando por São José dos Pinhais, Pinhais e Colombo. O foco é reduzir paradas e trazer previsibilidade para a rotina de tecnologia do negócio.",
        ],
      },
      {
        titulo: "Restabelecimento e prevenção têm critérios diferentes",
        paragrafos: [
          "A manutenção preventiva busca reduzir paradas evitáveis por meio de computadores revisados, backups testados, rede organizada e antivírus em dia. Estruturamos essa rotina conforme o tamanho da sua operação, sem vender pacote que você não precisa.",
          "Quando há uma parada, priorizamos o restabelecimento conforme a disponibilidade e o impacto. A causa raiz pode depender de investigação posterior ou de fornecedor externo. Antes de encerrar, combine o teste do processo afetado com o responsável da empresa, registre a limitação restante e defina as medidas preventivas que precisam de nova aprovação.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Vocês atendem empresas de que porte em Curitiba?", answer: "Atendemos principalmente autônomos, escritórios e micro e pequenas empresas em Curitiba e região, de forma pontual ou recorrente sob consulta." },
      { question: "Fazem suporte de TI recorrente em Curitiba?", answer: "Sim. Definimos um escopo conforme a sua necessidade (estações, rede, backups, preventiva) e um formato de acompanhamento, com valores sob consulta." },
      { question: "Atendem emergência de TI para empresa parada?", answer: "Avaliamos a criticidade da operação parada e a possibilidade de restabelecimento conforme a disponibilidade. A prevenção de recorrência depende da causa identificada, das medidas autorizadas e de eventuais terceiros; não é garantia de resolução imediata." },
    ],
    linksLocais: [
      { label: "Suporte empresarial: modalidades em São José dos Pinhais", to: "/servicos/suporte-tecnico-empresarial/sao-jose-dos-pinhais" },
      ...REGIOES,
      { label: "Redes e Wi-Fi", to: "/servicos/redes-e-wifi" },
      { label: "Atendimento remoto", to: "/atendimento-remoto" },
      { label: "Diagnóstico técnico", to: "/diagnostico-tecnico" },
    ],
  },
};
