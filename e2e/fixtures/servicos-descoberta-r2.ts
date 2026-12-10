// Matriz explícita da R2 — nenhuma rota gerada por combinação de município.
export const DISCOVERY_R2 = [
  {
    slug: "formatacao",
    source: "local",
    title: "O que informar antes de autorizar a reinstalação",
    snippet:
      "Reparo de inicialização, reinstalação preservando arquivos e instalação limpa têm consequências diferentes",
    problem: "/problemas/windows-nao-inicia",
    guide: "/decisoes/formatar-ou-reparar",
    regional: ["/servicos/formatacao-computador/curitiba"],
  },
  {
    slug: "manutencao-de-notebook",
    source: "local",
    title: "Diagnóstico de notebook: energia, tela, estrutura e dados",
    snippet:
      "Um problema de carregamento não comprova bateria ruim: alimentação, conector e circuito de entrada precisam ser isolados",
    problem: "/problemas/notebook-nao-carrega",
    guide: "/decisoes/consertar-ou-substituir",
    regional: [
      "/servicos/conserto-notebook/curitiba",
      "/servicos/conserto-notebook/sao-jose-dos-pinhais",
    ],
  },
  {
    slug: "manutencao-de-computador",
    source: "local",
    title: "PC de mesa instável: separar a falha antes de substituir",
    snippet:
      "O teste de fonte deve considerar conectores e capacidade para a configuração; memória, placa de vídeo e armazenamento precisam ser compatíveis e avaliados separadamente",
    problem: "/problemas/computador-nao-da-imagem",
    guide: "/decisoes/trocar-componente-ou-reparar",
    regional: [
      "/servicos/conserto-pc/curitiba",
      "/servicos/conserto-pc/sao-jose-dos-pinhais",
    ],
  },
  {
    slug: "remocao-de-virus",
    source: "local",
    title: "Contenção, limpeza e recuperação de confiança no sistema",
    snippet:
      "Uma limpeza direcionada pode remover extensões, tarefas e configurações alteradas",
    problem: "/problemas/computador-lento",
    guide: "/decisoes/remoto-ou-presencial",
    regional: ["/servicos/remocao-virus/curitiba"],
  },
  {
    slug: "suporte-tecnico-empresarial",
    source: "local",
    title: "Chamado empresarial: restabelecimento, causa e responsabilidade",
    snippet:
      "O suporte avulso tem um objetivo delimitado de restabelecimento; a manutenção preventiva planeja inspeções, e a rotina de backup tem critérios próprios de retenção e restauração",
    problem: "/problemas/impressora-nao-imprime",
    guide: "/decisoes/remoto-ou-presencial",
    regional: [
      "/servicos/suporte-tecnico-empresarial/curitiba",
      "/servicos/suporte-tecnico-empresarial/sao-jose-dos-pinhais",
    ],
  },
  {
    slug: "manutencao-preventiva-empresas",
    source: "core",
    title: "Planejar a preventiva para reduzir o impacto na operação",
    snippet:
      "Uma preventiva pode revisar ventilação, atualização compatível, saúde do armazenamento e pontos de risco; componentes soldados, lacres, garantia do fabricante e políticas de TI limitam intervenções",
    problem: "/problemas/computador-esquentando",
    guide: "/decisoes/backup-antes-da-manutencao",
    regional: [
      "/servicos/manutencao-preventiva-empresas/curitiba",
      "/servicos/manutencao-preventiva-empresas/sao-jose-dos-pinhais",
    ],
  },
  {
    slug: "backup-para-empresas",
    source: "core",
    title:
      "Orçar backup por objetivo de recuperação, não por capacidade isolada",
    snippet:
      "A rotina precisa distinguir sincronização, cópia versionada e cópia separada da origem",
    problem: "/problemas/arquivos-apagados",
    guide: "/decisoes/nuvem-ou-hd-externo",
    regional: [
      "/servicos/backup-para-empresas/curitiba",
      "/servicos/backup-para-empresas/sao-jose-dos-pinhais",
    ],
  },
  {
    slug: "suporte-home-office",
    source: "core",
    title: "Preparar a triagem do posto remoto sem expor contas",
    snippet:
      "Configurar permissões e drivers no equipamento pessoal é diferente de alterar política de VPN, certificado ou conta administrada pela empresa",
    problem: "/problemas/wifi-instavel",
    guide: "/decisoes/remoto-ou-presencial",
    regional: [
      "/servicos/suporte-home-office/curitiba",
      "/servicos/suporte-home-office/sao-jose-dos-pinhais",
    ],
  },
  {
    slug: "montagem-de-pc",
    source: "core",
    title:
      "Lista de materiais e testes que precisam entrar na proposta de montagem",
    snippet:
      "Antes de instalar, confira socket e versão de firmware, tipo de memória, altura do cooler, comprimento da GPU, conectores e capacidade da fonte, espaço para armazenamento e ventilação",
    problem: "/problemas/computador-nao-da-imagem",
    guide: "/decisoes/montar-ou-comprar-pronto",
    regional: [
      "/servicos/montagem-de-pc/curitiba",
      "/servicos/montagem-de-pc/sao-jose-dos-pinhais",
    ],
  },
  {
    slug: "pc-gamer",
    source: "core",
    title: "PC gamer já montado: investigar desempenho sem comprar por palpite",
    snippet:
      "Avaliar uso de CPU e GPU, temperatura, frequência, memória e alimentação ajuda a distinguir limitação de desempenho, refrigeração e instabilidade",
    problem: "/problemas/computador-desliga-sozinho",
    guide: "/decisoes/trocar-componente-ou-reparar",
    regional: [
      "/servicos/pc-gamer/curitiba",
      "/servicos/pc-gamer/sao-jose-dos-pinhais",
    ],
  },
];
