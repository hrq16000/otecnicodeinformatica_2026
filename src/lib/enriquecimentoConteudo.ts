/**
 * Micro-Rodada Enriquecimento 1 — conteúdo autoral adicional para páginas
 * EXISTENTES que estavam superficiais.
 *
 * Regras desta rodada:
 *  - nenhuma URL nova, nenhuma mudança de intenção, canonical, robots ou index;
 *  - nada aqui é template: cada página tem títulos, tabela e blocos próprios;
 *  - páginas em coorte de observação (Local 2, Discovery 1, National 9B) ficam
 *    intocadas e NÃO aparecem neste mapa.
 */
import type { EnriquecimentoConteudo } from "./enriquecimento";

export const ENRIQUECIMENTO_1: Record<string, EnriquecimentoConteudo> = {
  /* ------------------------------------------------------------------ */
  /* PROBLEMA — arquivos apagados                                        */
  /* ------------------------------------------------------------------ */
  "/problemas/arquivos-apagados": {
    respostaRapida:
      "Arquivo apagado normalmente continua gravado no disco até que outro dado ocupe o mesmo espaço. Por isso o que mais define a chance de recuperação não é o programa usado, e sim quanto o equipamento foi usado depois da perda. Se os arquivos são importantes, o passo certo é parar de gravar naquela unidade — inclusive parar de instalar o programa de recuperação nela.",
    tabelaDiagnostica: {
      titulo: "Como a situação muda o caminho da recuperação",
      linhas: [
        {
          sintoma: "Apagou por engano e percebeu na hora",
          causa: "Exclusão lógica: a tabela de arquivos foi atualizada, o conteúdo continua no disco",
          verificar: "Lixeira, histórico de versões do Windows, pasta de sincronização em nuvem e backup existente antes de qualquer varredura",
        },
        {
          sintoma: "Sumiu depois de formatar ou reinstalar o sistema",
          causa: "Partição recriada; parte dos dados pode ter sido sobrescrita pelo próprio sistema novo",
          verificar: "Se o equipamento continuou em uso após a formatação — cada hora de uso reduz o que é recuperável",
        },
        {
          sintoma: "Pen drive ou cartão pede formatação ao conectar",
          causa: "Estrutura de arquivos corrompida, não perda de conteúdo",
          verificar: "Não aceitar a formatação sugerida; testar em outra porta e outro computador antes de qualquer ação",
        },
        {
          sintoma: "Disco lento, travando ou com barulho antes do sumiço",
          causa: "Falha física em curso — setores defeituosos ou mecânica comprometida",
          verificar: "Desligar o equipamento; leitura de SMART (autodiagnóstico do disco) só em bancada, com a unidade em modo leitura",
        },
        {
          sintoma: "Arquivos renomeados com extensão estranha e bilhete de resgate",
          causa: "Ransomware: os arquivos não foram apagados, foram cifrados",
          verificar: "Isolar o equipamento da rede antes de qualquer outra coisa e preservar as cópias cifradas",
        },
      ],
    },
    blocos: [
      {
        id: "quando-escalar-recuperacao",
        titulo: "Quando parar a tentativa caseira e escalar a recuperação",
        intro: "O valor dos dados, o comportamento da unidade e a existência de backup definem o nível de intervenção aceitável.",
        itens: [
          { titulo: "Tentativa doméstica aceitável", desc: "Unidade reconhecida, sem ruídos ou erros crescentes, exclusão recente e dados não críticos. Ainda assim, use outro destino e evite instalar ferramentas na origem." },
          { titulo: "Imagem antes de explorar", desc: "Erros de leitura, travamentos, setores instáveis ou unidade que desaparece indicam que a prioridade é copiar o estado possível antes de varrer pastas." },
          { titulo: "Laboratório especializado", desc: "Clique mecânico, motor que não gira, conector danificado ou mídia que não é reconhecida exigem ferramentas e ambiente próprios; insistência pode reduzir a recuperação." },
          { titulo: "Dados protegidos", desc: "BitLocker, senha de dispositivo ou criptografia de aplicativo podem tornar a chave indispensável. Não prometa recuperação sem confirmar credenciais e identificadores." },
          { titulo: "Critério de encerramento", desc: "Pare quando o arquivo essencial for restaurado e aberto, ou quando novas tentativas só aumentarem gravações e risco. Documente o que foi testado para não repetir dano." },
        ],
      },
      {
        id: "preservar-antes-de-recuperar",
        titulo: "Antes de tentar recuperar: preserve o que ainda pode ser salvo",
        intro: "Recuperação de dados começa reduzindo novas gravações. O tipo de unidade e o tempo desde a exclusão mudam completamente a estratégia.",
        itens: [
          { titulo: "Pare de usar a unidade afetada", desc: "Cada download, atualização ou arquivo temporário pode ocupar o espaço que ainda contém os dados apagados. Salve ferramentas em outra unidade." },
          { titulo: "HD e SSD não respondem do mesmo modo", desc: "Em HD, dados apagados podem permanecer legíveis até serem sobrescritos. Em SSD, TRIM e coleta de lixo podem tornar a recuperação muito mais limitada; não prometa resultado antes da avaliação." },
          { titulo: "Não instale o recuperador no mesmo disco", desc: "Instalar, executar e salvar o resultado na unidade afetada mistura novas gravações com os dados procurados. Use outro volume e destino separado." },
          { titulo: "Falha física muda o procedimento", desc: "Clique, ruído, unidade que some ou erros de leitura pedem preservação e imagem técnica; insistir em varredura pode agravar o dano." },
          { titulo: "Verifique nuvem e lixeira antes", desc: "OneDrive, Google Drive, histórico de arquivos e lixeira podem oferecer uma restauração mais segura que ferramentas de varredura, desde que a versão correta seja confirmada." },
        ],
      },
      {
        id: "urgencia-dados",
        titulo: "Qual é a urgência real do seu caso",
        intro:
          "Nem toda perda de arquivo é emergência, e tratar tudo como emergência atrapalha a decisão. O critério aqui é técnico: existe risco de o dado desaparecer para sempre nas próximas horas de uso?",
        itens: [
          {
            titulo: "Alta — pare de usar agora",
            desc: "Disco com ruído, travamentos ao ler pastas, sumiço após queda ou pico de energia, ou suspeita de ransomware. Cada nova gravação pode sobrescrever exatamente o setor que ainda guarda o arquivo. Desligue pelo botão e não ligue de novo até a avaliação.",
          },
          {
            titulo: "Média — não formate, mas dá para organizar",
            desc: "Exclusão acidental em máquina saudável, com uso leve depois. A chance é boa se o equipamento não for usado para downloads, atualizações e instalação de programas enquanto isso.",
          },
          {
            titulo: "Baixa — provavelmente há cópia",
            desc: "Arquivos que ficam em conta de e-mail, drive corporativo ou pasta sincronizada. Antes de falar em recuperação, vale conferir histórico de versões e a lixeira do próprio serviço, que guarda exclusões por um período.",
          },
        ],
      },
      {
        id: "logico-x-fisico",
        titulo: "Perda lógica e falha física exigem trabalhos diferentes",
        itens: [
          {
            titulo: "Perda lógica",
            desc: "A unidade funciona, é reconhecida e responde. Aqui o trabalho é de leitura e reconstrução de estrutura, feito com a unidade em modo somente leitura para não alterar nada. É a situação com melhor prognóstico.",
          },
          {
            titulo: "Falha física",
            desc: "A unidade não é reconhecida, esquenta demais, faz barulho repetitivo ou trava a leitura. Software de recuperação não ajuda e ainda pode agravar, porque insiste em ler uma peça que está se degradando. O caminho passa por avaliação de hardware e, dependendo do caso, por serviço especializado com sala limpa — que não realizamos internamente e é informado com clareza no laudo.",
          },
          {
            titulo: "Como diferenciar sem abrir nada",
            desc: "Conecte a unidade e observe: se o sistema reconhece, mostra o tamanho correto e navega em pastas mesmo devagar, o quadro tende a ser lógico. Se some da lista, aparece com tamanho errado ou trava o computador ao conectar, trate como falha física e pare.",
          },
        ],
      },
      {
        id: "expectativa-recuperacao",
        titulo: "O que esperar do resultado",
        itens: [
          {
            titulo: "Recuperação não é garantia",
            desc: "Qualquer promessa de 100% antes de avaliar a unidade é comercial, não técnica. O que se pode dizer com honestidade é o quanto ainda é legível e quais tipos de arquivo estão íntegros.",
          },
          {
            titulo: "Nome e pasta podem se perder mesmo com o arquivo íntegro",
            desc: "Quando a tabela de arquivos foi destruída, o conteúdo volta, mas com nome genérico e sem a organização original. Fotos e documentos costumam voltar; a estrutura de pastas nem sempre.",
          },
          {
            titulo: "Recuperado é copiado para outra mídia",
            desc: "Nunca se grava o resultado na mesma unidade de origem. É preciso ter um destino disponível — HD externo ou pen drive com espaço suficiente — para receber o que for recuperado.",
          },
        ],
      },
    ],
    fontes: [
      {
        titulo: "Microsoft Support — Recuperação de arquivos do Windows",
        url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/windows-file-recovery",
        nota: "Orienta minimizar o uso da unidade e gravar o resultado em uma unidade diferente.",
      },
      {
        titulo: "Microsoft Support — Opções de recuperação no Windows",
        url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/recovery-options-in-windows",
        nota: "Apresenta a ordem de recuperação e os riscos de perda de dados.",
      },
    ],
  },


  "/problemas/wifi-instavel": {
    respostaRapida:
      "Wi-Fi que cai ou fica lento em parte do imóvel quase sempre é problema de cobertura ou de interferência, não de velocidade contratada. O teste que separa tudo é simples: se por cabo a conexão vai bem e sem fio não, o plano está entregando e a distribuição do sinal é que precisa ser corrigida.",
    tabelaDiagnostica: {
      titulo: "Sintoma, causa provável e o teste que confirma",
      linhas: [
        {
          sintoma: "Rápido perto do roteador, lento em um cômodo",
          causa: "Atenuação por parede, laje, espelho ou eletrodoméstico no caminho",
          verificar: "Medir a mesma velocidade nos dois pontos, com o mesmo aparelho e na mesma faixa de frequência",
        },
        {
          sintoma: "Conectado, mas nada abre",
          causa: "Falha entre roteador e provedor: DNS, IP não atribuído ou modem em modo incorreto",
          verificar: "Abrir um site pelo endereço IP e testar outro DNS; se o cabo também não navega, a falha é da entrada",
        },
        {
          sintoma: "Queda diária em horário parecido",
          causa: "Interferência de rede vizinha, reinício programado do roteador ou congestionamento do canal",
          verificar: "Anotar horários por três dias e comparar com o uso da vizinhança e com o horário de reinício do equipamento",
        },
        {
          sintoma: "Celular vai bem, notebook não",
          causa: "Adaptador antigo, driver desatualizado ou economia de energia desligando a placa de rede",
          verificar: "Testar o notebook por cabo e desativar a suspensão do adaptador de rede nas opções de energia",
        },
        {
          sintoma: "Piorou depois de instalar repetidor",
          causa: "Repetidor colocado onde o sinal já é fraco: repete sinal ruim e divide a banda",
          verificar: "Desligar o repetidor por um dia e comparar; se melhorar, o ponto de instalação está errado",
        },
      ],
    },
    blocos: [
      {
        id: "registro-minimo-wifi",
        titulo: "Registro mínimo para comparar um problema de Wi‑Fi",
        intro: "Anote os dados antes de trocar canal, resetar o roteador ou contratar outro plano. O histórico torna o defeito reproduzível.",
        itens: [
          { titulo: "Dispositivo e sistema", desc: "Registre modelo do celular ou notebook, versão do sistema, adaptador e se o teste foi feito por Wi‑Fi ou cabo." },
          { titulo: "Local e distância", desc: "Anote cômodo, número de paredes, distância aproximada e se portas ou móveis mudaram entre os testes." },
          { titulo: "Horário e duração", desc: "Informe quando começou, quanto dura a queda e se todos os dispositivos perdem conexão ao mesmo tempo." },
          { titulo: "Resultado separado", desc: "Registre acesso ao roteador, acesso a sites por nome e acesso por endereço IP. Isso ajuda a diferenciar rádio, DNS e link externo." },
          { titulo: "Mudança realizada", desc: "Anote cada alteração, valor anterior e resultado. Se piorar, reverta para o estado conhecido em vez de acumular mudanças." },
        ],
        fecho: {
          "antes": "Se a perda de conexão ocorre em momentos ou locais diferentes, organize os registros com o ",
          "to": "/ferramentas/roteiro-wifi-instavel",
          "anchor": "roteiro de observação da estabilidade do Wi-Fi",
          "depois": ".",
          "relacao": {
            "tipo": "ferramenta-auxilia-decisao",
            "condicao": "Instabilidade observada e condições de ocorrência ainda não separadas."
          }
        },
      },
      {
        id: "matriz-teste-wifi",
        titulo: "Matriz de teste em dez minutos para Wi‑Fi instável",
        intro: "Faça os testes na mesma posição e anote horário, dispositivo, conexão e resultado. Uma medição isolada não separa rádio, roteador e provedor.",
        itens: [
          { titulo: "Teste 1 — cabo no roteador", desc: "Conecte um computador por cabo e registre latência e estabilidade. Se o cabo também falhar, o problema não é apenas cobertura sem fio." },
          { titulo: "Teste 2 — perto do roteador", desc: "Repita o teste a poucos metros do equipamento. Melhora forte perto e queda no cômodo distante aponta para cobertura, obstáculos ou interferência." },
          { titulo: "Teste 3 — segundo dispositivo", desc: "Use outro celular ou notebook no mesmo ponto. Se apenas um aparelho falhar, investigue driver, economia de energia ou adaptador desse cliente." },
          { titulo: "Teste 4 — horário e padrão", desc: "Registre se a queda ocorre em horários fixos, após aquecimento ou com muitos dispositivos ativos. Padrão recorrente é evidência melhor que impressão de lentidão." },
          { titulo: "Teste 5 — só depois altere configuração", desc: "Mude um item por vez, anote o valor anterior e reverta se o resultado piorar. Reset de fábrica apaga a configuração e não identifica a causa." },
        ],
        fecho: {
          "antes": "Quando o teste perto do equipamento melhora a conexão, avalie ",
          "to": "/equipamentos/roteador",
          "anchor": "posição, cobertura e configuração do roteador",
          "depois": " antes de aumentar a velocidade contratada.",
          "relacao": {
            "tipo": "sintoma-exige-verificacao",
            "condicao": "Conexão mais estável perto do roteador do que no ponto afetado."
          }
        },
      },
      {
        id: "mapa-causa-wifi",
        titulo: "Wi-Fi instável: separe cobertura, interferência e internet",
        intro: "“Wi-Fi ruim” pode significar rádio local, roteador, cabo, DNS ou falha do provedor. Medir em pontos diferentes evita trocar equipamento sem evidência.",
        itens: [
          { titulo: "Só um cômodo apresenta queda", desc: "Compare sinal perto do roteador e no ponto afetado. Distância, paredes e interferência sugerem cobertura; não provam defeito do provedor." },
          { titulo: "Todos os dispositivos caem juntos", desc: "Observe se o roteador perde o link de internet ou apenas reinicia o rádio. Registre horário, LEDs e duração antes de alterar canais ou resetar." },
          { titulo: "Wi-Fi conecta, mas não navega", desc: "Teste o endereço do roteador e um destino externo separadamente. Assim você diferencia rede local, DNS e indisponibilidade do link." },
          { titulo: "Velocidade varia muito", desc: "Faça medições no mesmo dispositivo, local e horário. Resultado isolado de aplicativo não define a velocidade contratada nem a causa da instabilidade." },
          { titulo: "Repetidor não é correção universal", desc: "Ele pode ampliar cobertura, mas também repetir um sinal ruim e aumentar latência. Posicione-o onde ainda exista sinal estável, não no ponto sem conexão." },
        ],
        fecho: {
          antes: "Se o dispositivo permanece conectado e a comunicação por IP funciona, mas os nomes não resolvem, entenda ",
          to: "/glossario/dns",
          anchor: "como funciona a resolução de nomes por DNS",
          depois: " antes de alterar configurações; o teste sugere uma hipótese, não confirma a causa.",
          relacao: {
            tipo: "tecnologia-explica-funcionamento",
            condicao: "Conexão local preservada e falha de resolução de nomes observada.",
          },
        },
      },
      {
        id: "wifi-x-internet",
        titulo: "Wi-Fi lento não é a mesma coisa que internet lenta",
        intro:
          "Essa distinção resolve boa parte dos chamados antes mesmo da visita, porque muda quem precisa agir: você, o técnico ou o provedor.",
        itens: [
          {
            titulo: "Internet lenta",
            desc: "A queda aparece também com cabo ligado direto no modem, em qualquer aparelho e em qualquer cômodo. Aqui o assunto é com o provedor: link, atenuação óptica ou perfil de velocidade.",
          },
          {
            titulo: "Wi-Fi lento",
            desc: "Por cabo a velocidade é normal e sem fio não. O problema está na distribuição: posição do roteador, faixa usada, canal, quantidade de dispositivos ou obstáculos físicos.",
          },
          {
            titulo: "Aparelho lento",
            desc: "Só um dispositivo reclama enquanto os outros vão bem. Nesse caso a rede está saudável e a investigação vai para driver, adaptador ou processos consumindo banda naquele equipamento.",
          },
        ],
      },
      {
        id: "glossario-rede",
        titulo: "Três termos que aparecem em qualquer diagnóstico de rede",
        itens: [
          {
            titulo: "2,4 GHz e 5 GHz",
            desc: "Faixas de frequência do Wi-Fi. A de 2,4 GHz alcança mais longe e atravessa melhor paredes, mas é mais congestionada e mais lenta. A de 5 GHz é bem mais rápida e limpa, porém perde força com distância e obstáculo. Aparelho parado longe do roteador costuma trabalhar melhor em 2,4 GHz; notebook na mesma sala rende muito mais em 5 GHz.",
          },
          {
            titulo: "Canal",
            desc: "Subdivisão de cada faixa. Em prédio, dezenas de redes disputam os mesmos canais de 2,4 GHz e o resultado é lentidão com sinal cheio na tela. Redistribuir o canal costuma ser gratuito e resolver casos que pareciam exigir troca de plano.",
          },
          {
            titulo: "Mesh",
            desc: "Conjunto de pontos que se comportam como uma rede única, permitindo o aparelho trocar de ponto sem cair a conexão. É diferente de repetidor, que cria um salto extra. Mesh também depende de bom posicionamento e rende bem mais quando os pontos são ligados por cabo.",
          },
        ],
      },
    ],
  },


  "/problemas/windows-nao-inicia": {
    respostaRapida:
      "Na foto, o computador liga e chega ao Ambiente de Recuperação: portanto, o sintoma correto é “Windows não inicia”, não “PC não liga”. O código 0xc0000428 significa que o Windows não conseguiu validar o hash ou a assinatura de uma imagem carregada no boot; isso direciona a investigação para arquivo crítico, catálogo, driver, BCD/EFI e integridade da unidade, sem justificar formatação imediata.",
    tabelaDiagnostica: {
      titulo: "O que cada tela de inicialização realmente informa",
      colunas: { sintoma: "Mensagem ou estágio", causa: "O que já é possível concluir", verificar: "Próxima verificação segura", acao: "Quando interromper" },
      linhas: [
        {
          sintoma: "0xc0000428 — assinatura digital não pôde ser verificada",
          causa: "O gerenciador de boot rejeitou uma imagem cujo hash não foi localizado nos catálogos; arquivo corrompido, catálogo incoerente ou driver crítico incompatível são hipóteses, não conclusões",
          verificar: "Fotografar o caminho do arquivo citado, registrar a alteração anterior e abrir o WinRE pelo F1",
          acao: "Não manter a verificação de assinatura desativada; se a unidade está instável, preservar dados primeiro",
        },
        {
          sintoma: "Preparando Reparo Automático em ciclo",
          causa: "O Windows detectou falha de partida e o reparo automático não eliminou a causa",
          verificar: "Reparo de Inicialização uma vez; depois correlacionar com atualização, restauração e logs, em vez de repetir o ciclo",
          acao: "Parar se cada tentativa demora mais, se a unidade desaparece ou se há ruído anormal",
        },
        {
          sintoma: "No bootable device / dispositivo de inicialização ausente",
          causa: "O firmware não encontrou uma entrada inicializável; pode ser reconhecimento da unidade, ordem de boot ou partição EFI",
          verificar: "Confirmar no UEFI se o SSD/HD e o Windows Boot Manager aparecem, sem mudar modos por tentativa",
          acao: "Se a unidade some entre reinícios, não insistir nem reinstalar",
        },
        {
          sintoma: "Tela preta com cursor",
          causa: "A inicialização avançou além do firmware; shell, perfil, atualização e vídeo passam a ser mais relevantes que a assinatura do boot",
          verificar: "Configurações de Inicialização, Modo de Segurança e log de boot, quando disponíveis",
          acao: "Se surgirem erros de leitura ou travamentos, mudar a prioridade para a unidade e os dados",
        },
        {
          sintoma: "WinRE pede chave de recuperação",
          causa: "O volume está protegido pelo BitLocker e a ferramenta precisa desbloqueá-lo; isso não indica defeito",
          verificar: "Conta Microsoft, conta corporativa, impressão ou arquivo onde a chave foi salva; conferir o identificador exibido",
          acao: "Não apagar TPM, não formatar e não prosseguir sem a chave correspondente",
        },
        {
          sintoma: "Reinício antes da tela de login",
          causa: "Atualização, driver, memória e leitura da unidade continuam possíveis; o ciclo sozinho não separa software de hardware",
          verificar: "Momento do reinício, alteração recente, teste de memória e saúde/leitura da unidade",
          acao: "Interromper reinícios forçados repetidos e qualquer teste destrutivo",
        },
      ],
    },
    blocos: [
      {
        id: "comandos-dependem-do-modo",
        titulo: "Comandos de boot não são receitas universais",
        intro: "O procedimento depende do modo de firmware, do esquema de partição e da letra atribuída no WinRE. Copiar uma sequência antiga pode piorar o cenário.",
        itens: [
          { titulo: "UEFI/GPT", desc: "A inicialização usa uma partição EFI e o Windows Boot Manager. O diagnóstico precisa localizar a instalação e a partição de sistema antes de reconstruir arquivos de boot." },
          { titulo: "Legacy/MBR", desc: "O fluxo legado usa estruturas diferentes. Comandos pensados para MBR não devem ser aplicados em uma instalação UEFI sem confirmar o esquema." },
          { titulo: "Letras mudam no WinRE", desc: "A instalação que era C: no uso normal pode aparecer com outra letra na recuperação. Confirme a pasta Windows antes de executar verificações offline." },
          { titulo: "Reparo não é conversão", desc: "Reconstruir arquivos de boot não converte com segurança MBR para GPT nem troca Legacy por UEFI. Conversão exige backup, compatibilidade e plano de retorno." },
          { titulo: "Pare diante de dados sem cópia", desc: "Se a unidade está instável, criptografada sem chave ou com arquivos importantes sem backup, interrompa comandos de alteração e priorize preservação." },
        ],
      },
      {
        id: "matriz-escolha-recuperacao",
        titulo: "Qual opção de recuperação usar primeiro?",
        intro: "A escolha depende do momento em que a falha começou e do que ainda funciona. Começar pela alternativa menos invasiva preserva dados e reduz tentativas aleatórias.",
        itens: [
          { titulo: "Começou logo após uma atualização", desc: "Registre a versão e considere desinstalar a atualização ou usar restauração disponível antes de partir para comandos de boot." },
          { titulo: "O Windows chega ao WinRE, mas não inicia", desc: "Tente Reparo de Inicialização uma vez. Se não resolver, preserve o estado, verifique BitLocker e avance somente com evidências do arquivo ou volume afetado." },
          { titulo: "O sistema inicia, mas ficou instável", desc: "Priorize diagnóstico dentro do Windows, pontos de restauração e desinstalação de alteração recente. Reinstalação limpa não é o primeiro teste." },
          { titulo: "Há suspeita de malware persistente", desc: "Faça cópia segura dos dados e use a orientação oficial de recuperação. Instalação limpa pode ser necessária, mas remove aplicativos e pode apagar arquivos." },
          { titulo: "A unidade desaparece ou apresenta erro de leitura", desc: "Interrompa reparos repetidos e priorize imagem técnica ou recuperação de dados. Recriar BCD não corrige uma unidade que não permanece detectada." },
        ],
      },
      {
        id: "evidencias-antes-do-reparo",
        titulo: "Antes de reparar: quatro evidências que evitam o procedimento errado",
        intro: "O código orienta a investigação, mas a decisão segura vem da combinação entre a tela, o histórico e o estado da unidade. Registre estas quatro evidências antes de executar comandos no Ambiente de Recuperação.",
        itens: [
          { titulo: "O arquivo citado na própria tela", desc: "Fotografe o caminho e o nome completos. Um driver de armazenamento, um arquivo de sistema ou o carregador de boot apontam para etapas diferentes; “erro de assinatura” sozinho é genérico demais." },
          { titulo: "A última mudança que coincidiu com a primeira falha", desc: "Atualização do Windows, troca de SSD, driver, queda de energia ou alteração de firmware são hipóteses rastreáveis. Não confunda coincidência com causa: use a linha do tempo para escolher o primeiro teste reversível." },
          { titulo: "O reconhecimento da unidade no firmware", desc: "Se SSD ou HD não aparece de modo consistente no UEFI, a prioridade é preservar dados e investigar hardware. Recriar BCD ou reinstalar o Windows não faz uma unidade ausente voltar a ser confiável." },
          { titulo: "A situação da chave de recuperação", desc: "Com BitLocker, anote o identificador solicitado e localize a chave correspondente antes de abrir ferramentas de reparo. Alterar TPM, limpar o firmware ou formatar não substitui a chave e pode complicar a recuperação." },
        ],
      },
      {
        id: "significado-0xc0000428",
        titulo: "O significado técnico de 0xc0000428, sem alarmismo",
        intro: "A referência de códigos da Microsoft associa 0xC0000428 a STATUS_INVALID_IMAGE_HASH. É uma informação sobre validação no carregamento, não um diagnóstico completo do equipamento.",
        itens: [
          { titulo: "“Imagem” não quer dizer foto", desc: "No vocabulário do Windows, imagem é um arquivo executável carregado pelo sistema, como o gerenciador de boot, um componente do Windows ou um driver. O arquivo citado na tela é uma evidência mais específica que o texto genérico do erro." },
          { titulo: "Hash e assinatura cumprem papéis relacionados", desc: "O hash identifica o conteúdo exato do arquivo; a assinatura e os catálogos permitem verificar origem e integridade. Se o arquivo mudou, foi corrompido ou não corresponde ao catálogo esperado, a validação pode falhar." },
          { titulo: "Não é prova automática de malware", desc: "Adulteração é uma possibilidade prevista pelo status, mas atualização incompleta, corrupção e driver inadequado também produzem incompatibilidade. A conclusão depende do arquivo, da linha do tempo e da integridade do disco." },
          { titulo: "Também não condena o SSD", desc: "Uma unidade defeituosa pode corromper ou deixar de ler o arquivo, porém o código não contém um teste de saúde do armazenamento. Reconhecimento, SMART e comportamento de leitura precisam ser avaliados separadamente." },
        ],
      },
      {
        id: "camadas-inicializacao-windows",
        titulo: "Mapa das entidades envolvidas na partida do Windows",
        intro: "Localizar a camada que falhou impede que ferramentas corretas sejam aplicadas no alvo errado.",
        itens: [
          { titulo: "Firmware UEFI e Secure Boot", desc: "O UEFI reconhece os dispositivos e escolhe uma entrada de boot. O Secure Boot verifica componentes assinados no início da cadeia. Se a unidade nem aparece no firmware, ainda não é um problema de arquivo do Windows." },
          { titulo: "Partição EFI e Windows Boot Manager", desc: "Em instalações UEFI, uma partição pequena e separada guarda os arquivos de inicialização. O Windows Boot Manager lê a configuração BCD e encaminha a carga para a instalação correta." },
          { titulo: "BCD — Boot Configuration Data", desc: "O BCD descreve instalações, carregadores e parâmetros de partida. Entrada ausente ou apontando para volume errado pode impedir o boot mesmo quando os arquivos pessoais continuam intactos." },
          { titulo: "Kernel e drivers críticos de boot", desc: "Depois do gerenciador, o Windows carrega o kernel e drivers essenciais, inclusive os de armazenamento. Um componente inválido nessa fase pode gerar 0xc0000428 antes de existir tela de login ou acesso remoto." },
        ],
      },
      {
        id: "ordem-recuperacao-sem-formatar",
        titulo: "Ordem de recuperação que reduz risco e retrabalho",
        intro: "A sequência abaixo usa primeiro as opções reversíveis do Ambiente de Recuperação e preserva as ações avançadas para quando o diagnóstico já identificou o alvo.",
        itens: [
          { titulo: "1. Registrar a evidência e retirar mídia externa", desc: "Guarde foto do código e do arquivo citado, anote a última alteração e remova pendrives, cartões e HDs externos. Confirme apenas se a unidade interna aparece no UEFI e se a entrada Windows Boot Manager existe." },
          { titulo: "2. Preparar acesso ao BitLocker", desc: "Localize a chave antes de depender do volume. Ela pode estar na conta Microsoft, na organização que administra o aparelho, impressa ou em arquivo. O identificador da tela precisa corresponder à chave recuperada." },
          { titulo: "3. Usar Reparo de Inicialização", desc: "A ferramenta oficial procura problemas como arquivos de sistema danificados e BCD corrompido. Execute-a uma vez e registre o resultado; repetir sem mudança não acrescenta diagnóstico." },
          { titulo: "4. Reverter a mudança relacionada", desc: "Se o erro nasceu após atualização, use Desinstalar Atualizações. Se existe ponto anterior, a Restauração do Sistema devolve arquivos e configurações do sistema sem tratar documentos pessoais como alvo." },
          { titulo: "5. Isolar driver sem tornar o PC inseguro", desc: "Modo de Segurança, log de boot e a opção temporária para desabilitar imposição de assinatura ajudam a confirmar um driver. Se o sistema abrir, remova ou substitua o componente por uma versão oficial; não transforme o bypass em configuração permanente." },
          { titulo: "6. Só então reparar offline", desc: "Verificação offline dos arquivos do Windows e reconstrução do boot entram depois de identificar a instalação e a partição de sistema. Se o armazenamento está falhando, essa etapa espera pela cópia ou clonagem." },
        ],
      },
      {
        id: "ferramentas-avancadas-winre",
        titulo: "Por que comandos de internet podem piorar o boot",
        intro: "SFC e BCDBoot são ferramentas legítimas da Microsoft, mas dependem de contexto. O risco não está no nome do comando; está em aplicá-lo a letras e partições presumidas.",
        itens: [
          { titulo: "As letras mudam dentro do WinRE", desc: "A instalação que aparece como C: no uso normal pode receber outra letra na recuperação. Antes de SFC offline ou cópia de arquivos de boot, é necessário localizar a pasta Windows real e validar o volume." },
          { titulo: "BCDBoot precisa de origem e destino corretos", desc: "A ferramenta copia arquivos de inicialização de uma instalação do Windows para a partição de sistema e cria ou repara a loja BCD. Escolher o destino errado pode criar uma segunda entrada ou tornar outro sistema inacessível." },
          { titulo: "Bootrec não é receita universal para UEFI", desc: "Tutoriais antigos focam MBR/BIOS e misturam procedimentos com instalações UEFI/GPT. O esquema de partições e o modo de firmware precisam ser identificados antes de decidir qual ferramenta faz sentido." },
          { titulo: "DiskPart é inventário antes de ser alteração", desc: "Listar discos e volumes ajuda a mapear o cenário; clean, format e mudanças de partição são destrutivos. Nenhuma correção de 0xc0000428 começa apagando a estrutura que ainda contém o sistema e os dados." },
        ],
      },
      {
        id: "dados-bitlocker-e-disco",
        titulo: "Dados, BitLocker e saúde do armazenamento vêm antes do reparo",
        itens: [
          { titulo: "BitLocker protege contra acesso não autorizado", desc: "A criptografia é uma barreira deliberada, não uma falha do Windows. Sem a chave correta, um volume saudável pode continuar ilegível fora da instalação original; limpar TPM ou reinstalar não recria essa chave." },
          { titulo: "SMART ajuda, mas não encerra o diagnóstico", desc: "Indicadores do SSD ou HD, falhas de entrada e saída e tempo de resposta formam um conjunto. Um painel sem alerta não garante leitura perfeita, e um alerta não autoriza submeter a unidade a varredura intensa antes de preservar os arquivos." },
          { titulo: "Clonar e reparar têm objetivos diferentes", desc: "Clonagem tenta preservar o máximo legível em outra mídia; reparo altera estruturas para voltar a iniciar. Quando há risco físico, a cópia vem primeiro porque uma tentativa de correção pode consumir as últimas leituras úteis." },
          { titulo: "Formatação é uma decisão posterior", desc: "Reinstalar pode ser adequado quando a unidade está saudável, os dados estão conferidos e os reparos não são viáveis. Não é ferramenta diagnóstica e não corrige memória, firmware, cabo ou armazenamento defeituoso." },
        ],
        fecho: { antes: "Se o objetivo principal é preservar os arquivos antes de mexer no sistema, veja também ", to: "/problemas/arquivos-apagados", anchor: "como a prioridade muda quando existe risco para os dados", depois: "." },
      },
      {
        id: "secure-boot-2026-windows-10",
        titulo: "Contexto de 2026: certificados do Secure Boot e fim do Windows 10",
        intro: "Duas mudanças atuais merecem contexto, mas nenhuma deve ser usada como explicação automática para o 0xc0000428 da foto.",
        itens: [
          { titulo: "Certificados de 2011 começaram a expirar em 2026", desc: "A Microsoft está distribuindo certificados atualizados do Secure Boot. Segundo a orientação oficial, um dispositivo que ainda não recebeu as novas chaves continua iniciando e recebendo atualizações comuns; a expiração, sozinha, não prova a causa deste erro." },
          { titulo: "Desativar Secure Boot não é a correção padrão", desc: "A proteção reduz o risco de componentes não confiáveis antes do Windows. Alterá-la pode mudar o sintoma, mas também diminui a segurança e apaga uma pista do diagnóstico. A configuração original deve ser registrada e preservada." },
          { titulo: "Suporte comum ao Windows 10 terminou em 14/10/2025", desc: "Depois de recuperar a inicialização, uma máquina com Windows 10 precisa de decisão separada sobre Windows 11, ESU ou substituição. O fim de suporte afeta atualizações de segurança; não transforma automaticamente todo erro de boot em problema de versão." },
          { titulo: "Recuperar primeiro, atualizar com o sistema estável", desc: "Troca de versão, firmware e chaves de segurança não devem ser misturados a uma recuperação de dados em curso. Primeiro estabiliza-se o boot e confirma-se o backup; depois se planeja a atualização compatível com o hardware." },
        ],
      },
      {
        id: "cenarios-0xc0000428",
        titulo: "Os cenários em que o 0xc0000428 aparece — e o que cada um sugere",
        intro:
          "O código é o mesmo, mas o histórico das últimas horas muda completamente a hipótese mais provável. Antes de qualquer comando, vale reconstruir o que aconteceu imediatamente antes da primeira falha de inicialização.",
        itens: [
          {
            titulo: "Logo após uma atualização do Windows",
            desc: "Atualização interrompida por queda de energia, desligamento forçado ou disco cheio pode deixar um componente meio gravado. A imagem existe, mas o conteúdo não corresponde mais ao catálogo esperado. É o cenário com melhor prognóstico: Restauração do Sistema para um ponto anterior e desinstalação da atualização problemática pelo WinRE costumam resolver sem tocar nos dados.",
          },
          {
            titulo: "Depois de clonar o disco para um SSD novo",
            desc: "Clonagens feitas com a partição EFI incompleta, com alinhamento diferente ou com o disco de destino menor produzem um boot que aponta para arquivos que não estão exatamente onde o BCD indica. Aqui a correção é reconstruir os arquivos de inicialização na partição EFI correta — não reinstalar o Windows nem apagar o disco de origem, que ainda é a cópia de segurança.",
          },
          {
            titulo: "Depois de trocar HD por SSD ou mexer no UEFI",
            desc: "Mudança de modo do controlador (AHCI/RAID/Intel RST), alternância entre UEFI e Legacy/CSM ou reset das configurações de fábrica podem deixar o firmware carregando um caminho de boot antigo. A verificação começa no próprio UEFI, conferindo se o Windows Boot Manager aparece na lista, antes de qualquer comando dentro do WinRE.",
          },
          {
            titulo: "Depois de instalar driver, antivírus ou 'otimizador'",
            desc: "Drivers não assinados, ferramentas que alteram o boot e programas de ajuste agressivo podem inserir uma imagem que o Windows recusa a carregar. O caminho do arquivo exibido na tela normalmente aponta para o culpado; a remoção é feita pelo Modo de Segurança ou pelo prompt do WinRE, não desligando permanentemente a verificação de assinatura.",
          },
          {
            titulo: "Sem nenhuma alteração recente",
            desc: "Quando ninguém mexeu em nada, corrupção espontânea é rara e o armazenamento passa a ser o principal suspeito. Setores que deixaram de ser lidos corretamente entregam um arquivo diferente do original — mesmo código na tela, causa física. Nesse cenário a ordem se inverte: copiar os dados primeiro, reparar depois.",
          },
        ],
      },
      {
        id: "desktop-notebook-e-escalonamento",
        titulo: "Desktop, notebook e o momento de parar de tentar",
        itens: [
          {
            titulo: "No desktop, a variável extra é conexão",
            desc: "Cabo SATA solto, porta M.2 mal encaixada, fonte entregando tensão instável e bateria da placa descarregada fazem o firmware perder a entrada de boot entre um reinício e outro. Um sintoma que muda a cada partida aponta mais para contato elétrico do que para arquivo corrompido.",
          },
          {
            titulo: "No notebook, a variável extra é o próprio SSD",
            desc: "Modelos com SSD soldado, criptografia ativa de fábrica e firmware travado pelo fabricante limitam o que pode ser feito sem bancada. Insistir em comandos de reparo com um NVMe que já apresenta falhas de leitura reduz a chance de recuperar arquivos depois.",
          },
          {
            titulo: "Sinais de que o caso deixou de ser software",
            desc: "A unidade desaparece do UEFI de forma intermitente, o WinRE congela ao listar volumes, cada tentativa demora mais que a anterior, há cheiro de queimado ou ruído anormal. Qualquer um desses sinais interrompe o roteiro de comandos e transforma o caso em preservação de dados.",
          },
          {
            titulo: "Quando faz sentido chamar a assistência",
            desc: "Arquivos sem backup, volume com BitLocker sem chave em mãos, equipamento de trabalho que não pode ficar parado por tentativa e erro, ou duas tentativas de reparo já feitas sem mudança no sintoma. Levar o histórico do que já foi tentado encurta o diagnóstico e evita repetir passos de risco.",
          },
        ],
        fecho: {
          antes: "Se o quadro evoluiu para tela azul recorrente depois de voltar a iniciar, vale acompanhar também ",
          to: "/problemas/tela-azul",
          anchor: "o que os códigos de parada indicam quando o sistema já carrega",
          depois: ".",
        },
      },
    ],
    tabelaExtra: {
      titulo: "Ferramentas de reparo do boot: o que cada uma faz e qual é o risco",
      colunas: {
        sintoma: "Ferramenta",
        causa: "Para que serve de verdade",
        verificar: "Pré-requisito antes de usar",
        acao: "Risco e limite",
      },
      linhas: [
        {
          sintoma: "Reparo de Inicialização (WinRE)",
          causa: "Tentativa automática de corrigir os problemas mais comuns de partida, sem intervenção manual",
          verificar: "Executar uma única vez e ler o relatório gerado antes de repetir",
          acao: "Baixo risco; repetir em ciclo apenas mascara a causa e atrasa a preservação dos dados",
        },
        {
          sintoma: "Restauração do Sistema / desinstalar atualização",
          causa: "Voltar arquivos de sistema e configurações a um estado anterior à alteração que quebrou o boot",
          verificar: "Existir ponto de restauração ou atualização recente listada; documentos pessoais não são afetados",
          acao: "Baixo risco; programas instalados depois do ponto escolhido podem precisar de reinstalação",
        },
        {
          sintoma: "sfc /scannow (com /offbootdir e /offwindir no WinRE)",
          causa: "Verificar e substituir arquivos protegidos do Windows que estejam corrompidos",
          verificar: "Identificar corretamente a letra do volume do Windows dentro do WinRE, que muda em relação ao sistema em uso",
          acao: "Baixo risco de dados; sem efeito quando a origem é falha de leitura do disco",
        },
        {
          sintoma: "DISM /RestoreHealth",
          causa: "Reparar a imagem de componentes que abastece o SFC quando os próprios arquivos de origem estão danificados",
          verificar: "Executar depois do SFC e apontar para uma origem íntegra quando o sistema não a encontra",
          acao: "Demorado; em disco instável, a leitura intensa pode agravar uma falha física em curso",
        },
        {
          sintoma: "bootrec /scanos, /rebuildbcd e bcdboot",
          causa: "Reconstruir as entradas de inicialização e recriar os arquivos de boot na partição EFI",
          verificar: "Confirmar antes que o volume do Windows é legível e que a partição de sistema correta foi identificada",
          acao: "Altera a estrutura de boot: com a partição errada, o sistema pode deixar de aparecer — anotar o estado atual antes",
        },
        {
          sintoma: "bcdedit (nointegritychecks / testsigning)",
          causa: "Suspender temporariamente a exigência de assinatura para isolar qual componente está sendo recusado",
          verificar: "Usar apenas como teste de diagnóstico, com data e comando registrados",
          acao: "Reduz uma proteção real; manter desativado é decisão de segurança, não correção — reverter assim que o componente for identificado",
        },
        {
          sintoma: "chkdsk /f /r",
          causa: "Corrigir estruturas do sistema de arquivos e remapear setores com problema de leitura",
          verificar: "Só depois de confirmar que existe cópia dos arquivos importantes",
          acao: "Alto risco em disco doente: a varredura intensa pode inviabilizar leituras que ainda funcionavam",
        },
        {
          sintoma: "DiskPart clean / format / reinstalação",
          causa: "Recriar a estrutura do disco e instalar o sistema do zero",
          verificar: "Backup conferido, arquivo por arquivo, e diagnóstico já concluído",
          acao: "Destrutivo e irreversível; nunca é passo de diagnóstico para 0xc0000428",
        },
      ],
    },

    fontes: [
      { titulo: "Microsoft — códigos NTSTATUS (0xC0000428 / STATUS_INVALID_IMAGE_HASH)", url: "https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-erref/596a1078-e883-4972-9bbc-49e60bebca55", nota: "Definição oficial do código exibido na tela." },
      { titulo: "Microsoft Support — Windows Recovery Environment", url: "https://support.microsoft.com/en-us/windows/experience/backup-recovery/windows-recovery-environment", nota: "Ferramentas disponíveis no WinRE e observação sobre BitLocker." },
      { titulo: "Microsoft Support — Startup Repair", url: "https://support.microsoft.com/en-us/windows/experience/startup-boot/startup-repair", nota: "Escopo e acesso ao Reparo de Inicialização." },
      { titulo: "Microsoft Support — Windows Startup Settings", url: "https://support.microsoft.com/en-us/windows/experience/startup-boot/windows-startup-settings", nota: "Modo de Segurança, log de boot e desativação temporária da imposição de assinatura." },
      { titulo: "Microsoft Support — System Restore", url: "https://support.microsoft.com/en-us/windows/experience/backup-recovery/system-restore", nota: "Restauração de arquivos e configurações do sistema para um ponto anterior." },
      { titulo: "Microsoft Support — localizar a chave de recuperação do BitLocker", url: "https://support.microsoft.com/en-us/windows/security/encryption/find-your-bitlocker-recovery-key", nota: "Locais oficiais em que a chave pode estar armazenada." },
      { titulo: "Microsoft Learn — BCDBoot Command-Line Options", url: "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/bcdboot-command-line-options-techref-di", nota: "Finalidade da ferramenta de criação e reparo dos arquivos de boot." },
      { titulo: "Microsoft Learn — System File Checker (SFC)", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sfc", nota: "Referência oficial da verificação de arquivos protegidos do sistema." },
      { titulo: "Microsoft Learn — solução avançada de problemas de inicialização", url: "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/windows-boot-issues-troubleshooting", nota: "Fluxo técnico por fases do processo de boot." },
      { titulo: "Microsoft Support — expiração e atualização de certificados do Secure Boot", url: "https://support.microsoft.com/en-us/servicing/os/secure-boot/2026/02/when-secure-boot-certificates-expire-on-windows-devices", nota: "Contexto oficial para dispositivos em 2026." },
      { titulo: "Microsoft Support — fim do suporte ao Windows 10", url: "https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025", nota: "Ciclo de suporte após a recuperação do equipamento." },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* SOLUÇÃO — backup                                                    */
  /* ------------------------------------------------------------------ */
  "/solucoes/backup": {
    respostaRapida:
      "Backup só conta como backup quando existe em mais de um lugar e já foi restaurado pelo menos uma vez em teste. Cópia na mesma máquina protege contra apagamento acidental, mas não contra roubo, queima da fonte, ransomware ou falha do próprio disco — que são justamente os casos em que o arquivo faz falta.",
    blocos: [
      {
        id: "rpo-rto-backup",
        titulo: "Backup empresarial: defina perda aceitável e tempo de retorno",
        intro: "Uma empresa não precisa apenas de cópias; precisa saber quanto trabalho pode perder e em quanto tempo precisa voltar a operar.",
        itens: [
          { titulo: "RPO — ponto de recuperação", desc: "Pergunte quantos minutos ou horas de trabalho a empresa aceita perder. Esse limite define a frequência das cópias e não pode ser escolhido apenas pelo espaço disponível." },
          { titulo: "RTO — tempo de retorno", desc: "Defina quanto tempo o serviço pode ficar parado. Restaurar um arquivo é diferente de recuperar servidor, identidade, sistema financeiro ou estação de trabalho." },
          { titulo: "Priorize dependências", desc: "Identidade, rede, sistema de gestão, banco de dados e arquivos compartilhados podem depender uns dos outros. A lista de restauração deve refletir essa ordem." },
          { titulo: "Teste em ambiente separado", desc: "Uma restauração que nunca foi ensaiada não é um plano. Teste amostras e, quando possível, um ambiente isolado para confirmar permissões, versões e integridade." },
          { titulo: "Registre responsáveis e evidências", desc: "Documente quem pode restaurar, onde estão as chaves, qual cópia é válida e quando o último teste ocorreu. Sem isso, a urgência vira improviso." },
        ],
      },
      {
        id: "mitos-do-backup",
        titulo: "Mitos de backup que dão falsa sensação de segurança",
        intro: "Uma cópia só protege quando está acessível, íntegra, atualizada e pode ser restaurada.",
        itens: [
          { titulo: "“Sincronização é backup”", desc: "Sincronização replica exclusões, corrupção e arquivos cifrados. Para recuperação, mantenha versões e ao menos uma cópia fora do alcance da máquina." },
          { titulo: "“A nuvem resolve tudo”", desc: "Nuvem ajuda, mas depende de conta, quota, retenção, conexão e configuração. Não substitui uma cópia independente nem a verificação de restauração." },
          { titulo: "“Ícone verde significa arquivo recuperável”", desc: "O status do aplicativo não confirma que a pasta certa foi incluída ou que o arquivo abre. Restaure amostras e confira datas." },
          { titulo: "“HD externo conectado o tempo todo é proteção contra ransomware”", desc: "Se a unidade está montada e gravável, o malware pode alcançá-la. Desconecte ou use controle de acesso após a rotina." },
          { titulo: "“Backup antes de formatar é opcional”", desc: "A reinstalação altera o ambiente e pode apagar dados. A cópia deve ser conferida antes de qualquer limpeza ou mudança de partição." },
        ],
      },
      {
        id: "backup-resolve",
        titulo: "O que o backup protege e o que ele não protege",
        itens: [
          {
            titulo: "Protege contra perda por falha e por engano",
            desc: "Disco que morre, sistema que não inicia, arquivo sobrescrito, notebook furtado, formatação feita às pressas. Nesses casos a restauração devolve o trabalho sem depender de recuperação de dados.",
          },
          {
            titulo: "Protege contra ransomware — se estiver desconectado",
            desc: "Programas de sequestro de arquivos cifram tudo que a máquina enxerga, inclusive o HD externo plugado no momento. Uma cópia que fica fora do alcance da máquina é a diferença entre incidente e prejuízo.",
          },
          {
            titulo: "Não substitui diagnóstico nem manutenção",
            desc: "Backup não conserta equipamento lento, não corrige superaquecimento e não impede a próxima falha. Ele reduz a consequência, não a causa.",
          },
          {
            titulo: "Não cobre o que nunca foi incluído",
            desc: "A falha mais comum não é a cópia falhar, é a pasta certa nunca ter entrado na rotina: e-mails locais, favoritos, arquivos de sistemas de gestão, banco de dados e áreas de trabalho de outros usuários do computador.",
          },
        ],
      },
      {
        id: "backup-321",
        titulo: "A regra 3-2-1 aplicada a um caso doméstico e a um escritório",
        intro:
          "A referência clássica é manter três cópias, em dois tipos de mídia diferentes, sendo uma fora do local. Na prática ela se traduz de formas bem distintas conforme o volume e a criticidade.",
        itens: [
          {
            titulo: "Casa: fotos, documentos e trabalho pessoal",
            desc: "Arquivo original no computador, cópia automática em nuvem para o que muda todo dia e um HD externo atualizado periodicamente e guardado desconectado. Volume é pequeno; o risco maior é acumular anos sem nunca verificar se a cópia abre.",
          },
          {
            titulo: "Escritório: sistema de gestão e arquivos compartilhados",
            desc: "Além da cópia diária, é preciso definir quanto tempo de trabalho a empresa aceita perder e em quanto tempo precisa voltar a operar. Essas duas respostas definem a frequência da rotina e se ela pode ser só em nuvem ou também local, para restaurar rápido sem depender de link de internet.",
          },
          {
            titulo: "Versionamento importa mais do que espaço",
            desc: "Guardar apenas a última cópia significa que um arquivo corrompido ou cifrado ontem sobrescreveu a versão boa. Manter versões anteriores por alguns dias resolve o cenário mais desagradável: descobrir o problema depois da sincronização.",
          },
        ],
      },
      {
        id: "backup-teste",
        titulo: "O teste de restauração é a parte que quase ninguém faz",
        itens: [
          {
            titulo: "Restaure um arquivo aleatório por mês",
            desc: "Abrir um documento antigo direto da cópia mostra em segundos se a rotina está viva. Rotina que dá erro há semanas normalmente só é descoberta no dia da emergência.",
          },
          {
            titulo: "Confira a data, não o ícone verde",
            desc: "Programas de backup mostram estado de sucesso mesmo quando a pasta monitorada foi movida ou renomeada. A data do último arquivo salvo é a informação confiável.",
          },
          {
            titulo: "Backup antes de formatar é conferido, não presumido",
            desc: "Na nossa rotina de formatação, a cópia é validada abrindo amostras antes de qualquer apagamento. É essa conferência que separa uma reinstalação tranquila de uma perda definitiva.",
          },
        ],
      },
    ],
    fontes: [
      {
        titulo: "Microsoft Support — Backup, restauração e recuperação no Windows",
        url: "https://support.microsoft.com/en-us/windows/experience/backup-recovery/backup-restore-and-recovery-in-windows",
        nota: "Diferença entre backup, restauração e recursos de recuperação no Windows.",
      },
      {
        titulo: "Microsoft Support — Fazer backup e restaurar com o Windows Backup",
        url: "https://support.microsoft.com/en-us/windows/experience/backup-recovery/back-up-and-restore-with-windows-backup",
        nota: "Limites e fluxo de restauração da solução integrada do Windows.",
      },
      {
        titulo: "Microsoft Learn — plano de backup e restauração contra ransomware",
        url: "https://learn.microsoft.com/en-us/azure/security/fundamentals/backup-plan-to-protect-against-ransomware",
        nota: "Princípios de cópias isoladas, recuperação testada e priorização de sistemas críticos.",
      },
    ],
  },

  "/solucoes/ssd": {
    respostaRapida:
      "Trocar HD por SSD é o upgrade que mais muda a sensação de uso em máquina antiga: inicialização, abertura de programas e resposta do sistema deixam de esperar uma peça mecânica. Mas SSD não corrige superaquecimento, defeito de placa-mãe, memória insuficiente para o uso nem infecção — se o sintoma é travamento aleatório ou desligamento, o diagnóstico vem antes da peça.",
    blocos: [
      {
        id: "descarte-seguro-ssd",
        titulo: "Excluir, formatar ou descartar: o que realmente protege os dados",
        intro: "Trocar um SSD não encerra a responsabilidade pelos dados que ficaram nele. O método depende de o dispositivo ainda funcionar e do nível de sensibilidade das informações.",
        itens: [
          { titulo: "Excluir arquivo não é apagar a mídia", desc: "A exclusão normalmente remove referências; dados podem permanecer até serem reutilizados. Não entregue a unidade com arquivos sensíveis apenas porque a pasta sumiu." },
          { titulo: "Formatação rápida não é garantia", desc: "Ela recria estruturas do sistema de arquivos, mas não deve ser tratada como método universal de sanitização. O procedimento precisa considerar tipo de mídia e ferramenta do fabricante." },
          { titulo: "TRIM muda o cenário do SSD", desc: "O comando informa blocos que podem ser limpos internamente, mas não é uma promessa de apagamento imediato nem substitui uma política de descarte." },
          { titulo: "Unidade criptografada reduz exposição", desc: "Criptografia de dispositivo ou BitLocker ajuda quando a chave não acompanha a mídia, mas a configuração e a recuperação precisam ser verificadas antes do descarte." },
          { titulo: "Falha física exige decisão diferente", desc: "Se o SSD não é reconhecido e contém dados sensíveis, não faça inúmeras tentativas de gravação. Preserve a unidade e registre a necessidade de descarte ou recuperação especializada." },
        ],
      },
      {
        id: "migracao-reversivel-ssd",
        titulo: "Migração para SSD sem apagar o disco original às cegas",
        intro: "A migração segura mantém uma rota de retorno até confirmar que o novo sistema inicia e que os arquivos importantes estão íntegros.",
        itens: [
          { titulo: "Inventarie antes de clonar", desc: "Confirme capacidade usada, partições, criptografia, modo UEFI/GPT e espaço real no destino. Um SSD menor que a capacidade ocupada não comporta a clonagem integral." },
          { titulo: "Tenha uma cópia independente", desc: "A clonagem replica o estado do disco, inclusive corrupção e arquivos ausentes. Backup separado e testado continua necessário." },
          { titulo: "Valide o primeiro boot isolado", desc: "Após clonar, desligue e teste o novo SSD com o disco antigo desconectado quando o procedimento exigir. Isso evita que o firmware inicialize o disco errado." },
          { titulo: "Confira dados e aplicativos", desc: "Abra documentos, projetos, navegadores, e-mail e ferramentas essenciais. “O Windows iniciou” não prova que o ambiente de trabalho foi migrado corretamente." },
          { titulo: "Só descarte depois do aceite", desc: "Mantenha o disco original preservado até concluir os testes e confirmar a cópia. Apagar a origem antes dessa etapa elimina a alternativa de retorno." },
        ],
      },
      {
        id: "limites-do-diagnostico-ssd",
        titulo: "O que um SSD pode melhorar — e o que ele não promete",
        intro: "SSD reduz espera mecânica, mas não transforma qualquer computador em equipamento novo. O resultado depende da interface, do estado do sistema e do restante do hardware.",
        itens: [
          { titulo: "Velocidade não é um número universal", desc: "Leitura sequencial de laboratório não representa abrir programas, iniciar o Windows ou trabalhar com arquivos pequenos. Interface, temperatura, firmware, controlador e carga alteram o resultado." },
          { titulo: "SMART é sinal de acompanhamento", desc: "Indicadores podem mostrar desgaste ou erros registrados, mas não garantem que a unidade continuará funcionando nem identificam toda falha iminente. Use-os junto com backup e comportamento observado." },
          { titulo: "Vida útil não tem prazo fixo", desc: "TBW, ciclos de gravação, temperatura, energia, controlador e histórico influenciam a durabilidade. Nenhum número de anos substitui monitoramento e cópia verificada." },
          { titulo: "SSD não substitui diagnóstico", desc: "Travamento, desligamento e tela azul também podem vir de memória, fonte, temperatura, driver ou placa-mãe. Trocar o disco sem isolar o sintoma pode gerar custo e manter a falha." },
          { titulo: "Backup continua obrigatório", desc: "A ausência de partes móveis reduz um tipo de risco, mas não protege contra corrupção, exclusão, ransomware, falha eletrônica, roubo ou erro humano." },
        ],
      },
      {
        id: "compatibilidade-antes-do-upgrade",
        titulo: "Checklist antes de comprar ou clonar um SSD",
        intro: "Capacidade e velocidade anunciadas não confirmam compatibilidade. O diagnóstico começa pelo equipamento existente e pelo destino dos dados.",
        itens: [
          { titulo: "Identifique a interface", desc: "Um slot M.2 pode aceitar NVMe, SATA ou apenas um dos dois. Em notebook, confirme o manual e a quantidade de baias; em desktop, confira as linhas PCIe compartilhadas." },
          { titulo: "Confirme o esquema de inicialização", desc: "Ao migrar Windows em UEFI/GPT, o clone precisa preservar a partição EFI e o Windows Boot Manager. Misturar Legacy/MBR com UEFI pode produzir um disco que aparece, mas não inicia." },
          { titulo: "Faça backup independente", desc: "Clonagem não é backup: ela pode copiar corrupção, arquivos cifrados ou uma partição errada. Mantenha uma cópia separada e abra amostras antes de alterar o disco original." },
          { titulo: "Defina o teste de aceite", desc: "Após a troca, valide inicialização, arquivos essenciais, suspensão, temperatura, saúde reportada e estabilidade no uso real. Só encerre quando a rotina normal estiver confirmada." },
        ],
      },
      {
        id: "sata-x-nvme",
        titulo: "SSD SATA e SSD NVMe: qual faz diferença no seu caso",
        intro:
          "Os dois são SSD e os dois eliminam o gargalo mecânico. A diferença está na via de comunicação com a placa-mãe — e nem toda máquina aceita a mais rápida.",
        itens: [
          {
            titulo: "SSD SATA",
            desc: "Usa a mesma conexão do HD tradicional, no formato 2,5 polegadas. Compatível com praticamente qualquer desktop ou notebook das últimas duas décadas. É o salto que resolve o problema de lentidão na maioria dos casos: sai de milissegundos de espera mecânica para resposta imediata.",
          },
          {
            titulo: "SSD NVMe",
            desc: "Encaixa direto na placa-mãe, em um conector M.2, e conversa pelas linhas PCIe. Entrega taxas muito maiores em transferência de arquivos grandes. Exige que a placa tenha o conector no padrão certo — existem slots M.2 que só aceitam SATA.",
          },
          {
            titulo: "Na prática do dia a dia",
            desc: "Para ligar o computador, abrir navegador, pacote de escritório e sistemas de gestão, a diferença percebida entre SATA e NVMe é pequena. Ela aparece em edição de vídeo, cópia de arquivos muito grandes e cargas de trabalho pesadas. Pagar por NVMe em uma máquina que só usa escritório raramente se justifica.",
          },
        ],
      },
      {
        id: "ssd-expectativa",
        titulo: "O que muda e o que continua igual depois da troca",
        itens: [
          {
            titulo: "Muda: tempo de inicialização e de abrir programas",
            desc: "É onde o disco mecânico consumia mais tempo. Máquina que levava minutos para ficar utilizável passa a estar pronta em segundos.",
          },
          {
            titulo: "Muda pouco: desempenho em jogos e edição pesada",
            desc: "Carregamento fica mais rápido, mas quadros por segundo dependem de processador, memória e placa de vídeo. SSD não é upgrade de desempenho gráfico.",
          },
          {
            titulo: "Não muda: falta de memória RAM",
            desc: "Se a máquina trava com muitas abas e programas abertos, o gargalo é memória. Com pouca RAM o sistema recorre ao disco como apoio — o SSD suaviza, mas o correto é medir o uso real de memória antes de escolher a peça.",
          },
          {
            titulo: "Não muda: defeito de hardware",
            desc: "Desligamento sozinho, tela azul recorrente, travamento com barulho de cooler acelerado. Esses sintomas apontam para alimentação, temperatura ou memória, e trocar o disco só adia o diagnóstico.",
          },
        ],
      },
      {
        id: "ssd-decisao",
        titulo: "Quando o upgrade compensa e quando é melhor não investir",
        itens: [
          {
            titulo: "Compensa",
            desc: "Equipamento com processador ainda adequado ao uso, tela e teclado em bom estado, bateria funcional e disco mecânico como único gargalo. É a situação em que uma peça de custo controlado devolve anos de uso.",
          },
          {
            titulo: "Merece conversa antes",
            desc: "Máquina que já apresenta outros sinais — dobradiça quebrada, carcaça trincada, superaquecimento constante. O SSD vai funcionar, mas o equipamento pode parar por outro motivo logo depois. O laudo mostra o conjunto para a decisão ser consciente.",
          },
          {
            titulo: "Vale considerar substituição",
            desc: "Quando o custo somado de disco, memória e reparo se aproxima do valor de um equipamento em melhor estado, e o uso exige desempenho que a plataforma antiga não entrega. Aqui não existe regra fechada: idade, disponibilidade de peça e importância do equipamento pesam junto.",
          },
          {
            titulo: "A migração preserva o sistema quando é seguro",
            desc: "Na maioria dos casos o sistema é clonado para o SSD e você reencontra tudo como estava. Se o sistema de origem já está corrompido ou infectado, clonar leva o problema junto — nesse cenário indicamos instalação limpa com restauração dos seus arquivos.",
          },
        ],
      },
    ],
    fontes: [
      {
        titulo: "Microsoft Support — Otimizar unidades de dados no Windows",
        url: "https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/defragment-optimize-your-data-drives-in-windows",
        nota: "Explica a otimização automática e o TRIM aplicado a SSDs.",
      },
      {
        titulo: "Microsoft Support — Configurações de armazenamento no Windows",
        url: "https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/storage-settings-in-windows",
        nota: "Mostra como conferir tipo, capacidade, uso e otimização da unidade.",
      },
    ],
  },


  "/equipamentos/notebook": {
    respostaRapida:
      "No notebook, o mesmo sintoma muda de causa conforme o que acontece nos primeiros segundos depois do botão de ligar. Existe LED aceso? Tem ruído de ventoinha? Aparece o logotipo do fabricante? Essas três respostas já separam falha de alimentação, falha de inicialização e falha de imagem — que exigem trabalhos completamente diferentes.",
    tabelaDiagnostica: {
      titulo: "Do sintoma observado à hipótese técnica",
      linhas: [
        {
          sintoma: "Nenhum LED, nenhum som ao pressionar o botão",
          causa: "Alimentação: carregador, conector de energia ou circuito de carga",
          verificar: "LED do carregador, outro carregador compatível e se o aparelho reage sem a bateria, apenas na tomada",
        },
        {
          sintoma: "Liga, ventoinha gira, tela permanece preta",
          causa: "Memória mal encaixada, falha de vídeo ou tela/cabo flat",
          verificar: "Conectar um monitor externo: se a imagem aparece nele, o problema está na tela ou no cabo, não na placa de vídeo",
        },
        {
          sintoma: "Desliga sozinho depois de alguns minutos",
          causa: "Dissipação comprometida — pasta térmica ressecada ou cooler obstruído",
          verificar: "Se acontece mais rápido em uso pesado e se a saída de ar está quente com pouco fluxo",
        },
        {
          sintoma: "Lentidão constante, disco em uso 100%",
          causa: "Disco mecânico no fim da vida útil ou memória insuficiente para o uso atual",
          verificar: "Tempo para ficar utilizável após ligar e se a lentidão persiste com poucos programas abertos",
        },
        {
          sintoma: "Bateria dura minutos ou não carrega",
          causa: "Célula degradada, carregador subdimensionado ou controle de carga",
          verificar: "Se funciona normalmente ligado na tomada e se o percentual salta de forma irregular",
        },
      ],
    },
    blocos: [
      {
        id: "diagnostico-termico-notebook",
        titulo: "Temperatura no notebook: medir antes de condenar a peça",
        intro: "A sensação de calor não informa sozinha se há superaquecimento. O diagnóstico combina temperatura, frequência, rotação da ventoinha e reprodução do desligamento.",
        itens: [
          { titulo: "Observe o padrão", desc: "Registre se o aquecimento aparece parado, ao abrir programas ou somente sob carga. Sintoma que surge apenas em carga aponta para uma investigação diferente de calor constante em repouso." },
          { titulo: "Compare temperatura e desempenho", desc: "Queda automática de frequência, travamento e desligamento são evidências diferentes. Não transforme qualquer ventoinha audível em diagnóstico de pasta térmica." },
          { titulo: "Confira entradas e saídas de ar", desc: "Base, cama, sofá e poeira podem restringir o fluxo. Limpeza externa ajuda, mas não prova que o dissipador, sensor ou ventilador estejam íntegros." },
          { titulo: "Não use temperatura como prazo de vida", desc: "Uma leitura depende de sensor, ambiente e carga. Não existe um número único que condene todos os notebooks ou determine troca imediata." },
          { titulo: "Pare diante de bateria estufada ou cheiro anormal", desc: "Esses sinais exigem desligar, desconectar a alimentação quando seguro e evitar pressão ou abertura improvisada. O risco deixa de ser apenas desempenho." },
        ],
      },
      {
        id: "mitos-do-notebook",
        titulo: "Mitos de notebook que confundem manutenção com troca de peça",
        intro: "Notebook tem componentes soldados, limites térmicos e baterias com desgaste. A recomendação precisa respeitar o modelo.",
        itens: [
          { titulo: "“Mais memória sempre resolve lentidão”", desc: "RAM insuficiente pode ser o gargalo, mas armazenamento lento, temperatura, inicialização carregada e falha de unidade produzem sintomas parecidos." },
          { titulo: "“Bateria nova corrige qualquer desligamento”", desc: "Desligar na tomada pode envolver carregador, conector, circuito de carga, temperatura ou placa. A bateria só deve ser condenada após teste compatível." },
          { titulo: "“Base refrigerada substitui limpeza”", desc: "A base pode melhorar circulação em alguns cenários, mas não remove poeira, corrige ventoinha ou repara pasta térmica degradada." },
          { titulo: "“Todo notebook aceita SSD M.2”", desc: "Há modelos sem slot, com M.2 SATA, NVMe ou limitações de comprimento. Manual, placa e armazenamento atual precisam ser conferidos." },
          { titulo: "“Formatar é manutenção preventiva”", desc: "Formatação remove o sistema, mas não corrige defeito de memória, energia, tela ou armazenamento instável. Faça diagnóstico e backup antes." },
        ],
      },
      {
        id: "decisao-upgrade-notebook",
        titulo: "Antes de trocar a peça: a sequência que evita diagnóstico errado",
        intro: "Notebook combina alimentação, bateria, tela e componentes soldados. Trocar a peça mais visível nem sempre resolve o sintoma.",
        itens: [
          { titulo: "Sem LED e sem reação", desc: "Comece por tomada, carregador compatível, conector DC/USB-C e circuito de carga. Não conclua que a placa-mãe queimou só porque a bateria não carrega." },
          { titulo: "Liga, mas não chega ao logotipo", desc: "Memória, firmware, armazenamento e alimentação continuam hipóteses. Registre bipes, LEDs e mensagens antes de abrir o equipamento." },
          { titulo: "Funciona na tomada e desliga fora dela", desc: "A bateria pode estar degradada, descalibrada ou sem comunicação. A autonomia exibida pelo sistema não é prova de capacidade real." },
          { titulo: "Fica lento e quente", desc: "Meça temperatura e frequência sob o uso real, verifique ventilação e saúde do armazenamento. Limpeza não corrige automaticamente pasta térmica, sensor ou falha de ventoinha." },
          { titulo: "Upgrade possível não é upgrade recomendado", desc: "Confira limite de RAM, formato do SSD, garantia, parafusos, cabos e disponibilidade de peças. Faça backup verificado antes de desmontar ou clonar." },
        ],
        fecho: {
          antes: "Se há sinais de energia, mas nenhuma imagem, siga a investigação de ",
          to: "/problemas/computador-nao-da-imagem",
          anchor: "computador ligado sem imagem",
          depois: " sem concluir que a tela ou a placa está defeituosa. Se houve líquido, cheiro anormal ou bateria inchada, não repita a energização.",
          relacao: {
            tipo: "sintoma-exige-verificacao",
            condicao: "Há sinais de energia, mas nenhuma imagem; não há indicação de risco que exija interromper os testes.",
          },
        },
      },
      {
        id: "notebook-verificar",
        titulo: "Verificações seguras que você pode fazer antes de acionar suporte",
        intro:
          "Estas checagens não exigem abrir o equipamento. Se houve contato com líquido, cheiro anormal ou bateria inchada, interrompa os testes e não volte a energizar.",
        itens: [
          {
            titulo: "Descarregue a energia residual",
            desc: "Desligue, retire o carregador e, quando a bateria for removível, retire também. Segure o botão de ligar por cerca de vinte segundos, recoloque e tente novamente. Resolve travamentos em que o aparelho parece morto.",
          },
          {
            titulo: "Teste com monitor externo",
            desc: "Ligue um monitor ou televisão pela saída de vídeo. É o teste que separa tela quebrada de falha de placa em poucos minutos.",
          },
          {
            titulo: "Observe a temperatura e o fluxo de ar",
            desc: "Coloque a mão perto da saída de ar em uso normal. Ar muito quente saindo fraco indica dissipador entupido. Notebook sobre cama ou sofá tapa a entrada de ar e provoca desligamento.",
          },
          {
            titulo: "Anote a mensagem de erro exata",
            desc: "Códigos de tela azul, avisos de ausência de dispositivo de inicialização ou beeps na ligação são pistas objetivas. Uma foto da tela vale mais que a descrição de memória.",
          },
        ],
        fecho: {
          "antes": "Se houve contato com líquido, interrompa as verificações acima e siga a orientação para ",
          "to": "/problemas/notebook-molhado",
          "anchor": "notebook que entrou em contato com líquido",
          "depois": " antes de considerar qualquer energização.",
          "relacao": {
            "tipo": "condicao-impede-procedimento",
            "condicao": "Contato com líquido relatado ou observado; não repetir a energização."
          }
        },
      },
      {
        id: "notebook-upgrade",
        titulo: "Upgrades que realmente mudam o uso do notebook",
        itens: [
          {
            titulo: "SSD",
            desc: "O maior ganho percebido em máquina com disco mecânico. Muda inicialização e abertura de programas — não muda desempenho gráfico nem corrige superaquecimento.",
          },
          {
            titulo: "Memória RAM",
            desc: "Resolve travamento com muitas abas e programas simultâneos. Depende do que a placa aceita e de quantos encaixes existem; em vários modelos finos a memória é soldada e não permite ampliação.",
          },
          {
            titulo: "Limpeza com troca de pasta térmica",
            desc: "Manutenção, não upgrade — mas em máquina que desliga sozinha devolve estabilidade e evita perda de desempenho por redução automática de velocidade do processador quando ele esquenta demais.",
          },
          {
            titulo: "Processador e placa de vídeo",
            desc: "Em notebook, na prática, não são substituíveis: são soldados ou dependem de plataforma específica. Quando o gargalo é esse, a conversa passa a ser sobre substituição do equipamento, não upgrade.",
          },
        ],
      },
      {
        id: "notebook-reparar",
        titulo: "Reparar ou substituir: o que pesa na conta",
        intro:
          "Não existe regra fixa por idade. O que decide é a relação entre custo do reparo viável, estado geral e o quanto o equipamento ainda atende ao uso.",
        itens: [
          {
            titulo: "Custo da peça e disponibilidade",
            desc: "Tela, teclado e bateria de modelos populares costumam ter reposição acessível. Peças de linhas descontinuadas podem custar mais que o equipamento vale e demorar para chegar.",
          },
          {
            titulo: "Estado da estrutura",
            desc: "Dobradiça quebrada, carcaça trincada e conector de energia frouxo tendem a voltar. Um reparo isolado em máquina com estrutura comprometida costuma render pouco tempo de tranquilidade.",
          },
          {
            titulo: "Risco de recorrência",
            desc: "Reparo em placa após líquido derramado ou curto tem prognóstico diferente de troca de peça padrão. Isso é dito no laudo antes de qualquer aprovação, não depois.",
          },
          {
            titulo: "Importância dos dados",
            desc: "Mesmo quando o reparo não compensa, quase sempre vale recuperar o conteúdo do disco antes de descartar ou dar o equipamento como perda.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  /* EQUIPAMENTO — roteador                                              */
  /* ------------------------------------------------------------------ */
  "/equipamentos/roteador": {
    respostaRapida:
      "O roteador é responsável por distribuir a internet, não por trazê-la. Quando ele falha, o sintoma aparece como queda intermitente, lentidão apenas sem fio ou aparelhos que conectam e não navegam. Antes de trocar o equipamento, vale confirmar se o que chega ao imóvel está saudável: com cabo direto no modem, a conexão se comporta bem?",
    tabelaDiagnostica: {
      titulo: "Comportamento do equipamento e o que ele indica",
      linhas: [
        {
          sintoma: "Precisa reiniciar o roteador todo dia",
          causa: "Superaquecimento, fonte enfraquecida ou memória do equipamento saturada",
          verificar: "Temperatura da carcaça, ventilação ao redor e há quanto tempo o aparelho está em serviço contínuo",
        },
        {
          sintoma: "Sinal cheio, navegação lenta",
          causa: "Canal congestionado ou muitos dispositivos disputando a mesma faixa",
          verificar: "Comparar a velocidade em 5 GHz e em 2,4 GHz no mesmo ponto e contar quantos aparelhos estão conectados",
        },
        {
          sintoma: "Luz de internet apagada ou vermelha",
          causa: "Falha na entrada do provedor ou no cabo entre modem e roteador",
          verificar: "Encaixe dos conectores e se o modem sozinho, por cabo, navega normalmente",
        },
        {
          sintoma: "Rede some e volta sozinha",
          causa: "Fonte de alimentação instável ou conflito de endereços na rede",
          verificar: "Se a queda coincide com uso de eletrodoméstico pesado e se há mais de um equipamento distribuindo endereços",
        },
        {
          sintoma: "Só um cômodo sem sinal",
          causa: "Cobertura, não defeito do equipamento",
          verificar: "Distância, paredes e se há caixa metálica, espelho grande ou quadro elétrico no caminho",
        },
      ],
    },
    blocos: [
      {
        id: "dns-ipv4-ipv6-rota",
        titulo: "DNS, IPv4, IPv6 e rota: quando o sinal não é o culpado",
        intro: "Conectar ao Wi‑Fi não garante que o nome de um site será resolvido ou que existe rota até o destino.",
        itens: [
          { titulo: "Acessa o roteador, mas não abre sites", desc: "Teste o painel local e depois um endereço externo. Se o local responde, o rádio pode estar funcionando enquanto DNS, modem ou provedor falha." },
          { titulo: "Endereço IP abre, nome não", desc: "Essa diferença aponta para resolução de nomes, não necessariamente para cobertura. Registre o resultado antes de trocar canal ou antena." },
          { titulo: "IPv4 funciona e IPv6 falha", desc: "Clientes e provedores podem operar pilhas diferentes. Desative ou altere IPv6 somente com motivo, registro da configuração e possibilidade de reversão." },
          { titulo: "Uma rota ou serviço específico falha", desc: "Indisponibilidade de destino, peering ou filtro pode afetar um serviço enquanto outros continuam normais. Isso não prova defeito do roteador." },
          { titulo: "Teste comparável", desc: "Use o mesmo dispositivo, horário e conexão para comparar cabo, Wi‑Fi e outro destino. Sem controle das variáveis, a conclusão fica fraca." },
        ],
      },
      {
        id: "seguranca-basica-roteador",
        titulo: "Segurança básica do roteador sem complicar a rede",
        intro: "Desempenho e segurança caminham juntos: uma configuração esquecida pode causar tanto instabilidade quanto acesso indevido.",
        itens: [
          { titulo: "Troque a senha administrativa", desc: "A senha do painel não deve ser a mesma da rede sem fio. Guarde-a em local seguro e desative acesso remoto se ele não for necessário." },
          { titulo: "Prefira WPA2 ou WPA3", desc: "Use o modo mais forte compatível com seus dispositivos. WEP e redes abertas não devem ser tratados como opções aceitáveis para uso cotidiano." },
          { titulo: "Separe convidados e IoT", desc: "Uma rede de convidados reduz o acesso direto de aparelhos de visita e dispositivos inteligentes, mas não substitui atualização nem segmentação profissional." },
          { titulo: "Atualize com cópia da configuração", desc: "Baixe firmware apenas do fabricante, registre a versão e exporte a configuração quando o modelo permitir. Se a atualização falhar, não interrompa energia repetidamente." },
          { titulo: "Desconfie de promessas absolutas", desc: "Nenhum roteador impede sozinho invasões, malware ou falhas do provedor. Segurança exige senhas, atualizações, dispositivos protegidos e acompanhamento." },
        ],
      },
      {
        id: "mitos-do-roteador",
        titulo: "Mitos de roteador que geram gasto sem resolver a queda",
        intro: "Número de antenas e velocidade de caixa não substituem medição no ambiente real.",
        itens: [
          { titulo: "“Mais antenas sempre alcançam mais”", desc: "Antenas, potência, posicionamento, paredes e legislação de transmissão interagem. A quantidade visível não mede cobertura útil no cômodo distante." },
          { titulo: "“Wi-Fi 6 corrige qualquer internet lenta”", desc: "O padrão pode melhorar eficiência com clientes compatíveis, mas não aumenta o plano contratado nem corrige falha de cabo, modem ou provedor." },
          { titulo: "“Repetidor dobra a velocidade”", desc: "Ele amplia área, mas pode compartilhar o mesmo canal com o dispositivo e reduzir capacidade. O ponto deve receber sinal estável antes de retransmitir." },
          { titulo: "“Reset resolve toda instabilidade”", desc: "Reset apaga configurações, nomes de rede e regras. Use apenas com backup da configuração e depois de registrar evidências do defeito." },
          { titulo: "“Velocidade da embalagem é garantida em qualquer cômodo”", desc: "Taxas anunciadas são condições específicas. Distância, interferência, cliente, largura de canal e backhaul mudam o resultado observado." },
        ],
      },
      {
        id: "decisao-roteador",
        titulo: "Escolha e diagnóstico do roteador sem confundir velocidade com cobertura",
        intro: "O melhor roteador depende do ambiente, dispositivos, cabeamento e qualidade do link. Trocar o aparelho não corrige toda causa de lentidão.",
        itens: [
          { titulo: "Separe link contratado de Wi-Fi", desc: "Teste um computador por cabo e depois no mesmo local por Wi-Fi. Se o cabo também oscila, investigue modem, provedor ou rota antes de culpar o sinal sem fio." },
          { titulo: "Wi-Fi 5, 6 e 6E não garantem alcance", desc: "O padrão melhora eficiência e capacidade, mas paredes, distância, canais ocupados e dispositivos antigos continuam limitando o resultado." },
          { titulo: "Mesh não é repetidor mágico", desc: "Mesh pode organizar a cobertura, mas nós sem backhaul adequado compartilham o meio sem fio. Posicione os pontos onde ainda exista sinal útil." },
          { titulo: "Portas e cabos criam limites", desc: "Link acima de 100 Mb/s pode exigir portas gigabit e cabeamento adequado. Negociação em 100 Mb/s ou conector ruim cria um teto que canal de rádio não resolve." },
          { titulo: "Firmware exige motivo e registro", desc: "Use a versão do fabricante e registre a configuração antes de atualizar. Firmware não deve ser aplicado como tentativa genérica para qualquer queda." },
        ],
      },
      {
        id: "roteador-operadora",
        titulo: "Equipamento da operadora e roteador próprio: quando cada um basta",
        itens: [
          {
            titulo: "O combo da operadora resolve",
            desc: "Imóvel compacto, poucos aparelhos, uso doméstico comum. Nessas condições o equipamento entregue na instalação costuma dar conta, e trocar por outro não traz ganho real.",
          },
          {
            titulo: "Vale acrescentar equipamento próprio",
            desc: "Imóvel com laje, sobrado, muitas paredes ou grande quantidade de dispositivos simultâneos. Aqui o ganho vem de distribuir o sinal em mais de um ponto — preferencialmente ligado por cabo — e não de comprar um roteador único mais caro.",
          },
          {
            titulo: "Cuidado com equipamento duplicado",
            desc: "Manter o roteador da operadora ativo junto com outro distribuindo endereços cria duas redes concorrentes no mesmo espaço. É causa frequente de queda intermitente depois de uma compra bem-intencionada.",
          },
        ],
      },
      {
        id: "roteador-fim-de-vida",
        titulo: "Sinais de que o equipamento chegou ao limite",
        intro:
          "Roteador não avisa que está velho: ele passa a apresentar comportamentos que costumam ser confundidos com problema de internet.",
        itens: [
          {
            titulo: "Só estabiliza depois de reiniciar",
            desc: "Quando o reinício diário virou rotina, normalmente há degradação de fonte ou aquecimento. Substituir a fonte pode resolver casos assim, e é mais barato que trocar tudo.",
          },
          {
            titulo: "Não oferece a faixa de 5 GHz",
            desc: "Equipamentos antigos operam só em 2,4 GHz. Em prédio, essa faixa costuma estar tomada pelas redes vizinhas, e o limite deixa de ser do imóvel para ser do aparelho.",
          },
          {
            titulo: "Sem atualização de firmware disponível",
            desc: "Firmware é o programa interno do roteador. Modelo sem atualização há anos acumula falhas conhecidas de segurança e não recebe correção — motivo técnico legítimo para substituição.",
          },
          {
            titulo: "Cai quando muitos aparelhos conectam",
            desc: "Modelos de entrada têm limite prático bem abaixo do anunciado. Casa com TVs, celulares, câmeras e assistentes chega nesse teto sem perceber.",
          },
        ],
      },
    ],
  },
  "/problemas/monitor-sem-sinal-curitiba": {
    respostaRapida:
      "“Sem sinal” confirma que o monitor não recebeu vídeo, mas não identifica sozinho se a falha está no cabo, entrada, GPU, RAM, fonte ou sistema.",
    tabelaDiagnostica: {
      titulo: "Monitor sem sinal: isole uma hipótese por vez",
      linhas: [
        { sintoma: "Menu do monitor funciona, mas não há imagem", causa: "Entrada selecionada, cabo ou saída sem sinal", verificar: "Selecionar a entrada correta e testar outro cabo ou fonte", acao: "Não condenar o monitor antes do teste cruzado" },
        { sintoma: "Falha após trocar GPU ou RAM", causa: "Encaixe, compatibilidade ou alimentação", verificar: "Desligar energia e revisar conectores", acao: "Nunca reencaixar peças energizadas" },
        { sintoma: "Vídeo cai somente sob carga", causa: "Temperatura, fonte, driver ou GPU instável", verificar: "Reproduzir e monitorar temperatura e eventos", acao: "Parar diante de artefatos, cheiro ou desligamento" },
      ],
    },
    blocos: [
      {
        id: "sequencia-isolamento-video",
        titulo: "Sequência segura para isolar a falha de vídeo",
        itens: [
          { titulo: "Comece pelo monitor", desc: "Confirme menu, entrada selecionada e alimentação. Se o menu não aparece, a investigação começa no monitor ou na energia." },
          { titulo: "Troque uma variável por vez", desc: "Teste cabo, entrada, monitor e computador separadamente para saber qual mudança alterou o resultado." },
          { titulo: "Confirme a saída correta", desc: "Em desktop com GPU dedicada, confirme no manual se o cabo deve estar na placa de vídeo ou na placa-mãe." },
          { titulo: "Separe firmware de Windows", desc: "Se há imagem no firmware e ela some apenas no sistema, driver ou resolução entram na investigação; se nunca há imagem, o sistema não é o primeiro suspeito." },
        ],
      },
    ],
  },
  "/problemas/placa-de-video-nao-funciona-curitiba": {
    respostaRapida:
      "Artefato, tela preta ou queda de desempenho pode vir da GPU, do driver, da fonte, do cabo, da temperatura ou do monitor. O diagnóstico começa isolando o momento e a condição em que o vídeo falha.",
    tabelaDiagnostica: {
      titulo: "Placa de vídeo: sintoma, hipótese e teste",
      linhas: [
        { sintoma: "Artefatos já aparecem no firmware", causa: "GPU, memória de vídeo, alimentação ou conexão física", verificar: "Testar outra saída e monitor, revisar encaixe com energia desligada", acao: "Parar se houver aquecimento ou cheiro anormal" },
        { sintoma: "Falha somente em jogos ou carga", causa: "Temperatura, fonte, driver ou instabilidade", verificar: "Reproduzir com monitoramento e registrar evento", acao: "Não aumentar tensão nem aplicar overclock para testar" },
        { sintoma: "Imagem funciona após reinstalar driver", causa: "Conflito de software ou instalação corrompida", verificar: "Confirmar versão, estabilidade e comportamento após reinício", acao: "Não concluir que o hardware está novo apenas por um teste" },
      ],
    },
    blocos: [
      {
        id: "isolamento-gpu-fonte-monitor",
        titulo: "Como separar GPU, fonte, monitor e driver",
        itens: [
          { titulo: "Troque o monitor ou cabo", desc: "Se o defeito acompanha o computador, monitor e cabo ficam menos prováveis; se fica na mesma tela, investigue saída e monitor." },
          { titulo: "Compare vídeo integrado e dedicado", desc: "Quando a plataforma oferece vídeo integrado, o teste pode separar GPU dedicada de sistema, fonte e placa-mãe — respeitando o manual." },
          { titulo: "Observe o momento da falha", desc: "Falha antes do logotipo aponta para POST e hardware; falha apenas após o Windows carregar inclui driver, resolução e perfil de energia." },
          { titulo: "Meça antes de trocar fonte", desc: "Potência nominal não é o único critério. Conectores, qualidade, estabilidade sob carga e compatibilidade com a GPU precisam ser confirmados." },
          { titulo: "Reproduza sem modificar tudo", desc: "Registre temperatura, frequência, aplicativo e horário. Alterar driver, cabo, BIOS e perfil ao mesmo tempo elimina a evidência." },
        ],
      },
    ],
  },
  "/problemas/fonte-queimada-curitiba": {
    respostaRapida:
      "PC que desliga ou não liga não condena automaticamente a fonte. É preciso separar tomada, cabo, proteção da fonte, consumo sob carga e curto em outro componente.",
    tabelaDiagnostica: {
      titulo: "Fonte: sintoma observado e próximo teste seguro",
      linhas: [
        { sintoma: "Nenhum sinal ao pressionar o botão", causa: "Tomada, cabo, chave, fonte ou curto", verificar: "Testar alimentação externa e sinais de standby sem abrir a fonte", acao: "Não abrir fonte conectada; há risco de tensão residual" },
        { sintoma: "Desliga somente sob carga", causa: "Proteção, temperatura, fonte inadequada ou GPU", verificar: "Registrar aplicação, carga, temperatura e conectores", acao: "Não aumentar potência sem calcular o conjunto" },
        { sintoma: "Cheiro, estalo ou fumaça", causa: "Falha elétrica ou componente danificado", verificar: "Desligar e preservar o equipamento para inspeção", acao: "Não religar para “confirmar” nem usar fonte suspeita" },
      ],
    },
    blocos: [
      {
        id: "fonte-sem-achismo",
        titulo: "Como avaliar a fonte sem comprar outra por tentativa",
        itens: [
          { titulo: "Potência não é o único critério", desc: "Modelo, qualidade, conectores, linha de 12 V, proteção e compatibilidade importam tanto quanto o número de watts." },
          { titulo: "Proteção acionada não prova fonte ruim", desc: "O desligamento pode ser a fonte protegendo o sistema contra curto, sobrecorrente, temperatura ou falha em outro componente." },
          { titulo: "Teste cruzado precisa ser compatível", desc: "Use uma fonte conhecida e adequada ao conjunto, com cabos próprios. Misturar cabos modulares de marcas diferentes pode danificar componentes." },
          { titulo: "Não abra a fonte", desc: "Capacitores podem manter carga mesmo fora da tomada. Diagnóstico interno exige bancada, instrumentos e procedimento seguro." },
        ],
      },
    ],
  },
  "/problemas/impressora-nao-imprime": {
    blocos: [
      {
        "id": "r17-impressora-driver-atualizacao",
        "titulo": "Quando a impressão para após uma atualização",
        "itens": [
          {
            "titulo": "Separe estação e equipamento",
            "desc": "Registre versão, fila, porta e modelo. Um teste interno bem-sucedido não exclui falha intermitente ou problema de rede."
          }
        ],
        "fecho": {
          "antes": "Se a página de teste do próprio aparelho funciona, mas uma estação parou de imprimir após atualização, entenda ",
          "to": "/glossario/driver",
          "anchor": "o papel do driver na comunicação com o equipamento",
          "depois": " antes de reinstalar componentes por tentativa.",
          "relacao": {
            "tipo": "tecnologia-explica-funcionamento",
            "condicao": "Falha de impressão em estação afetada após atualização, com teste interno funcional."
          }
        }
      },
      {
        id: "comunicacao-impressora-condicao-rede",
        titulo: "Quando a falha de impressão muda a investigação da rede",
        itens: [
          {
            titulo: "Somente a impressora está offline",
            desc: "Compare o endereço informado no painel com a porta da fila na estação afetada. Não redefina o roteador nem altere a segmentação por tentativa.",
          },
          {
            titulo: "Outros aparelhos também perdem conexão",
            desc: "Registre quais dispositivos falham, em qual horário e se o cabo também é afetado. A coincidência orienta a investigação de rede, mas não exclui falhas independentes da impressora.",
          },
        ],
        fecho: {
          antes: "Quando as perdas de conexão ocorrem em vários aparelhos, use o ",
          to: "/ferramentas/roteiro-wifi-instavel",
          anchor: "roteiro de observação da rede Wi-Fi",
          depois: " para separar a comunicação local da indisponibilidade externa, sem modificar a configuração corporativa sem autorização.",
          relacao: {
            tipo: "ferramenta-auxilia-decisao",
            condicao: "Impressora em rede e perda de conexão também observada em outros aparelhos.",
          },
        },
      },
    ],
  },
  "/problemas/computador-lento": {
    respostaRapida:
      "Computador lento é sintoma, não diagnóstico. O primeiro passo é observar quando a demora acontece e medir armazenamento, memória, processador, temperatura e programas em segundo plano.",
    tabelaDiagnostica: {
      titulo: "Lentidão: momento do sintoma e hipótese mais útil",
      linhas: [
        { sintoma: "Demora para iniciar", causa: "Armazenamento, inicialização carregada ou atualização", verificar: "Medir tempo de boot e revisar aplicativos de inicialização", acao: "Não formatar antes de preservar dados" },
        { sintoma: "Trava ao abrir vários programas", causa: "Memória, paginação ou armazenamento saturado", verificar: "Observar uso de RAM e disco no Gerenciador de Tarefas", acao: "Não comprar RAM sem confirmar o limite da placa" },
        { sintoma: "Fica lento e quente", causa: "Temperatura, poeira, ventilação ou redução de frequência", verificar: "Reproduzir sob carga e registrar temperatura e frequência", acao: "Não usar limpeza de registro como tratamento" },
        { sintoma: "Só um aplicativo está lento", causa: "Aplicativo, perfil, atualização ou requisito específico", verificar: "Comparar outro usuário, arquivo e programa", acao: "Não condenar o computador inteiro por um único app" },
      ],
    },
    blocos: [
      {
        "id": "r17-lento-armazenamento",
        "titulo": "Armazenamento e tempo de resposta",
        "itens": [
          {
            "titulo": "Não confunda lentidão com falha física",
            "desc": "O tipo de armazenamento e a tarefa devem ser observados; não execute testes intensivos em uma unidade com sinais de degradação."
          }
        ],
        "fecho": {
          "antes": "Quando a demora aparece principalmente na abertura de arquivos ou programas, entenda ",
          "to": "/glossario/ssd",
          "anchor": "como um SSD armazena e acessa dados",
          "depois": " antes de decidir pelo upgrade; se houver ruído mecânico ou falha de leitura, priorize a preservação.",
          "relacao": {
            "tipo": "tecnologia-explica-funcionamento",
            "condicao": "Demora reproduzida na leitura ou abertura de programas, ainda sem confirmação de gargalo."
          }
        }
      },
      {
        "id": "r17-lento-memoria",
        "titulo": "Memória e paginação durante a tarefa",
        "itens": [
          {
            "titulo": "Compare o mesmo uso",
            "desc": "Observe memória e disco na mesma tarefa. O percentual de memória isolado não confirma defeito nem necessidade de ampliação."
          }
        ],
        "fecho": {
          "antes": "Se a lentidão aparece ao manter várias tarefas abertas, entenda o papel da ",
          "to": "/glossario/memoria-ram",
          "anchor": "memória RAM na execução de programas",
          "depois": " antes de concluir que é necessário substituir a unidade de armazenamento.",
          "relacao": {
            "tipo": "tecnologia-explica-funcionamento",
            "condicao": "Lentidão reproduzida com múltiplas tarefas e suspeita de pressão de memória."
          }
        }
      },
      {
        id: "medicao-lentidao-sem-formatar",
        titulo: "Medição mínima antes de recomendar upgrade ou formatação",
        itens: [
          { titulo: "Reproduza o sintoma", desc: "Anote tarefa, tempo de espera e se a lentidão ocorre sempre ou apenas em horários e aplicativos específicos." },
          { titulo: "Observe o recurso limitante", desc: "CPU, memória, disco e temperatura contam histórias diferentes. O maior percentual isolado não prova a causa." },
          { titulo: "Separe software de hardware", desc: "Inicialização carregada, malware e atualização podem coexistir com HD lento, RAM insuficiente ou aquecimento. Faça testes em sequência." },
          { titulo: "Defina o critério de sucesso", desc: "Compare o mesmo fluxo antes e depois: boot, abertura de programa e tarefa principal. Sem métrica, “ficou melhor” pode ser apenas impressão." },
          { titulo: "Formate somente com motivo", desc: "Reinstalar pode corrigir corrupção persistente, mas não resolve fonte, memória, temperatura ou armazenamento instável." },
        ],
        fecho: {
          antes: "Quando o gargalo medido estiver entre memória e armazenamento, compare ",
          to: "/ferramentas/ssd-ou-ram",
          anchor: "qual upgrade faz sentido: SSD ou RAM",
          depois: " antes de comprar componentes; a orientação não substitui a verificação de compatibilidade.",
          relacao: {
            tipo: "ferramenta-auxilia-decisao",
            condicao: "Lentidão reproduzida e suspeita de limitação por memória ou armazenamento, sem sinais de falha física.",
          },
        },
      },
    ],
    fontes: [
      {
        titulo: "Microsoft Support — Dicas para melhorar o desempenho do PC no Windows",
        url: "https://support.microsoft.com/pt-BR/Windows/Experience/performance-optimization/tips-to-improve-pc-performance-in-windows",
        nota: "Sustenta a verificação de armazenamento, aplicativos de inicialização, atualizações e uso de recursos antes de concluir que há falha de hardware.",
      },
      {
        titulo: "Microsoft Support — Configurar aplicativos de inicialização no Windows",
        url: "https://support.microsoft.com/en-us/windows/experience/startup-boot/configure-startup-applications-in-windows",
        nota: "Explica como revisar os programas que iniciam junto com o sistema, sem alterar entradas desconhecidas por tentativa.",
      },
    ],
  },
  "/problemas/notebook-nao-liga": {
    respostaRapida:
      "Antes de pensar em formatar ou trocar peça, separe o sintoma: sem LED e sem ventoinha é um caminho de energia; LED aceso com tela preta é outro; logo do fabricante ou recuperação do Windows indicam que o notebook ligou e o problema é de inicialização.",
    tabelaDiagnostica: {
      titulo: "O sinal observado muda a primeira decisão",
      linhas: [
        { sintoma: "Nenhum LED, som ou aquecimento", causa: "Entrada de energia, carregador, conector, bateria ou circuito de alimentação", verificar: "Teste tomada e carregador compatível; observe se há LED de carga sem abrir o equipamento", acao: "Não force o botão nem use carregador de tensão incompatível" },
        { sintoma: "LED acende, mas a tela fica preta", causa: "O notebook recebe energia, mas pode falhar em vídeo, memória ou POST", verificar: "Remova periféricos externos e registre luzes, bipes e tentativas de partida", acao: "Não conclua que a tela ou a placa-mãe falhou sem diagnóstico" },
        { sintoma: "Mostra o logo e para no Windows", causa: "Inicialização, armazenamento, atualização ou configuração de boot", verificar: "Anote a mensagem, o código e se o disco aparece no firmware", acao: "Não formate antes de confirmar backup e chave BitLocker" },
        { sintoma: "Liga e desliga em segundos", causa: "Proteção térmica, curto, bateria, memória ou alimentação instável", verificar: "Pare diante de cheiro, líquido, queda recente ou calor incomum", acao: "Não repita tentativas de partida; o risco é agravar o dano" },
      ],
    },
    blocos: [
      {
        "id": "r17-notebook-observar-partida",
        "titulo": "Quando há sinal de energia, observe o estágio da partida",
        "itens": [
          {
            "titulo": "Energia não comprova inicialização",
            "desc": "Registre se há LED, logotipo, mensagem de erro ou ausência de imagem; são observações diferentes."
          }
        ],
        "fecho": {
          "antes": "Quando o equipamento liga e apresenta sinais de inicialização, organize a observação com o ",
          "to": "/ferramentas/roteiro-falha-de-inicializacao",
          "anchor": "roteiro de falha de inicialização",
          "depois": " sem insistir em testes diante de líquido, cheiro anormal ou bateria inchada.",
          "relacao": {
            "tipo": "ferramenta-auxilia-decisao",
            "condicao": "Sinais de energia presentes e falha de partida observada, sem sinais de risco físico."
          }
        }
      },
      {
        id: "limite-seguro-notebook-nao-liga",
        titulo: "Quando a checagem externa termina e a avaliação começa",
        intro: "O objetivo da primeira etapa é registrar o sintoma sem criar uma segunda falha. Abrir o equipamento, trocar bateria por tentativa ou insistir em ligar não são atalhos seguros.",
        itens: [
          { titulo: "Há energia, mas não há Windows", desc: "Se o logo aparece ou a tela de recuperação é exibida, o notebook já concluiu parte da partida. Preserve mensagens e dados: a decisão passa a ser de sistema e armazenamento, não de conector ou carregador." },
          { titulo: "BitLocker vem antes de qualquer recuperação", desc: "Algumas ferramentas do ambiente de recuperação precisam da chave para acessar o volume. Confirme que a chave de recuperação está disponível em outro dispositivo antes de tentar restaurar, redefinir ou reinstalar." },
          { titulo: "Líquido, cheiro ou bateria inchada interrompem o teste", desc: "Desligue, remova da tomada e não use secador, arroz ou carregador alternativo. Esses sinais exigem avaliação de bancada e podem envolver risco elétrico e corrosão." },
          { titulo: "Dados importantes mudam a ordem", desc: "Quando os arquivos não têm cópia, preservar o armazenamento vem antes de qualquer reset. Reinstalação pode ser adequada depois, mas não é a primeira ação quando ainda há dúvida sobre os dados." },
        ],
        fecho: { antes: "Quando o Windows chega à recuperação, compare as alternativas de menor impacto no guia de ", to: "/blog/windows-reparo-automatico-em-loop", anchor: "reparo automático em laço", depois: "." },
      },
    ],
    fontes: [
      {
        titulo: "Microsoft Support — Opções de recuperação no Windows",
        url: "https://support.microsoft.com/en-us/windows/experience/backup-recovery/recovery-options-in-windows",
        nota: "Orienta começar pelas alternativas menos invasivas e alerta para backup e chave BitLocker antes de opções que podem afetar dados.",
      },
      {
        titulo: "Microsoft Support — Ambiente de Recuperação do Windows",
        url: "https://support.microsoft.com/en-us/windows/windows-recovery-environment-0eb14733-6301-41cb-8d26-06a12b42770b",
        nota: "Explica o papel do WinRE para falhas de inicialização e quando ele pode solicitar a chave de recuperação do BitLocker.",
      },
    ],
  },
  "/problemas/windows-lento-curitiba": {
    respostaRapida:
      "Windows lento pode ser inicialização carregada, armazenamento saturado, atualização pendente, malware, memória insuficiente ou hardware envelhecido. O sintoma precisa ser medido antes de escolher a correção.",
    tabelaDiagnostica: {
      titulo: "Windows lento: hipótese e verificação",
      linhas: [
        { sintoma: "Demora antes da área de trabalho", causa: "Inicialização, unidade ou atualização", verificar: "Cronometrar boot e observar aplicativos de inicialização", acao: "Não limpar registro por tentativa" },
        { sintoma: "Disco em 100% com pouca atividade", causa: "Processo, unidade lenta, erro de leitura ou paginação", verificar: "Observar processo, saúde e comportamento da unidade", acao: "Não interromper verificações repetidamente em disco instável" },
        { sintoma: "CPU alta sem programa evidente", causa: "Serviço, atualização, malware ou temperatura", verificar: "Identificar processo e correlacionar com temperatura e eventos", acao: "Não encerrar processos do sistema sem saber a função" },
        { sintoma: "Lentidão começou após atualização", causa: "Driver, versão ou tarefa de manutenção", verificar: "Registrar atualização e testar alternativa reversível", acao: "Não apagar componentes de atualização sem cópia" },
      ],
    },
    blocos: [
      {
        id: "windows-lento-sem-receita",
        titulo: "O que testar antes de formatar o Windows",
        itens: [
          { titulo: "Registre o antes", desc: "Tempo de inicialização, aplicativo afetado, uso de CPU/RAM/disco e temperatura criam uma linha de base comparável." },
          { titulo: "Revise inicialização e armazenamento", desc: "Desabilite apenas aplicativos conhecidos e confira espaço livre. Não remova serviços por listas genéricas da internet." },
          { titulo: "Investigue segurança", desc: "Verifique proteção, processos e eventos. Um antivírus atualizado não transforma qualquer uso alto em prova de malware." },
          { titulo: "Considere atualização e driver", desc: "Relacione a primeira falha com a mudança realizada. Reverter ou desinstalar é diferente de apagar pastas do sistema." },
          { titulo: "Formate com backup confirmado", desc: "Reinstalação remove aplicativos e pode apagar dados. Só faz sentido depois de separar falha de software de defeito físico." },
        ],
      },
    ],
  },
  "/problemas/computador-travando-curitiba": {
    respostaRapida:
      "Travamento pode ser congelamento do sistema, queda de vídeo, reinício ou aplicativo isolado. Identificar qual desses eventos ocorre é mais útil do que trocar peças por tentativa.",
    tabelaDiagnostica: {
      titulo: "Travamento: evento observado e investigação",
      linhas: [
        { sintoma: "Cursor e teclado param, mas ventoinha segue", causa: "Memória, driver, processo ou armazenamento", verificar: "Registrar aplicativo, uso de recursos e eventos após reiniciar", acao: "Não forçar desligamentos repetidos se houver atividade de disco" },
        { sintoma: "Tela congela e reinicia", causa: "Energia, temperatura, driver ou hardware", verificar: "Correlacionar carga, temperatura e horário", acao: "Não atualizar BIOS como primeiro teste" },
        { sintoma: "Só um programa trava", causa: "Aplicativo, perfil, arquivo ou requisito", verificar: "Testar outro arquivo e usuário", acao: "Não concluir defeito do computador inteiro" },
        { sintoma: "Travamento após upgrade", causa: "Compatibilidade, encaixe, perfil ou driver", verificar: "Revisar histórico e retornar a configuração conhecida", acao: "Não manter overclock instável" },
      ],
    },
    blocos: [
      {
        id: "travamento-reproduzivel",
        titulo: "Roteiro de investigação sem trocar peças por achismo",
        itens: [
          { titulo: "Classifique o evento", desc: "Congelamento, tela preta, reinício e aplicativo fechado têm causas e evidências diferentes. Use a descrição exata do que permaneceu funcionando." },
          { titulo: "Reproduza com uma variável", desc: "Repita a mesma tarefa, anote carga e temperatura e não altere BIOS, driver e hardware simultaneamente." },
          { titulo: "Observe armazenamento e memória", desc: "Erros de leitura, paginação e RAM instável podem parecer iguais na tela. Teste cada hipótese sem apagar dados." },
          { titulo: "Correlacione com atualização", desc: "Se começou após driver ou Windows Update, registre a versão e teste reversão documentada antes de reinstalar tudo." },
          { titulo: "Escalone diante de sinais físicos", desc: "Cheiro, ruído, desligamento abrupto ou unidade desaparecendo exigem interromper testes e preservar o equipamento." },
        ],
      },
    ],
  },

  "/problemas/computador-esquentando": {
    respostaRapida:
      "Se o computador está esquentando, não use uma temperatura genérica como diagnóstico. Compare o comportamento sob a mesma carga, procure throttling ou desligamento de proteção, confirme se entradas e saídas de ar estão livres e consulte o limite do processador ou do fabricante do equipamento. Calor alto durante tarefa pesada pode ser normal; perda sustentada de desempenho, ventoinha no limite e desligamentos repetidos pedem investigação.",
    tabelaDiagnostica: {
      titulo: "Computador esquentando: sinal observado e próximo teste seguro",
      linhas: [
        { sintoma: "Quente sob jogo/renderização, sem queda de desempenho", causa: "Carga alta dentro do projeto térmico", verificar: "Comparar temperatura, frequência e limite oficial do processador/OEM", acao: "Não abrir a máquina só por um pico de temperatura" },
        { sintoma: "Clock cai e desempenho piora após alguns minutos", causa: "Possível throttling térmico ou de potência", verificar: "Registrar frequência, potência, temperatura e momento da queda", acao: "Repetir a mesma carga após revisar fluxo de ar" },
        { sintoma: "Ventoinha alta e pouco ar na saída", causa: "Entrada, filtro, radiador ou ventoinha obstruídos", verificar: "Inspeção externa e, em bancada, limpeza do conjunto", acao: "Não soprar a ventoinha em rotação livre" },
        { sintoma: "Desliga sozinho, há cheiro ou bateria deformada", causa: "Proteção térmica, falha elétrica ou bateria", verificar: "Interromper o teste e avaliar em bancada", acao: "Não insistir em stress test ou nova partida" },
      ],
    },
    blocos: [
      {
        id: "temperatura-sem-numero-magico",
        titulo: "Como decidir sem um número mágico de temperatura",
        intro: "O limite depende do processador, do notebook ou gabinete e da carga. O dado útil é a relação entre temperatura, frequência e comportamento.",
        itens: [
          { titulo: "Use a especificação do componente", desc: "Intel e fabricantes publicam limites e comportamento de proteção. Compare o modelo exato em vez de repetir faixas genéricas de internet." },
          { titulo: "Meça a mesma carga antes e depois", desc: "Uma limpeza só é comprovada quando o mesmo teste mostra melhor fluxo, menor limitação ou comportamento mais estável — não por sensação ao tocar na carcaça." },
          { titulo: "Separe pico de problema sustentado", desc: "Picos curtos podem acompanhar aumento normal de carga. O que pesa no diagnóstico é throttling persistente, perda de desempenho, ruído anormal ou desligamento." },
          { titulo: "Pare diante de sinal elétrico", desc: "Cheiro, fumaça, estalo, bateria inchada ou desligamento abrupto mudam a prioridade de desempenho para segurança." },
        ],
        fecho: { antes: "Para entender a proteção que reduz clock e potência, consulte ", to: "/glossario/thermal-throttling", anchor: "thermal throttling no glossário técnico", depois: "." },
      },
    ],
    fontes: [
      {
        titulo: "Intel Support — What Is Throttling and How Can It Be Resolved?",
        url: "https://www.intel.com/content/www/us/en/support/articles/000088048/processors.html",
        nota: "Explica a redução de clock por limite térmico e orienta verificar a solução de refrigeração compatível.",
      },
      {
        titulo: "Intel Support — Does Intel Provide Typical Temperature Ranges for Each Processor?",
        url: "https://www.intel.com/content/www/us/en/support/articles/000057551/processors.html",
        nota: "A Intel não define uma faixa típica universal: o comportamento depende do projeto e da carga, e o limite deve ser consultado para o processador específico.",
      },
    ],
  },

  "/problemas/teclado-notebook-nao-funciona": {
    respostaRapida:
      "Se o teclado do notebook não funciona, comece sem desmontar: teste outro aplicativo, confirme layout e Num Lock, reinicie e compare com um teclado USB. Quando possível, teste teclas na UEFI/BIOS ou no ambiente de recuperação. Teclado externo funcionando aumenta a suspeita sobre o caminho interno, mas não prova sozinho que a peça está queimada.",
    tabelaDiagnostica: {
      titulo: "Teclado do notebook: padrão da falha e teste que separa hipóteses",
      linhas: [
        { sintoma: "Só algumas teclas falham", causa: "Membrana, sujeira, líquido, remapeamento ou layout", verificar: "Testar em editor simples e fora do aplicativo que apresentou a falha", acao: "Não arrancar keycaps sem conhecer o encaixe" },
        { sintoma: "Teclado interno morto, USB funciona", causa: "Teclado, flat, alimentação ou driver específico", verificar: "Comparar no firmware/recuperação e revisar histórico de abertura ou líquido", acao: "Não comprar peça antes de identificar o código correto" },
        { sintoma: "Interno e externo falham no Windows", causa: "Sistema, driver, acessibilidade, aplicativo ou segurança", verificar: "Testar ambiente de recuperação e revisar alterações recentes", acao: "Não instalar pacote de driver de origem desconhecida" },
        { sintoma: "Falha começou após líquido", causa: "Resíduo, oxidação ou curto em evolução", verificar: "Desligar e avaliar internamente em bancada", acao: "Não usar secador quente nem despejar produto de limpeza" },
      ],
    },
    blocos: [
      {
        id: "teclado-prova-por-camadas",
        titulo: "Diagnóstico por camadas antes de trocar o teclado",
        itens: [
          { titulo: "Aplicativo e layout", desc: "Primeiro confirme se o problema aparece em mais de um programa e se idioma, Num Lock, teclas de função ou recursos de acessibilidade explicam o comportamento." },
          { titulo: "Windows versus firmware", desc: "Se o teclado funciona fora do Windows, priorize driver, utilitário do fabricante e configuração. Se falha em todos os ambientes, o caminho físico ganha peso." },
          { titulo: "Externo versus interno", desc: "Teclado USB é uma referência útil, mas usa outra interface. Ele ajuda a isolar o sintoma; não substitui inspeção do flat, conector e alimentação do teclado interno." },
          { titulo: "Líquido muda a prioridade", desc: "Após derramamento, preservar a placa vem antes de continuar digitando. Resíduo pode evoluir para corrosão mesmo que algumas teclas ainda respondam." },
        ],
        fecho: { antes: "Quando houve líquido, siga também a orientação de ", to: "/problemas/notebook-molhado", anchor: "notebook molhado", depois: " antes de qualquer nova energização." },
      },
    ],
    fontes: [
      {
        titulo: "Microsoft Support — Problemas com mouse e teclado no Windows",
        url: "https://support.microsoft.com/pt-br/windows/hardware/input-devices/mouse-and-keyboard-problems-in-windows",
        nota: "Orienta verificar conexão, alimentação, portas, danos físicos e sujeira antes de avançar para software.",
      },
    ],
  },

  "/problemas/cheiro-de-queimado": {
    respostaRapida:
      "Fonte, carregador ou computador com cheiro de queimado deve sair de uso. Se não houver fogo e for seguro manusear, desligue e retire a alimentação. Se houver fumaça ativa, chama, tomada derretida ou equipamento muito quente, não abra nem tente localizar o defeito aproximando o rosto; afaste-se e trate primeiro o risco de incêndio. Não religue para testar.",
    tabelaDiagnostica: {
      titulo: "Cheiro de queimado: prioridade de segurança antes do diagnóstico",
      linhas: [
        { sintoma: "Odor sem fumaça, aparelho frio o bastante para manusear", causa: "Fonte, cabo, carregador, conector ou componente aquecido", verificar: "Desligar, desconectar se for seguro e registrar de onde o odor parece vir", acao: "Não religar para confirmar" },
        { sintoma: "Plugue ou tomada escurecidos/derretidos", causa: "Mau contato, arco ou sobreaquecimento na conexão", verificar: "Interromper o uso da tomada e avaliar também a instalação elétrica", acao: "Não trocar apenas o computador e continuar usando o mesmo ponto" },
        { sintoma: "Bateria inchada, muito quente ou com ruído", causa: "Bateria de íons de lítio danificada", verificar: "Parar de carregar e seguir orientação de serviço/descarte para bateria defeituosa", acao: "Não perfurar, pressionar ou remover quente sem treinamento" },
        { sintoma: "Fumaça ou chama", causa: "Incêndio/combustão ativa", verificar: "Afastar pessoas e acionar emergência; cortar energia apenas se for seguro", acao: "Não abrir gabinete, carregador ou fonte" },
      ],
    },
    blocos: [
      {
        id: "queimado-seguranca-primeiro",
        titulo: "O que o usuário pode fazer — e onde precisa parar",
        itens: [
          { titulo: "Pode: interromper o uso", desc: "Desligar e desconectar é apropriado apenas quando não há chama, fumaça intensa, plugue derretido ou calor que torne o toque inseguro." },
          { titulo: "Pode: registrar sinais externos", desc: "Fotos do plugue, tomada, carregador ou região externa escurecida ajudam a triagem sem abrir o aparelho." },
          { titulo: "Pare: diante de bateria deformada", desc: "Não pressione, perfure, dobre nem tente reaproveitar bateria inchada ou danificada. Baterias defeituosas exigem descarte orientado, não lixo comum." },
          { titulo: "Pare: diante de fogo ou fumaça", desc: "A prioridade passa a ser pessoas e ambiente. Não tente continuar o diagnóstico do computador durante um evento ativo." },
          { titulo: "Dados vêm depois da segurança", desc: "O disco pode ser avaliado separadamente quando o equipamento estiver seguro. Nunca energize uma placa suspeita só para copiar arquivos." },
        ],
        fecho: { antes: "Se o sintoma anterior era desligamento sob carga, compare também ", to: "/problemas/computador-desliga-sozinho", anchor: "computador desligando sozinho", depois: " sem repetir testes quando houver cheiro." },
      },
    ],
    fontes: [
      {
        titulo: "CPSC — Batteries, Fire (High-Energy Density)",
        url: "https://www.cpsc.gov/Regulations-Laws--Standards/Voluntary-Standards/Batteries-Fire-High-Energy-Density",
        nota: "Reúne os riscos de sobreaquecimento, queimadura, incêndio e explosão associados a baterias de alta densidade de energia e normas de segurança relacionadas.",
      },
    ],
  },

};

/** Busca o enriquecimento por caminho canônico da página. */
import { ENRIQUECIMENTO_4A, mesclarEnriquecimento } from "./enriquecimentoAtp4a";
import { ENRIQUECIMENTO_4B } from "./enriquecimentoAtp4b";

/**
 * Enriquecimento aplicável a uma página: base da Rodada 1 combinada com os
 * blocos das Rodadas 4A e 4B (ATP). Nada é sobrescrito — apenas somado.
 */
export const enriquecimentoDe = (path: string) =>
  mesclarEnriquecimento(
    mesclarEnriquecimento(ENRIQUECIMENTO_1[path], ENRIQUECIMENTO_4A[path]),
    ENRIQUECIMENTO_4B[path],
  );
