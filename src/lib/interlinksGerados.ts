// GERADO por scripts/generate-interlinks.mjs — não editar à mão.
// Âncoras únicas em todo o site, derivadas do conteúdo curado de cada destino.

export type InterlinkContextual = {
  href: string;
  anchor: string;
  contexto: "servico" | "problema" | "bairro";
};

export const INTERLINKS_GERADOS: Record<string, InterlinkContextual[]> = {
  "/problemas/notebook-nao-liga": [
    {
      "href": "/servicos/manutencao-de-notebook",
      "anchor": "Avaliação de alimentação e inicialização do notebook",
      "contexto": "servico"
    },
    {
      "href": "/servicos/conserto-placa",
      "anchor": "Avaliação de placa quando a falha do circuito for indicada",
      "contexto": "servico"
    },
    {
      "href": "/problemas/computador-nao-da-imagem",
      "anchor": "Diferencie ausência de imagem com sinais de energia",
      "contexto": "problema"
    },
    {
      "href": "/problemas/notebook-nao-carrega",
      "anchor": "Investigue a alimentação quando o notebook não carrega",
      "contexto": "problema"
    }
  ],
  "/problemas/computador-lento": [
    {
      "href": "/servicos/manutencao-de-computador",
      "anchor": "Avaliação do gargalo de desempenho do computador",
      "contexto": "servico"
    },
    {
      "href": "/servicos/upgrade-ssd-ram",
      "anchor": "Upgrade de memória ou armazenamento quando o gargalo for confirmado",
      "contexto": "servico"
    },
    {
      "href": "/problemas/hd-fazendo-barulho",
      "anchor": "Interrompa a investigação de lentidão se o HD apresentar ruído mecânico",
      "contexto": "problema"
    },
    {
      "href": "/problemas/computador-esquentando",
      "anchor": "Investigue temperatura quando a lentidão aparece sob carga",
      "contexto": "problema"
    }
  ],
  "/problemas/wifi-instavel": [
    {
      "href": "/servicos/redes-e-wifi",
      "anchor": "Diagnóstico de cobertura e estabilidade da rede sem fio",
      "contexto": "servico"
    },
    {
      "href": "/servicos/suporte-home-office",
      "anchor": "Suporte quando a conexão compromete o trabalho remoto",
      "contexto": "servico"
    },
    {
      "href": "/problemas/impressora-nao-imprime",
      "anchor": "Investigue impressão quando a impressora também perde comunicação",
      "contexto": "problema"
    }
  ],
  "/problemas/tela-azul": [
    {
      "href": "/servicos/manutencao-de-computador",
      "anchor": "assistência Técnica de Computador em Curitiba para quem tem tela azul no Windows",
      "contexto": "servico"
    },
    {
      "href": "/servicos/formatacao",
      "anchor": "formatação de PC e Notebook em Curitiba para quem tem tela azul no Windows",
      "contexto": "servico"
    },
    {
      "href": "/problemas/computador-lento",
      "anchor": "Compare lentidão e travamentos que antecedem a tela azul",
      "contexto": "problema"
    },
    {
      "href": "/problemas/windows-nao-inicia",
      "anchor": "Se o erro impede a inicialização, investigue a partida do Windows",
      "contexto": "problema"
    },
    {
      "href": "/bairros/centro",
      "anchor": "atendimento em Centro para tela azul no Windows",
      "contexto": "bairro"
    }
  ],
  "/problemas/arquivos-apagados": [
    {
      "href": "/servicos/recuperacao-de-dados",
      "anchor": "recuperação de Dados em Curitiba para quem tem arquivos apagados ou disco que não abre",
      "contexto": "servico"
    },
    {
      "href": "/servicos/backup-para-empresas",
      "anchor": "backup para Empresas em Curitiba para quem tem arquivos apagados ou disco que não abre",
      "contexto": "servico"
    },
    {
      "href": "/problemas/hd-fazendo-barulho",
      "anchor": "Se o HD emite ruído mecânico, interrompa as tentativas de recuperação",
      "contexto": "problema"
    },
    {
      "href": "/problemas/notebook-molhado",
      "anchor": "Se houve contato com líquido, preserve o equipamento desligado",
      "contexto": "problema"
    },
    {
      "href": "/bairros/portao",
      "anchor": "atendimento em Portão para arquivos apagados ou disco que não abre",
      "contexto": "bairro"
    }
  ],
  "/problemas/computador-desliga-sozinho": [
    {
      "href": "/servicos/pc-gamer",
      "anchor": "manutenção de PC Gamer em Curitiba para quem tem computador desligando sozinho ou reiniciando do nada",
      "contexto": "servico"
    },
    {
      "href": "/servicos/manutencao-de-computador",
      "anchor": "assistência Técnica de Computador em Curitiba para quem tem computador desligando sozinho ou reiniciando do nada",
      "contexto": "servico"
    },
    {
      "href": "/problemas/computador-esquentando",
      "anchor": "Investigue temperatura quando o desligamento ocorre sob carga",
      "contexto": "problema"
    },
    {
      "href": "/problemas/notebook-nao-carrega",
      "anchor": "Se o notebook desliga sem o carregador, investigue a alimentação",
      "contexto": "problema"
    },
    {
      "href": "/bairros/santa-felicidade",
      "anchor": "atendimento em Santa Felicidade para computador desligando sozinho ou reiniciando do nada",
      "contexto": "bairro"
    }
  ],
  "/problemas/notebook-nao-carrega": [
    {
      "href": "/servicos/manutencao-de-notebook",
      "anchor": "assistência Técnica de Notebook em Curitiba para quem tem notebook conectado na tomada e a bateria não carrega",
      "contexto": "servico"
    },
    {
      "href": "/servicos/manutencao-de-computador",
      "anchor": "assistência Técnica de Computador em Curitiba para quem tem notebook conectado na tomada e a bateria não carrega",
      "contexto": "servico"
    },
    {
      "href": "/problemas/computador-desliga-sozinho",
      "anchor": "Se o notebook perde energia durante o uso, diferencie desligamento de falha de carga",
      "contexto": "problema"
    },
    {
      "href": "/problemas/notebook-nao-liga",
      "anchor": "Se não há sinais de energia, observe os limites da checagem externa",
      "contexto": "problema"
    },
    {
      "href": "/bairros/boa-vista",
      "anchor": "atendimento em Boa Vista para notebook conectado na tomada e a bateria não carrega",
      "contexto": "bairro"
    }
  ],
  "/problemas/hd-fazendo-barulho": [
    {
      "href": "/servicos/remocao-de-virus",
      "anchor": "remoção de Vírus e Malware em Curitiba para quem tem hD fazendo barulho",
      "contexto": "servico"
    },
    {
      "href": "/servicos/recuperacao-de-dados",
      "anchor": "recuperação de Dados em Curitiba para quem tem hD fazendo barulho",
      "contexto": "servico"
    },
    {
      "href": "/problemas/cheiro-de-queimado",
      "anchor": "Se houver também cheiro de queimado, desligue sem insistir",
      "contexto": "problema"
    },
    {
      "href": "/problemas/arquivos-apagados",
      "anchor": "Se os arquivos ficaram inacessíveis, priorize a preservação dos dados",
      "contexto": "problema"
    },
    {
      "href": "/bairros/bigorrilho",
      "anchor": "atendimento em Bigorrilho para hD fazendo barulho",
      "contexto": "bairro"
    }
  ],
  "/problemas/computador-nao-da-imagem": [
    {
      "href": "/servicos/manutencao-de-computador",
      "anchor": "assistência Técnica de Computador em Curitiba para quem tem computador liga mas não aparece imagem no monitor",
      "contexto": "servico"
    },
    {
      "href": "/servicos/conserto-monitor",
      "anchor": "conserto de Monitor em Curitiba para quem tem computador liga mas não aparece imagem no monitor",
      "contexto": "servico"
    },
    {
      "href": "/problemas/notebook-nao-liga",
      "anchor": "Se não há sinais de energia, investigue a alimentação antes do vídeo",
      "contexto": "problema"
    },
    {
      "href": "/problemas/computador-desliga-sozinho",
      "anchor": "Se a imagem desaparece junto com o desligamento, diferencie perda de energia",
      "contexto": "problema"
    },
    {
      "href": "/bairros/cabral",
      "anchor": "atendimento em Cabral para computador liga mas não aparece imagem no monitor",
      "contexto": "bairro"
    }
  ],
  "/problemas/cheiro-de-queimado": [
    {
      "href": "/servicos/manutencao-de-computador",
      "anchor": "assistência Técnica de Computador em Curitiba para quem tem cheiro de queimado no computador, fonte ou carregador",
      "contexto": "servico"
    },
    {
      "href": "/servicos/suporte-home-office",
      "anchor": "suporte Técnico para Home Office em Curitiba para quem tem cheiro de queimado no computador, fonte ou carregador",
      "contexto": "servico"
    },
    {
      "href": "/problemas/computador-nao-da-imagem",
      "anchor": "sintoma parecido: computador liga e não dá imagem — 6",
      "contexto": "problema"
    },
    {
      "href": "/problemas/notebook-molhado",
      "anchor": "compare com notebook molhado com água ou café",
      "contexto": "problema"
    },
    {
      "href": "/bairros/afonso-pena",
      "anchor": "atendimento em Afonso Pena para cheiro de queimado no computador, fonte ou carregador",
      "contexto": "bairro"
    }
  ],
  "/problemas/notebook-molhado": [
    {
      "href": "/servicos/conserto-placa",
      "anchor": "reparo de Placa Eletrônica em Curitiba para quem tem notebook molhado",
      "contexto": "servico"
    },
    {
      "href": "/servicos/manutencao-de-notebook",
      "anchor": "assistência Técnica de Notebook em Curitiba para quem tem notebook molhado",
      "contexto": "servico"
    },
    {
      "href": "/problemas/cheiro-de-queimado",
      "anchor": "Cheiro de queimado após líquido exige interromper a energização",
      "contexto": "problema"
    },
    {
      "href": "/problemas/notebook-nao-carrega",
      "anchor": "Se a carga falhou após o contato com líquido, não teste outro carregador",
      "contexto": "problema"
    },
    {
      "href": "/bairros/cruzeiro",
      "anchor": "atendimento em Cruzeiro para notebook molhado",
      "contexto": "bairro"
    }
  ],
  "/problemas/windows-nao-inicia": [
    {
      "href": "/servicos/formatacao",
      "anchor": "formatação de PC e Notebook em Curitiba para quem tem windows não inicia",
      "contexto": "servico"
    },
    {
      "href": "/servicos/remocao-de-virus",
      "anchor": "remoção de Vírus e Malware em Curitiba para quem tem windows não inicia",
      "contexto": "servico"
    },
    {
      "href": "/problemas/notebook-nao-liga",
      "anchor": "Diferencie falha de partida do Windows de ausência de energia",
      "contexto": "problema"
    },
    {
      "href": "/problemas/tela-azul",
      "anchor": "Se aparece um código de tela azul durante a partida, registre a mensagem",
      "contexto": "problema"
    },
    {
      "href": "/bairros/costeira",
      "anchor": "atendimento em Costeira para windows não inicia",
      "contexto": "bairro"
    }
  ],
  "/problemas/computador-esquentando": [
    {
      "href": "/servicos/pc-gamer",
      "anchor": "manutenção de PC Gamer em Curitiba para quem tem computador ou notebook esquentando demais",
      "contexto": "servico"
    },
    {
      "href": "/servicos/formatacao",
      "anchor": "formatação de PC e Notebook em Curitiba para quem tem computador ou notebook esquentando demais",
      "contexto": "servico"
    },
    {
      "href": "/problemas/computador-lento",
      "anchor": "Compare a lentidão que aparece após o aquecimento",
      "contexto": "problema"
    },
    {
      "href": "/problemas/computador-desliga-sozinho",
      "anchor": "Se o equipamento desliga sob carga, investigue a proteção térmica",
      "contexto": "problema"
    },
    {
      "href": "/bairros/guatupe",
      "anchor": "atendimento em Guatupê para computador ou notebook esquentando demais",
      "contexto": "bairro"
    }
  ],
  "/problemas/impressora-nao-imprime": [
    {
      "href": "/conserto-impressora-curitiba",
      "anchor": "Atendimento de impressora em Curitiba quando a avaliação for necessária",
      "contexto": "servico"
    },
    {
      "href": "/problemas/wifi-instavel",
      "anchor": "Compare a perda de conexão em outros dispositivos da rede",
      "contexto": "problema"
    }
  ],
  "/problemas/teclado-notebook-nao-funciona": [
    {
      "href": "/servicos/manutencao-de-notebook",
      "anchor": "assistência Técnica de Notebook em Curitiba para quem tem teclado do notebook não funciona ou falha algumas teclas",
      "contexto": "servico"
    },
    {
      "href": "/servicos/formatacao",
      "anchor": "formatação de PC e Notebook em Curitiba para quem tem teclado do notebook não funciona ou falha algumas teclas",
      "contexto": "servico"
    },
    {
      "href": "/problemas/notebook-molhado",
      "anchor": "Se o teclado falhou após líquido, interrompa o uso do notebook",
      "contexto": "problema"
    },
    {
      "href": "/bairros/sitio-cercado",
      "anchor": "atendimento em Sítio Cercado para teclado do notebook não funciona ou falha algumas teclas",
      "contexto": "bairro"
    }
  ]
};

export const interlinksDe = (path: string): InterlinkContextual[] =>
  INTERLINKS_GERADOS[path] ?? [];
