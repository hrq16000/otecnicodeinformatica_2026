// Protocolos editoriais condicionais, não registros de atendimentos nem inventário de bancada.
import type { LinkAutoridade } from "@/lib/autoridadeTecnica";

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
  links: LinkAutoridade[];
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
];
