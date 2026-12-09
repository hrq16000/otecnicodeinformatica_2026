/**
 * Cluster PROBLEMAS (Etapa 12) — conteúdo autoral por sintoma.
 *
 * Regra do cluster: só entra aqui o problema que tem resposta técnica real,
 * checagem que o visitante consegue fazer sozinho e caminho de atendimento
 * definido. Nada de página gerada trocando equipamento/cidade.
 */

export type ClusterFaq = { q: string; a: string };

export type ClusterSchemaEntity = {
  "@type": string;
  /** Variações reais do mesmo termo/código (aliases de busca). */
  alternateName?: string[];
  name: string;
  description?: string;
  sameAs?: string;
  termCode?: string;
  inDefinedTermSet?: string;
  applicationCategory?: string;
  operatingSystem?: string;
};

export type ClusterEvidencia = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  creditText: string;
};

export type ClusterProblema = {
  slug: string;
  path: string;
  titulo: string;          // H1
  metaTitle: string;
  metaDescription: string;
  resumo: string;          // parágrafo de abertura
  waMessage: string;
  sintomas: { titulo: string; desc: string }[];
  causas: { titulo: string; desc: string }[];
  antesDeChamar: string[]; // checagens do próprio visitante
  naoFaca: string[];
  modalidades: { titulo: string; desc: string }[];
  faq: ClusterFaq[];
  relacionados: { to: string; titulo: string; desc: string }[];
  /**
   * Ponte editorial (Micro-Rodada Discovery 1): frase de continuidade logo após
   * o resumo, com um único link contextual para o conteúdo que aprofunda o
   * mesmo assunto. Texto corrido — não é bloco de links.
   */
  ponteEditorial?: { antes: string; to: string; anchor: string; depois: string };
  foto?: string;           // slug em fotosLicenciadas
  /** Evidência própria ou fornecida para análise, sem atribuição de licença externa. */
  evidencia?: ClusterEvidencia;
  /** Entidades verificáveis que ancoram o TechArticle no grafo semântico. */
  schema?: {
    datePublished: string;
    dateModified: string;
    keywords: string[];
    about: ClusterSchemaEntity[];
    mentions: ClusterSchemaEntity[];
  };
};

export const CLUSTER_PROBLEMAS: ClusterProblema[] = [
  {
    slug: "wifi-instavel",
    path: "/problemas/wifi-instavel",
    titulo: "Wi-Fi caindo ou lento em parte da casa ou do escritório",
    metaTitle: "Internet lenta ou queda de Wi-Fi: o que verificar | O Técnico",
    metaDescription:
      "Internet lenta ou com queda toda hora? Veja como separar sinal fraco do Wi-Fi, roteador e operadora com testes simples, antes de trocar plano ou aparelho.",
    resumo:
      "Internet lenta e queda de Wi-Fi não são a mesma coisa. O diagnóstico separa três camadas: o link que chega ao imóvel, o roteador/ponto de acesso que distribui a rede e o caminho sem fio até cada dispositivo. Comparar cabo, proximidade do roteador e outro aparelho ajuda a descobrir em qual camada a falha realmente está.",
    waMessage:
      "Olá! Vim da página sobre Wi-Fi instável. Meu sinal cai/fica lento e preciso de diagnóstico da rede.",
    sintomas: [
      {
        titulo: "Cai só em alguns cômodos ou andares",
        desc: "Quando o sinal piora em pontos específicos, obstáculos, distância, posicionamento e interferência entram primeiro no diagnóstico. A comparação entre cômodos ajuda a separar cobertura de limitação do link; a solução pode envolver reposicionamento, ponto cabeado, access point ou malha, conforme o ambiente.",
      },
      {
        titulo: "Desconecta sozinho em horários parecidos",
        desc: "Padrão de horário pode apontar interferência, congestionamento, rotina de algum equipamento ou instabilidade do próprio link. O horário é uma pista, não uma conclusão: ele precisa ser comparado com outros dispositivos e, quando possível, com teste por cabo.",
      },
      {
        titulo: "Conecta, mas 'sem internet'",
        desc: "O aparelho enxerga a rede, mas não navega. A investigação passa por DNS, endereço IP, gateway, roteador, modem/link do provedor e pelo próprio dispositivo. Comparar outro aparelho na mesma rede evita concluir cedo demais onde está a falha.",
      },
      {
        titulo: "Rápido no celular, lento no computador",
        desc: "Quando um aparelho vai bem e outro não no mesmo ponto e horário, a investigação começa pelo dispositivo: driver, adaptador, banda utilizada e economia de energia. Isso reduz a probabilidade de falha geral da rede, mas não elimina roteador ou interferência sem teste adicional.",
      },
    ],
    causas: [
      {
        titulo: "Roteador em local ruim",
        desc: "Armário, móveis, paredes, metal e posicionamento desfavorável podem atenuar o sinal ou criar áreas de cobertura pior. Antes de trocar equipamento, vale comparar o desempenho em posições diferentes e observar se o padrão acompanha o ambiente.",
      },
      {
        titulo: "Equipamento da operadora fazendo tudo sozinho",
        desc: "Modem/roteador combinado pode ser suficiente em ambientes menores e simples. Em imóveis maiores, com lajes, paredes ou muitos dispositivos, pode ser necessário adicionar pontos de acesso ou malha; backhaul cabeado costuma oferecer maior previsibilidade quando é viável.",
      },
      {
        titulo: "Canal e faixa saturados",
        desc: "Em prédios, várias redes podem disputar canais na faixa de 2,4 GHz. Revisar canais, largura de canal e uso de 2,4/5 GHz pode melhorar estabilidade sem troca de equipamento, desde que o diagnóstico confirme interferência e os dispositivos sejam compatíveis.",
      },
      {
        titulo: "Cabeamento e conectores",
        desc: "Cabo de rede prensado, conector mal crimpado ou emenda inadequada podem causar perda de pacote, negociação instável ou quedas intermitentes que se confundem com falha do provedor.",
      },
      {
        titulo: "Repetidor mal configurado",
        desc: "Repetidor colocado onde o sinal de origem já chega fraco tende a retransmitir uma conexão ruim. Em alguns modos, o mesmo rádio recebe e retransmite dados, reduzindo o throughput disponível. O impacto real depende do equipamento, da banda, do backhaul e do posicionamento.",
      },
    ],
    antesDeChamar: [
      "Compare o mesmo aparelho perto do roteador e no cômodo afetado, em condições semelhantes. A diferença orienta a hipótese de cobertura, mas não identifica sozinha a causa: compare outro dispositivo, a rede local, o cabeamento, o roteador e, quando possível, o link externo.",
      "Quando for possível, compare o mesmo cenário por cabo. Se o desempenho cabeado se mantém estável e o Wi‑Fi piora, cobertura, interferência, banda e configuração sem fio ganham prioridade no diagnóstico.",
      "Anote o horário das quedas por dois ou três dias. Um padrão de horário ajuda a priorizar hipóteses como interferência, congestionamento, rotina de equipamento ou instabilidade externa.",
      "Verifique se a rede piorou depois de alguma mudança: móvel novo, repetidor, troca de plano, mudança do roteador de lugar.",
    ],
    naoFaca: [
      "Não resete o roteador da operadora sem ter as credenciais de acesso — em algumas conexões a reconfiguração exige suporte do provedor.",
      "Evite encadear repetidores sem medir o resultado. Dependendo do modo de operação e do backhaul, cada salto pode reduzir throughput, aumentar latência e ampliar a instabilidade.",
      "Evite trocar de plano antes de comparar link cabeado e cobertura. Se o gargalo estiver na distribuição sem fio, aumentar a velocidade contratada pode não melhorar o ponto com sinal ruim.",
    ],
    modalidades: [
      {
        titulo: "Suporte remoto",
        desc: "Ajustes de canal, faixas, DNS e configurações de alguns dispositivos podem ser avaliados ou executados remotamente quando ainda há conexão utilizável e acesso administrativo disponível.",
      },
      {
        titulo: "Atendimento no endereço",
        desc: "Medição de sinal cômodo a cômodo, teste de cabeamento, reposicionamento e definição de onde realmente vale instalar ponto adicional. É a modalidade indicada quando a queixa é cobertura.",
      },
      {
        titulo: "Projeto de rede para empresa",
        desc: "Ambientes com muitos dispositivos, impressoras em rede e aplicações críticas podem exigir segmentação, cabeamento e pontos de acesso dimensionados para a carga, em vez de ampliar a rede sem medir capacidade e cobertura.",
      },
    ],
    faq: [
      {
        q: "Trocar o roteador resolve Wi-Fi que cai?",
        a: "Pode resolver quando o equipamento é o gargalo, por limitação, falha ou incompatibilidade. Se a causa for posicionamento, cabeamento, interferência ou configuração, a troca isolada pode não corrigir o problema. Por isso o diagnóstico vem antes da indicação de compra.",
      },
      {
        q: "Mesh é melhor que repetidor?",
        a: "Mesh pode oferecer gerenciamento e roaming mais integrados que um repetidor simples, mas não é automaticamente melhor em todo ambiente. Posicionamento, qualidade do backhaul, compatibilidade dos dispositivos e possibilidade de cabeamento determinam o resultado.",
      },
      {
        q: "Preciso trocar meu plano de internet?",
        a: "A comparação por cabo ajuda a separar o link da distribuição sem fio. Se o desempenho cabeado também fica abaixo do esperado, provedor, modem/roteador e cabeamento entram na investigação. Se por cabo está consistente e o Wi-Fi piora à distância, cobertura e interferência ganham prioridade.",
      },
      {
        q: "Dá para resolver sem visita?",
        a: "Parte dos casos pode ser tratada remotamente, especialmente configuração e testes lógicos. Cobertura, cabeamento e interferência física normalmente exigem medição no local para uma conclusão confiável.",
      },
      {
        q: "Vocês vendem o equipamento?",
        a: "Indicamos o que atende ao caso e você decide onde comprar. Se preferir, a instalação e a configuração ficam por nossa conta depois que o equipamento chegar.",
      },
    ],
    relacionados: [
      { to: "/servicos/suporte-home-office", titulo: "Suporte ao posto de home office", desc: "Se a falha está apenas no equipamento usado para trabalhar, avalie acesso, aplicativos e periféricos antes de mudar a rede do imóvel." },
      { to: "/servicos/redes-e-wifi", titulo: "Redes e Wi-Fi", desc: "Escopo do serviço de rede, cobertura e configuração." },
      { to: "/problemas/impressora-nao-imprime", titulo: "Impressora não imprime em rede", desc: "Se a impressora some junto com outros dispositivos, investigue a rede; fila, porta, driver e o próprio equipamento também podem causar falhas." },
      { to: "/empresas", titulo: "Atendimento para empresas", desc: "Rede instável parando o escritório: prioridade e escopo próprios." },
      { to: "/glossario/dns", titulo: "O que é DNS (glossário)", desc: "Conecta mas nenhum site abre? Entenda o sistema que traduz nomes em endereços antes de culpar o sinal." },
      { to: "/atendimento", titulo: "Solicitar atendimento", desc: "Funil em 4 etapas com estimativa de deslocamento." },
    ],
    foto: "roteador-wifi",
  },
  {
    slug: "tela-azul",
    path: "/problemas/tela-azul",
    titulo: "Tela azul no Windows: o que o erro está dizendo",
    metaTitle: "Tela azul no Windows: o que fazer antes de reiniciar | O Técnico",
    metaDescription:
      "Tela azul travando o computador? O código do erro aponta a origem: memória, driver, disco ou energia. Veja o que anotar antes de reiniciar e quando o reparo compensa.",
    resumo:
      "Tela azul não é um defeito — é o sistema interrompendo tudo porque encontrou uma falha que não conseguia contornar com segurança. O código exibido e o momento em que ela aparece são as duas informações que direcionam o diagnóstico, e as duas costumam ser perdidas quando o equipamento é reiniciado às pressas.",
    waMessage:
      "Olá! Vim da página sobre tela azul no Windows. Meu computador está travando com tela azul e preciso de diagnóstico.",
    ponteEditorial: {
      antes: "Se você conseguiu anotar o código do erro e quer entender o que ele indica antes de decidir o próximo passo, o roteiro completo de leitura desse código está em ",
      to: "/blog/como-resolver-tela-azul-windows",
      anchor: "como interpretar e resolver a tela azul do Windows",
      depois: ".",
    },
    sintomas: [
      {
        titulo: "Tela azul aleatória, sem padrão de uso",
        desc: "Falha que aparece navegando, em repouso ou em jogo aponta para hardware: memória com erro, alimentação instável ou superaquecimento. Software raramente falha de forma tão distribuída.",
      },
      {
        titulo: "Sempre no mesmo programa ou ao conectar um dispositivo",
        desc: "Padrão claro indica driver. Placa de vídeo, adaptador de rede, impressora e periférico USB são os candidatos mais frequentes.",
      },
      {
        titulo: "Depois de atualização do Windows",
        desc: "Atualização que sobrepõe driver antigo por versão incompatível é causa comum. Nesses casos existe caminho de reversão, sem formatação.",
      },
      {
        titulo: "Tela azul e o sistema não volta mais",
        desc: "Quando o equipamento entra em ciclo de reparo automático, a prioridade muda: primeiro preservar os dados, depois recuperar o sistema.",
      },
    ],
    causas: [
      {
        titulo: "Memória RAM com erro",
        desc: "Módulo defeituoso, mal encaixado ou perfil de frequência instável. Teste de memória é uma das primeiras verificações porque explica travamentos aparentemente aleatórios.",
      },
      {
        titulo: "Driver incompatível ou corrompido",
        desc: "Instalação por programas 'atualizadores de driver' e versões genéricas causam boa parte das telas azuis com padrão repetido.",
      },
      {
        titulo: "Disco com setores defeituosos",
        desc: "HD ou SSD com falha de leitura derruba o sistema no meio de uma operação. Aqui o cuidado com backup vem antes de qualquer tentativa de correção.",
      },
      {
        titulo: "Superaquecimento",
        desc: "Temperatura alta em processador ou placa de vídeo provoca desligamento de proteção, às vezes precedido de tela azul.",
      },
      {
        titulo: "Fonte de alimentação instável",
        desc: "Fonte no limite ou com capacitores degradados entrega tensão irregular sob carga — sintoma típico em máquinas que travam apenas em jogo ou renderização.",
      },
    ],
    antesDeChamar: [
      "Fotografe a tela azul inteira, com o código de erro e o nome do arquivo citado. Essa foto encurta o diagnóstico.",
      "Anote o que estava sendo feito no momento e se houve mudança recente: atualização, peça nova, queda de energia.",
      "Se o sistema ainda abre, copie os arquivos importantes para um pendrive ou nuvem antes de qualquer teste.",
      "Observe se o travamento se repete em modo de segurança — quando não repete, a suspeita recai sobre driver ou programa.",
    ],
    naoFaca: [
      "Não instale 'otimizadores' ou atualizadores de driver automáticos: eles costumam trocar o driver certo por um genérico e agravar a falha.",
      "Não formate antes de checar disco e memória. Formatação em disco defeituoso apaga dados e não resolve o defeito.",
      "Não force reinícios seguidos quando aparece reparo automático — cada tentativa pode piorar o estado do sistema de arquivos.",
    ],
    modalidades: [
      {
        titulo: "Suporte remoto",
        desc: "Leitura de log de falha, reversão de driver, correção de atualização e verificação de integridade do sistema, quando o Windows ainda inicia.",
      },
      {
        titulo: "Bancada",
        desc: "Teste de memória, verificação de disco, medição térmica e teste de fonte. É a modalidade indicada quando a suspeita é hardware.",
      },
      {
        titulo: "Prioridade de dados",
        desc: "Se o disco apresentar sinal de falha, a cópia dos dados vem antes de qualquer tentativa de reparo do sistema.",
      },
    ],
    faq: [
      {
        q: "Tela azul significa que o computador vai parar de funcionar?",
        a: "Não necessariamente. Muitos casos são driver ou atualização e se resolvem sem troca de peça. O que define é o diagnóstico: memória, disco, temperatura e alimentação são verificados antes de qualquer conclusão.",
      },
      {
        q: "Formatar resolve tela azul?",
        a: "Só quando a origem é o sistema. Se a causa for memória, disco ou fonte, a tela azul volta depois da formatação — e os dados já terão sido perdidos.",
      },
      {
        q: "Perco meus arquivos no reparo?",
        a: "O procedimento padrão preserva os dados. Quando o disco apresenta falha física, a cópia é feita primeiro e o risco real é informado antes de qualquer intervenção — sem promessa de recuperação total.",
      },
      {
        q: "O código do erro é mesmo importante?",
        a: "É o melhor atalho que existe. Códigos ligados a memória, disco e driver direcionam o teste inicial e reduzem o tempo de bancada.",
      },
      {
        q: "Dá para fazer o diagnóstico remotamente?",
        a: "Quando o Windows inicia, sim: log, driver e integridade são verificados remotamente. Teste de memória e de fonte exige o equipamento em bancada.",
      },
    ],
    relacionados: [
      { to: "/problemas/computador-lento", titulo: "Computador lento", desc: "Quando o sintoma é lentidão e não travamento." },
      { to: "/problemas/windows-nao-inicia", titulo: "Windows não inicia", desc: "Quando a tela azul passa a impedir o boot, a investigação muda de caminho." },
      { to: "/servicos/formatacao", titulo: "Formatação e sistema", desc: "Reinstalação com preservação de dados e drivers corretos." },
      { to: "/glossario/bsod", titulo: "O que é BSOD (glossário)", desc: "O termo por trás da tela azul: o que o código de parada informa e o que anotar antes de reiniciar." },
      { to: "/atendimento", titulo: "Solicitar atendimento", desc: "Descreva o erro e receba a modalidade indicada." },
    ],
    foto: "placa-eletronica",
  },
  {
    slug: "arquivos-apagados",
    path: "/problemas/arquivos-apagados",
    titulo: "Arquivos apagados ou disco que não abre: o que fazer agora",
    metaTitle: "Arquivos apagados: o que fazer antes de recuperar | O Técnico",
    metaDescription:
      "Apagou arquivos ou o HD parou de abrir? Veja como agir após a perda, quais tentativas evitar e como a mídia influencia a recuperação.",
    resumo:
      "Em recuperação de dados, a primeira decisão é parar de gravar no dispositivo. Em HDs e algumas mídias, dados apagados podem permanecer até serem sobrescritos. Em SSDs modernos, recursos como TRIM e coleta de lixo podem tornar blocos apagados indisponíveis muito antes, mesmo sem nova gravação visível. Por isso o tipo de mídia e o que aconteceu depois da perda mudam completamente a chance de recuperação.",
    waMessage:
      "Olá! Vim da página sobre arquivos apagados. Preciso de avaliação para tentar recuperar dados.",
    sintomas: [
      {
        titulo: "Apaguei e esvaziei a lixeira",
        desc: "Em HD ou mídia sem TRIM, desligar cedo pode preservar blocos que ainda não foram sobrescritos. Em SSDs, a exclusão pode acionar TRIM e reduzir drasticamente a chance de recuperação. O tipo de armazenamento precisa ser identificado antes de estimar possibilidade.",
      },
      {
        titulo: "Formatei o disco ou o pendrive por engano",
        desc: "Formatação rápida geralmente recria estruturas do sistema de arquivos sem fazer uma sobrescrita completa de todos os blocos. Em HD isso pode deixar dados recuperáveis; em SSD, TRIM e controladores modernos podem invalidar blocos rapidamente. Não existe garantia baseada apenas no tipo de formatação.",
      },
      {
        titulo: "O disco pede para ser formatado ao conectar",
        desc: "Pode indicar corrupção do sistema de arquivos, falha da mídia ou incompatibilidade de leitura. Confirmar uma formatação antes de avaliar o dispositivo pode gravar novos metadados e dificultar a tentativa de recuperação.",
      },
      {
        titulo: "HD externo fazendo barulho de clique",
        desc: "Ruído repetitivo pode indicar falha mecânica. Nessa situação, novas tentativas de energização podem agravar o dano; se os dados forem importantes, o mais seguro é interromper o uso e avaliar a mídia antes de insistir.",
      },
    ],
    causas: [
      {
        titulo: "Exclusão acidental",
        desc: "Inclui limpeza de pastas, sincronização de nuvem que replicou a exclusão e programa que removeu arquivos temporários com dados dentro.",
      },
      {
        titulo: "Corrupção lógica",
        desc: "Queda de energia durante gravação, remoção abrupta de mídia e falhas de atualização podem deixar estruturas do sistema de arquivos inconsistentes.",
      },
      {
        titulo: "Falha física do disco",
        desc: "Setores defeituosos, placa eletrônica danificada ou problema mecânico. Este cenário sai do software e exige avaliação específica, com limites claros.",
      },
      {
        titulo: "Ransomware",
        desc: "Arquivos criptografados por invasão não são 'recuperáveis' por programa comum. O caminho passa por isolar a máquina, avaliar backup e conter o incidente.",
      },
    ],
    antesDeChamar: [
      "Pare de usar o equipamento ou o disco imediatamente. Não instale nada nele — nem o programa de recuperação.",
      "Se for disco externo ou pendrive, desconecte e guarde. Reconectar repetidamente pode agravar falhas físicas e também aumentar o risco de novas gravações automáticas.",
      "Liste o que precisa voltar: pastas, período, tipos de arquivo. Isso orienta a busca e a validação do resultado.",
      "Verifique se existe cópia esquecida: nuvem, e-mail, celular, HD antigo. Em alguns casos, localizar uma cópia íntegra evita qualquer intervenção na mídia afetada.",
    ],
    naoFaca: [
      "Não aceite a formatação sugerida pelo sistema quando o disco 'pede para formatar'.",
      "Evite utilitários de reparo no volume afetado antes de preservar a mídia. Eles podem alterar estruturas do sistema de arquivos e reduzir opções de recuperação.",
      "Não abra um disco rígido fora de ambiente e procedimento adequados. Poeira e manuseio incorreto podem contaminar componentes internos e reduzir severamente a possibilidade de recuperação mecânica.",
      "Não grave nada novo no dispositivo, nem os próprios arquivos recuperados.",
    ],
    modalidades: [
      {
        titulo: "Avaliação técnica",
        desc: "Identificação do tipo de perda (lógica ou física), estado do dispositivo e estimativa realista de chance. A avaliação vem antes de qualquer orçamento de recuperação.",
      },
      {
        titulo: "Recuperação lógica",
        desc: "Exclusão, formatação e corrupção de estrutura, priorizando imagem ou cópia da mídia quando tecnicamente possível para reduzir alterações no original.",
      },
      {
        titulo: "Encaminhamento especializado",
        desc: "Casos mecânicos ou que exigem sala limpa são encaminhados com transparência sobre custo e limites, sem prometer resultado.",
      },
    ],
    faq: [
      {
        q: "Vocês garantem que os arquivos voltam?",
        a: "Não. Nenhuma avaliação séria garante recuperação antes de examinar o dispositivo. O que informamos é o cenário encontrado, a chance estimada e o custo — para você decidir com clareza.",
      },
      {
        q: "Quanto custa recuperar dados?",
        a: "Depende do tipo de falha, da mídia, do volume de dados e do nível de acesso possível. Casos físicos podem exigir encaminhamento especializado. O valor é apresentado depois da avaliação e antes de qualquer execução.",
      },
      {
        q: "Programas de recuperação que baixo na internet funcionam?",
        a: "Podem funcionar em alguns casos lógicos, principalmente quando a mídia está saudável. O risco é instalar ou salvar resultados no mesmo dispositivo, sobrescrever dados ainda recuperáveis ou insistir numa mídia fisicamente instável. Se os arquivos forem importantes, o primeiro passo é preservar o estado da mídia.",
      },
      {
        q: "Quanto tempo leva?",
        a: "O tempo depende do tamanho da mídia, velocidade de leitura, quantidade de erros e tipo de falha. Varredura lógica e imagem de um dispositivo saudável podem ser bem diferentes de uma mídia com setores instáveis ou defeito físico; a estimativa vem depois da avaliação.",
      },
      {
        q: "Depois de recuperar, como evitar de novo?",
        a: "Backup em duas frentes: uma cópia local e uma em nuvem, com verificação periódica. Configuramos a rotina junto com a entrega, se você quiser.",
      },
    ],
    relacionados: [
      { to: "/servicos/recuperacao-de-dados", titulo: "Recuperação de dados", desc: "Escopo, limites e como funciona a avaliação." },
      { to: "/problemas/hd-fazendo-barulho", titulo: "HD fazendo barulho", desc: "Se o disco emite ruído anormal, pare o uso antes de qualquer tentativa de recuperação." },
      { to: "/servicos/backup-para-empresas", titulo: "Backup", desc: "Rotina de cópia para não repetir o problema." },
      { to: "/glossario/recuperacao-de-dados", titulo: "O que é recuperação de dados (glossário)", desc: "Por que cada tentativa por conta própria reduz a chance de reaver os arquivos." },
      { to: "/atendimento", titulo: "Solicitar avaliação", desc: "Descreva o que aconteceu e receba a orientação inicial." },
    ],
    foto: "bancada-tecnica",
  },
  {
    slug: "computador-desliga-sozinho",
    path: "/problemas/computador-desliga-sozinho",
    titulo: "Computador ou PC desligando sozinho: causas e testes seguros",
    metaTitle: "Computador desligando sozinho: causas e testes seguros",
    metaDescription:
      "Computador ou PC desligando sozinho, mesmo sem esquentar? Veja como separar temperatura, fonte, tomada, memória e sistema antes de trocar peças.",
    resumo:
      "Quando o computador desliga sozinho, o sintoma precisa ser separado em dois grupos: corte seco de energia e reinício comandado pelo sistema. O primeiro costuma levar a temperatura, fonte, tomada ou placa; o segundo também pode envolver memória, driver, atualização ou falha registrada pelo Windows. Essa diferença evita formatar ou trocar peça antes de entender o padrão.",
    waMessage:
      "Olá! Vim da página sobre computador que desliga sozinho. Preciso de diagnóstico de temperatura/fonte.",
    sintomas: [
      {
        titulo: "Desliga depois de alguns minutos de uso pesado",
        desc: "Jogo, edição de vídeo ou videochamada elevam a carga e a temperatura. Se o desligamento coincide com esforço e melhora depois de esfriar, a hipótese térmica ganha força — mas ainda precisa ser confirmada por temperatura, ventilação e estado do sistema de refrigeração.",
      },
      {
        titulo: "Desliga a qualquer momento, mesmo parado",
        desc: "Quando não há relação clara com temperatura ou carga, a investigação muda para alimentação e instabilidade: fonte degradada, cabo ou tomada com mau contato, régua sobrecarregada, memória instável e falha intermitente de placa entram na lista. O padrão do desligamento e o histórico de eventos ajudam a separar essas hipóteses.",
      },
      {
        titulo: "Reinicia sozinho e volta na tela de boas-vindas",
        desc: "Reinício imediato, sem permanecer totalmente desligado, também pode envolver driver, atualização, memória instável ou configuração de reinício automático. O histórico de eventos ajuda a separar software de corte real de energia.",
      },
      {
        titulo: "Não volta a ligar logo em seguida",
        desc: "Quando o botão não responde por alguns minutos, proteção térmica ou elétrica passa a ser uma hipótese importante, mas não é diagnóstico fechado. Evite insistir em ciclos repetidos de liga/desliga até identificar a causa.",
      },
      {
        titulo: "Desliga sozinho e a temperatura parece normal",
        desc: "Se CPU e gabinete não mostram aquecimento anormal, priorize alimentação e estabilidade: teste tomada e cabo, retire régua/extensão, observe se a falha aparece sob carga e consulte os eventos do sistema. Fonte, memória, placa e driver entram na investigação conforme o padrão.",
      },
    ],
    causas: [
      {
        titulo: "Superaquecimento por sujeira ou pasta térmica vencida",
        desc: "Poeira compactada entre as aletas reduz a troca de calor, ventoinha com falha limita o fluxo e a interface térmica pode degradar. Sob temperatura crítica, o equipamento pode reduzir desempenho ou desligar por proteção.",
      },
      {
        titulo: "Fonte de alimentação degradada ou subdimensionada",
        desc: "Uma fonte instável sob carga pode desligar a máquina sem deixar um erro útil no sistema. O diagnóstico considera o comportamento sob carga e, quando aplicável, a comparação controlada com uma fonte compatível de referência; girar a ventoinha não comprova que a fonte esteja saudável.",
      },
      {
        titulo: "Energia elétrica do ambiente",
        desc: "Régua sobrecarregada, tomada com mau contato, cabo defeituoso ou queda breve de energia podem imitar defeito do computador. Testar outro ponto de energia, sem extensão ou régua, ajuda a separar a alimentação externa da falha interna.",
      },
      {
        titulo: "Memória ou placa-mãe com falha intermitente",
        desc: "Módulo de memória com contato oxidado ou capacitor estufado gera instabilidade que só aparece depois de aquecer. Diagnóstico com teste de memória e inspeção visual da placa.",
      },
    ],
    antesDeChamar: [
      "Anote se o desligamento acontece sempre em atividade pesada ou também com a máquina ociosa — essa distinção já separa causa térmica de causa elétrica.",
      "Confira se as ventoinhas giram e se sai ar quente pela traseira; ruído alto e constante é sinal de esforço térmico.",
      "Se não houver cheiro, estalo, marcas de aquecimento ou dano no cabo, compare outra tomada compatível e em bom estado, sem régua ou extensão. Isso ajuda a separar uma hipótese externa, mas não comprova a segurança da instalação elétrica.",
      "Verifique se o gabinete está encostado na parede ou dentro de nicho fechado, sem espaço para o ar sair.",
      "Se houver cheiro de queimado ou estalo, não ligue de novo: desligue da tomada e trate como caso de bancada.",
    ],
    naoFaca: [
      "Não insista em apertar o botão de ligar várias vezes seguidas quando a máquina não responde.",
      "Não formate: desligamento por temperatura ou fonte volta igual depois da formatação, e os dados já terão ido embora.",
      "Ao usar ar comprimido, mantenha a ventoinha imobilizada; deixá-la girar livremente em alta rotação pode danificar o conjunto.",
      "Confira potência, conectores e compatibilidade antes de substituir a fonte. Uma fonte inadequada pode causar instabilidade ou danificar componentes. Não abra a fonte de alimentação.",
    ],
    modalidades: [
      {
        titulo: "Triagem remota",
        desc: "Leitura de temperatura, histórico de eventos e comportamento sob carga por acesso remoto — útil para confirmar o padrão antes de deslocar alguém.",
      },
      {
        titulo: "Visita técnica",
        desc: "Limpeza interna, troca de pasta térmica e medição de tensão no local, quando o equipamento não pode sair do ambiente.",
      },
      {
        titulo: "Bancada",
        desc: "Teste de fonte sob carga, teste de memória prolongado e inspeção de placa — necessário quando a falha é intermitente e precisa de horas de observação.",
      },
    ],
    faq: [
      {
        q: "Computador que desliga sozinho é vírus?",
        a: "Malware pode causar travamentos ou reinícios, mas um corte seco de energia deve levar primeiro à investigação de temperatura e alimentação. A distinção entre desligar completamente e reiniciar ajuda a decidir se software entra como hipótese relevante.",
      },
      {
        q: "Só limpar por dentro resolve?",
        a: "Pode resolver quando a obstrução da refrigeração é a causa confirmada. Se a falha estiver na fonte, memória ou placa, a limpeza não corrige o defeito. Confirme o comportamento após a intervenção.",
      },
      {
        q: "Posso continuar usando até resolver?",
        a: "Desligamentos inesperados podem interromper gravações e corromper arquivos. Com cheiro de queimado, estalo, aquecimento anormal, líquido ou dificuldade para religar, interrompa o uso e não energize para fazer backup. Sem esses sinais, preserve os dados somente se houver condição segura de uso; evite carga elevada e ciclos de teste repetidos até a avaliação.",
      },
      {
        q: "Como vocês descobrem se é a fonte?",
        a: "Medindo tensão sob carga real e, quando possível, substituindo por uma fonte de teste compatível. Fonte que 'liga' não significa fonte saudável: o defeito aparece justamente quando o consumo sobe.",
      },
      {
        q: "Notebook também desliga sozinho por temperatura?",
        a: "Pode acontecer. O espaço interno menor torna refrigeração e acúmulo de poeira relevantes, mas temperatura não deve ser assumida como causa sem observar o comportamento e medir o equipamento. Em notebook, limpeza interna e revisão térmica exigem desmontagem adequada.",
      },
      {
        q: "Meu PC desliga sozinho e não é temperatura. O que verificar?",
        a: "Comece separando corte seco de reinício. Se a temperatura está normal, verifique tomada e cabo, teste sem régua ou extensão, observe se a falha aparece sob carga e consulte o histórico de eventos do sistema. Fonte instável, memória, placa-mãe e drivers entram na investigação; trocar componentes por tentativa tende a encarecer o diagnóstico.",
      },
    ],
    relacionados: [
      { to: "/servicos/pc-gamer", titulo: "Manutenção de PC gamer sob carga", desc: "Quando o desligamento ocorre no jogo, avaliar fonte, refrigeração e estabilidade na configuração real é mais útil que trocar a GPU por suposição." },
      { to: "/servicos/computador-nao-liga", titulo: "Computador não liga", desc: "Quando o desligamento evolui para máquina que não dá sinal nenhum." },
      { to: "/problemas/computador-esquentando", titulo: "Computador esquentando", desc: "Quando o desligamento aparece sob carga, compare o sintoma com a trilha de temperatura." },
      { to: "/glossario/thermal-throttling", titulo: "Thermal throttling", desc: "Entenda a redução automática de desempenho por temperatura e por que ela é diferente de um corte de energia." },
      { to: "/decisoes/backup-antes-da-manutencao", titulo: "Backup antes da manutenção", desc: "O que preservar antes de abrir a máquina, testar fonte ou iniciar uma intervenção." },
      { to: "/servicos/manutencao-de-notebook", titulo: "Manutenção de notebook", desc: "Quando o sintoma exige desmontagem, limpeza interna ou avaliação de alimentação." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e compare o problema com outros sinais do equipamento." },
    ],
    foto: "bancada-tecnica",
  },
  {
    slug: "notebook-nao-carrega",
    path: "/problemas/notebook-nao-carrega",
    titulo: "Notebook conectado na tomada e a bateria não carrega",
    metaTitle: "Meu notebook não carrega: causas e testes seguros | O Técnico",
    metaDescription:
      "Notebook não carrega mesmo ligado na tomada? Veja como separar fonte, conector, bateria e placa com testes seguros e evitar comprar peça errada.",
    resumo:
      "“Conectada, não carregando” é uma mensagem que aparece em quatro cenários bem diferentes: carregador entregando tensão errada, conector de energia com mau contato, bateria no fim da vida útil ou circuito de carga da placa-mãe com falha. Cada um tem custo e solução distintos — e trocar a bateria por palpite é o erro mais comum.",
    waMessage:
      "Olá! Vim da página sobre notebook que não carrega. A bateria não sobe mesmo na tomada e preciso de diagnóstico.",
    sintomas: [
      {
        titulo: "Fica em 0% e desliga ao tirar da tomada",
        desc: "O notebook funciona ligado na energia mas apaga instantaneamente sem ela. A bateria não está recebendo carga nenhuma — pode ser célula morta, conector interno solto ou circuito de carga inativo.",
      },
      {
        titulo: "Trava em uma porcentagem e não sobe",
        desc: "Parar em 40%, 60% ou 80% e não avançar costuma indicar célula desequilibrada ou política de carga do fabricante. Nem sempre é defeito: alguns modelos limitam a carga por configuração de saúde da bateria.",
      },
      {
        titulo: "Carrega só em certas posições do cabo",
        desc: "Se mexer no plugue faz o LED piscar ou a carga voltar, o problema é físico: cabo rompido junto ao conector ou jack de energia com solda trincada na placa.",
      },
      {
        titulo: "Descarrega mesmo ligado na tomada",
        desc: "Carregador com potência abaixo do exigido alimenta o consumo básico, mas não dá conta do uso pesado. Comum quando o carregador original foi substituído por um genérico.",
      },
    ],
    causas: [
      {
        titulo: "Carregador com defeito ou incompatível",
        desc: "Fonte com tensão correta mas corrente insuficiente, cabo rompido internamente ou conector USB-C que não negocia a potência certa. É a primeira hipótese porque é a mais barata de confirmar.",
      },
      {
        titulo: "Jack de energia com mau contato",
        desc: "O conector onde o carregador entra sofre esforço mecânico e a solda trinca com o tempo. O reparo é ressolda ou troca do jack — serviço de bancada com microssolda, não troca de peça inteira.",
      },
      {
        titulo: "Bateria no fim da vida útil",
        desc: "Bateria é peça de consumo: perde capacidade por ciclos e por idade. Verificamos capacidade real e contagem de ciclos antes de indicar troca, para você não pagar por uma peça que não é o problema.",
      },
      {
        titulo: "Circuito de carga da placa-mãe",
        desc: "Quando carregador e bateria estão bons e a carga não acontece, a falha está no controlador de carga da placa. É o cenário mais caro e o que mais exige diagnóstico honesto antes do orçamento.",
      },
    ],
    antesDeChamar: [
      "Teste com outro carregador do mesmo modelo e potência, se conseguir emprestado — isso elimina ou confirma a hipótese mais comum de uma vez.",
      "Confira a etiqueta do carregador e compare tensão e amperagem com o que o fabricante do notebook exige.",
      "Observe se o LED de carga acende, pisca ou fica apagado, e anote o comportamento para relatar no atendimento.",
      "Veja no próprio Windows o relatório de bateria (powercfg /batteryreport) e compare capacidade projetada com capacidade original.",
      "Se o notebook esquentar de forma anormal na região do conector, pare de usar e trate como caso de bancada.",
    ],
    naoFaca: [
      "Não compre bateria antes do diagnóstico: em boa parte dos casos a bateria está boa e o defeito é carregador ou jack.",
      "Não use carregador universal genérico de forma permanente — tensão aproximada danifica o circuito de carga.",
      "Não force o plugue nem improvise apoio para 'segurar o contato': isso agrava a trinca na solda da placa.",
      "Não perfure, dobre nem descarte a bateria no lixo comum; bateria estufada precisa de manuseio e descarte adequados.",
    ],
    modalidades: [
      {
        titulo: "Triagem remota",
        desc: "Leitura do relatório de bateria, ciclos e capacidade real por acesso remoto — separa desgaste natural de defeito antes de qualquer deslocamento.",
      },
      {
        titulo: "Visita técnica",
        desc: "Teste com carregador de referência e verificação do conector no local, quando o equipamento não pode sair.",
      },
      {
        titulo: "Bancada",
        desc: "Ressolda ou troca do jack de energia, medição no circuito de carga e substituição de bateria com peça compatível.",
      },
    ],
    faq: [
      {
        q: "Trocar a bateria resolve notebook que não carrega?",
        a: "Só quando a bateria é a causa. Carregador defeituoso, jack trincado e circuito de carga da placa produzem exatamente o mesmo sintoma — por isso o diagnóstico vem antes da compra da peça.",
      },
      {
        q: "Posso usar o notebook sem bateria, direto na tomada?",
        a: "Na maioria dos modelos sim, mas você fica exposto a qualquer oscilação de energia: uma queda breve desliga a máquina e pode corromper arquivos abertos.",
      },
      {
        q: "Bateria parada em 80% é defeito?",
        a: "Nem sempre. Vários fabricantes limitam a carga para prolongar a vida útil da bateria, e isso é configurável. Conferimos a configuração antes de tratar como falha.",
      },
      {
        q: "Bateria estufada é perigosa?",
        a: "Sim. Estufamento indica degradação química e risco de vazamento ou incêndio. A orientação é parar de usar, não perfurar e encaminhar para troca e descarte correto.",
      },
      {
        q: "Vocês vendem a bateria?",
        a: "Indicamos a peça compatível com o seu modelo e você decide onde comprar; se preferir, cuidamos da aquisição e da troca. Peça e mão de obra são informadas separadamente antes da aprovação.",
      },
    ],
    relacionados: [
      { to: "/servicos/manutencao-de-notebook", titulo: "Manutenção de notebook", desc: "Escopo de bancada, troca de componentes e revisão elétrica." },
      { to: "/servicos/conserto-placa", titulo: "Conserto de placa", desc: "Quando a falha está no circuito de carga da placa-mãe." },
      { to: "/problemas/notebook-molhado", titulo: "Notebook que recebeu líquido", desc: "Se houve contato com líquido antes da falha de carga, a ordem das checagens é outra." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
    foto: "placa-eletronica",
  },
  {
    slug: "hd-fazendo-barulho",
    path: "/problemas/hd-fazendo-barulho",
    titulo: "HD fazendo barulho: clique, estalo ou zumbido no disco",
    metaTitle: "HD fazendo barulho: quando parar de usar | O Técnico",
    metaDescription:
      "HD com clique, estalo ou zumbido? Entenda os sinais de risco, quando parar de usar o disco e o que evitar para preservar os arquivos.",
    resumo:
      "Ruído novo vindo do disco rígido é o único sintoma de informática que muda a ordem das prioridades: antes de qualquer reparo vem a cópia dos dados. HD é peça mecânica com pratos girando e um braço de leitura a micrômetros da superfície — quando esse conjunto começa a fazer barulho, cada minuto ligado pode transformar um arquivo recuperável em perda definitiva.",
    waMessage:
      "Olá! Vim da página sobre HD fazendo barulho. Meu disco está com ruído e preciso de orientação urgente sobre os dados.",
    sintomas: [
      {
        titulo: "Clique repetido em intervalo regular",
        desc: "O famoso 'click of death': o braço de leitura tenta encontrar a trilha, falha e recalibra em ciclo. É o ruído mais grave da lista e costuma significar cabeça de leitura ou motor comprometidos. Desligue o equipamento.",
      },
      {
        titulo: "Estalo seco seguido de travamento",
        desc: "O sistema congela por alguns segundos junto com o estalo e depois volta. Indica setores defeituosos e tentativas de releitura. O disco ainda entrega dados — é a janela para copiar tudo, não para formatar.",
      },
      {
        titulo: "Zumbido ou vibração contínua",
        desc: "Rolamento desgastado ou disco mal fixado no gabinete. Sozinho é o ruído menos alarmante, mas vibração constante acelera o desgaste mecânico e costuma preceder falhas de leitura.",
      },
      {
        titulo: "Chiado agudo ou raspagem",
        desc: "Som metálico de raspagem sugere contato da cabeça com o prato. Nesse cenário cada segundo ligado remove material da superfície magnética e reduz a chance de recuperação em sala limpa.",
      },
    ],
    causas: [
      {
        titulo: "Desgaste natural das partes móveis",
        desc: "HD tem vida útil mecânica. Depois de alguns anos ligado diariamente, rolamento e atuador acumulam desgaste — o ruído é o aviso antecipado da falha, não a falha em si.",
      },
      {
        titulo: "Queda ou impacto com o disco em rotação",
        desc: "Notebook que caiu ligado, gabinete derrubado ou transporte sem desligar. O impacto desalinha o braço de leitura e produz clique imediato ou intermitente.",
      },
      {
        titulo: "Setores defeituosos crescendo",
        desc: "A eletrônica remapeia setores ruins até acabar a reserva. Quando essa reserva se esgota, o disco passa a insistir na leitura e o estalo aparece junto com travamentos do sistema.",
      },
      {
        titulo: "Alimentação instável",
        desc: "Fonte degradada ou cabo de energia com mau contato faz o motor perder rotação e reiniciar. O ruído cíclico, nesse caso, é consequência da alimentação e não do disco — algo que só a medição sob carga separa.",
      },
      {
        titulo: "Superaquecimento",
        desc: "Disco sem ventilação, prensado em gaveta fechada ou em gabinete cheio de poeira, trabalha acima da temperatura de projeto e antecipa o desgaste mecânico.",
      },
    ],
    antesDeChamar: [
      "Desligue o equipamento se o ruído for clique repetido ou raspagem: manter ligado só reduz a chance de recuperar os arquivos.",
      "Se o sistema ainda abre e o ruído é ocasional, copie primeiro os arquivos insubstituíveis para um HD externo ou nuvem — documentos e fotos antes de programas.",
      "Confirme de onde vem o som: cooler com pá empenada e fonte com rolamento gasto também fazem barulho e são muito mais baratos de resolver.",
      "Anote se o ruído começou depois de queda, mudança de lugar, queda de energia ou instalação de peça nova.",
      "Não conte com o backup automático sem verificar: sincronização de nuvem replica exclusão e corrupção, então confira se os arquivos realmente estão lá.",
    ],
    naoFaca: [
      "Não rode utilitário de correção de disco (chkdsk, scan de superfície) em HD com ruído mecânico: a varredura força milhares de leituras justamente onde o disco está frágil.",
      "Não abra o disco, não congele e não bata no equipamento — o interior é montado em sala limpa e qualquer partícula risca o prato.",
      "Não formate nem reinstale o sistema esperando que o ruído pare: formatação não conserta defeito mecânico e apaga referências que ajudariam a recuperação.",
      "Não ligue e desligue várias vezes para 'testar se voltou'. Cada partida é o momento de maior esforço mecânico.",
    ],
    modalidades: [
      {
        titulo: "Orientação remota imediata",
        desc: "Antes de mover o equipamento, orientamos por WhatsApp o que desligar e o que copiar primeiro. Essa conversa costuma valer mais que qualquer procedimento posterior.",
      },
      {
        titulo: "Bancada com clonagem antes de tudo",
        desc: "O procedimento correto é gerar uma imagem setor a setor do disco em outro dispositivo e trabalhar sobre a cópia. Só depois avaliamos reparo lógico, troca por SSD e reinstalação.",
      },
      {
        titulo: "Encaminhamento para sala limpa",
        desc: "Quando o dano é físico na cabeça ou no prato, o caso exige laboratório especializado. Informamos isso com clareza em vez de tentar procedimento que reduza a chance de sucesso.",
      },
    ],
    faq: [
      {
        q: "HD fazendo clique tem conserto?",
        a: "O disco em si raramente volta a ser confiável — o objetivo passa a ser recuperar os dados, não salvar a peça. Depois da cópia, a recomendação é substituir por um SSD e aposentar o disco com ruído.",
      },
      {
        q: "Dá tempo de copiar os arquivos?",
        a: "Depende do ruído. Estalo ocasional com sistema ainda funcional geralmente permite clonagem completa. Clique repetido significa que o disco já não encontra as trilhas, e cada tentativa reduz a janela.",
      },
      {
        q: "Congelar o HD funciona?",
        a: "Não. É um mito antigo que causa condensação dentro do disco e destrói o que ainda restava. Nenhum laboratório sério usa esse procedimento.",
      },
      {
        q: "SSD também faz barulho?",
        a: "Não, porque não tem partes móveis. Se o ruído aparece em uma máquina só com SSD, a fonte é outra: cooler, fonte de alimentação ou drive óptico.",
      },
      {
        q: "Quanto custa recuperar os dados?",
        a: "Depende do tipo de dano. Clonagem e recuperação lógica em bancada têm um custo; caso físico em sala limpa é outro patamar e é orçado à parte. Diagnóstico, mão de obra e peça são informados separadamente e nada é executado sem aprovação.",
      },
    ],
    relacionados: [
      { to: "/problemas/arquivos-apagados", titulo: "Arquivos apagados ou HD que não abre", desc: "Quando o disco não faz ruído, mas os arquivos sumiram ou a unidade não monta." },
      { to: "/solucoes/backup", titulo: "Backup e cópia de segurança", desc: "Como montar a rotina que evita o próximo susto." },
      { to: "/solucoes/ssd", titulo: "Troca por SSD", desc: "Substituição do disco mecânico com migração do sistema e dos arquivos." },
      { to: "/glossario/smart", titulo: "O que é S.M.A.R.T. (glossário)", desc: "O automonitoramento do disco: quais atributos anunciam falha e como ler os sinais com segurança." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
    foto: "bancada-tecnica",
  },
  {
    slug: "notebook-molhado",
    path: "/problemas/notebook-molhado",
    titulo: "Notebook molhado: o que fazer nos primeiros minutos",
    metaTitle: "Notebook molhado: o que fazer agora | O Técnico",
    metaDescription:
      "Derramou líquido no notebook? Os primeiros minutos decidem o custo do reparo. Veja o que desligar, o que nunca fazer (arroz e secador) e quando o caso é de bancada.",
    resumo:
      "Líquido derramado é o acidente em que a reação do usuário pesa mais que o próprio derramamento. O dano imediato costuma ser pequeno: o que destrói a placa é a corrosão que avança nas horas seguintes e o curto provocado por quem religa o equipamento para 'ver se funciona'. Água, café com açúcar, refrigerante e cerveja produzem estragos bem diferentes.",
    waMessage:
      "Olá! Vim da página sobre notebook molhado. Derramei líquido no equipamento e preciso de orientação urgente.",
    sintomas: [
      {
        titulo: "Desligou na hora e não liga mais",
        desc: "Proteção elétrica atuando ou curto já estabelecido. Não insista em ligar: com líquido presente entre trilhas, cada tentativa aumenta a área danificada da placa.",
      },
      {
        titulo: "Continua funcionando normalmente",
        desc: "O cenário mais enganoso. Funcionar hoje não significa que passou: a corrosão dos contatos evolui por dias e a falha aparece depois, quando já não se associa ao acidente.",
      },
      {
        titulo: "Teclas travadas, repetindo ou digitando sozinhas",
        desc: "Líquido açucarado sob as membranas do teclado. Muitas vezes se resolve com limpeza ou troca da peça do teclado, sem envolver a placa-mãe.",
      },
      {
        titulo: "Liga, mas com comportamento estranho",
        desc: "Áudio mudo, touchpad errático, portas USB que não respondem ou carga instável indicam trilhas afetadas em pontos específicos — mapeáveis em bancada.",
      },
      {
        titulo: "Manchas ou cheiro depois de dias",
        desc: "Marcas esverdeadas nos contatos e cheiro adocicado indicam corrosão em andamento. Ainda é tratável, mas o tempo joga contra.",
      },
    ],
    causas: [
      {
        titulo: "Curto entre trilhas energizadas",
        desc: "Líquido conduz. Com a bateria conectada, há tensão na placa mesmo com o notebook desligado pelo botão — por isso desligar a energia é a primeira medida real.",
      },
      {
        titulo: "Corrosão eletroquímica",
        desc: "Resíduo de café, refrigerante ou suco ataca solda e cobre por dias. Um equipamento que 'sobreviveu' pode falhar duas semanas depois pela mesma causa.",
      },
      {
        titulo: "Açúcar e ácido do líquido",
        desc: "Água limpa é o melhor cenário. Refrigerante, café com açúcar e cerveja deixam resíduo pegajoso e condutivo que exige limpeza química, não apenas secagem.",
      },
      {
        titulo: "Secagem improvisada",
        desc: "Secador aquece componentes e empurra líquido para regiões ainda secas; arroz não remove umidade interna e ainda deposita amido e pó dentro do equipamento.",
      },
    ],
    antesDeChamar: [
      "Desligue segurando o botão de energia e retire o carregador imediatamente — nada de desligar pelo menu.",
      "Se o modelo permitir, remova a bateria. Em bateria interna, não improvise: o objetivo é apenas não religar o equipamento.",
      "Vire o notebook com a tela entreaberta em formato de tenda para o líquido escorrer para fora, sobre uma toalha.",
      "Retire pen drives, cartão e periféricos e seque o excesso externo com pano macio, sem esfregar o teclado.",
      "Anote o que derramou, a quantidade aproximada e o horário: água, café e refrigerante mudam o procedimento de limpeza.",
      "Leve para bancada o quanto antes. Em líquido açucarado, o intervalo útil se mede em horas, não em dias.",
    ],
    naoFaca: [
      "Não ligue para testar. É a atitude que mais transforma limpeza em troca de placa.",
      "Não use secador nem forno: calor espalha o líquido e desloca componentes colados.",
      "Não mergulhe em arroz — não seca o interior e adiciona resíduo dentro do equipamento.",
      "Não coloque para carregar 'só para ver se acende'.",
      "Não deixe o caso para a semana seguinte esperando secar sozinho: o que danifica é o resíduo, e ele não evapora.",
    ],
    modalidades: [
      {
        titulo: "Orientação imediata por WhatsApp",
        desc: "Nos primeiros minutos, a instrução certa vale mais que qualquer serviço. Orientamos o desligamento e o transporte antes mesmo de abrir atendimento.",
      },
      {
        titulo: "Bancada com desmontagem e limpeza técnica",
        desc: "Desmontagem completa, remoção de resíduo com solução apropriada, secagem controlada e inspeção da placa sob lupa. Só depois vem o teste de energização.",
      },
      {
        titulo: "Reparo de placa quando houver dano",
        desc: "Trilha rompida ou componente corroído pode exigir microssolda. Diagnóstico, mão de obra e peça são informados separadamente, e a viabilidade é discutida antes de qualquer execução.",
      },
    ],
    faq: [
      {
        q: "Meu notebook molhou e continua funcionando. Preciso levar?",
        a: "Sim, e de preferência logo. A corrosão avança por dias com o equipamento aparentemente normal; a limpeza feita cedo costuma custar uma fração do reparo de placa depois.",
      },
      {
        q: "Arroz funciona para secar notebook?",
        a: "Não. O arroz não alcança a umidade interna, não remove resíduo de açúcar e ainda deposita pó e amido dentro do equipamento. É um mito que atrasa o único procedimento que ajuda: a limpeza técnica.",
      },
      {
        q: "Quanto tempo tenho para levar?",
        a: "Água limpa dá alguma folga; café, refrigerante e outros líquidos açucarados corroem rápido e o intervalo útil é de horas. Em qualquer caso, mantenha o equipamento desligado e sem carregador até a bancada.",
      },
      {
        q: "Só o teclado molhou. Precisa mexer na placa?",
        a: "Nem sempre. Em vários modelos o teclado é uma peça separada e a placa fica preservada. A desmontagem é o que confirma até onde o líquido chegou — sem abrir, é palpite.",
      },
      {
        q: "Tem garantia no reparo de equipamento molhado?",
        a: "A garantia cobre o serviço executado e a peça trocada, com escopo descrito na ordem de serviço. Dano por líquido pode evoluir depois em pontos não relacionados ao reparo, e isso é explicado antes da aprovação, sem promessa que não podemos cumprir.",
      },
    ],
    relacionados: [
      { to: "/servicos/conserto-placa", titulo: "Conserto de placa", desc: "Microssolda e reparo de trilhas quando a corrosão atinge a placa-mãe." },
      { to: "/servicos/manutencao-de-notebook", titulo: "Manutenção de notebook", desc: "Desmontagem, limpeza técnica e troca de componentes em bancada." },
      { to: "/problemas/notebook-nao-carrega", titulo: "Notebook não carrega", desc: "Quando o efeito do líquido aparece no circuito de carga." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
    foto: "placa-eletronica",
  },
  {
    slug: "computador-nao-da-imagem",
    path: "/problemas/computador-nao-da-imagem",
    titulo: "Computador liga mas não aparece imagem no monitor",
    metaTitle: "Computador liga mas não dá imagem: RAM, GPU ou monitor?",
    metaDescription:
      "PC liga, coolers giram, mas fica sem vídeo? Separe monitor, cabo, RAM, GPU, fonte e POST com testes seguros antes de comprar ou trocar peças.",
    resumo:
      "Se o computador liga mas não dá imagem, comece separando tela/cabo de falha de POST. Confirme a entrada do monitor e a saída de vídeo usada; depois teste memória, placa de vídeo, alimentação e sinais de diagnóstico da placa-mãe. O sintoma, sozinho, não confirma placa de vídeo nem placa-mãe — a decisão deve vir da eliminação controlada das hipóteses.",
    waMessage:
      "Olá! Vim da página sobre computador que liga e não dá imagem. Preciso de diagnóstico do meu equipamento.",
    sintomas: [
      {
        titulo: "Monitor mostra “sem sinal” e entra em espera",
        desc: "O monitor está energizado e informa que não recebeu sinal de vídeo. A investigação começa por cabo, entrada selecionada e saída usada no computador, incluindo a diferença entre a saída da placa-mãe e a da placa de vídeo dedicada.",
      },
      {
        titulo: "Tela totalmente preta, sem mensagem nenhuma",
        desc: "Nem a mensagem do monitor aparece. Costuma indicar que o monitor não está recebendo energia, está com defeito próprio ou que a fonte do computador não sustenta o consumo depois do primeiro instante.",
      },
      {
        titulo: "Coolers giram, luzes acendem, nada acontece",
        desc: "O computador aparenta energizar, mas não conclui o POST. Memória mal encaixada, contato ruim, placa de vídeo, alimentação e placa-mãe entram na sequência de descarte; a ordem exata depende dos sinais de diagnóstico disponíveis.",
      },
      {
        titulo: "Bipes ou LEDs piscando em sequência",
        desc: "Bipes e LEDs de diagnóstico da placa-mãe são código, não ruído. A sequência aponta o subsistema que travou — normalmente memória, vídeo ou CPU — e reduz muito o tempo de bancada.",
      },
      {
        titulo: "Imagem aparece e some depois de alguns segundos",
        desc: "Chega a mostrar o logotipo e apaga. Aponta para superaquecimento imediato, fonte incapaz de sustentar carga ou falha do driver de vídeo já dentro do sistema.",
      },
    ],
    causas: [
      {
        titulo: "Cabo, adaptador ou entrada errada",
        desc: "Cabo HDMI defeituoso, adaptador incompatível ou entrada errada podem produzir exatamente o mesmo sintoma de uma falha interna. Por isso essa é a primeira verificação: é reversível, rápida e não exige abrir o computador.",
      },
      {
        titulo: "Memória RAM com mau contato ou defeituosa",
        desc: "Pente deslocado, contato oxidado ou módulo com falha impedem o POST. O teste é metódico: um módulo por vez, alternando slots, com limpeza dos contatos.",
      },
      {
        titulo: "Placa de vídeo mal assentada ou sem alimentação",
        desc: "Placa dedicada exige encaixe firme e, em muitos modelos, conectores de energia próprios da fonte. Sem isso o sistema liga e não gera vídeo.",
      },
      {
        titulo: "Fonte degradada",
        desc: "Uma fonte instável pode energizar ventoinhas e LEDs sem manter o conjunto estável o bastante para completar a inicialização. A hipótese precisa ser confirmada por medição adequada ou comparação controlada com uma fonte compatível.",
      },
      {
        titulo: "Placa-mãe com capacitor ou trilha comprometidos",
        desc: "Capacitor estufado, marca de queima ou trilha rompida após surto elétrico. Aqui a inspeção visual em bancada, com lupa, vale mais que qualquer software.",
      },
      {
        titulo: "Processador ou dissipador mal instalado",
        desc: "Comum depois de limpeza ou troca de pasta térmica: dissipador frouxo, soquete com pino torto ou cooler não conectado ao conector correto fazem a máquina desligar ou nem iniciar o vídeo.",
      },
    ],
    antesDeChamar: [
      "Teste outro cabo e outra entrada do monitor, e confirme no menu do monitor qual entrada está selecionada.",
      "Se houver placa de vídeo dedicada, confirme que o cabo está na saída da placa e não na saída da placa-mãe.",
      "Ligue o monitor em outro aparelho (notebook, videogame ou TV box) para descobrir se o problema é do monitor.",
      "Se você tem segurança para abrir o gabinete, desligue da tomada e reencaixe memória e placa de vídeo sem forçar conectores. Se houver cheiro, marca de queima, líquido ou dúvida sobre o procedimento, interrompa e deixe a inspeção para bancada.",
      "Anote bipes, LEDs piscando e se algo mudou antes da falha: queda de energia, limpeza, troca de peça ou transporte.",
    ],
    naoFaca: [
      "Não fique ligando e desligando pelo botão repetidamente esperando que “pegue”: cada partida força a fonte e a placa.",
      "Não compre placa de vídeo ou memória por palpite antes do diagnóstico — na maior parte dos casos a peça nova não era necessária.",
      "Não mexa em componentes sem desligar da tomada e sem descarregar a energia estática tocando parte metálica do gabinete.",
      "Não force o pente de memória nem o conector da placa de vídeo: pino torto no soquete transforma um caso simples em troca de placa-mãe.",
      "Não limpe contatos com produto abrasivo ou objeto metálico; a superfície dourada é fina e o risco é permanente.",
    ],
    modalidades: [
      {
        titulo: "Orientação remota antes de mover o equipamento",
        desc: "Pelo WhatsApp conduzimos os testes de cabo, entrada e reencaixe. Boa parte dos casos de “sem sinal” se resolve nessa conversa, sem custo de deslocamento.",
      },
      {
        titulo: "Visita técnica com peças de referência",
        desc: "Quando o computador precisa ficar onde está, a visita pode usar cabos e componentes de referência para isolar a falha no local. O tempo e a modalidade dependem do sintoma, do acesso e dos testes necessários."
      },
      {
        titulo: "Bancada para teste sob carga",
        desc: "Fonte, placa-mãe e vídeo exigem medição com instrumentos e substituição controlada. O orçamento separa diagnóstico, mão de obra e peça, e nada é executado sem aprovação.",
      },
    ],
    faq: [
      {
        q: "Meu computador liga e não dá imagem: é a placa de vídeo?",
        a: "Pode ser, mas o sintoma não permite fechar esse diagnóstico sozinho. Primeiro descarte cabo, entrada, memória, alimentação e sinais de POST; a placa de vídeo ganha força como hipótese quando o comportamento muda em teste controlado com outro vídeo compatível ou quando a própria placa apresenta evidência objetiva de falha.",
      },
      {
        q: "Os bipes ajudam a descobrir o problema?",
        a: "Ajudam bastante. A sequência de bipes e os LEDs de diagnóstico da placa-mãe indicam qual subsistema travou — memória, vídeo ou processador. Anotar o padrão antes de abrir chamado reduz o tempo de diagnóstico.",
      },
      {
        q: "Vale a pena consertar ou é melhor trocar o computador?",
        a: "Depende da peça envolvida e da idade da máquina. Memória e fonte costumam ter custo baixo diante do valor do equipamento; placa-mãe antiga com defeito, muitas vezes não. Informamos a estimativa antes para você decidir, sem empurrar reparo inviável.",
      },
      {
        q: "Perco meus arquivos nesse tipo de reparo?",
        a: "Falha de vídeo não afeta o disco na maioria dos casos, e o procedimento padrão preserva os dados. Se durante o diagnóstico o disco também apresentar problema, avisamos antes de qualquer intervenção e a cópia vem primeiro.",
      },
      {
        q: "Dá para resolver sem levar o computador?",
        a: "Algumas verificações externas — cabo, entrada selecionada, conexão na saída correta e sinais visíveis — podem ser feitas sem bancada. Quando é preciso testar fonte, memória, placa de vídeo ou placa-mãe por comparação controlada, a bancada tende a ser o ambiente mais adequado.",
      },
    ],
    relacionados: [
      { to: "/servicos/montagem-de-pc", titulo: "Montagem e conferência de compatibilidade", desc: "Se o sintoma começou na primeira partida de uma montagem nova, a lista de peças, cabos e firmware orienta a validação do conjunto." },
      { to: "/servicos/manutencao-de-computador", titulo: "Manutenção de computadores", desc: "Diagnóstico, limpeza técnica e troca de componentes com teste sob carga." },
      { to: "/servicos/conserto-monitor", titulo: "Conserto de monitor", desc: "Quando o teste mostra que o problema está na tela, não no gabinete." },
      { to: "/problemas/cheiro-de-queimado", titulo: "Cheiro de queimado no computador", desc: "Sinal de risco elétrico: interrompa o uso antes de continuar testando vídeo." },
      { to: "/problemas/computador-desliga-sozinho", titulo: "Computador desliga sozinho", desc: "Quando a máquina chega a iniciar e depois cai — fonte, temperatura e alimentação." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
    foto: "bancada-tecnica",
  },
  {
    slug: "cheiro-de-queimado",
    path: "/problemas/cheiro-de-queimado",
    titulo: "Cheiro de queimado no computador, fonte ou carregador",
    metaTitle: "Fonte com cheiro de queimado, mesmo funcionando? | O Técnico",
    metaDescription:
      "Fonte com cheiro de queimado mas o PC ainda funciona? Desligue da tomada: veja por que continuar usando é arriscado e como o diagnóstico é feito.",
    resumo:
      "Cheiro de queimado, derretimento, estalo ou fumaça exigem interromper o uso. Se for seguro tocar no plugue e não houver fogo, desligue o equipamento e desconecte a alimentação. Se houver fumaça ativa, chama, tomada derretida ou aparelho muito quente, não manuseie para investigar: afaste-se, corte a energia do circuito apenas se isso puder ser feito com segurança e acione o serviço de emergência quando houver incêndio. Só depois vem o diagnóstico do componente.",
    waMessage:
      "Olá! Vim da página sobre cheiro de queimado. Senti cheiro no meu equipamento e preciso de orientação urgente.",
    sintomas: [
      {
        titulo: "Cheiro forte de plástico ou verniz queimado",
        desc: "Odor acre, parecido com fio derretido. Costuma vir de fonte de alimentação, carregador ou cabo com mau contato aquecendo no conector.",
      },
      {
        titulo: "Cheiro seguido de desligamento imediato",
        desc: "O equipamento apaga junto com o odor e não volta. Padrão típico de proteção da fonte atuando ou de componente que abriu em curto.",
      },
      {
        titulo: "Odor químico ou acre sem origem visível",
        desc: "Materiais de isolamento, eletrólitos e plásticos aquecidos podem produzir odores diferentes. Não tente identificar o componente aproximando o rosto; desligue e deixe a localização para inspeção visual e elétrica em bancada.",
      },
      {
        titulo: "Estalo ou clarão junto do cheiro",
        desc: "Houve descarga. Nesse cenário a tomada deve ser desligada primeiro e o equipamento não pode ser religado para testar, sob risco de propagar o dano.",
      },
      {
        titulo: "Marca escura, derretimento ou fumaça leve",
        desc: "Sinal visível no conector, na fonte, no carregador ou na placa. O ponto queimado indica onde investigar, mas quase nunca é o único componente afetado.",
      },
    ],
    causas: [
      {
        titulo: "Fonte de alimentação ou estágio de entrada danificado",
        desc: "Falha de componente, ventilação bloqueada, conexão ruim ou surto podem aquecer a fonte e seus cabos. A origem precisa ser isolada antes de substituir a peça, porque a placa ou a própria rede elétrica também podem estar envolvidas.",
      },
      {
        titulo: "Carregador ou cabo com mau contato",
        desc: "Conector frouxo aquece por resistência. Em notebook, o cheiro aparece no plugue ou na fonte externa, e o cabo derrete localizadamente antes de qualquer falha da placa.",
      },
      {
        titulo: "Surto elétrico ou raio",
        desc: "Descarga na rede queima o estágio de entrada da fonte e pode atingir placa-mãe, rede e disco. Após surto, religar sem inspeção costuma ampliar o prejuízo.",
      },
      {
        titulo: "Poeira acumulada e ventilação bloqueada",
        desc: "Camada de poeira sobre dissipadores e fonte funciona como isolante térmico. O calor concentrado degrada o verniz da placa e produz odor mesmo sem falha elétrica declarada.",
      },
      {
        titulo: "Capacitor rompido ou componente em curto",
        desc: "Capacitor estufado, bobina queimada ou circuito de alimentação em curto liberam odor característico. A inspeção sob lupa localiza o ponto antes de qualquer energização.",
      },
      {
        titulo: "Bateria de íons de lítio inchada ou danificada",
        desc: "Inchaço, calor anormal, vazamento, estalo ou fumaça indicam risco de incêndio. Pare de carregar e usar. Não perfure, pressione nem tente remover uma bateria interna quente ou danificada sem treinamento; o descarte deve seguir a orientação local para bateria defeituosa.",
      },
    ],
    antesDeChamar: [
      "Se não houver fumaça, chama, plugue derretido ou calor que impeça o manuseio seguro, desligue o equipamento e desconecte a alimentação. Se houver risco ao tocar, corte o circuito no disjuntor apenas se isso puder ser feito com segurança.",
      "Não religue para “ver se o cheiro volta”: uma nova energização pode ampliar o dano ou iniciar aquecimento novamente.",
      "Sem abrir o equipamento, observe de longe se o odor parece vir da tomada, régua, carregador, fonte externa, monitor ou gabinete. Não aproxime o rosto para cheirar componentes.",
      "Fotografe somente sinais externos visíveis, como plugue escurecido ou plástico deformado. Não abra fonte, carregador ou bateria para procurar a origem.",
      "Se houver bateria inchada, muito quente, estalando ou soltando fumaça, pare de carregar e não pressione nem perfure. Não mova um dispositivo em combustão; priorize afastamento e segurança.",
    ],
    naoFaca: [
      "Não use o equipamento “só um pouco para salvar arquivos” — o risco elétrico é maior que o benefício, e a cópia pode ser feita depois com o disco fora da máquina.",
      "Não troque a fonte por outra qualquer sem confirmar a potência e a origem do problema: fonte inadequada repete a falha em pouco tempo.",
      "Não ligue o aparelho em régua improvisada, benjamim ou extensão subdimensionada, que aquecem no próprio conector.",
      "Não perfure, não pressione e não jogue no lixo comum bateria inchada.",
      "Não aplique produto de limpeza líquido sobre a placa tentando remover a marca de queima antes da inspeção técnica.",
    ],
    modalidades: [
      {
        titulo: "Orientação imediata por WhatsApp",
        desc: "Primeiro cuidamos da segurança: o que desligar, o que remover e como transportar. Essa orientação é dada antes de qualquer agendamento e não depende de contratar serviço.",
      },
      {
        titulo: "Bancada com inspeção antes de energizar",
        desc: "O procedimento correto começa com inspeção visual sob lupa e medição sem energizar. Só depois a fonte é testada em bancada, isolada da placa, com carga controlada.",
      },
      {
        titulo: "Recuperação dos dados em separado",
        desc: "Quando a placa está comprometida, o disco costuma estar íntegro. Retiramos a unidade e copiamos os arquivos independentemente da decisão sobre reparar ou substituir o equipamento.",
      },
    ],
    faq: [
      {
        q: "Senti cheiro de queimado e o computador ainda liga. Posso usar?",
        a: "Não é recomendado. Cheiro indica componente fora da faixa térmica ou falha elétrica em andamento; continuar usando aumenta a chance de dano em cascata na placa e de risco elétrico. Desligue da tomada e trate como caso urgente.",
      },
      {
        q: "Como sei se o problema é a fonte ou a placa-mãe?",
        a: "Pelo teste isolado. A fonte é avaliada fora do computador, com carga controlada, e a placa é inspecionada sob lupa antes de qualquer energização. Sem essa separação, trocar a fonte pode apenas repetir a queima em uma placa já comprometida.",
      },
      {
        q: "Meus arquivos estão perdidos?",
        a: "Não dá para concluir pelo cheiro. O armazenamento pode ter permanecido íntegro ou pode ter sido afetado pelo mesmo evento elétrico. Primeiro eliminamos o risco de energização; depois o disco é avaliado separadamente e a recuperação é tratada sem prometer resultado antes do exame.",
      },
      {
        q: "Estabilizador ou nobreak evita esse problema?",
        a: "Proteção contra surto e nobreak podem reduzir riscos ligados a eventos da rede quando corretamente especificados, mas não impedem falha interna, conector frouxo, carregador defeituoso ou bateria danificada. A proteção precisa ser compatível com a instalação elétrica e com o equipamento.",
      },
      {
        q: "Vale a pena consertar um equipamento que queimou?",
        a: "Depende de qual componente foi atingido. Fonte, carregador e cabo têm custo baixo e troca direta. Placa-mãe com dano elétrico em máquina antiga costuma não compensar, e dizemos isso com clareza — diagnóstico, mão de obra e peça são informados separadamente antes de qualquer execução.",
      },
    ],
    relacionados: [
      { to: "/servicos/manutencao-de-computador", titulo: "Manutenção de computadores", desc: "Limpeza técnica, teste de fonte e substituição de componentes em bancada." },
      { to: "/problemas/computador-desliga-sozinho", titulo: "Computador desliga sozinho", desc: "Quando a falha elétrica ou térmica aparece antes do cheiro." },
      { to: "/problemas/computador-esquentando", titulo: "Computador esquentando", desc: "Temperatura alta constante antecede boa parte dos casos de componente queimado." },
      { to: "/servicos/conserto-placa", titulo: "Conserto de placa", desc: "Inspeção sob lupa, medição e microssolda quando o dano é localizado." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
    foto: "placa-eletronica",
  },
  {
    slug: "windows-nao-inicia",
    path: "/problemas/windows-nao-inicia",
    titulo: "Windows não inicia: erro 0xc0000428, reparo automático e loop de boot",
    metaTitle: "Windows não inicia? Reparo automático, boot e 0xc0000428",
    metaDescription:
      "Windows não inicia ou entra em reparo automático? Separe boot, SSD/HD, BCD, WinRE, BitLocker e erro 0xc0000428 antes de formatar ou reinstalar.",
    resumo:
      "Se o computador liga mas o Windows não inicia, primeiro identifique até onde a inicialização chega: firmware, tela de recuperação, reparo automático, código de erro ou reinício. Isso separa falha de boot de um PC que nem conclui o POST. No erro 0xc0000428, o Windows informa falha de validação de uma imagem de inicialização; o arquivo citado e o que mudou antes do erro definem o próximo teste.",
    waMessage:
      "Olá! Vim da página sobre Windows que não inicia. Meu sistema não abre e preciso de diagnóstico sem perder arquivos.",
    sintomas: [
      {
        titulo: "Recuperação com o código 0xc0000428",
        desc: "Esse código corresponde a STATUS_INVALID_IMAGE_HASH: o Windows não encontrou nos catálogos o hash necessário para validar uma imagem carregada na partida. Corrupção, catálogo incoerente ou driver crítico incompatível são hipóteses; o código sozinho não prova vírus nem disco defeituoso.",
      },
      {
        titulo: "Reparo Automático volta para a mesma tela",
        desc: "O Ambiente de Recuperação foi acionado, mas a correção automática não resolveu. Arquivos de sistema, configuração de inicialização, atualização pendente, driver ou leitura da unidade precisam ser separados antes de repetir reparos.",
      },
      {
        titulo: "Mensagem de dispositivo de inicialização não encontrado",
        desc: "O firmware não encontrou uma entrada inicializável. A unidade pode não estar reconhecida, a ordem de boot pode ter mudado ou a partição EFI pode estar danificada; a mensagem não autoriza concluir, sozinha, que o SSD morreu.",
      },
      {
        titulo: "Reinicia sozinho antes de chegar à senha",
        desc: "O ciclo pode começar após atualização, driver, alteração de firmware ou falha de leitura. O momento exato do reinício, os logs e os testes da unidade e da memória é que diferenciam software de hardware.",
      },
      {
        titulo: "Abre em tela preta com o cursor",
        desc: "O carregamento avançou além do firmware, mas a interface não apareceu. Driver de vídeo, shell do Windows, atualização e perfil do usuário entram na investigação; é um estágio diferente do erro de assinatura na partida.",
      },
    ],
    causas: [
      {
        titulo: "Arquivo crítico ou catálogo de assinatura incoerente",
        desc: "Uma atualização interrompida, corrupção de dados ou substituição incompleta pode deixar o arquivo de boot diferente do hash registrado. O nome do arquivo exibido ajuda a localizar a camada afetada.",
      },
      {
        titulo: "Driver de partida incompatível ou sem assinatura válida",
        desc: "Drivers de armazenamento, segurança e outros componentes carregados antes do login podem bloquear a partida quando são inadequados para aquela versão do Windows ou não passam na política de assinatura.",
      },
      {
        titulo: "BCD ou partição de sistema EFI danificados",
        desc: "A configuração BCD indica onde o Windows está e como deve iniciar; a partição EFI guarda os arquivos de boot em máquinas UEFI. Corrigir uma delas exige identificar as partições reais no ambiente de recuperação.",
      },
      {
        titulo: "Falha de leitura ou sistema de arquivos corrompido",
        desc: "SSD ou HD pode estar presente no firmware e ainda falhar ao ler setores críticos. Lentidão anormal, desaparecimento intermitente ou alertas SMART mudam a prioridade para cópia ou clonagem dos dados.",
      },
      {
        titulo: "Mudança de firmware ou da política de segurança",
        desc: "Alterar modo UEFI/Legacy, controlador de armazenamento, chaves do Secure Boot ou ordem de boot pode tornar uma instalação antes válida inacessível. A configuração anterior deve ser documentada antes de qualquer mudança.",
      },
    ],
    antesDeChamar: [
      "Fotografe a tela inteira, incluindo o código e o caminho do arquivo, se ele aparecer. Não resuma a mensagem: uma letra diferente muda o diagnóstico.",
      "Registre a última alteração conhecida: atualização, driver, queda de energia, troca de SSD, clonagem, ajuste de BIOS/UEFI ou restauração de backup.",
      "Remova pendrives, discos externos e cartões. No firmware, apenas confirme se a unidade interna aparece; não altere modo UEFI/Legacy ou SATA por tentativa.",
      "Localize a chave de recuperação do BitLocker antes de usar ferramentas que possam solicitá-la. Sem a chave, não avance em ações que dependam do volume desbloqueado.",
      "No Ambiente de Recuperação, comece pelo Reparo de Inicialização. Se o erro começou logo após uma atualização, Desinstalar Atualizações ou Restauração do Sistema são opções mais direcionadas.",
      "Se a unidade some, faz ruído, responde muito devagar ou já emitia alerta de saúde, interrompa os testes: preservar ou clonar os dados vem antes do reparo lógico.",
    ],
    naoFaca: [
      "Não desative permanentemente o Secure Boot nem a verificação de assinatura para “fazer iniciar”. A opção temporária do Windows serve para diagnóstico, não para manter um driver não confiável.",
      "Não copie comandos de BCDBoot, BCDedit, DiskPart ou Bootrec assumindo que o Windows é C:. No WinRE, as letras podem mudar e o alvo errado pode sobrescrever a partição de boot.",
      "Não use DiskPart clean, format, testsigning ou ferramentas de driver de origem desconhecida. Esses atalhos removem evidência, reduzem a segurança ou apagam a estrutura necessária para recuperar dados.",
      "Não rode uma varredura pesada como CHKDSK /r em unidade com sinais de falha antes de copiar ou clonar os dados; a leitura intensiva pode piorar uma mídia instável.",
      "Não reinstale o Windows antes de conferir backup, chave do BitLocker e saúde da unidade. Reinstalação não corrige defeito físico e pode sobrescrever arquivos recuperáveis.",
    ],
    modalidades: [
      {
        titulo: "Orientação guiada no Ambiente de Recuperação",
        desc: "Quando o WinRE abre e a unidade não mostra sinais de falha, a pessoa pode ser orientada a registrar o erro, conferir BitLocker e usar as opções oficiais na ordem segura. Acesso remoto só é possível se algum modo do Windows iniciar.",
      },
      {
        titulo: "Diagnóstico presencial de boot",
        desc: "Indicado quando o sistema não abre, o arquivo citado precisa ser identificado ou é necessário conferir firmware, partições, BCD, memória e estado da unidade sem aplicar comandos genéricos.",
      },
      {
        titulo: "Bancada com prioridade para os dados",
        desc: "Se a unidade está lenta, desaparece ou registra falhas, ela é avaliada separadamente e, quando tecnicamente viável, clonada antes do reparo. Não há promessa de recuperação antes da leitura do dispositivo.",
      },
    ],
    faq: [
      {
        q: "O erro 0xc0000428 apaga meus arquivos?",
        a: "Não por si só. O código informa uma falha de validação na inicialização, não uma exclusão de dados. Os arquivos podem continuar no volume, mas a condição do SSD ou HD e o BitLocker precisam ser verificados antes de afirmar que estão acessíveis.",
      },
      {
        q: "Devo apertar F1 e entrar no Ambiente de Recuperação?",
        a: "Sim, se a tela oferece essa opção e não há sinal de falha física. No WinRE, comece por Reparo de Inicialização. Antes de desinstalar atualizações, restaurar ou usar comandos, confirme que você tem a chave do BitLocker caso o volume esteja protegido.",
      },
      {
        q: "É seguro desativar a imposição de assinatura de driver?",
        a: "A opção temporária nas Configurações de Inicialização vale apenas para uma sessão e pode ajudar a confirmar que um driver bloqueia o boot. Ela não corrige a causa. Desativar a proteção permanentemente ou manter driver sem origem confiável reduz a segurança.",
      },
      {
        q: "Como diferenciar arquivo de boot corrompido de SSD com defeito?",
        a: "O código não faz essa separação sozinho. Reconhecimento estável no firmware, tempo de leitura, indicadores SMART, erros de entrada e saída e repetição em outros arquivos ajudam a avaliar a unidade; logs e a resposta ao Reparo de Inicialização avaliam a camada do Windows.",
      },
      {
        q: "Por que a recuperação pede a chave do BitLocker?",
        a: "O BitLocker cifra o volume para impedir leitura sem autorização. Algumas ferramentas do WinRE precisam desbloqueá-lo para acessar arquivos ou reparar o sistema. A chave pode estar na conta Microsoft, em conta corporativa, impressa ou salva pela pessoa que ativou a proteção.",
      },
    ],
    relacionados: [
      { to: "/servicos/formatacao", titulo: "Formatação e instalação de sistemas", desc: "Quando reinstalar é mesmo o caminho — e como os dados são preservados." },
      { to: "/problemas/tela-azul", titulo: "Tela azul no Windows", desc: "Quando o erro aparece com o sistema já carregado." },
      { to: "/problemas/computador-lento", titulo: "Computador lento", desc: "Partida demorada que ainda conclui pede outra investigação." },
      { to: "/ferramentas/roteiro-falha-de-inicializacao", titulo: "Roteiro de falha de inicialização (ferramenta)", desc: "Checklist gratuito para anotar em que ponto a partida para antes de chamar o técnico." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
    evidencia: {
      src: "/casos-reais/windows-erro-0xc0000428.jpg",
      alt: "Tela de Recuperação do Windows informando falha de assinatura digital e código 0xc0000428",
      width: 1152,
      height: 1536,
      caption: "Exemplo real do erro 0xc0000428: o Windows chega ao Ambiente de Recuperação, mas bloqueia uma imagem cuja assinatura ou hash não pôde ser validado.",
      creditText: "Registro técnico fornecido para análise; metadados removidos antes da publicação.",
    },
    schema: {
      datePublished: "2026-08-13",
      dateModified: "2026-08-31",
      keywords: [
        "Windows não inicia",
        "erro 0xc0000428",
        "STATUS_INVALID_IMAGE_HASH",
        "assinatura digital do Windows",
        "Ambiente de Recuperação do Windows",
        "Reparo de Inicialização",
        "BitLocker",
        "Secure Boot",
        "BCD",
      ],
      about: [
        {
          "@type": "SoftwareApplication",
          name: "Microsoft Windows",
          applicationCategory: "OperatingSystem",
          operatingSystem: "Windows",
          sameAs: "https://www.microsoft.com/windows",
        },
        {
          "@type": "DefinedTerm",
          name: "STATUS_INVALID_IMAGE_HASH",
          termCode: "0xC0000428",
          // Aliases reais do mesmo código, como aparecem na tela, em logs e nas
          // buscas dos visitantes — ancoram a página para todas as variações.
          alternateName: [
            "0xc0000428",
            "0xC0000428",
            "c0000428",
            "erro 0xc0000428",
            "código de erro 0xc0000428",
            "0x0000428",
          ],
          description: "Status do Windows para uma imagem cujo hash não foi encontrado nos catálogos do sistema.",
          inDefinedTermSet: "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-erref/596a1078-e883-4972-9bbc-49e60bebca55",
        },
      ],
      mentions: [
        {
          "@type": "SoftwareApplication",
          name: "Windows Recovery Environment",
          applicationCategory: "SystemApplication",
          operatingSystem: "Windows",
          sameAs: "https://support.microsoft.com/en-us/windows/experience/backup-recovery/windows-recovery-environment",
        },
        { "@type": "Thing", name: "Startup Repair", sameAs: "https://support.microsoft.com/en-us/windows/experience/startup-boot/startup-repair" },
        { "@type": "Thing", name: "BitLocker", sameAs: "https://support.microsoft.com/en-us/windows/security/encryption/bitlocker-overview" },
        { "@type": "Thing", name: "Secure Boot", sameAs: "https://support.microsoft.com/en-us/windows/security/devicesecurity/windows-11-and-secure-boot" },
        { "@type": "Thing", name: "Boot Configuration Data", sameAs: "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/bcdboot-command-line-options-techref-di" },
      ],
    },
  },
  {
    slug: "computador-esquentando",
    path: "/problemas/computador-esquentando",
    titulo: "Computador ou notebook esquentando demais",
    metaTitle: "PC esquentando muito: causas e o que fazer | O Técnico",
    metaDescription:
      "Computador ou PC esquentando muito? Veja como separar aquecimento normal, ventilação obstruída, poeira e falha de refrigeração antes de trocar peças.",
    resumo:
      "Computador quente não significa, sozinho, defeito. A temperatura varia conforme processador, projeto do equipamento, ambiente e carga. O sinal mais útil é a combinação entre calor, ruído de ventoinha, perda de desempenho, travamento ou desligamento. O diagnóstico correto compara o comportamento com a especificação do fabricante e procura evidência de throttling, fluxo de ar ruim ou carga anormal antes de indicar limpeza ou troca de peça.",
    waMessage:
      "Olá! Vim da página sobre computador esquentando. Meu equipamento está muito quente e quero avaliação térmica.",
    ponteEditorial: {
      antes: "Se você quer medir antes de abrir o equipamento, siga o guia de ",
      to: "/blog/como-monitorar-temperatura-do-computador",
      anchor: "como monitorar temperatura e reconhecer throttling",
      depois: ".",
    },
    sintomas: [
      {
        titulo: "Ventoinha acelerada o tempo todo",
        desc: "Ruído constante mesmo com a máquina parada indica que o sistema de arrefecimento está trabalhando no limite para dar conta do calor gerado.",
      },
      {
        titulo: "Cai o desempenho depois de alguns minutos",
        desc: "Começa bem e piora sob carga pode indicar redução automática de frequência por limite térmico ou de potência. Confirme com telemetria e com a especificação do processador, porque queda de clock também pode ter outras causas.",
      },
      {
        titulo: "Base do notebook quente demais para apoiar",
        desc: "Quando a carcaça queima ao toque na região da saída de ar, a troca térmica está acontecendo pela estrutura, e não pelo caminho projetado.",
      },
      {
        titulo: "Trava em jogo, edição ou videochamada longa",
        desc: "Congelamento só nas tarefas pesadas aponta o componente que aquece primeiro: processador, placa de vídeo ou controlador do disco de estado sólido.",
      },
      {
        titulo: "Ar saindo morno e fraco",
        desc: "Fluxo fraco com o cooler girando alto significa caminho obstruído — o ar entra, mas não atravessa o radiador entupido.",
      },
    ],
    causas: [
      {
        titulo: "Radiador saturado de poeira e fiapo",
        desc: "Em notebook, uma manta de fiapo se forma entre a ventoinha e as aletas. É a causa mais comum e não aparece em nenhuma inspeção externa.",
      },
      {
        titulo: "Interface térmica ou dissipador com contato inadequado",
        desc: "Pasta térmica degradada, aplicação inadequada, pressão irregular ou dissipador mal assentado podem elevar a resistência térmica. A hipótese precisa ser confirmada junto com limpeza, montagem e comportamento sob carga — não pela idade do equipamento isoladamente.",
      },
      {
        titulo: "Ventoinha com rolamento gasto",
        desc: "Girar não basta: quando a rotação real fica abaixo da nominal, o ar não vence a resistência do radiador. O teste é comparar rotação e temperatura sob carga.",
      },
      {
        titulo: "Ambiente e apoio errados",
        desc: "Notebook sobre cama, sofá ou almofada tem a entrada de ar tapada. Desktop encostado na parede ou dentro de nicho fechado recircula o próprio ar quente.",
      },
      {
        titulo: "Fluxo de ar mal planejado no gabinete",
        desc: "Ventoinhas soprando uma contra a outra, cabo atravessando o caminho do ar e filtro entupido derrubam a troca térmica de um desktop inteiro.",
      },
      {
        titulo: "Processo em segundo plano consumindo tudo",
        desc: "Programa travado, atualização em andamento ou mineração indesejada mantêm carga alta sem uso aparente — nesse caso o calor é consequência, não causa.",
      },
    ],
    antesDeChamar: [
      "Observe se o calor aparece em repouso ou apenas sob carga: são diagnósticos diferentes.",
      "Confira a saída de ar com a máquina ligada. Fluxo fraco com barulho alto praticamente confirma obstrução.",
      "Verifique no gerenciador de tarefas se algum processo mantém uso alto sem você estar usando nada.",
      "Apoie o notebook em superfície rígida e plana por um dia e compare — se melhorar bastante, parte do problema é apoio.",
      "Registre quando foi a última limpeza e em que ambiente o equipamento trabalha. Poeira, pelos, fumaça, obra e uso intenso mudam muito o intervalo; não existe periodicidade universal que sirva para todo computador.",
    ],
    naoFaca: [
      "Não aplique jato de ar de forma que a ventoinha dispare em rotação livre. Em limpeza interna, imobilize as pás e siga o procedimento do fabricante para não forçar rolamento, conector ou circuito.",
      "Não use aspirador comum encostado na placa — a eletricidade estática gerada é risco real para componentes.",
      "Não empilhe pasta térmica achando que mais quantidade resfria mais; excesso atrapalha o contato e piora a condução.",
      "Não deixe o equipamento rodando em ciclo de travamento por calor: cada parada abrupta pode corromper o arquivo aberto.",
    ],
    modalidades: [
      {
        titulo: "Avaliação remota do comportamento térmico",
        desc: "Leitura de temperatura sob carga, rotação da ventoinha e processos em segundo plano são verificados por acesso remoto. Já separa causa de software de causa física.",
      },
      {
        titulo: "Limpeza técnica em bancada",
        desc: "Desmontagem, remoção do radiador, limpeza das aletas, teste da ventoinha e substituição da pasta térmica, com medição antes e depois para comprovar o ganho.",
      },
      {
        titulo: "Revisão de fluxo de ar no endereço",
        desc: "Em desktop, reorganizar ventoinhas, liberar filtro e reposicionar o gabinete costuma resolver sem levar o equipamento embora.",
      },
    ],
    faq: [
      {
        q: "Qual temperatura é considerada alta?",
        a: "Não existe um número universal. O limite depende do processador e do projeto térmico do equipamento. Compare a leitura com a especificação do fabricante e observe se há throttling, perda sustentada de desempenho ou desligamento de proteção. Temperatura alta durante carga pesada, isoladamente, não prova defeito.",
      },
      {
        q: "Base refrigeradora resolve?",
        a: "Ajuda em uso pesado e em ambiente quente, principalmente por levantar o notebook e liberar a entrada de ar. Não substitui limpeza interna: se o radiador está entupido, o ar frio de fora não chega a lugar nenhum.",
      },
      {
        q: "De quanto em quanto tempo fazer limpeza interna?",
        a: "Use condição, não calendário fixo. Fluxo de ar menor, ventoinha mais ruidosa, poeira visível nas entradas e aumento persistente de temperatura são sinais para inspecionar. Ambiente com pelos, fumaça, obra ou muita poeira costuma exigir revisão mais frequente.",
      },
      {
        q: "Trocar só a pasta térmica adianta?",
        a: "Pode ajudar quando a interface térmica está realmente comprometida, mas não corrige radiador obstruído, ventoinha defeituosa, dissipador mal assentado ou carga anormal de software. O ganho deve ser verificado comparando a mesma carga antes e depois.",
      },
      {
        q: "O calor pode ter estragado alguma peça?",
        a: "Exposição prolongada acelera o desgaste de bateria, capacitores e do próprio disco. Verificamos a saúde da unidade e da bateria junto da limpeza e informamos o que encontramos, sem transformar isso em venda automática de peça.",
      },
    ],
    relacionados: [
      { to: "/servicos/manutencao-preventiva-empresas", titulo: "Manutenção preventiva para empresas", desc: "Quando várias estações precisam de revisão planejada, inventário, janelas e relatório reduzem intervenções por palpite." },
      { to: "/servicos/manutencao-de-computador", titulo: "Manutenção de computadores", desc: "Limpeza técnica, troca de pasta térmica e medição antes e depois." },
      { to: "/problemas/computador-desliga-sozinho", titulo: "Computador desliga sozinho", desc: "Quando o calor evolui para desligamento por proteção." },
      { to: "/problemas/computador-lento", titulo: "Computador lento", desc: "Lentidão que não melhora depois da limpeza tem outra origem." },
      { to: "/glossario/thermal-throttling", titulo: "O que é thermal throttling (glossário)", desc: "A proteção que reduz o desempenho quando a temperatura sobe — e por que limpeza resolve." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
  },
  {
    slug: "impressora-nao-imprime",
    path: "/problemas/impressora-nao-imprime",
    titulo: "Impressora não imprime mesmo aparecendo conectada",
    metaTitle: "Impressora não quer imprimir? Causas e o que checar | O Técnico",
    metaDescription:
      "Minha impressora não imprime: documento parado na fila, offline ou página em branco? Veja o que separa rede, driver e cabeça de impressão antes de chamar técnico.",
    resumo:
      "Impressora que não imprime pode ter falha no mecanismo, nos consumíveis, na fila, no driver, na porta ou na comunicação. Um autoteste pelo painel, quando disponível, ajuda a separar essas hipóteses, mas não comprova todo o funcionamento nem descarta falhas intermitentes.",
    waMessage:
      "Olá! Vim da página sobre impressora que não imprime. Quero ajuda para colocar minha impressora para funcionar.",
    ponteEditorial: {
      antes: "Se o objetivo é entender antes o próprio aparelho — quais falhas são típicas de jato de tinta, laser e multifuncional de rede —, reunimos isso em ",
      to: "/equipamentos/impressora",
      anchor: "problemas mais frequentes em impressoras",
      depois: ".",
    },
    sintomas: [
      {
        titulo: "O documento entra na fila e não sai",
        desc: "A fila aceita o trabalho e ele fica parado com status de erro ou impressão pendente. Isso sugere investigar o serviço de spool, o trabalho preso, a porta e a comunicação; o estado da fila não exclui defeito no equipamento.",
      },
      {
        titulo: "Aparece como offline mesmo ligada",
        desc: "Pode ocorrer por mudança de endereço, porta incorreta, fila em modo offline, perda de conexão, suspensão ou falha de comunicação. Compare o endereço e a conectividade antes de alterar a configuração.",
      },
      {
        titulo: "Sai página em branco ou borrada",
        desc: "Verifique o consumível, o mecanismo e as configurações de impressão; uma página interna em branco ou borrada reforça hipóteses físicas, sem identificar automaticamente a peça.",
      },
      {
        titulo: "Imprime de um computador e do outro não",
        desc: "Quando um aparelho imprime, aquela combinação funcionou naquele momento. Investigue driver, fila, porta, permissões, firewall e rede da estação afetada, sem descartar falha intermitente da impressora.",
      },
      {
        titulo: "Parou depois de atualização do Windows",
        desc: "Atualizações trocam ou bloqueiam drivers antigos, especialmente em impressoras compartilhadas. O sintoma aparece de um dia para o outro sem que ninguém tenha mexido no equipamento.",
      },
    ],
    causas: [
      {
        titulo: "Fila e serviço de impressão travados",
        desc: "Um trabalho corrompido segura todos os seguintes. Limpar a fila e reiniciar o serviço pode restabelecer a impressão se a causa estiver ali; confirme enviando uma tarefa de teste.",
      },
      {
        titulo: "Endereço de rede instável",
        desc: "Uma impressora com endereço dinâmico pode mudar de IP. Reserva DHCP ou endereço configurado de forma compatível pode ajudar se a mudança for a causa confirmada; antes, verifique fila, porta, conexão e possíveis conflitos de endereço.",
      },
      {
        titulo: "Driver errado, duplicado ou genérico",
        desc: "Filas duplicadas, driver incompatível ou porta apontando para outro dispositivo são hipóteses a conferir na estação afetada.",
      },
      {
        titulo: "Rede segmentada",
        desc: "Redes de visitantes ou segmentos separados podem impedir a comunicação. Confirme a política da rede e solicite autorização do responsável antes de alterar permissões ou segmentação.",
      },
      {
        titulo: "Consumível e mecânica",
        desc: "Cabeça entupida por meses sem uso, toner ressecado, rolete de tração gasto e sensor de papel sujo. São causas físicas, verificadas quando o teste interno da própria impressora também falha.",
      },
    ],
    antesDeChamar: [
      "Imprima a página de teste pelo painel da própria impressora, se o modelo permitir. Se ela sair, o mecanismo funcionou naquele teste; ainda podem existir falhas intermitentes, de conexão, driver, fila ou porta. Compare com uma impressão da estação afetada.",
      "Cancele todos os documentos da fila e envie um único arquivo simples, de uma página, para ver se ele sai.",
      "Confira no painel qual rede a impressora está usando e se é a mesma do computador — inclusive quando há duas redes Wi-Fi na casa.",
      "Após encerrar trabalhos e desligar conforme o manual, reiniciar a impressora pode eliminar travamentos temporários de comunicação; se o sintoma voltar, investigue a causa.",
      "Veja se o problema começou junto com alguma mudança: troca de roteador, atualização, computador novo ou cartucho recém-substituído.",
    ],
    naoFaca: [
      "Não instale vários drivers da mesma impressora tentando adivinhar qual funciona — o conflito costuma piorar o quadro.",
      "Não lave cabeça de impressão em água corrente nem force limpeza com objetos: o dano vira definitivo e sai mais caro que a peça.",
      "Não desmonte o conjunto de tração para tirar papel preso puxando ao contrário do sentido de saída; isso arrasta engrenagens.",
      "Não desinstale a impressora do sistema no meio de um trabalho preso na fila — o resíduo continua lá e o novo cadastro nasce com erro.",
    ],
    modalidades: [
      {
        titulo: "Suporte remoto",
        desc: "A avaliação de fila, driver, porta e compartilhamento pode começar remotamente quando houver conexão utilizável, acesso autorizado e ausência de sinal de risco físico.",
      },
      {
        titulo: "Atendimento no endereço",
        desc: "Indicado quando a impressora é de rede e o problema envolve cabeamento, reserva de endereço no roteador, várias estações imprimindo no mesmo equipamento ou teste físico do papel e dos consumíveis.",
      },
      {
        titulo: "Avaliação em bancada",
        desc: "Falha no teste interno, ruído de engrenagem ou atolamento recorrente pode exigir bancada. O diagnóstico antecede a abertura e o orçamento de reparo; compare peça, consumível e condição do equipamento com o custo de substituição.",
      },
    ],
    faq: [
      {
        q: "A impressora aparece offline mesmo ligada. O que é?",
        a: "Offline é um estado de comunicação, não um diagnóstico. Confira a rede, a fila, a porta, o driver e o endereço da impressora. Uma reserva de IP pode ajudar quando a mudança de endereço for a causa confirmada; não resolve falhas de mecanismo, driver ou conexão. Valide com uma impressão da estação afetada.",
      },
      {
        q: "Vale a pena consertar impressora antiga?",
        a: "Depende do diagnóstico, da disponibilidade e compatibilidade da peça, do custo de consumíveis, da condição do equipamento e do custo de substituição. Compare essas alternativas antes de autorizar o reparo.",
      },
      {
        q: "Reinstalar o driver resolve?",
        a: "Pode resolver quando a causa é driver incompatível, corrompido ou duplicado. Não corrige automaticamente porta, endereço de rede, consumível ou defeito físico. Confirme com uma tarefa real após a intervenção.",
      },
      {
        q: "Dá para imprimir do celular também?",
        a: "Depende do modelo, do suporte à impressão móvel e da rede utilizada. Configuração adicional pode ser incluída no escopo autorizado; confirme compatibilidade e orçamento antes de ampliar o serviço.",
      },
      {
        q: "Vocês atendem impressora de escritório com várias estações?",
        a: "A avaliação pode envolver rede, fila, porta, compartilhamento e permissões. Informe modelo, estações afetadas e impacto na operação; confirme modalidade e orçamento. A conclusão deve incluir teste nas estações afetadas, registro de pendências e aceite do responsável.",
      },
    ],
    relacionados: [
      { to: "/servicos/redes-e-wifi", titulo: "Redes e Wi-Fi", desc: "Impressora em rede depende de endereçamento estável e faixa correta." },
      { to: "/problemas/wifi-instavel", titulo: "Wi-Fi instável", desc: "Quando o equipamento some da rede junto com outras quedas." },
      { to: "/servicos/suporte-tecnico-empresarial", titulo: "Suporte para empresas", desc: "Escritório com várias estações imprimindo no mesmo equipamento." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
  },
  {
    slug: "teclado-notebook-nao-funciona",
    path: "/problemas/teclado-notebook-nao-funciona",
    titulo: "Teclado do notebook não funciona ou falha algumas teclas",
    metaTitle: "Teclado do notebook não funciona? Causas e testes | O Técnico",
    metaDescription:
      "Por que o teclado do notebook não funciona? Veja testes seguros para separar Windows, layout, cabo flat, líquido e defeito físico antes de trocar a peça.",
    resumo:
      "Quando o teclado do notebook não funciona, o padrão da falha ajuda a reduzir as hipóteses, mas nenhum teste isolado fecha o diagnóstico. Um teclado USB externo, a tela de firmware/recuperação e a comparação entre teclas específicas e o teclado inteiro ajudam a separar software, configuração, cabo flat, oxidação e defeito da própria peça sem comprar teclado por tentativa.",
    waMessage:
      "Olá! Vim da página sobre teclado de notebook com defeito. Preciso de avaliação do meu teclado.",
    sintomas: [
      {
        titulo: "Algumas teclas pararam, o resto funciona",
        desc: "Falha localizada favorece hipótese de desgaste, sujeira, membrana ou trilha, mas remapeamento, layout, filtro de teclado e aplicativos também podem afetar teclas específicas. Compare o comportamento fora do aplicativo e, quando possível, antes do Windows carregar.",
      },
      {
        titulo: "Teclado inteiro sem resposta",
        desc: "Quando nada responde, verifique primeiro se o problema também existe fora do Windows e se um teclado externo funciona. Cabo flat, alimentação, firmware, driver e a própria matriz do teclado continuam como hipóteses; o touchpad não é prova definitiva porque pode usar outro caminho de conexão.",
      },
      {
        titulo: "Tecla repetindo ou digitando sozinha",
        desc: "Repetição indica contato preso — resíduo sob a tecla, borracha deformada ou trilha em curto. Em teclado que recebeu líquido, esse é o sintoma clássico dias depois do acidente.",
      },
      {
        titulo: "Digita número no lugar de letra",
        desc: "Em teclados sem bloco numérico separado, o teclado numérico embutido pode estar ativo. É configuração, resolvida em segundos, e não defeito.",
      },
      {
        titulo: "Falha só depois de um tempo ligado",
        desc: "Falha que aparece apenas depois de aquecer merece correlação com temperatura e tempo de uso. Mau contato é uma hipótese, mas o padrão também pode vir de software, energia ou outro componente; não conclua solda fria sem inspeção e medição.",
      },
    ],
    causas: [
      {
        titulo: "Líquido, mesmo antigo",
        desc: "Café, refrigerante e água com açúcar deixam resíduo condutor que corrói trilhas semanas depois. É por isso que o teclado às vezes falha bem depois do derramamento.",
      },
      {
        titulo: "Cabo flat solto ou oxidado",
        desc: "Notebook aberto para limpeza, transporte constante ou trava do conector quebrada soltam o flat. Reassentar o cabo resolve sem troca de peça em parte dos casos.",
      },
      {
        titulo: "Desgaste natural da membrana",
        desc: "Teclado é peça de consumo. Em uso intenso, as teclas mais usadas perdem contato antes das demais — daí a falha começar sempre pelas mesmas letras.",
      },
      {
        titulo: "Driver ou atualização",
        desc: "Filtro de teclado, driver de atalho do fabricante e atualização recente podem desativar teclas de função ou o layout inteiro. Nesse caso o teclado volta a funcionar em ambiente de recuperação.",
      },
      {
        titulo: "Dano na placa",
        desc: "Quando o conector do teclado ou a linha de alimentação dele sofreu oxidação, trocar o teclado não resolve. Essa diferença só aparece com o equipamento aberto e medido.",
      },
    ],
    antesDeChamar: [
      "Ligue um teclado USB externo. Se ele funcionar normalmente, o caminho do teclado interno fica mais suspeito, mas isso não elimina configuração, firmware ou driver específico do equipamento.",
      "Quando o equipamento permitir, teste teclas na UEFI/BIOS ou no ambiente de recuperação. Funcionando fora do Windows, a investigação deve priorizar sistema, driver, layout e utilitários antes de trocar a peça.",
      "Teste a tecla suspeita em um editor de texto simples, sem jogo ou programa que reconfigure atalhos.",
      "Confira se o teclado numérico embutido está ativo quando letras viram números.",
      "Anote se houve líquido, queda ou abertura do equipamento nos últimos meses — muda completamente o roteiro do diagnóstico.",
    ],
    naoFaca: [
      "Não continue usando o notebook logo após derramar líquido: desligue, desconecte a fonte e não tente secar com secador quente.",
      "Não arranque as teclas para limpar sem saber o encaixe: o clipe plástico embaixo quebra com facilidade e não é vendido separadamente.",
      "Não pingue álcool ou produto de limpeza direto no teclado com a máquina montada — o líquido escorre para a placa.",
      "Não compre teclado pela aparência do modelo: layout, cor do conector e número de vias mudam entre versões do mesmo notebook.",
    ],
    modalidades: [
      {
        titulo: "Suporte remoto",
        desc: "Quando o teclado externo funciona e o interno não, a checagem de driver, filtro e configuração de layout é feita remotamente antes de qualquer indicação de peça.",
      },
      {
        titulo: "Avaliação em bancada",
        desc: "Reassentar o flat, medir a linha de alimentação do teclado, limpar oxidação e testar a peça exigem o equipamento aberto. A avaliação informa se é teclado, cabo ou placa antes de comprar qualquer coisa.",
      },
      {
        titulo: "Troca da peça",
        desc: "Confirmada a falha do teclado, a peça é identificada pelo código do próprio equipamento. Peça e mão de obra são apresentadas separadamente e nada é comprado sem sua aprovação.",
      },
    ],
    faq: [
      {
        q: "Dá para trocar só uma tecla?",
        a: "Quando o problema é o clipe ou a borracha, sim — em vários modelos a tecla avulsa existe. Se a trilha da membrana rompeu, a substituição é do teclado inteiro, porque a falha está na camada interna.",
      },
      {
        q: "Meu teclado parou depois de café. Ainda tem jeito?",
        a: "Depende de quanto tempo o resíduo ficou lá. Quanto antes o equipamento for aberto e limpo, maior a chance de salvar o teclado e, principalmente, de evitar que a corrosão alcance a placa.",
      },
      {
        q: "Posso usar teclado externo em vez de trocar?",
        a: "Pode, e é uma solução legítima para quem usa o notebook parado na mesa. Só não resolve se a causa for oxidação avançando na placa — nesse caso o problema continua evoluindo por baixo.",
      },
      {
        q: "Quanto tempo leva a troca?",
        a: "Com a peça em mãos, costuma ser um serviço de bancada rápido. O prazo real depende da disponibilidade do teclado para aquele modelo, informada na avaliação.",
      },
      {
        q: "Teclado que digita sozinho pode ser vírus?",
        a: "Repetição consistente de uma tecla costuma apontar primeiro para contato físico, sujeira, líquido ou configuração, mas não trate isso como prova. Teste outro teclado, outro aplicativo e o ambiente de recuperação; se houver outros sinais de acesso indevido, investigue segurança separadamente.",
      },
    ],
    relacionados: [
      { to: "/problemas/notebook-molhado", titulo: "Notebook molhado", desc: "Quando o líquido foi recente e o risco vai além do teclado." },
      { to: "/servicos/manutencao-de-notebook", titulo: "Manutenção de notebook", desc: "Escopo de bancada, limpeza técnica e troca de peças." },
      { to: "/problemas/notebook-nao-carrega", titulo: "Notebook não carrega", desc: "Outra falha comum ligada a conector e placa." },
      { to: "/problemas", titulo: "Outros sintomas", desc: "Volte ao hub e escolha o problema mais parecido com o seu." },
    ],
  },
];


export const clusterProblema = (slug: string) =>
  CLUSTER_PROBLEMAS.find((p) => p.slug === slug);
