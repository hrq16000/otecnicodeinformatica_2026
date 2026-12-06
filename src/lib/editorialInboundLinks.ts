// ─────────────────────────────────────────────────────────────
// LINKS DE ENTRADA EDITORIAIS (Rodada 3G — Parte A1).
//
// Cada artigo aprovado precisa de, no mínimo, dois links internos
// contextuais: um vindo do hub /blog e um segundo vindo da página
// comercial mais relacionada.
//
// Fail-closed: a lista final é sempre filtrada por
// isEditorialApproved(). Artigo sem aprovação editorial válida
// (noindex) nunca aparece — mesmo que esteja mapeado aqui.
// Máximo de 3 artigos por página comercial.
// ─────────────────────────────────────────────────────────────

import { isEditorialApproved } from "@/lib/blogEditorialRegistry";

export interface EditorialInboundLink {
  slug: string;
  /** Texto do link — descritivo, sem promessa de resultado. */
  label: string;
  /** Frase curta de contexto, factual. */
  hint: string;
}

const MAX_POR_PAGINA = 3;

/** Página comercial → artigos aprovados semanticamente relacionados. */
const MAPA: Record<string, EditorialInboundLink[]> = {
  "/conserto-impressora-curitiba": [
    {
      slug: "como-imprimir-pdf-windows",
      label: "Como salvar ou imprimir em PDF no Windows sem impressora física",
      hint: "Saída de documento em PDF por impressão virtual ou exportação preservando estrutura e acessibilidade; não instalação de impressora física nem gestão de Microsoft 365."
    },
  ],
  "/quando-nao-compensa": [
    {
      slug: "quando-trocar-computador-ou-reparar",
      label: "Reparar, fazer upgrade ou trocar o computador? Como comparar as três decisões",
      hint: "Planejamento de ciclo de vida: custo total, compatibilidade, suporte e continuidade. A avaliação comercial de consertar ou não e o defeito isolado mantêm seus próprios owners."
    },
  ],
  "/servicos/upgrade-ssd-ram": [
    {
      slug: "ssd-nvme-nao-aparece-no-gerenciador-de-discos",
      label: "SSD aparece na BIOS mas não no Windows",
      hint: "Como inicializar, particionar e atribuir letra ao disco novo.",
    },
    {
      slug: "memoria-ram-insuficiente-sintomas",
      label: "Memória RAM insuficiente: sintomas",
      hint: "Como confirmar falta de memória no Gerenciador de Tarefas antes de comprar módulo.",
    },
    {
      slug: "testar-memoria-ram-memtest86",
      label: "Testar a memória RAM com Memtest86+",
      hint: "Passo a passo do teste fora do Windows e como isolar módulo e slot.",
    },
    {
      slug: "troquei-o-ssd-e-o-pc-so-abre-a-bios",
      label: "Troquei o SSD e o PC só abre a BIOS",
      hint: "Por que disco novo para no Setup e como configurar o slot M.2.",
    },
    {
      slug: "como-fazer-upgrade-ssd-nvme",
      label: "Upgrade para SSD NVMe: quando compensa",
      hint: "Como verificar compatibilidade e o que muda de fato no uso diário.",
    },
    {
      slug: "quando-trocar-hd-por-ssd",
      label: "Quando vale trocar o HD por SSD",
      hint: "Critérios técnicos para decidir entre manter o disco atual ou migrar para SSD.",
    },
    {
      slug: "como-escolher-uma-workstation",
      label: "Como escolher uma workstation profissional",
      hint: "Quando dimensionar uma máquina nova em vez de melhorar a atual.",
    },
      {
      slug: "como-clonar-hd-para-ssd",
      label: "Clonar HD para SSD: quando clonar e quando reinstalar",
      hint: "Critério de decisão, riscos na origem e conferências depois da cópia.",
    },
    {
      slug: "como-instalar-segundo-ssd-notebook",
      label: "Segundo SSD no notebook: quando cabe",
      hint: "Como confirmar slot M.2 livre e o limite real do caddy.",
    },
],
  "/servicos/remocao-de-virus": [
    {
      slug: "como-remover-virus-windows-iniciantes",
      label: "Remover vírus e adware sem quebrar o sistema",
      hint: "Limpeza em camadas, por que a infecção volta e quando reinstalar é a decisão certa.",
    },
    {
      slug: "como-saber-se-pc-tem-virus-malware",
      label: "Como saber se o PC tem vírus ou malware",
      hint: "Sinais que ajudam a diferenciar infecção de problema de hardware ou de sistema.",
    },
    {
      slug: "como-escolher-um-bom-antivirus",
      label: "Como escolher um antivírus",
      hint: "Critérios técnicos de escolha e como reconhecer falso antivírus.",
    },
    {
      slug: "como-proteger-computador-golpes-internet",
      label: "Como se proteger de golpes na internet",
      hint: "Padrões de phishing e falso suporte, e o que fazer nas primeiras horas.",
    },
  ],
  "/servicos/recuperacao-de-dados": [
    {
      slug: "hd-nao-e-reconhecido-na-bios-o-que-fazer",
      label: "Disco não reconhecido na BIOS: o que verificar",
      hint: "Sequência por energia, cabo e porta antes de falar em recuperação ou troca.",
    },
    {
      slug: "disco-com-setores-defeituosos-smart-o-que-fazer",
      label: "Setores defeituosos e SMART com alerta",
      hint: "Por que copiar vem antes de corrigir e quando o CHKDSK fica fora de questão.",
    },
    {
      slug: "como-recuperar-dados-hd-com-defeito",
      label: "Recuperação de dados de HD com defeito",
      hint: "Diferença entre falha lógica e mecânica e o que evitar nos primeiros minutos.",
    },
    {
      slug: "backup-como-proteger-seus-arquivos",
      label: "Backup: como proteger seus arquivos",
      hint: "Rotinas de cópia que reduzem a dependência de recuperação de dados.",
    },
  ],
  "/seguranca-dos-dados": [
    {
      slug: "backup-como-proteger-seus-arquivos",
      label: "Backup: como proteger seus arquivos",
      hint: "O que preparar antes de entregar o equipamento e como manter cópias próprias.",
    },
    {
      slug: "organizacao-de-ti-para-pequenos-escritorios",
      label: "Como organizar a informática de um pequeno escritório",
      hint: "Acessos, responsáveis e limites de sistemas mantidos por terceiros.",
    },
    {
      slug: "como-fazer-backup-na-nuvem",
      label: "Backup na nuvem que pode ser restaurado",
      hint: "Como separar sincronização, retenção e cópia independente antes de confiar nos arquivos.",
    },
  ],
  "/servicos/redes-e-wifi": [
    {
      slug: "internet-lenta-provedor-ou-roteador",
      label: "Internet lenta: é o provedor ou o roteador?",
      hint: "Três medições que separam a entrega da operadora da limitação interna.",
    },
    {
      slug: "impressora-offline-como-resolver",
      label: "Impressora offline: como resolver",
      hint: "Por que o endereço da impressora se perde e como corrigir a porta cadastrada.",
    },
    {
      slug: "como-configurar-roteador-wifi-iniciantes",
      label: "Como configurar um roteador Wi-Fi do zero",
      hint: "Ordem correta das etapas, faixas 2,4/5 GHz e os ajustes de segurança que importam.",
    },
    {
      slug: "como-saber-quem-esta-usando-meu-wifi",
      label: "Quem está usando o seu Wi-Fi",
      hint: "Como identificar dispositivos e retomar o controle da rede doméstica.",
    },
    {
      slug: "como-melhorar-sinal-wifi-em-casa",
      label: "Como melhorar o sinal de Wi-Fi em casa",
      hint: "Ajustes de posicionamento e rede local antes de considerar troca de equipamento.",
    },
    {
      slug: "organizacao-de-ti-para-pequenos-escritorios",
      label: "Como organizar a informática de um pequeno escritório",
      hint: "Como mapear pontos de rede, energia e equipamentos críticos do escritório.",
    },
    {
      slug: "como-instalar-impressora-windows-passo-a-passo",
      label: "Impressora em rede: por que ela some da lista",
      hint: "Endereço reservado no roteador, driver oficial e o que trava a fila de impressão.",
    },
    {
      slug: "como-conectar-wifi-tv-nao-conecta",
      label: "Smart TV que não conecta no Wi-Fi",
      hint: "Como separar cobertura, faixa de 5 GHz e isolamento de rede de defeito do aparelho.",
    },
  ],
  "/empresa-de-ti-curitiba": [
    {
      slug: "organizacao-de-ti-para-pequenos-escritorios",
      label: "Como organizar a informática de um pequeno escritório",
      hint: "Inventário, arquivos, acessos e rotina de manutenção antes de contratar suporte.",
    },
    {
      slug: "como-escolher-uma-workstation",
      label: "Como escolher uma workstation profissional",
      hint: "Levantamento de requisitos antes de definir peças de uma estação de trabalho.",
    },
    {
      slug: "office-365-guia-completo-empresas",
      label: "Microsoft 365 para empresas: escolha de licença, implantação e suporte",
      hint: "Seleção de licença, implantação e aceitação empresarial de Microsoft 365; não configuração de uma conta Outlook nem comparação pessoal de assinatura."
    },
  ],
  "/servicos/suporte-tecnico-empresarial": [
    {
      slug: "organizacao-de-ti-para-pequenos-escritorios",
      label: "Como organizar a informática de um pequeno escritório",
      hint: "O que registrar e documentar antes de acionar suporte avulso ou recorrente.",
    },
  ],
  "/servicos/manutencao-preventiva-empresas": [
    {
      slug: "organizacao-de-ti-para-pequenos-escritorios",
      label: "Como organizar a informática de um pequeno escritório",
      hint: "Calendário de verificações e prioridades para reduzir improvisos.",
    },
  ],
  "/servicos/backup-para-empresas": [
    {
      slug: "organizacao-de-ti-para-pequenos-escritorios",
      label: "Como organizar a informática de um pequeno escritório",
      hint: "Onde os arquivos moram, quem responde por eles e como testar a restauração.",
    },
      {
      slug: "ransomware-como-proteger-empresa",
      label: "Ransomware em pequenas empresas: como o ataque entra",
      hint: "Vetores reais, por que o backup conectado cai junto e o que fazer nas primeiras horas.",
    },
    {
      slug: "backup-nuvem-empresas-qual-escolher",
      label: "Backup em nuvem: sincronização não é backup",
      hint: "Critérios de retenção, imutabilidade e o teste mensal de restauração.",
    },
],
  "/servicos/conserto-tv": [
    {
      slug: "como-conectar-wifi-tv-nao-conecta",
      label: "Smart TV não conecta no Wi-Fi: rede ou defeito?",
      hint: "O teste que separa problema de rede de falha no módulo Wi-Fi da TV.",
    },
  ],
  "/servicos/formatacao": [
    {
      slug: "ssd-nao-aparece-no-instalador-do-windows",
      label: "SSD não aparece no instalador do Windows",
      hint: "Como separar firmware, controlador, driver e falha física antes de apagar partições.",
    },
    {
      slug: "como-formatar-pc-sem-perder-arquivos",
      label: "Formatar sem perder arquivos: o guia",
      hint: "Quando reinstalar resolve, como preservar arquivos e a diferença entre redefinir e instalar do zero.",
    },
    {
      slug: "quanto-custa-formatar-um-computador",
      label: "Quanto custa formatar um computador",
      hint: "O que forma o valor: modalidade, tempo técnico, backup, licença e o que não está incluso.",
    },
    {
      slug: "windows-11-lento-como-resolver",
      label: "Windows 11 lento: achar a causa real",
      hint: "Como medir qual recurso satura antes de otimizar, trocar peça ou reinstalar.",
    },
    {
      slug: "como-remover-virus-windows-iniciantes",
      label: "Remover vírus e adware sem quebrar o sistema",
      hint: "Quando limpeza resolve e quando reinstalação com backup verificado é o caminho.",
    },
  ],
  "/servicos/montagem-de-pc": [
    {
      slug: "como-escolher-uma-workstation",
      label: "Como escolher uma workstation profissional",
      hint: "Critérios de requisitos, componentes e limites antes de montar a estação.",
    },
    {
      slug: "como-testar-fonte-de-alimentacao-pc",
      label: "Testar a fonte do PC sem trocar peça boa",
      hint: "O que cada teste prova, por que só a medição sob carga decide e quando trocar.",
    },
  ],
  "/servicos/manutencao-de-computador": [
    {
      slug: "windows-update-travado-desfazendo-alteracoes",
      label: "Atualização travada e reversão: como agir",
      hint: "Como diferenciar interface parada de processo parado antes de forçar o desligamento.",
    },
    {
      slug: "webcam-usb-nao-e-detectada",
      label: "Webcam USB não é detectada",
      hint: "Porta, cabo, hub e driver: eliminação em ordem para câmeras externas.",
    },
    {
      slug: "computador-sem-som-o-que-verificar",
      label: "Computador sem som: sequência de verificação",
      hint: "Da saída padrão ao driver, sem reinstalar o sistema por causa de áudio.",
    },
    {
      slug: "botao-power-nao-funciona-jump-start-placa-mae",
      label: "Botão power não funciona: teste pelo conector",
      hint: "Como isolar o botão frontal antes de suspeitar da fonte ou da placa.",
    },
    {
      slug: "curto-circuito-placa-mae-como-identificar",
      label: "Curto-circuito na placa-mãe: como identificar",
      hint: "O que significa a partida abortada e como isolar o componente responsável.",
    },
    {
      slug: "bios-corrompida-reset-cmos-atualizacao",
      label: "BIOS corrompida: reset de CMOS e recuperação",
      hint: "Diferença entre perda de configuração e firmware corrompido, com o procedimento de cada caso.",
    },
    {
      slug: "limpar-arquivos-temporarios-windows",
      label: "Limpar arquivos temporários com segurança",
      hint: "O que a limpeza do Windows realmente apaga e por que espaço livre afeta a velocidade.",
    },
    {
      slug: "codigos-de-erro-tela-azul-windows",
      label: "Códigos de erro da tela azul",
      hint: "O que MEMORY_MANAGEMENT, IRQL e WHEA indicam e por onde começar.",
    },
    {
      slug: "computador-entra-direto-na-bios",
      label: "Computador entra direto na BIOS: por quê",
      hint: "Triagem entre disco não detectado, modo de boot, bateria CMOS e Fast Boot.",
    },
    {
      slug: "erro-no-bootable-device-como-resolver",
      label: "Erro \"No Bootable Device\": como resolver",
      hint: "O que fazer quando a BIOS vê o disco, mas o sistema não inicia.",
    },
  ],
  "/servicos/computador-nao-liga": [
    {
      slug: "computador-entra-direto-na-bios",
      label: "Computador entra direto na BIOS: por quê",
      hint: "Triagem entre disco não detectado, modo de boot, bateria CMOS e Fast Boot.",
    },
    {
      slug: "como-testar-fonte-de-alimentacao-pc",
      label: "Testar a fonte do PC sem trocar peça boa",
      hint: "Como separar defeito de energia de defeito de placa antes de comprar peça.",
    },
    {
      slug: "como-diagnosticar-placa-mae-defeituosa",
      label: "Placa-mãe defeituosa: como confirmar",
      hint: "Inspeção visual, montagem mínima e eliminação registrada passo a passo.",
    },
  ],
  "/servicos/conserto-placa": [
    {
      slug: "como-diagnosticar-placa-mae-defeituosa",
      label: "Placa-mãe defeituosa: como confirmar",
      hint: "Quando o veredito é placa e quando reparo eletrônico ainda compensa.",
    },
    {
      slug: "como-testar-fonte-de-alimentacao-pc",
      label: "Testar a fonte antes de acusar a placa",
      hint: "Descarte de energia com medição sob carga e substituição controlada.",
    },
  ],
  "/servicos/manutencao-de-notebook": [
    {
      slug: "notebook-superaquecendo-o-que-fazer",
      label: "Notebook superaquecendo: o que fazer",
      hint: "Verificações de refrigeração e sinais que indicam limpeza interna.",
    },
    {
      slug: "como-limpar-notebook-por-dentro",
      label: "Limpeza interna de notebook: o que muda de verdade",
      hint: "Como a poeira compactada derruba a refrigeração e o que a limpeza não resolve.",
    },
    {
      slug: "como-trocar-pasta-termica-notebook",
      label: "Troca de pasta térmica: quando faz sentido",
      hint: "Como separar interface térmica de obstrução antes de abrir o equipamento.",
    },
  ],
  "/diagnostico-tecnico": [
    {
      slug: "webcam-nao-funciona-o-que-verificar",
      label: "Webcam não funciona: o que verificar",
      hint: "Ordem de checagem do sensor ao aplicativo, sem trocar peça no escuro.",
    },
    {
      slug: "windows-update-nao-funciona-o-que-verificar",
      label: "Windows Update não funciona: por onde começar",
      hint: "Triagem por estágio antes de qualquer comando, sem desativar serviços.",
    },
    {
      slug: "diagnostico-tecnico-por-que-e-pago",
      label: "Por que o diagnóstico técnico exige trabalho: como avaliar evidências antes do reparo",
      hint: "Método de investigação e interpretação de evidências, o que pedir na conclusão e como validar resultados. Condições comerciais são exclusivas da página canônica."
    },
  ],
};

/** Artigos aprovados a exibir na página comercial informada. */
export function getEditorialInboundLinks(path: string): EditorialInboundLink[] {
  const clean = path.replace(/\/$/, "") || "/";
  const itens = MAPA[clean] ?? [];
  return itens.filter((i) => isEditorialApproved(i.slug)).slice(0, MAX_POR_PAGINA);
}

/** Páginas comerciais com link de entrada editorial configurado. */
export const EDITORIAL_INBOUND_PATHS = Object.keys(MAPA);
