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

export const SERVICOS_LOCAL: Record<string, ServicoLocalData> = {
  // 1 ── FORMATAÇÃO ────────────────────────────────────────────
  formatacao: {
    blocoLocal: [
      {
        titulo: "Formatação de computador em Curitiba com backup dos arquivos",
        paragrafos: [
          "Se você procura formatação de computador em Curitiba feita com cuidado, o ponto de partida é sempre o backup. Antes de reinstalar o Windows, copiamos documentos, fotos, planilhas e o que mais for importante para você, e só depois começamos a formatação de fato. Assim você não corre o risco de perder anos de arquivos por causa de uma reinstalação apressada.",
          "Atendemos formatação de PC de mesa e formatação de notebook em Curitiba e região metropolitana, tanto em domicílio quanto por coleta e entrega. Trabalhamos com Windows 10 e Windows 11 originais, drivers atualizados e os programas essenciais do dia a dia (navegador, pacote de produtividade, leitor de PDF e antivírus) já configurados na entrega.",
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
      { question: "Vocês fazem formatação de computador em domicílio em Curitiba?", answer: "Sim. Fazemos formatação a domicílio em Curitiba e região, com horário agendado, ou por coleta e entrega do equipamento quando você preferir. Em ambos os casos o backup dos seus dados é feito antes de reinstalar o sistema." },
      { question: "Qual o valor da formatação de PC ou notebook em Curitiba?", answer: `Quando aplicável, o diagnóstico parte de ${VALOR_DIAGNOSTICO_LABEL} e o valor final da formatação depende do volume de backup, do tipo de equipamento e dos programas específicos que você usa. Você aprova o valor antes de qualquer serviço.` },
      { question: "A formatação inclui a instalação do Windows e dos programas?", answer: "Sim. Entregamos com Windows 10 ou 11 ativado, drivers instalados, navegador, antivírus e pacote de produtividade configurados conforme o seu uso." },
    ],
    linksLocais: [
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
        titulo: "Assistência técnica de notebook: marcas, defeitos e como funciona",
        paragrafos: [
          "Quando alguém procura assistência técnica de notebook, quase sempre está diante de um destes cenários: notebook que não liga, tela apagada ou trincada, aquecimento com desligamento, lentidão extrema, teclado falhando ou bateria que não segura carga. Cada sintoma tem uma causa provável diferente, e é por isso que começamos sempre pelo diagnóstico técnico antes de falar em preço ou peça.",
          "Trabalhamos com as principais marcas de notebook do mercado brasileiro — Dell, Lenovo, Acer, Samsung, HP, Asus, Positivo, LG e Vaio — em modelos de uso doméstico, estudo e trabalho. O fluxo é simples e transparente: você descreve o problema pelo WhatsApp, avaliamos o equipamento, explicamos o que foi encontrado em linguagem clara e só executamos o serviço depois da sua aprovação. Assim a assistência técnica sai sem surpresa no valor final.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Onde consertar meu notebook em Curitiba?", answer: "Atendemos toda Curitiba e região metropolitana em domicílio ou por coleta e entrega. Basta descrever o problema pelo WhatsApp que orientamos o próximo passo e o formato de atendimento ideal." },
      { question: "Quanto custa a assistência técnica de notebook em Curitiba?", answer: `Quando aplicável, o diagnóstico parte de ${VALOR_DIAGNOSTICO_LABEL}. O valor final depende do modelo do notebook, da peça necessária (tela, teclado, bateria, dobradiça) e da complexidade do reparo. Você só aprova depois de saber o valor.` },
      { question: "Qual assistência técnica de notebook atende a minha marca?", answer: "Atendemos as principais marcas do mercado — Dell, Lenovo, Acer, Samsung, HP, Asus, Positivo, LG e Vaio — para os defeitos mais comuns de tela, teclado, bateria, aquecimento e desempenho. Modelos e peças específicas são confirmados no diagnóstico." },
      { question: "O conserto de notebook é feito conforme a disponibilidade da agenda?", answer: "Serviços simples, como limpeza interna e troca de pasta térmica, muitas vezes saem conforme a disponibilidade da agenda. Reparos que dependem de peça específica levam mais tempo, e informamos o prazo junto com o valor." },
    ],
    linksLocais: [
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
          "Já travamentos, desligamentos por temperatura e telas azuis costumam indicar hardware pedindo atenção: limpeza interna, revisão da refrigeração, teste de fonte e memória. Em Curitiba, esse tipo de manutenção preventiva evita que um problema pequeno vire prejuízo maior.",
        ],
      },
      {
        titulo: "Assistência técnica de computador para casa e empresa",
        paragrafos: [
          "Quem procura assistência técnica de computador normalmente convive com PC que não liga, reinícios sozinho, tela azul, lentidão que atrapalha o trabalho ou barulho e superaquecimento. Em desktop, a boa notícia é que quase todo componente pode ser testado e substituído de forma isolada — fonte, memória, SSD/HD, placa de vídeo e placa-mãe — o que torna o reparo mais econômico do que em notebook, desde que o diagnóstico seja bem feito.",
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
      { question: "O upgrade de SSD deixa o computador mais rápido mesmo?", answer: "Sim, é o upgrade que mais melhora a percepção de velocidade no uso diário. O ganho depende do restante do hardware, então avaliamos o seu caso antes de prometer resultado." },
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
        titulo: "Remoção de vírus e malware em Curitiba",
        paragrafos: [
          "Pop-ups sem parar, navegador com página inicial trocada, lentidão repentina ou avisos estranhos pedindo pagamento? Fazemos remoção de vírus e malware em Curitiba com atenção aos seus dados. A limpeza é direcionada para preservar seus arquivos sempre que o estado do sistema permite.",
          "Além de remover a infecção, reconfiguramos o navegador, tiramos extensões e redirecionamentos maliciosos e deixamos o antivírus e as boas práticas de segurança em ordem — para não acontecer de novo. Atendemos residências e empresas em Curitiba e região, em domicílio ou por coleta e entrega.",
        ],
      },
      {
        titulo: "Nem todo vírus exige formatação",
        paragrafos: [
          "Muita gente acha que precisa formatar para remover vírus, mas grande parte dos casos se resolve com limpeza específica, sem perder nada. A formatação só entra quando o sistema está comprometido demais — e, mesmo nesse cenário, priorizamos o backup dos seus dados antes de qualquer coisa.",
          "Se você recebeu um aviso pedindo pagamento urgente ou uma ligação para 'resolver' o computador, desconfie: normalmente é golpe. Não pague nem ligue. Avaliamos o equipamento com segurança e orientamos o caminho certo.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Vocês fazem remoção de vírus a domicílio em Curitiba?", answer: "Sim. Atendemos em domicílio em Curitiba e região, e também por coleta e entrega. A limpeza é feita preservando seus dados sempre que possível." },
      { question: "Preciso formatar para remover o vírus?", answer: "Não necessariamente. Muitos casos são resolvidos com limpeza direcionada. A formatação só é indicada quando o sistema está comprometido demais, sempre com backup antes." },
      { question: "Meu navegador foi sequestrado, dá para resolver em Curitiba?", answer: "Sim. Removemos extensões e redirecionamentos maliciosos e reconfiguramos o navegador com segurança, deixando a máquina protegida." },
    ],
    linksLocais: [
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
          "O que está fora, sem exceção: reparo mecânico, troca de cabeçote, recarga, manutenção de fusor, reparo eletrônico, conserto de placa, manutenção de plotter, suporte universal a equipamento antigo e fornecimento de toner ou tinta. Se a avaliação indicar falha física do aparelho, dizemos isso com clareza e orientamos a procurar a assistência do fabricante, em vez de cobrar por uma tentativa que não resolve.",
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
        titulo: "Suporte técnico de informática para empresas em Curitiba",
        paragrafos: [
          "Empresa parada custa caro. Damos suporte técnico de TI para empresas em Curitiba: estações de trabalho da equipe, rede interna, impressoras compartilhadas e rotinas de backup. O atendimento pode ser pontual, para resolver uma emergência, ou recorrente, para prevenir problemas antes que eles parem a operação.",
          "Atendemos principalmente autônomos, escritórios e micro e pequenas empresas em Curitiba e região metropolitana — do Batel ao CIC, passando por São José dos Pinhais, Pinhais e Colombo. O foco é reduzir paradas e trazer previsibilidade para a rotina de tecnologia do negócio.",
        ],
      },
      {
        titulo: "Manutenção preventiva evita a emergência",
        paragrafos: [
          "A maioria das paradas em empresas poderia ser evitada com manutenção preventiva: computadores revisados, backups testados, rede organizada e antivírus em dia. Estruturamos essa rotina conforme o tamanho da sua operação, sem vender pacote que você não precisa.",
          "Quando a emergência acontece — rede caindo, servidor local com problema, equipe sem conseguir imprimir — priorizamos o restabelecimento conforme a disponibilidade. E depois ajudamos a organizar o ambiente para que o mesmo problema não volte.",
        ],
      },
    ],
    faqsLocais: [
      { question: "Vocês atendem empresas de que porte em Curitiba?", answer: "Atendemos principalmente autônomos, escritórios e micro e pequenas empresas em Curitiba e região, de forma pontual ou recorrente sob consulta." },
      { question: "Fazem suporte de TI recorrente em Curitiba?", answer: "Sim. Definimos um escopo conforme a sua necessidade (estações, rede, backups, preventiva) e um formato de acompanhamento, com valores sob consulta." },
      { question: "Atendem emergência de TI para empresa parada?", answer: "Sim. Avaliamos emergências com empresa parada e priorizamos o restabelecimento conforme a disponibilidade, e depois organizamos o ambiente para evitar recorrência." },
    ],
    linksLocais: [
      ...REGIOES,
      { label: "Redes e Wi-Fi", to: "/servicos/redes-e-wifi" },
      { label: "Atendimento remoto", to: "/atendimento-remoto" },
      { label: "Diagnóstico técnico", to: "/diagnostico-tecnico" },
    ],
  },
};
