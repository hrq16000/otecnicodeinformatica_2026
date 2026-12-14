// Protocolos editoriais condicionais, não registros de atendimentos nem inventário de bancada.
import type { FonteOficial, LinkAutoridade } from "@/lib/autoridadeTecnica";

export interface TechnicalDecisionProtocol {
  id: string;
  clusterId: string;
  title: string;
  symptoms: string;
  hypotheses: string;
  investigation: string[];
  stop: string;
  decision: string;
  modality: string;
  acceptance: string;
  privacy: string;
  budget: string;
  preparation: string[];
  authorization: string;
  evidence: string;
  links: LinkAutoridade[];
  sources?: FonteOficial[];
}

export const TECHNICAL_DECISION_PROTOCOLS: TechnicalDecisionProtocol[] = [
  {
    id: "hardware-desempenho",
    clusterId: "hardware-desempenho",
    title: "Computador e notebook: desempenho, falha ou incompatibilidade?",
    symptoms:
      "Inicialização demorada, travamento durante uma tarefa específica, ventoinha ruidosa, desligamento sob carga ou falha após instalar memória são sinais diferentes. Registre em que tarefa e condição o sintoma aparece; lentidão não prova falta de RAM.",
    hypotheses:
      "Pressão de memória e paginação, disco com latência ou erros, processos em segundo plano, limitação térmica, fonte instável, driver ou componente incompatível podem produzir sintomas parecidos. Artefatos de imagem também podem vir do cabo, monitor ou driver, não apenas da GPU.",
    investigation: [
      "Reproduzir o sintoma com a tarefa habitual e observar CPU, memória comprometida, disco e processos pelo Gerenciador de Tarefas; consultar Histórico de Confiabilidade e eventos para correlacionar horário e erro.",
      "Conferir espaço, alertas de saúde do armazenamento e temperatura/frequência sob carga controlada. Um indicador SMART normal não exclui falha; se houver sinal de dano no disco, preservar os dados tem prioridade sobre testes de desempenho.",
      "Antes de propor upgrade, verificar modelo exato, manual do fabricante, geração e formato da RAM, memória soldada, interface SATA/NVMe, firmware e limites de capacidade. Testar módulos ou componentes isoladamente só quando a condição física permitir.",
    ],
    stop: "Desligamento com cheiro de queimado, líquido, bateria estufada ou ruído anormal do disco exige interromper tentativas. Não forçar encaixes, abrir fonte de alimentação, aplicar calor à GPU ou insistir em teste de estresse. Limpeza e desmontagem exigem desenergização e proteção eletrostática.",
    decision:
      "Ajustar software se a carga anormal for demonstrada; melhorar refrigeração se houver restrição térmica confirmada; trocar a peça se o teste isolado indicar falha ou o gargalo justificar investimento. Comparar custo total, disponibilidade, compatibilidade, vida útil e suporte do sistema antes de reparar placa ou substituir o equipamento; não propor reballing somente por artefatos.",
    modality:
      "Remoto pode esclarecer processos e configurações se o sistema estiver estável. Visita pode avaliar periféricos e verificações locais; desmontagem, falha intermitente complexa ou teste com peças de referência pode exigir coleta para bancada, após confirmação de escopo e disponibilidade.",
    acceptance:
      "Repetir a tarefa que provocava o sintoma em condições comparáveis; registrar carga, temperatura, estabilidade, reconhecimento da peça e funcionamento dos periféricos afetados. Relatar o que não foi possível reproduzir, medir ou validar; não usar apenas a inicialização bem-sucedida como conclusão.",
    privacy:
      "Restringir o acesso aos arquivos necessários, combinar backup e autorização antes de alterar partições ou reinstalar. Não coletar senhas por mensagem; se precisar de desbloqueio, combinar procedimento com o responsável.",
    budget:
      "O diagnóstico depende da condição do equipamento, do acesso às peças, da modalidade e do tempo necessário. Mão de obra, componentes e testes adicionais são discriminados na proposta; mudança de escopo exige autorização.",
    preparation: [
      "Informe marca e modelo exato, sistema, tarefa que falha, mensagens de erro, se iniciou após queda, atualização ou troca de peça e se o equipamento ainda liga.",
      "Diga quais arquivos e programas precisam ser preservados, se há cópia atual e se o equipamento pode ficar indisponível para testes de bancada.",
      "Se já comprou memória, SSD ou outra peça, informe o código do componente; não é necessário comprar outra antes da confirmação de compatibilidade.",
    ],
    authorization:
      "Não autorize formatação como resposta automática à lentidão, nem um upgrade sem identificar o gargalo e conferir a compatibilidade. Peça a separação entre teste inicial, intervenção, componentes e eventual coleta. Aprove a troca somente após entender o defeito ou ganho esperado, as alternativas e o risco para dados e licenças; se surgir outra falha, reavalie o escopo antes de executar.",
    evidence:
      "Peça o registro da tarefa de referência e das condições de teste, do componente reconhecido ou substituído e do resultado observado após a intervenção. Se a falha não puder ser reproduzida, essa limitação deve constar da conclusão. Um relatório ou fotografia de bancada só deve representar atendimento real quando sua origem e autorização forem comprovadas.",
    links: [
      { label: "Sintoma: computador lento", to: "/problemas/computador-lento" },
      {
        label: "Decisão: trocar componente ou reparar",
        to: "/decisoes/trocar-componente-ou-reparar",
      },
      {
        label: "Manutenção de notebook",
        to: "/servicos/manutencao-de-notebook",
      },
    ],
  },
  {
    id: "redes-wifi",
    clusterId: "redes-wifi",
    title: "Rede e Wi-Fi: separar provedor, rede local e cobertura",
    symptoms:
      "Queda de chamada, demora para abrir sites, perda de conexão em um cômodo ou lentidão simultânea em vários dispositivos exigem observações diferentes. Anote horário, local, aplicativo e se o defeito também ocorre por cabo.",
    hypotheses:
      "Acesso do provedor instável, cabo ou porta negociando velocidade inadequada, congestionamento de canal, interferência, distância, roaming, DNS, DHCP ou problema de um único dispositivo podem coexistir. Intensidade de sinal alta não garante capacidade ou ausência de perdas.",
    investigation: [
      "Comparar dois dispositivos e, quando possível, a conexão por cabo com o Wi-Fi no mesmo período. Testar latência e perda até o gateway e até um destino externo; separar resolução de nomes de conectividade sem concluir pelo ping isolado.",
      "Conferir negociação Ethernet, faixa de IP, gateway, DHCP e eventos do roteador. Levantar cobertura por ambiente, banda, canal e ocupação com ferramenta de análise Wi-Fi; registrar pontos e condições de medição.",
      "Se a rede local estiver estável, encaminhar evidências do acesso externo ao provedor. Se o problema estiver no enlace local, avaliar reposicionamento, canal, configuração, ponto de acesso cabeado ou mesh com backhaul adequado. Não trocar roteador por uma única medição de velocidade.",
    ],
    stop: "Não restaurar o roteador sem configuração de retorno e autorização; não remover proteção de acesso nem expor a administração à internet. Alterações em redes de empresa requerem janela combinada e responsável, para evitar interromper operação.",
    decision:
      "Corrigir porta, cabo ou configuração quando a causa estiver isolada; usar ponto de acesso ou cabeamento se a cobertura exigir; substituir equipamento se houver defeito confirmado, limite de capacidade ou firmware sem suporte. O plano contratado e as condições de rádio limitam o resultado.",
    modality:
      "Remoto é útil para revisar parâmetros e logs se existe conexão estável. Visita é indicada para medir cômodos, obstáculos e cabeamento; coleta não substitui medição no ambiente e só faz sentido para examinar equipamento removível.",
    acceptance:
      "Repetir chamadas ou transferência de teste nos pontos afetados, comparar cabo e Wi-Fi, latência, perda e estabilidade nas condições registradas. Validar dispositivos e recursos necessários com o responsável; separar o que depende do provedor e o que foi alterado na rede local.",
    privacy:
      "Evitar capturas contendo nomes de rede, IPs internos, telas de clientes ou senhas. Acesso administrativo limitado à configuração autorizada, com credenciais tratadas pelo responsável e sessão encerrada após o teste.",
    budget:
      "Número de ambientes e dispositivos, rota de cabos, necessidade de materiais, acesso e interrupção planejada determinam a proposta. Não presumir que mesh, repetidor ou troca de plano já está incluído.",
    preparation: [
      "Informe se o problema afeta todos os aparelhos ou apenas um, em quais cômodos e horários, se o cabo também falha e qual atividade precisa funcionar (chamada, impressão, sistema de empresa).",
      "Identifique plano contratado, modelo dos equipamentos de rede, pontos existentes e se há paredes, pavimentos ou rota de passagem de cabo. Não envie a senha do roteador.",
      "Indique se há restrição de acesso a ambientes ou horário em que a rede não pode ser interrompida; a visita pode depender dessa janela.",
    ],
    authorization:
      "Não aprove repetidor, mesh, cabeamento ou roteador novo apenas porque uma medição foi ruim. Exija a separação entre evidência de falha do provedor, limite de cobertura e defeito da rede local. Se forem propostos materiais ou alteração da rede, confirme pontos atendidos, percurso, intervenção autorizada, configuração de retorno e teste que definirá a conclusão.",
    evidence:
      "Peça um registro simples dos pontos testados, dispositivo, meio (cabo ou Wi-Fi), horário e destino. Compare perda, latência e comportamento do recurso afetado antes e depois, quando viável; registre a condição que ficou fora do alcance da intervenção. A velocidade de um único teste não comprova estabilidade em toda a rede.",
    links: [
      { label: "Sintoma: Wi-Fi instável", to: "/problemas/wifi-instavel" },
      {
        label: "Roteiro de Wi-Fi instável",
        to: "/ferramentas/roteiro-wifi-instavel",
      },
      { label: "Redes e Wi-Fi", to: "/servicos/redes-e-wifi" },
    ],
  },
  {
    id: "dados-backup-recuperacao",
    clusterId: "produtividade-empresas",
    title: "Dados: backup utilizável, falha lógica ou mídia em risco?",
    symptoms:
      "Arquivos desaparecidos, unidade não reconhecida, cópias que falham ou restauração que não abre documentos não têm a mesma origem. Identifique a última cópia acessível, a mídia original e quais arquivos são prioritários.",
    hypotheses:
      "Exclusão lógica, sistema de arquivos corrompido, sincronização de exclusão, criptografia sem chave, falha de cabo/controladora, setores ilegíveis ou ransomware mudam o método. Uma pasta sincronizada não prova que exista versão anterior recuperável.",
    investigation: [
      "Identificar mídia, sintomas e criticidade sem gravar no original. Se houver backup independente, verificar data, abrangência, credenciais ou chaves sob controle do responsável e possibilidade de restaurar em outro destino.",
      "Em mídia estável, a análise autorizada pode considerar cópia ou imagem para outro suporte, leitura controlada e recuperação a partir da cópia. Para backup de empresa, definir conjuntos de dados, periodicidade, versões, retenção e testar restauração isolada.",
      "Se houver indício de falha física ou ransomware, limitar novas operações no original e priorizar contenção e preservação. Avaliar encaminhamento especializado quando a mídia exigir procedimento fora do escopo; não prometer abertura de disco ou recuperação integral.",
    ],
    stop: "Não formatar, inicializar, reinstalar, executar correção que grave no disco nem salvar arquivos recuperados no original. Cliques mecânicos, desaparecimento intermitente ou travamentos de leitura justificam parar; novas tentativas podem reduzir a chance de recuperação.",
    decision:
      "Restaurar de cópia confiável quando disponível; avaliar recuperação lógica quando a mídia permitir leitura segura; substituir mídia instável em vez de reutilizá-la como backup. Proteção recorrente pede cópia independente, versões e restauração testada, não apenas sincronização.",
    modality:
      "Remoto pode verificar backup acessível e configurar rotinas em equipamento estável. Atendimento presencial pode inventariar dados e mídia; coleta pode ser necessária para análise controlada, conforme acordo e condição do equipamento.",
    acceptance:
      "Restaurar em destino separado e abrir amostras representativas autorizadas; conferir escopo, versões, contagem ou integridade quando possível. Registrar arquivos ilegíveis, perdas, limitações e próximos passos; uma lista de nomes recuperados não comprova conteúdo utilizável.",
    privacy:
      "Combinar quais diretórios podem ser examinados, destino protegido, acesso restrito, retenção e descarte das cópias de trabalho. Não publicar arquivos, nomes, chaves, capturas ou resultado sem registro e autorização específica.",
    budget:
      "Volume e estado da mídia, tentativas anteriores, criptografia, dispositivo de destino e necessidade de encaminhamento influenciam custo e viabilidade. Delimitar diagnóstico, tentativa de recuperação, backup e eventual serviço externo em proposta aprovada, sem assegurar resultado.",
    preparation: [
      "Informe tipo de mídia, capacidade aproximada, se ainda é reconhecida, o que aconteceu antes da perda e quais tentativas já foram feitas. Se há ruído, cheiro ou falha física, não religue para conferir.",
      "Liste classes de arquivos prioritárias e a última cópia conhecida, sem enviar nomes pessoais, arquivos, credenciais ou chaves. Informe se há criptografia e se o responsável dispõe de chave de recuperação.",
      "Defina se o objetivo é recuperar arquivos perdidos, restaurar uma cópia existente ou configurar proteção futura. Informe se há destino independente disponível e quem pode autorizar o acesso.",
    ],
    authorization:
      "Separe a autorização para avaliação, tentativa de recuperação e eventual restauração em novo suporte. Não autorize procedimentos que gravem no original, sem definir risco, destino e critério de parada. Resultado integral não pode ser pressuposto: antes de contratar, confirme como será demonstrado o conteúdo legível, quais limitações serão registradas e em que situação será necessário encaminhamento especializado.",
    evidence:
      "Peça inventário por categoria de arquivo, data ou versão, amostras restauradas em destino independente e registro de itens ilegíveis ou não recuperados. Para rotina de backup, solicite prova de restauração de uma amostra autorizada em condição controlada; não exponha dados, telas ou chaves como prova pública.",
    links: [
      {
        label: "Decisão: backup antes da manutenção",
        to: "/decisoes/backup-antes-da-manutencao",
      },
      {
        label: "Verificador de backup",
        to: "/ferramentas/verificador-de-backup",
      },
      { label: "Recuperação de dados", to: "/servicos/recuperacao-de-dados" },
      { label: "Backup e proteção de dados", to: "/solucoes/backup" },
    ],
  },
  {
    id: "eletronica-especializada",
    clusterId: "hardware-desempenho",
    title: "MacBook, iPhone, GPU, TV e console: localizar a falha antes do reparo",
    symptoms:
      "Ausência de carga, reinício, tela apagada, artefatos de vídeo, perda de sinal HDMI e desligamento sob uso são sintomas distintos. Registre o modelo, o estado dos indicadores, a última alteração e se há sinal de vida ou dano externo.",
    hypotheses:
      "No MacBook e iPhone, fonte, cabo, porta, bateria, tela e circuito de alimentação podem produzir sinais semelhantes. Em GPU, driver, monitor, cabo, temperatura, alimentação e memória de vídeo podem causar instabilidade. Em TV e console, entrada selecionada, cadeia HDMI, software, refrigeração e circuitos internos precisam ser diferenciados.",
    investigation: [
      "Sem sinais de dano ou líquido, compare tomada, cabo e carregador compatíveis e íntegros, conforme o manual do modelo. Registre se a carga aparece, se há alerta de líquido ou se apenas a tela permanece apagada; não conclua falha da placa lógica pela ausência de carga.",
      "Para GPU, TV ou console, confira a entrada selecionada e compare cabo e tela compatíveis em conexão direta. Observe se a distorção ocorre no menu do equipamento, na partida ou apenas em determinado aplicativo; a comparação reduz hipóteses, mas não comprova falha de chip ou memória.",
      "Se o sistema estiver estável e sem sinais de risco, registre versão do software ou driver, momento da falha e comportamento em uso habitual. Não provoque repetidamente desligamentos, não execute testes de estresse e não altere firmware para tentar reproduzir uma falha física.",
    ],
    stop: "Interrompa o uso diante de líquido, bateria deformada, cheiro de queimado, fumaça, estalos ou aquecimento anormal. Não carregue portas molhadas, não aplique calor, não use arroz, não abra fontes, televisores ou baterias e não tente soldagem ou reflow doméstico.",
    decision:
      "Somente indique a substituição de acessório quando o teste comparativo sustentar essa hipótese. Avaliação de placa exige distinguir circuito, conector, componente e condições de operação; não autorize reballing ou troca de chip apenas por ausência de vídeo. Compare viabilidade, disponibilidade de peças, dados e custo da alternativa.",
    modality:
      "A orientação remota pode esclarecer sinais externos e configurações quando o aparelho funciona com segurança. A inspeção física ou análise eletrônica requer profissional com meios adequados ao modelo. Confirme previamente se o caso pode ser atendido diretamente ou deve ser encaminhado; esta orientação não declara laboratório próprio ou autorização de fabricante.",
    acceptance:
      "Combine o teste correspondente à falha original: carga estável, imagem em fonte conhecida, comunicação ou funcionamento em condição comparável. Registre sintomas não reproduzidos e limitações; ligar uma vez não demonstra que uma falha intermitente foi eliminada.",
    privacy:
      "Não entregue senha de conta, código de autenticação ou chave de recuperação por mensagem. Combine com o responsável o acesso mínimo necessário, a preservação de arquivos e a autorização antes de restauração, apagamento ou troca que possa afetar dados.",
    budget:
      "Defina avaliação, eventual encaminhamento, componentes e mão de obra separadamente. A viabilidade do reparo eletrônico depende do modelo, condição, disponibilidade de peças e diagnóstico; não presuma preço, prazo ou recuperação integral.",
    preparation: [
      "Informe modelo exato, sintomas, indicadores, histórico de queda ou líquido e se o equipamento ainda responde, sem enviar senhas ou identificadores privados.",
      "Informe quais acessórios compatíveis foram comparados, em que entrada ou tela a falha aparece e se ela ocorre antes ou depois da inicialização.",
      "Informe a prioridade dos dados, a existência de backup e se o equipamento pode ficar indisponível para uma avaliação física autorizada.",
    ],
    authorization:
      "Autorize primeiro a avaliação e só depois a intervenção proposta. Exija que a hipótese seja distinguida de uma falha confirmada e que sejam definidos risco aos dados, alternativa de substituição, procedimento de aceite e eventual encaminhamento especializado.",
    evidence:
      "Peça o registro das condições de teste, acessórios comparados e resultado antes e depois, com as limitações explícitas. Fotografias e resultados de atendimentos somente podem ser publicados com evidência e autorização.",
    links: [
      {
        label: "Sintoma: computador não dá imagem",
        to: "/problemas/computador-nao-da-imagem",
      },
      {
        label: "Decisão: trocar componente ou reparar",
        to: "/decisoes/trocar-componente-ou-reparar",
      },
      {
        label: "Manutenção de computador, quando aplicável",
        to: "/servicos/manutencao-de-computador",
      },
    ],
    sources: [
      {
        titulo: "Apple — adaptador USB-C do Mac não carrega",
        url: "https://support.apple.com/pt-br/102464",
        nota: "Verificação de alimentação e acessórios compatíveis.",
      },
      {
        titulo: "Apple — alerta de líquido no MacBook",
        url: "https://support.apple.com/pt-br/120854",
        nota: "Limites de segurança para portas molhadas.",
      },
      {
        titulo: "Apple — alerta de líquido no iPhone",
        url: "https://support.apple.com/pt-br/102643",
        nota: "Interrupção da carga e cuidados com o conector.",
      },
      {
        titulo: "Apple — iPhone não carrega",
        url: "https://support.apple.com/pt-br/108805",
        nota: "Investigação de alimentação e carregamento.",
      },
      {
        titulo: "AMD — investigação de falhas de inicialização",
        url: "https://www.amd.com/en/resources/support-articles/faqs/PIBRMATS1.html",
        nota: "Diferencia monitor, cabo e placa de vídeo.",
      },
      {
        titulo: "AMD — investigação de instabilidade",
        url: "https://www.amd.com/en/resources/support-articles/faqs/TS-TIPS.html",
        nota: "Hipóteses de software, alimentação e componentes.",
      },
      {
        titulo: "PlayStation — problemas de imagem e som no PS5",
        url: "https://www.playstation.com/pt-br/support/hardware/ps5-picture-sound-issues/",
        nota: "Verificação de conexão e saída HDMI.",
      },
      {
        titulo: "Samsung — TV com tela preta e som",
        url: "https://www.samsung.com/br/support/tv-audio-video/tv-samsung-com-tela-preta-e-som-funcionando-o-que-pode-ser-e-como-resolver/",
        nota: "Diferencia entrada, conexão e falha de imagem.",
      },
    ],
  },
  {
    id: "continuidade-empresarial",
    clusterId: "produtividade-empresas",
    title: "TI empresarial: recuperar a operação sem ampliar a falha",
    symptoms:
      "Uma estação parada, impressão indisponível para vários usuários, perda de acesso a arquivos compartilhados ou backup sem restauração comprovada têm impactos diferentes. Identifique o processo interrompido e as dependências antes de alterar equipamentos.",
    hypotheses:
      "Falha isolada de estação, permissão, aplicação, fila de impressão, rede local, provedor ou serviço externo podem produzir indisponibilidade semelhante. Uma falha simultânea em várias estações indica investigar dependências compartilhadas, mas não identifica automaticamente o componente defeituoso.",
    investigation: [
      "Mapear estações afetadas, serviços compartilhados, horários, última alteração, responsável e dependências externas. Comparar uma estação funcional com outra afetada sem coletar dados privados.",
      "Registrar estado de rede, acesso ao aplicativo e fila de impressão antes de reiniciar serviços compartilhados. Diferenciar incidente localizado de falha coletiva e acionar o fornecedor responsável pelo sistema quando necessário.",
      "Confirmar a existência e a data da cópia independente, responsável pelo acesso e possibilidade de restauração em destino separado. Testar com autorização e amostra representativa, sem sobrescrever dados de produção.",
    ],
    stop: "Não alterar firewall, servidor, contas administrativas, permissões ou sistema de produção sem autorização, cópia adequada e janela combinada. Suspeita de incidente de segurança exige preservar evidências e isolar conforme o procedimento do responsável.",
    decision:
      "Suporte pontual trata um incidente delimitado. Manutenção preventiva organiza riscos recorrentes, inventário e verificações programadas. Acompanhamento recorrente depende de escopo negociado, responsáveis definidos e condições formalmente acordadas antes da contratação.",
    modality:
      "O remoto pode investigar software e configurações quando o acesso autorizado funciona. A visita permite verificar estações, rede física e periféricos. Falha física pode exigir bancada ou fornecedor externo; a modalidade depende do impacto e da autorização.",
    acceptance:
      "Validar com o responsável o processo de negócio afetado, as estações relevantes e o resultado de uma tarefa real. Registrar mudanças, dependências restantes, procedimento de retorno e pendências; não encerrar apenas porque uma estação voltou a ligar.",
    privacy:
      "Usar acesso mínimo autorizado, evitar senhas por mensagem, limitar exposição de arquivos e registros, e definir quem pode acessar, manter ou descartar cópias e evidências. Não publicar informações do ambiente do cliente.",
    budget:
      "Separar diagnóstico, intervenção, componentes, deslocamento e participação de fornecedores externos. Confirmar janela, quantidade de estações, criticidade e limite de atuação antes de estimar a proposta.",
    preparation: [
      "Informe quantos postos estão afetados, qual processo está interrompido, quando começou e se há estações ou serviços que continuam funcionando.",
      "Identifique quem pode aprovar alterações, a janela de manutenção disponível, o fornecedor do sistema e se há restrições de acesso ao ambiente.",
      "Informe se há backup independente, data da última restauração comprovada e quais processos devem ser restabelecidos primeiro, sem compartilhar credenciais.",
    ],
    authorization:
      "Aprovar a intervenção por etapa, com escopo, responsável, impacto previsto e condição de retorno. Se uma ação puder interromper outros usuários ou envolver fornecedor externo, reavaliar e obter autorização antes de prosseguir.",
    evidence:
      "Registrar a condição inicial, mudanças autorizadas, teste funcional por processo e estação afetada, resultado da restauração quando aplicável e pendências aceitas pelo responsável. Não apresentar casos hipotéticos como resultados reais.",
    links: [
      {
        label: "Suporte técnico empresarial",
        to: "/servicos/suporte-tecnico-empresarial",
      },
      {
        label: "Backup para empresas",
        to: "/servicos/backup-para-empresas",
      },
      {
        label: "Verificador de backup",
        to: "/ferramentas/verificador-de-backup",
      },
    ],
    sources: [
      {
        titulo: "NIST — planejamento de contingência",
        url: "https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final",
        nota: "Planejamento, dependências e testes de recuperação.",
      },
      {
        titulo: "CERT.br — fascículos da Cartilha de Segurança",
        url: "https://cartilha.cert.br/fasciculos/",
        nota: "Orientação sobre cópias de segurança e proteção de dados.",
      },
    ],
  },
];
