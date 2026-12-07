// ─────────────────────────────────────────────────────────────
// MANIFESTO DE FONTES EDITORIAIS — PROMPT 32 (revisão técnica).
//
// Fonte única e tipada das referências primárias consultadas para os
// oito conteúdos-piloto. Regras inegociáveis:
//
//   • Uma fonte só é cadastrada se foi REALMENTE consultada, a URL foi
//     confirmada e ela sustenta uma afirmação concreta do texto.
//   • Nenhuma fonte inventada, presumida ou reescrita por IA.
//   • Apenas domínios oficiais / padrões / pesquisa primária.
//   • `factChecked` NÃO é preenchido automaticamente. Enquanto a
//     revisão material não for concluída, permanece `false`.
//   • Este manifesto NÃO aprova nem indexa artigo algum. A única fonte
//     de indexabilidade continua sendo APPROVED_EDITORIAL_CONTENT
//     (vazio) em blogEditorialRegistry.ts.
//
// `accessedAt` é a data real da consulta às fontes (não a data de build
// e não uma data de aprovação editorial).
// ─────────────────────────────────────────────────────────────

export type SourceType = "official" | "standard" | "primary_research";

/** Status técnico separado do status editorial. Nunca torna um artigo aprovado. */
export type TechnicalReviewStatus = "pending" | "reviewed" | "blocked";

export interface EditorialSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** Data ISO real da consulta. */
  accessedAt: string;
  sourceType: SourceType;
  /** Afirmações do texto que esta fonte sustenta. */
  supports: string[];
}

export interface ArticleSourceManifest {
  slug: string;
  /** IDs de EditorialSource que sustentam o artigo. */
  sources: string[];
  /** Estado da revisão técnica (estrutural + material). */
  technicalReview: TechnicalReviewStatus;
  /** true SOMENTE quando toda afirmação material foi verificada. */
  factChecked: boolean;
  /** Data ISO da checagem — apenas se realmente executada e concluída. */
  factCheckedAt?: string;
  /**
   * true quando o artigo se sustenta exclusivamente em conhecimento técnico
   * estável (sem afirmação instável/dependente de versão ou fabricante) e,
   * por isso, pode ficar "reviewed" sem fontes visíveis. Justificado em notes.
   */
  stableKnowledge?: boolean;
  notes?: string;
}


// Domínios permitidos para fontes primárias/oficiais. Qualquer URL fora
// desta lista é rejeitada pelo gate a menos que reclassificada.
export const ALLOWED_SOURCE_HOSTS = [
  "linuxmint-installation-guide.readthedocs.io",
  "www.debian.org",
  "wiki.archlinux.org",
  "www.fedoraproject.org",
  "xubuntu.org",
  "lubuntu.me",
  "docs.github.com",
  "stability.ai",
  "grok.com",
  "docs.grok.com",
  "www.eset.com", // ESET: documentação do fornecedor, não benchmark independente.
  // F5 R8 lote 2 — documentação oficial e pesquisa primária da taxonomia de modelos.
  "developers.google.com",
  "arxiv.org",
  "support.apple.com",
  // F3 R8: fabricante de instrumentos de teste de cabeamento; documentação primária.
  "www.flukenetworks.com",
  // F4 R8 — hosts oficiais das fontes primárias consultadas (R7 F2/F5).
  "lmstudio.ai",
  "n8n.io",
  "support.n8n.io",
  "www.make.com",
  "help.make.com",
  "developers.openai.com",
  "help.openai.com",
  "www.se.com",
  "iportal.se.com",
  "download.se.com",
  "www.seagate.com",
  "www.amd.com",
  "br.msi.com",
  "download-2.msi.com",
  "www.gnu.org",
  "httpd.apache.org",
  "nginx.org",
  "microsoft.com",
  "learn.microsoft.com",
  "support.microsoft.com",
  "www.microsoft.com",
  "cisa.gov",
  "www.cisa.gov",
  "cert.br",
  "cartilha.cert.br",
  "nist.gov",
  "www.nist.gov",
  "csrc.nist.gov",
  "pages.nist.gov",
  "wi-fi.org",
  "www.wi-fi.org",
  "support.google.com",
  "nvmexpress.org",
  "www.nvmexpress.org",
  "fcc.gov",
  "www.fcc.gov",
  "memtest.org",
  "www.memtest.org",
  "docs.netgate.com",
  "www.tp-link.com",
  "ubuntu.com",
  "man.openbsd.org",
  "dnf5.readthedocs.io",
  "documentation.ubuntu.com",
  "samba.org",
  "rsync.samba.org",
  "www.samba.org",
  "www.wireguard.com",
  "wireguard.com",
  "openvpn.net",
  "www.kingston.com",
  "edc.intel.com",
  "intel.com",
  "www.intel.com",
  "nsa.gov",
  "www.nsa.gov",
  "www.dell.com",
  "support.hp.com",
  "www.asus.com",
  "www.gov.br",
  "download.lenovo.com",
  "acm.org",
  "www.acm.org",
  "ccecc.acm.org",
  "csed.acm.org",
] as const;

// ─────────────────────────────────────────────────────────────
// FONTES CONSULTADAS (URLs confirmadas em 2026-07-12).
// ─────────────────────────────────────────────────────────────
export const EDITORIAL_SOURCES: Record<string, EditorialSource> = {
  "seagate-smart-warning-20261101": {
    id: "seagate-smart-warning-20261101",
    title: "My system reported a S.M.A.R.T. error on the drive",
    publisher: "Seagate Support",
    url: "https://www.seagate.com/support/kb/my-system-reported-a-smart-error-on-the-drive-184619en/",
    accessedAt: "2026-11-01",
    sourceType: "official",
    supports: ["Um alerta SMART requer preservação dos dados; ele não permite prever precisamente quando a unidade falhará."],
  },
  "seagate-smart-interpretation-20261101": {
    id: "seagate-smart-interpretation-20261101",
    title: "How do I interpret SMART diagnostic utilities results?",
    publisher: "Seagate Support",
    url: "https://www.seagate.com/em/en/support/kb/how-do-i-interpret-smart-diagnostic-utilities-results-203971en/",
    accessedAt: "2026-11-01",
    sourceType: "official",
    supports: ["Atributos e limiares dependem da implementação do fabricante; valores de ferramentas de terceiros não devem ser interpretados como regras universais."],
  },
  "ms-migration-external-20261102": {
    id: "ms-migration-external-20261102", title: "Mover arquivos usando armazenamento externo", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/move-your-files-to-a-new-windows-pc-using-an-external-storage-device",
    accessedAt: "2026-11-02", sourceType: "official", supports: ["Copiar arquivos de diferentes pastas e conferir o destino antes de ejetar a unidade."],
  },
  "ms-migration-onedrive-20261102": {
    id: "ms-migration-onedrive-20261102", title: "Migrar arquivos com OneDrive", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/onedrive/windows/move-files-to-a-new-windows-pc-using-onedrive",
    accessedAt: "2026-11-02", sourceType: "official", supports: ["Confirmar envio pela Web e usar a mesma conta no computador novo."],
  },
  "ms-migration-on-demand-20261102": {
    id: "ms-migration-on-demand-20261102", title: "Arquivos Sob Demanda do OneDrive", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/onedrive/save-disk-space-with-onedrive-files-on-demand-for-windows",
    accessedAt: "2026-11-02", sourceType: "official", supports: ["Itens somente online, disponibilidade offline e propagação de exclusões sincronizadas."],
  },
  "ms-migration-apps-20261102": {
    id: "ms-migration-apps-20261102", title: "Backup e restauração com Backup do Windows", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/back-up-and-restore-with-windows-backup",
    accessedAt: "2026-11-02", sourceType: "official", supports: ["Restauração de atalhos e preferências não equivale a instalar todos os aplicativos."],
  },
  "ms-migration-hash-20261102": {
    id: "ms-migration-hash-20261102", title: "Get-FileHash", publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/powershell/module/microsoft.powershell.utility/get-filehash?view=powershell-7.5",
    accessedAt: "2026-11-02", sourceType: "official", supports: ["Comparação do conteúdo de arquivos por SHA-256, com caminhos literais."],
  },
  "ms-migration-reset-20261102": {
    id: "ms-migration-reset-20261102", title: "Restaurar o computador: opções e limites", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/reset-your-pc",
    accessedAt: "2026-11-02", sourceType: "official", supports: ["Backup e chave de recuperação antes de redefinir; limpeza doméstica não atende padrões industriais de eliminação."],
  },
  "wifi-windows-20261104": {
    id: "wifi-windows-20261104", title: "Diagnóstico de Wi-Fi no Windows", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows",
    accessedAt: "2026-11-04", sourceType: "official", supports: ["Verificação de rádio, adaptador, driver e frequência no Windows."],
  },
  "wifi-scan-intel-20261104": {
    id: "wifi-scan-intel-20261104", title: "Redes ausentes na lista de Wi-Fi", publisher: "Intel Support",
    url: "https://www.intel.com/content/www/us/en/support/articles/000059260/wireless.html",
    accessedAt: "2026-11-04", sourceType: "official", supports: ["Relação entre canal, DFS e detecção em adaptadores Intel."],
  },
  "wifi-6ghz-intel-20261104": {
    id: "wifi-6ghz-intel-20261104", title: "Requisitos para Wi-Fi em 6 GHz", publisher: "Intel Support",
    url: "https://www.intel.com/content/www/us/en/support/articles/000059385/wireless/intel-wi-fi-6e-products.html",
    accessedAt: "2026-11-04", sourceType: "official", supports: ["Compatibilidade de adaptador, sistema, driver e regras locais em 6 GHz."],
  },
  "r8-f2-linux-vs-windows-diferencas-qual-escolher-1": {
    id: "r8-f2-linux-vs-windows-diferencas-qual-escolher-1",
    publisher: "Microsoft",
    title: "WSL e integração com Windows",
    url: "https://learn.microsoft.com/pt-br/windows/wsl/about",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Limites e uso de ferramentas Linux no Windows"
    ]
  },
  "r8-f2-linux-vs-windows-diferencas-qual-escolher-2": {
    id: "r8-f2-linux-vs-windows-diferencas-qual-escolher-2",
    publisher: "Microsoft",
    title: "Opções de distribuição de aplicativos Windows",
    url: "https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/choose-distribution-path",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Instalação por mecanismos diferentes"
    ]
  },
  "r8-f2-linux-vs-windows-diferencas-qual-escolher-3": {
    id: "r8-f2-linux-vs-windows-diferencas-qual-escolher-3",
    publisher: "Canonical",
    title: "Ciclo de versões Ubuntu",
    url: "https://ubuntu.com/about/release-cycle",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Suporte LTS e versões intermediárias"
    ]
  },
  "r8-f2-linux-vs-windows-diferencas-qual-escolher-4": {
    id: "r8-f2-linux-vs-windows-diferencas-qual-escolher-4",
    publisher: "Canonical",
    title: "Risco de pacotes DEB de fontes externas",
    url: "https://documentation.ubuntu.com/security/common-mistakes/deb-download-archive/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Integridade e origem de pacotes"
    ]
  },
  "r8-f2-ubuntu-packages": {
    id: "r8-f2-ubuntu-packages",
    title: "Ubuntu — pacotes snap e deb",
    publisher: "Canonical",
    url: "https://ubuntu.com/desktop/docs/en/26.04/explanation/snap-and-deb-packages/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Formas de instalação, repositórios e atualizações no Ubuntu."
    ]
  },
  "r8-f2-distribuicoes-linux-qual-melhor-para-voce-1": {
    id: "r8-f2-distribuicoes-linux-qual-melhor-para-voce-1",
    publisher: "Canonical",
    title: "Ciclo de lançamento e suporte Ubuntu",
    url: "https://ubuntu.com/about/release-cycle",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "LTS, intermediárias e cobertura"
    ]
  },
  "r8-f2-distribuicoes-linux-qual-melhor-para-voce-2": {
    id: "r8-f2-distribuicoes-linux-qual-melhor-para-voce-2",
    publisher: "Linux Mint",
    title: "Escolher a edição",
    url: "https://linuxmint-installation-guide.readthedocs.io/en/latest/choose.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Cinnamon, MATE, Xfce"
    ]
  },
  "r8-f2-distribuicoes-linux-qual-melhor-para-voce-3": {
    id: "r8-f2-distribuicoes-linux-qual-melhor-para-voce-3",
    publisher: "Debian",
    title: "Releases Debian",
    url: "https://www.debian.org/releases/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Stable e demais ramos"
    ]
  },
  "r8-f2-distribuicoes-linux-qual-melhor-para-voce-4": {
    id: "r8-f2-distribuicoes-linux-qual-melhor-para-voce-4",
    publisher: "Arch Linux",
    title: "Descrição da distribuição",
    url: "https://wiki.archlinux.org/title/Arch_Linux",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Modelo rolling release"
    ]
  },
  "r8-f2-distribuicoes-linux-qual-melhor-para-voce-5": {
    id: "r8-f2-distribuicoes-linux-qual-melhor-para-voce-5",
    publisher: "Arch Linux",
    title: "Manutenção do sistema",
    url: "https://wiki.archlinux.org/title/partial_upgrade",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Atualizações parciais não suportadas"
    ]
  },
  "r8-f2-distribuicoes-linux-qual-melhor-para-voce-6": {
    id: "r8-f2-distribuicoes-linux-qual-melhor-para-voce-6",
    publisher: "Fedora Project",
    title: "Fedora Workstation — ciclo de manutenção e desktop",
    url: "https://www.fedoraproject.org/workstation/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "GNOME e manutenção aproximada de 13 meses por versão"
    ]
  },
  "r8-f2-linux-para-pc-antigo-leve-rapido-1": {
    id: "r8-f2-linux-para-pc-antigo-leve-rapido-1",
    publisher: "Xubuntu",
    title: "Download e requisitos do Xubuntu",
    url: "https://xubuntu.org/download/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Arquitetura e requisitos de download"
    ]
  },
  "r8-f2-linux-para-pc-antigo-leve-rapido-2": {
    id: "r8-f2-linux-para-pc-antigo-leve-rapido-2",
    publisher: "Xubuntu",
    title: "Calendário das versões",
    url: "https://xubuntu.org/releases/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Datas de suporte por release"
    ]
  },
  "r8-f2-linux-para-pc-antigo-leve-rapido-3": {
    id: "r8-f2-linux-para-pc-antigo-leve-rapido-3",
    publisher: "Lubuntu",
    title: "Imagens oficiais",
    url: "https://lubuntu.me/downloads/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Versões e mídias disponíveis"
    ]
  },
  "r8-f2-linux-para-pc-antigo-leve-rapido-4": {
    id: "r8-f2-linux-para-pc-antigo-leve-rapido-4",
    publisher: "Canonical",
    title: "Verificação de integridade da imagem",
    url: "https://documentation.ubuntu.com/security/software-integrity/image-verification/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Verificação de ISO"
    ]
  },
  "r8-f2-linux-para-pc-antigo-leve-rapido-5": {
    id: "r8-f2-linux-para-pc-antigo-leve-rapido-5",
    publisher: "Canonical",
    title: "Experimentar Ubuntu Desktop",
    url: "https://ubuntu.com/desktop/docs/en/latest/tutorial/try-ubuntu-desktop/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Teste live antes de instalar"
    ]
  },
  "r8-f2-ubuntu-2604": {
    id: "r8-f2-ubuntu-2604",
    title: "Ubuntu — notas da versão 26.04 LTS",
    publisher: "Canonical",
    url: "https://documentation.ubuntu.com/release-notes/26.04/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Requisitos da edição Desktop e menção a Xubuntu/Lubuntu com 2 GB ou mais; não equivale a garantia de fluidez."
    ]
  },
  "r8-f2-como-criar-conta-usuario-windows-criancas-1": {
    id: "r8-f2-como-criar-conta-usuario-windows-criancas-1",
    publisher: "Microsoft",
    title: "Adicionar pessoas ao grupo familiar",
    url: "https://support.microsoft.com/pt-br/family-safety/add-people-to-your-family-group",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Convites de membros e organizadores"
    ]
  },
  "r8-f2-como-criar-conta-usuario-windows-criancas-2": {
    id: "r8-f2-como-criar-conta-usuario-windows-criancas-2",
    publisher: "Microsoft",
    title: "Conectar dispositivo ao grupo",
    url: "https://support.microsoft.com/pt-br/family-safety/how-to-connect-a-device-to-a-microsoft-account",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Vincular sessões e dispositivos"
    ]
  },
  "r8-f2-como-criar-conta-usuario-windows-criancas-3": {
    id: "r8-f2-como-criar-conta-usuario-windows-criancas-3",
    publisher: "Microsoft",
    title: "Funções, permissões e compartilhamento",
    url: "https://support.microsoft.com/pt-br/family-safety/roles-permissions-and-data-sharing-in-family-safety",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Organizadores, membros e transparência"
    ]
  },
  "r8-f2-como-criar-conta-usuario-windows-criancas-4": {
    id: "r8-f2-como-criar-conta-usuario-windows-criancas-4",
    publisher: "Microsoft",
    title: "Filtros de sites e pesquisas",
    url: "https://support.microsoft.com/pt-br/family-safety/filter-websites-and-searches-using-microsoft-family-safety",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Limite de filtro Edge e conta"
    ]
  },
  "r8-f2-como-criar-conta-usuario-windows-criancas-5": {
    id: "r8-f2-como-criar-conta-usuario-windows-criancas-5",
    publisher: "Microsoft",
    title: "Limites de tempo de tela",
    url: "https://support.microsoft.com/pt-br/family-safety/set-screen-time-limits-across-devices",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Configuração de tempo por dispositivo"
    ]
  },
  "r8-f2-como-criar-conta-usuario-windows-criancas-6": {
    id: "r8-f2-como-criar-conta-usuario-windows-criancas-6",
    publisher: "Microsoft",
    title: "Filtrar aplicativos e jogos",
    url: "https://support.microsoft.com/pt-br/family-safety/filter-apps-and-games-with-microsoft-edge",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Configuração de filtros de aplicativos e jogos"
    ]
  },
  "r8-f2-como-criar-conta-usuario-windows-criancas-7": {
    id: "r8-f2-como-criar-conta-usuario-windows-criancas-7",
    publisher: "Microsoft",
    title: "Relatórios de atividade",
    url: "https://support.microsoft.com/pt-br/family-safety/view-device-and-app-use-with-family-safety-activity-reporting",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Dados de atividade e opções"
    ]
  },
  "r8-f2-como-criar-conta-usuario-windows-criancas-8": {
    id: "r8-f2-como-criar-conta-usuario-windows-criancas-8",
    publisher: "Microsoft",
    title: "Solução de problemas do Family Safety",
    url: "https://support.microsoft.com/pt-br/family-safety/troubleshooting-microsoft-family-safety",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Verificação do vínculo e regras"
    ]
  },
  "r8-f2-ms-family-deprecation": {
    id: "r8-f2-ms-family-deprecation",
    title: "Microsoft — descontinuação futura do aplicativo Family Safety para Windows",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/en-us/servicing/os/windows/docs/2026/11/microsoft-family-safety-app-for-windows-deprecation",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Comunicado de novembro de 2026: migração de gestão para portal Web ou aplicativo móvel; funcionalidade não encerrada."
    ]
  },
  "r8-f5-melhores-ferramentas-ia-gratuitas-2026-1": {
    id: "r8-f5-melhores-ferramentas-ia-gratuitas-2026-1",
    title: "OpenAI — perguntas frequentes do ChatGPT Free",
    url: "https://help.openai.com/pt-br/articles/9275245-chatgpt-free-tier-faq",
    publisher: "OpenAI",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "perguntas frequentes do ChatGPT Free"
    ]
  },
  "r8-f5-melhores-ferramentas-ia-gratuitas-2026-2": {
    id: "r8-f5-melhores-ferramentas-ia-gratuitas-2026-2",
    title: "OpenAI — o que é ChatGPT Plus",
    url: "https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus",
    publisher: "OpenAI",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "o que é ChatGPT Plus"
    ]
  },
  "r8-f5-melhores-ferramentas-ia-gratuitas-2026-3": {
    id: "r8-f5-melhores-ferramentas-ia-gratuitas-2026-3",
    title: "Google — limites e recursos do Gemini",
    url: "https://support.google.com/gemini/answer/16275805?gl=US&hl=en",
    publisher: "Google",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "limites e recursos do Gemini"
    ]
  },
  "r8-f5-melhores-ferramentas-ia-gratuitas-2026-4": {
    id: "r8-f5-melhores-ferramentas-ia-gratuitas-2026-4",
    title: "GitHub — planos do Copilot",
    url: "https://docs.github.com/en/copilot/get-started/plans",
    publisher: "GitHub",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "planos do Copilot"
    ]
  },
  "r8-f5-melhores-ferramentas-ia-gratuitas-2026-5": {
    id: "r8-f5-melhores-ferramentas-ia-gratuitas-2026-5",
    title: "LM Studio — uso offline",
    url: "https://lmstudio.ai/docs/app/offline",
    publisher: "LM Studio",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "uso offline"
    ]
  },
  "r8-f5-melhores-ferramentas-ia-gratuitas-2026-6": {
    id: "r8-f5-melhores-ferramentas-ia-gratuitas-2026-6",
    title: "Stability AI — termos de licenciamento dos modelos",
    url: "https://stability.ai/license",
    publisher: "Stability AI",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "termos de licenciamento dos modelos"
    ]
  },
  "r8-f5-melhores-ferramentas-ia-gratuitas-2026-7": {
    id: "r8-f5-melhores-ferramentas-ia-gratuitas-2026-7",
    title: "OpenAI — benefício de créditos API para assinaturas elegíveis",
    url: "https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions",
    publisher: "OpenAI",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Créditos de API condicionais, separação de cobrança"
    ]
  },
  "r8-f5-melhores-ias-para-programacao-2026-1": {
    id: "r8-f5-melhores-ias-para-programacao-2026-1",
    title: "GitHub — planos do Copilot",
    url: "https://docs.github.com/en/copilot/get-started/plans",
    publisher: "GitHub",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "planos do Copilot"
    ]
  },
  "r8-f5-melhores-ias-para-programacao-2026-2": {
    id: "r8-f5-melhores-ias-para-programacao-2026-2",
    title: "OpenAI — perguntas frequentes do ChatGPT Free",
    url: "https://help.openai.com/pt-br/articles/9275245-chatgpt-free-tier-faq",
    publisher: "OpenAI",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "perguntas frequentes do ChatGPT Free"
    ]
  },
  "r8-f5-melhores-ias-para-programacao-2026-3": {
    id: "r8-f5-melhores-ias-para-programacao-2026-3",
    title: "NIST — perfil de risco para IA generativa (AI 600-1)",
    url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence",
    publisher: "NIST",
    accessedAt: "2026-12-05",
    sourceType: "standard",
    supports: [
      "perfil de risco para IA generativa (AI 600-1)"
    ]
  },
  "r8-f5-melhores-ias-para-programacao-2026-4": {
    id: "r8-f5-melhores-ias-para-programacao-2026-4",
    title: "Grok — anúncio oficial da unificação Cursor/Grok Build",
    url: "https://grok.com/news/cursor-is-now-grok-build",
    publisher: "Grok",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Comunicado oficial de 30/11/2026, confirmado em 05/12/2026."
    ]
  },
  "r8-f5-melhores-ias-para-programacao-2026-5": {
    id: "r8-f5-melhores-ias-para-programacao-2026-5",
    title: "Grok Build — modalidades e preços",
    url: "https://docs.grok.com/build/agents-window/help/account-and-billing/pricing",
    publisher: "Grok Build",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Planos, uso e modelos"
    ]
  },
  "r8-f5-melhores-ias-para-programacao-2026-6": {
    id: "r8-f5-melhores-ias-para-programacao-2026-6",
    title: "OpenAI — benefício de créditos API para assinaturas elegíveis",
    url: "https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions",
    publisher: "OpenAI",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Créditos de API condicionais, separação de cobrança"
    ]
  },
  "r8-f3-malware": {
    id: "r8-f3-malware",
    title: "Proteção contra vírus e ameaças no Segurança do Windows",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/security/threat-malware-protection/virus-and-threat-protection-in-the-windows-security-app",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Histórico, atualização, verificação completa e offline, proteção em tempo real."
    ]
  },
  "r8-f3-malware2": {
    id: "r8-f3-malware2",
    title: "Solucionar problemas de detecção e remoção de malware",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/defender/troubleshoot-problems-with-detecting-and-removing-malware",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Ameaças recorrentes e Defender Offline."
    ]
  },
  "r8-f3-ransom": {
    id: "r8-f3-ransom",
    title: "Guia StopRansomware",
    publisher: "CISA",
    url: "https://www.cisa.gov/sites/default/files/2025-03/StopRansomware-Guide%20508.pdf",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Isolamento, preservação de evidências, segurança de backups e recuperação."
    ]
  },
  "r8-f3-cisa": {
    id: "r8-f3-cisa",
    title: "Metas de desempenho de segurança cibernética intersetoriais",
    publisher: "CISA",
    url: "https://www.cisa.gov/sites/default/files/2023-03/CISA_CPG_REPORT_v1.0.1_FINAL.pdf",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "MFA, gestão de credenciais, backups, logs e controles fundamentais."
    ]
  },
  "r8-f3-anpd": {
    id: "r8-f3-anpd",
    title: "Comunicação de incidente de segurança",
    publisher: "ANPD",
    url: "https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Critérios de risco ou dano relevante e comunicação do controlador."
    ]
  },
  "r8-f3-logs": {
    id: "r8-f3-logs",
    title: "Identificação e mitigação de técnicas living off the land",
    publisher: "CISA",
    url: "https://www.cisa.gov/sites/default/files/2024-02/Joint-Guidance-Identifying-and-Mitigating-LOTL_V3508c.pdf",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Logs de segurança abrangentes, centralização e análise comportamental."
    ]
  },
  "r8-f3-av": {
    id: "r8-f3-av",
    title: "Perguntas frequentes sobre antivírus e antimalware",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/defender/antivirus-and-antimalware-software-faq",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Proteção integrada e necessidade de evitar concorrência entre antivírus residentes."
    ]
  },
  "r8-f3-compat": {
    id: "r8-f3-compat",
    title: "Compatibilidade do Microsoft Defender Antivirus com outros produtos",
    publisher: "Microsoft",
    url: "https://learn.microsoft.com/pt-br/defender-endpoint/microsoft-defender-antivirus-compatibility",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Compatibilidade e modos de proteção dependentes de plataforma e gestão."
    ]
  },
  "r8-f3-eset": {
    id: "r8-f3-eset",
    title: "Implantação de proteção empresarial",
    publisher: "ESET",
    url: "https://www.eset.com/br/antivirus-corporativo/downloads/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Exemplo de console de gestão e implantação centralizada; não demonstra superioridade."
    ]
  },
  "r8-f3-esethome": {
    id: "r8-f3-esethome",
    title: "Planos de proteção doméstica",
    publisher: "ESET",
    url: "https://www.eset.com/br/antivirus-domestico/planos-de-protecao/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Exemplo de plano doméstico e compatibilidade declarada pelo fornecedor."
    ]
  },
  "r8-f3-nist": {
    id: "r8-f3-nist",
    title: "SP 800-115: avaliação e testes de segurança",
    publisher: "NIST",
    url: "https://csrc.nist.gov/pubs/sp/800/115/final",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Planejamento, execução controlada e documentação de avaliação técnica."
    ]
  },
  "r8-f3-roe": {
    id: "r8-f3-roe",
    title: "Rules of Engagement",
    publisher: "NIST",
    url: "https://csrc.nist.gov/glossary/term/Rules_of_Engagement",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Limites e autoridade expressa antes da execução de testes."
    ]
  },
  "r8-f3-hd": {
    id: "r8-f3-hd",
    title: "Identificação de sons de discos rígidos",
    publisher: "Seagate",
    url: "https://www.seagate.com/support/kb/identifying-hard-drive-sounds-and-determining-what-they-mean/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Ruído anormal e necessidade de interromper uso diante de suspeita de dano."
    ]
  },
  "r8-f3-hd2": {
    id: "r8-f3-hd2",
    title: "Manual do GNU ddrescue",
    publisher: "GNU",
    url: "https://www.gnu.org/software/ddrescue/manual/ddrescue_manual.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Preservação da origem, evitar reparo com erros de I/O, uso de mapa e cópia em destino separado."
    ]
  },
  "r8-f3-file": {
    id: "r8-f3-file",
    title: "Windows File Recovery",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/windows-file-recovery",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Recuperação lógica e necessidade de unidade de destino distinta."
    ]
  },
  "r8-f3-wb": {
    id: "r8-f3-wb",
    title: "Backup do Windows: backup e restauração",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/back-up-and-restore-with-windows-backup",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Escopo de sincronização, configurações e conta pessoal."
    ]
  },
  "r8-f3-fh": {
    id: "r8-f3-fh",
    title: "Histórico de Arquivos",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/backup-and-restore-with-file-history",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Versões de arquivos para unidade externa ou rede."
    ]
  },
  "r8-f3-rd": {
    id: "r8-f3-rd",
    title: "Unidade de Recuperação",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/recovery-drive",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Mídia de recuperação separada de dados pessoais."
    ]
  },
  "r8-f3-bit": {
    id: "r8-f3-bit",
    title: "Backup da chave BitLocker",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/security/encryption/back-up-your-bitlocker-recovery-key",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Preservar a chave de recuperação de unidade criptografada."
    ]
  },
  "r8-f3-rec": {
    id: "r8-f3-rec",
    title: "Opções de recuperação do Windows",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/recovery-options-in-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Diferentes opções de recuperação e necessidade de backup e chave."
    ]
  },
  "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-1": {
    id: "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-1",
    title: "OpenAI — boas práticas de prompts para ChatGPT",
    publisher: "OpenAI",
    url: "https://help.openai.com/pt-br/articles/10032626-prompt-engineering-best-practices-for-chatgpt",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "boas práticas de prompts para ChatGPT"
    ]
  },
  "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-2": {
    id: "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-2",
    title: "NIST — perfil de risco para IA generativa (AI 600-1)",
    publisher: "NIST",
    url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "perfil de risco para IA generativa (AI 600-1)"
    ]
  },
  "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-3": {
    id: "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-3",
    title: "OpenAI — otimização e avaliação de modelos",
    publisher: "OpenAI",
    url: "https://developers.openai.com/api/docs/guides/model-optimization",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "otimização e avaliação de modelos"
    ]
  },
  "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-1": {
    id: "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-1",
    title: "NIST — perfil de risco para IA generativa (AI 600-1)",
    publisher: "NIST",
    url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "perfil de risco para IA generativa (AI 600-1)"
    ]
  },
  "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-2": {
    id: "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-2",
    title: "OpenAI — boas práticas de prompts para ChatGPT",
    publisher: "OpenAI",
    url: "https://help.openai.com/pt-br/articles/10032626-prompt-engineering-best-practices-for-chatgpt",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "boas práticas de prompts para ChatGPT"
    ]
  },
  "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-3": {
    id: "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-3",
    title: "OpenAI — otimização e avaliação de modelos",
    publisher: "OpenAI",
    url: "https://developers.openai.com/api/docs/guides/model-optimization",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "otimização e avaliação de modelos"
    ]
  },
  "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-4": {
    id: "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-4",
    title: "OpenAI — benefício de créditos API para assinaturas elegíveis",
    publisher: "OpenAI",
    url: "https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Créditos de API condicionais, separação de cobrança"
    ]
  },
  "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-1": {
    id: "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-1",
    title: "Google — curso de machine learning: grandes modelos de linguagem",
    publisher: "Google",
    url: "https://developers.google.com/machine-learning/crash-course/llm",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "curso de machine learning: grandes modelos de linguagem"
    ]
  },
  "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-2": {
    id: "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-2",
    title: "Google — curso de machine learning: redes neurais",
    publisher: "Google",
    url: "https://developers.google.com/machine-learning/crash-course/neural-networks",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "curso de machine learning: redes neurais"
    ]
  },
  "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-3": {
    id: "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-3",
    title: "Vaswani et al. — Attention Is All You Need (2017)",
    publisher: "Vaswani et al.",
    url: "https://arxiv.org/abs/1706.03762",
    accessedAt: "2026-12-05",
    sourceType: "primary_research",
    supports: [
      "Attention Is All You Need (2017)"
    ]
  },
  "r8-f5-l2-office-365-vs-office-tradicional-1": {
    id: "r8-f5-l2-office-365-vs-office-tradicional-1",
    title: "Microsoft — diferença entre Microsoft 365 e Office 2024",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/office/lifecycle/lc-account/what-s-the-difference-between-microsoft-365-and-office-2024",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "diferença entre Microsoft 365 e Office 2024"
    ]
  },
  "r8-f5-l2-office-365-vs-office-tradicional-2": {
    id: "r8-f5-l2-office-365-vs-office-tradicional-2",
    title: "Microsoft — FAQ Office 2024 e Office LTSC 2024",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/office/lifecycle/office-2024-and-office-ltsc-2024-faq",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "FAQ Office 2024 e Office LTSC 2024"
    ]
  },
  "r8-f5-l2-office-365-vs-office-tradicional-3": {
    id: "r8-f5-l2-office-365-vs-office-tradicional-3",
    title: "Microsoft — comparação dos planos empresariais Microsoft 365",
    publisher: "Microsoft",
    url: "https://www.microsoft.com/pt-br/microsoft-365/business/compare-all-microsoft-365-business-products-b",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "comparação dos planos empresariais Microsoft 365"
    ]
  },
  "r8-f5-l2-configurar-email-outlook-office-365-1": {
    id: "r8-f5-l2-configurar-email-outlook-office-365-1",
    title: "Microsoft — adicionar conta ao Outlook para Windows",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/outlook/getstarted/add-an-email-account-to-outlook-for-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "adicionar conta ao Outlook para Windows"
    ]
  },
  "r8-f5-l2-configurar-email-outlook-office-365-2": {
    id: "r8-f5-l2-configurar-email-outlook-office-365-2",
    title: "Microsoft — adicionar uma conta Outlook.com ou Microsoft 365",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/outlook/training/add-an-outlook-com-or-microsoft-365-account",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "adicionar uma conta Outlook.com ou Microsoft 365"
    ]
  },
  "r8-f5-l2-configurar-email-outlook-office-365-3": {
    id: "r8-f5-l2-configurar-email-outlook-office-365-3",
    title: "Microsoft — criar registros DNS em provedor de domínio",
    publisher: "Microsoft",
    url: "https://learn.microsoft.com/pt-br/microsoft-365/admin/get-help-with-domains/create-dns-records-at-any-dns-hosting-provider",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "criar registros DNS em provedor de domínio"
    ]
  },
  "r8-f5-l2-configurar-email-outlook-office-365-4": {
    id: "r8-f5-l2-configurar-email-outlook-office-365-4",
    title: "Microsoft — comparação dos planos empresariais Microsoft 365",
    publisher: "Microsoft",
    url: "https://www.microsoft.com/pt-br/microsoft-365/business/compare-all-microsoft-365-business-products-b",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "comparação dos planos empresariais Microsoft 365"
    ]
  },
  "r8-f5-l2-como-transferir-dados-celular-novo-1": {
    id: "r8-f5-l2-como-transferir-dados-celular-novo-1",
    title: "Google — copiar apps e dados para novo Android",
    publisher: "Google",
    url: "https://support.google.com/android/answer/13761358?hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "copiar apps e dados para novo Android"
    ]
  },
  "r8-f5-l2-como-transferir-dados-celular-novo-2": {
    id: "r8-f5-l2-como-transferir-dados-celular-novo-2",
    title: "Apple — transferir dados para novo iPhone com Início Rápido",
    publisher: "Apple",
    url: "https://support.apple.com/en-euro/102659",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "transferir dados para novo iPhone com Início Rápido"
    ]
  },
  "r8-f5-l2-como-transferir-dados-celular-novo-3": {
    id: "r8-f5-l2-como-transferir-dados-celular-novo-3",
    title: "Google — backup e restauração Android",
    publisher: "Google",
    url: "https://support.google.com/android/answer/2819582?hl=pt-br",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "backup e restauração Android"
    ]
  },
  "r8-f5-l2-como-transferir-dados-celular-novo-4": {
    id: "r8-f5-l2-como-transferir-dados-celular-novo-4",
    title: "Google — recuperar Conta Google ou Gmail",
    publisher: "Google",
    url: "https://support.google.com/accounts/answer/7682439?hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "recuperar Conta Google ou Gmail"
    ]
  },
  "r8-f5-l2-como-recuperar-conta-google-bloqueada-1": {
    id: "r8-f5-l2-como-recuperar-conta-google-bloqueada-1",
    title: "Google — recuperar Conta Google ou Gmail",
    publisher: "Google",
    url: "https://support.google.com/accounts/answer/7682439?hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "recuperar Conta Google ou Gmail"
    ]
  },
  "r8-f5-l2-como-recuperar-conta-google-bloqueada-2": {
    id: "r8-f5-l2-como-recuperar-conta-google-bloqueada-2",
    title: "Google — dicas para etapas de recuperação",
    publisher: "Google",
    url: "https://support.google.com/accounts/answer/7299973?hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "dicas para etapas de recuperação"
    ]
  },
  "r8-f5-l2-como-recuperar-conta-google-bloqueada-3": {
    id: "r8-f5-l2-como-recuperar-conta-google-bloqueada-3",
    title: "CERT.br — dicas rápidas de segurança",
    publisher: "CERT.br",
    url: "https://cartilha.cert.br/dicas-rapidas/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "dicas rápidas de segurança"
    ]
  },
  "r8-f5-l2-como-usar-google-fotos-iniciantes-1": {
    id: "r8-f5-l2-como-usar-google-fotos-iniciantes-1",
    title: "Google — backup no Google Fotos",
    publisher: "Google",
    url: "https://support.google.com/photos/answer/6193313?co=GENIE.Platform%3DAndroid&hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "backup no Google Fotos"
    ]
  },
  "r8-f5-l2-como-usar-google-fotos-iniciantes-2": {
    id: "r8-f5-l2-como-usar-google-fotos-iniciantes-2",
    title: "Google — excluir ou restaurar fotos e vídeos",
    publisher: "Google",
    url: "https://support.google.com/photos/answer/6128858?co=GENIE.Platform%3DAndroid&hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "excluir ou restaurar fotos e vídeos"
    ]
  },
  "r8-f5-l2-como-usar-google-fotos-iniciantes-3": {
    id: "r8-f5-l2-como-usar-google-fotos-iniciantes-3",
    title: "Google — backup e restauração Android",
    publisher: "Google",
    url: "https://support.google.com/android/answer/2819582?hl=pt-br",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "backup e restauração Android"
    ]
  },
  "r8-f5-l2-como-usar-google-fotos-iniciantes-4": {
    id: "r8-f5-l2-como-usar-google-fotos-iniciantes-4",
    title: "Google — liberar espaço no dispositivo",
    publisher: "Google",
    url: "https://support.google.com/photos/answer/6128843?hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Remoção local de itens já guardados na biblioteca"
    ]
  },
  "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-1": {
    id: "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-1",
    title: "Google — Play Protect",
    publisher: "Google",
    url: "https://support.google.com/googleplay/answer/2812853?hl=pt-br",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Play Protect"
    ]
  },
  "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-2": {
    id: "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-2",
    title: "CERT.br — dicas rápidas de segurança",
    publisher: "CERT.br",
    url: "https://cartilha.cert.br/dicas-rapidas/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "dicas rápidas de segurança"
    ]
  },
  "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-3": {
    id: "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-3",
    title: "CERT.br — fascículo sobre privacidade",
    publisher: "CERT.br",
    url: "https://cartilha.cert.br/fasciculos/privacidade/fasciculo-privacidade-grafica.pdf",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "fascículo sobre privacidade"
    ]
  },
  "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-4": {
    id: "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-4",
    title: "Apple — baixar aplicativos no iPhone ou iPad",
    publisher: "Apple",
    url: "https://support.apple.com/en-us/102590",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "baixar aplicativos no iPhone ou iPad"
    ]
  },
  "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-5": {
    id: "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-5",
    title: "Apple — controlar o compartilhamento de informações no iPhone",
    publisher: "Apple",
    url: "https://support.apple.com/en-asia/guide/iphone/iph6e7d349d1/ios",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "controlar o compartilhamento de informações no iPhone"
    ]
  },
  "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-6": {
    id: "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-6",
    title: "Apple — distribuição alternativa de apps",
    publisher: "Apple",
    url: "https://support.apple.com/pt-br/118110",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Disponibilidade no Brasil, região, notarização, limites de suporte e compras"
    ]
  },
  "r8-f5-l2-como-economizar-bateria-celular-1": {
    id: "r8-f5-l2-como-economizar-bateria-celular-1",
    title: "Google — ampliar a duração da bateria Android",
    publisher: "Google",
    url: "https://support.google.com/android/answer/7664692?hl=pt-br",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "ampliar a duração da bateria Android"
    ]
  },
  "r8-f5-l2-como-economizar-bateria-celular-2": {
    id: "r8-f5-l2-como-economizar-bateria-celular-2",
    title: "Apple — diagnóstico de consumo de bateria",
    publisher: "Apple",
    url: "https://support.apple.com/en-euro/120745",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Uso, atualização e modos de energia"
    ]
  },
  "r8-f3-wifi": {
    id: "r8-f3-wifi",
    title: "Diagnóstico de conexão Wi-Fi no Windows",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Comparação de conexão cabeada, outros dispositivos, intensidade de sinal e teste de gateway."
    ]
  },
  "r8-f3-slow": {
    id: "r8-f3-slow",
    title: "Por que a conexão de Internet está lenta?",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/why-is-my-internet-connection-so-slow",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Distância, obstáculos e causas de lentidão local."
    ]
  },
  "r8-f3-ssid": {
    id: "r8-f3-ssid",
    title: "Alteração dos ajustes sem fio em roteadores",
    publisher: "TP-Link",
    url: "https://www.tp-link.com/us/support/faq/3085/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Nome, senha, modo de segurança, banda e Smart Connect; interface depende do modelo."
    ]
  },
  "r8-f3-roam": {
    id: "r8-f3-roam",
    title: "Diagnóstico de roaming em redes sem fio",
    publisher: "TP-Link",
    url: "https://www.tp-link.com/us/document/13229/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Influência dos APs, implantação e comportamento dos clientes."
    ]
  },
  "r8-f3-vlan": {
    id: "r8-f3-vlan",
    title: "Configuração de VLAN no pfSense",
    publisher: "Netgate",
    url: "https://docs.netgate.com/pfsense/en/latest/vlan/configuration.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Interfaces VLAN, regras e DHCP necessários."
    ]
  },
  "r8-f3-guest": {
    id: "r8-f3-guest",
    title: "Rede de convidados em roteadores Wi-Fi",
    publisher: "TP-Link",
    url: "https://www.tp-link.com/br/support/faq/1561/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "SSID de convidados, bandas, segurança e controle de acesso."
    ]
  },
  "r8-f3-vsecurity": {
    id: "r8-f3-vsecurity",
    title: "VLANs e segurança",
    publisher: "Netgate",
    url: "https://docs.netgate.com/pfsense/en/latest/vlan/security.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Segmentação e implicações de segurança de trunk/native VLAN."
    ]
  },
  "r8-f3-cable": {
    id: "r8-f3-cable",
    title: "Diferenças entre T568A e T568B",
    publisher: "Fluke Networks",
    url: "https://www.flukenetworks.com/knowledge-base/application-or-standards-articles-copper/differences-between-wiring-codes-t568a-vs",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Pinagem e diferença entre pares de cores."
    ]
  },
  "r8-f3-wiremap": {
    id: "r8-f3-wiremap",
    title: "Resultados de teste de pares trançados",
    publisher: "Fluke Networks",
    url: "https://www.flukenetworks.com/knowledge-base/microscanner2/twisted-pair-test-results-microscanner2",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Pares cruzados e split pair podem ter continuidade aparentemente correta."
    ]
  },
  "r8-f3-rack": {
    id: "r8-f3-rack",
    title: "Instalação em rack ou gabinete PowerSwitch",
    publisher: "Dell",
    url: "https://www.dell.com/support/manuals/en-us/networking-s5248f-on/s5200-on_install_pub/rack-or-cabinet-hardware-installation?guid=guid-3c5782a9-ef4f-4623-83e3-8b1689f38e88&lang=en-us",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Montagem de baixo para cima e fluxo de ar."
    ]
  },
  "r8-f3-rack2": {
    id: "r8-f3-rack2",
    title: "Segurança de sistemas de rack",
    publisher: "Dell",
    url: "https://www.dell.com/support/manuals/en-us/dd-os-8.0/dd_p_8.0_spec_guide/rack-system-safety?guid=guid-b1b6d677-c61e-4d81-a505-864338d7c77c&lang=en-us",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Barra antitombamento, peso e ordem de instalação."
    ]
  },
  "r8-f3-switch": {
    id: "r8-f3-switch",
    title: "Configuração de switches com VLAN",
    publisher: "Netgate",
    url: "https://docs.netgate.com/pfsense/en/latest/recipes/switch-vlan-configuration.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Portas trunk/tagged, access/untagged, PVID e riscos de perda da gerência."
    ]
  },
  "r8-f3-guest2": {
    id: "r8-f3-guest2",
    title: "Rede de convidados em modem xDSL",
    publisher: "TP-Link",
    url: "https://www.tp-link.com/br/support/faq/1213/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Controle explícito de acesso à rede local dependente de modelo."
    ]
  },
  "r7-f2-como-deixar-computador-mais-rapido-1": {
    id: "r7-f2-como-deixar-computador-mais-rapido-1",
    title: "Microsoft — melhorar desempenho do PC",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Desempenho, efeitos de medidas reversíveis e limites"
    ]
  },
  "r7-f2-como-deixar-computador-mais-rapido-2": {
    id: "r7-f2-como-deixar-computador-mais-rapido-2",
    title: "Microsoft — configurar aplicativos de inicialização",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/startup-boot/configure-startup-applications-in-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "gerenciar inicialização"
    ]
  },
  "r7-f2-como-deixar-computador-mais-rapido-3": {
    id: "r7-f2-como-deixar-computador-mais-rapido-3",
    title: "Microsoft — liberar espaço em disco",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/free-up-drive-space-in-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "limpeza e espaço disponível."
    ]
  },
  "r7-f2-quando-trocar-computador-ou-reparar-1": {
    id: "r7-f2-quando-trocar-computador-ou-reparar-1",
    title: "Microsoft — quando considerar um novo computador",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/en-us/windows/experience/compatibility/how-to-know-it-s-time-for-a-new-pc",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Critérios para novo PC"
    ]
  },
  "r7-f2-quando-trocar-computador-ou-reparar-2": {
    id: "r7-f2-quando-trocar-computador-ou-reparar-2",
    title: "Microsoft — fim de suporte do Windows 10",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "ciclo regular de suporte Windows 10"
    ]
  },
  "r7-f2-quando-trocar-computador-ou-reparar-3": {
    id: "r7-f2-quando-trocar-computador-ou-reparar-3",
    title: "Intel — compatibilidade de componentes de desktop",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "compatibilidade entre componentes."
    ]
  },
  "r7-f2-como-imprimir-pdf-windows-1": {
    id: "r7-f2-como-imprimir-pdf-windows-1",
    title: "Microsoft — criar PDFs acessíveis a partir do Office",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/accessibility/office-accessibility/create-accessible-pdfs",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Exportação acessível"
    ]
  },
  "r7-f2-como-imprimir-pdf-windows-2": {
    id: "r7-f2-como-imprimir-pdf-windows-2",
    title: "Microsoft — dimensionar uma planilha",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/excel/scale-a-worksheet",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "dimensionamento de planilha"
    ]
  },
  "r7-f2-como-imprimir-pdf-windows-3": {
    id: "r7-f2-como-imprimir-pdf-windows-3",
    title: "Microsoft — salvar ou converter em PDF no Office",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/office/collab-files/save-or-convert-to-pdf-or-xps-in-office-desktop-apps",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "PDF/XPS do Office"
    ]
  },
  "r7-f2-como-imprimir-pdf-windows-4": {
    id: "r7-f2-como-imprimir-pdf-windows-4",
    title: "Microsoft — impressão no Edge",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/en-us/edge/print-in-microsoft-edge",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "impressão no Edge"
    ]
  },
  "r7-f2-como-imprimir-pdf-windows-5": {
    id: "r7-f2-como-imprimir-pdf-windows-5",
    title: "Microsoft — KB5058411 (registro do problema histórico Print to PDF)",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/servicing/os/windows-11/2025/05/may-13-2025-kb5058411-os-build-26100-4061",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "incidente histórico específico do Print to PDF."
    ]
  },
  "r7-f2-como-trocar-papel-de-parede-tela-bloqueio-windows-1": {
    id: "r7-f2-como-trocar-papel-de-parede-tela-bloqueio-windows-1",
    title: "Microsoft — alterar o plano de fundo",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/personalization/change-the-desktop-background-in-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Opções de fundo, ajuste e monitores"
    ]
  },
  "r7-f2-como-trocar-papel-de-parede-tela-bloqueio-windows-2": {
    id: "r7-f2-como-trocar-papel-de-parede-tela-bloqueio-windows-2",
    title: "Microsoft — personalização da tela de bloqueio",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/personalization/customize-the-lock-screen-in-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "imagem, destaque e apresentação da tela de bloqueio."
    ]
  },
  "r7-f2-windows-11-atualizacao-kb5074105-novidades-1": {
    id: "r7-f2-windows-11-atualizacao-kb5074105-novidades-1",
    title: "Microsoft — KB5074105, registro oficial em português",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/servicing/os/windows-11/2026/01/january-29-2026-kb5074105-os-builds-26200-7705-and-26100-7705-preview",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Boletim histórico, builds, correções e implantação gradual"
    ]
  },
  "r7-f2-windows-11-atualizacao-kb5074105-novidades-2": {
    id: "r7-f2-windows-11-atualizacao-kb5074105-novidades-2",
    title: "Microsoft — KB5074105, histórico de revisões",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/en-us/servicing/os/windows-11/2026/01/january-29-2026-kb5074105-os-builds-26200-7705-and-26100-7705-preview",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "revisões do changelog em 2026."
    ]
  },
  "r7-f2-diagnostico-tecnico-por-que-e-pago-1": {
    id: "r7-f2-diagnostico-tecnico-por-que-e-pago-1",
    title: "Dell — categorias de falha de energia, POST, boot e vídeo",
    publisher: "Dell",
    url: "https://www.dell.com/support/kbdoc/en-us/000125609/resolve-no-power-no-post-no-boot-or-no-video-issues-with-your-dell-computer",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Distinção energia/POST/boot/vídeo"
    ]
  },
  "r7-f2-diagnostico-tecnico-por-que-e-pago-2": {
    id: "r7-f2-diagnostico-tecnico-por-que-e-pago-2",
    title: "Dell — testes integrados de hardware antes da inicialização",
    publisher: "Dell",
    url: "https://www.dell.com/support/kbdoc/en-us/000181163",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "teste pré-boot e registro de código"
    ]
  },
  "r7-f2-diagnostico-tecnico-por-que-e-pago-3": {
    id: "r7-f2-diagnostico-tecnico-por-que-e-pago-3",
    title: "Microsoft — reinicializações inesperadas e códigos de parada",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/performance-optimization/troubleshooting-windows-unexpected-restarts-and-stop-code-errors",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "interpretação cautelosa de códigos de parada Windows."
    ]
  },
  "r8-f5-office-365-guia-completo-empresas-1": {
    id: "r8-f5-office-365-guia-completo-empresas-1",
    title: "Microsoft — comparação dos planos empresariais Microsoft 365",
    publisher: "Microsoft",
    url: "https://www.microsoft.com/pt-br/microsoft-365/business/compare-all-microsoft-365-business-products-b",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "comparação dos planos empresariais Microsoft 365"
    ]
  },
  "r8-f5-office-365-guia-completo-empresas-2": {
    id: "r8-f5-office-365-guia-completo-empresas-2",
    title: "Microsoft — diferença entre Microsoft 365 e Office 2024",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/office/lifecycle/lc-account/what-s-the-difference-between-microsoft-365-and-office-2024",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "diferença entre Microsoft 365 e Office 2024"
    ]
  },
  "r8-f5-office-365-guia-completo-empresas-3": {
    id: "r8-f5-office-365-guia-completo-empresas-3",
    title: "Microsoft — criar registros DNS em provedor de domínio",
    publisher: "Microsoft",
    url: "https://learn.microsoft.com/pt-br/microsoft-365/admin/get-help-with-domains/create-dns-records-at-any-dns-hosting-provider",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "criar registros DNS em provedor de domínio"
    ]
  },
  "r8-f5-office-365-guia-completo-empresas-4": {
    id: "r8-f5-office-365-guia-completo-empresas-4",
    title: "Microsoft — adicionar conta ao Outlook para Windows",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/outlook/getstarted/add-an-email-account-to-outlook-for-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "adicionar conta ao Outlook para Windows"
    ]
  },
  "r8-f5-como-rodar-ia-localmente-no-pc-1": {
    id: "r8-f5-como-rodar-ia-localmente-no-pc-1",
    title: "LM Studio — uso offline",
    publisher: "LM Studio",
    url: "https://lmstudio.ai/docs/app/offline",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "uso offline"
    ]
  },
  "r8-f5-como-rodar-ia-localmente-no-pc-2": {
    id: "r8-f5-como-rodar-ia-localmente-no-pc-2",
    title: "LM Studio — primeiros passos",
    publisher: "LM Studio",
    url: "https://lmstudio.ai/docs/app/basics",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "primeiros passos"
    ]
  },
  "r8-f5-como-rodar-ia-localmente-no-pc-3": {
    id: "r8-f5-como-rodar-ia-localmente-no-pc-3",
    title: "NIST — perfil de risco para IA generativa (AI 600-1)",
    publisher: "NIST",
    url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "perfil de risco para IA generativa (AI 600-1)"
    ]
  },
  "r8-f5-automatizar-tarefas-com-ia-n8n-make-1": {
    id: "r8-f5-automatizar-tarefas-com-ia-n8n-make-1",
    title: "n8n — escolha de hospedagem e edição comunitária",
    publisher: "n8n",
    url: "https://github.com/n8n-io/n8n-docs/blob/main/docs/get-started/choose-how-to-use-n8n.md",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "escolha de hospedagem e edição comunitária"
    ]
  },
  "r8-f5-automatizar-tarefas-com-ia-n8n-make-2": {
    id: "r8-f5-automatizar-tarefas-com-ia-n8n-make-2",
    title: "n8n — planos",
    publisher: "n8n",
    url: "https://n8n.io/pricing/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "planos"
    ]
  },
  "r8-f5-automatizar-tarefas-com-ia-n8n-make-3": {
    id: "r8-f5-automatizar-tarefas-com-ia-n8n-make-3",
    title: "n8n — licença e casos de uso",
    publisher: "n8n",
    url: "https://support.n8n.io/article/can-i-use-your-license-for-my-use-case",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "licença e casos de uso"
    ]
  },
  "r8-f5-automatizar-tarefas-com-ia-n8n-make-4": {
    id: "r8-f5-automatizar-tarefas-com-ia-n8n-make-4",
    title: "Make — planos",
    publisher: "Make",
    url: "https://www.make.com/en/pricing",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "planos"
    ]
  },
  "r8-f5-automatizar-tarefas-com-ia-n8n-make-5": {
    id: "r8-f5-automatizar-tarefas-com-ia-n8n-make-5",
    title: "Make — funcionamento dos créditos",
    publisher: "Make",
    url: "https://help.make.com/credits",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "funcionamento dos créditos"
    ]
  },
  "r8-f5-automatizar-tarefas-com-ia-n8n-make-6": {
    id: "r8-f5-automatizar-tarefas-com-ia-n8n-make-6",
    title: "NIST — perfil de risco para IA generativa (AI 600-1)",
    publisher: "NIST",
    url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "perfil de risco para IA generativa (AI 600-1)"
    ]
  },
  "r8-f5-como-treinar-ia-customizada-fine-tuning-1": {
    id: "r8-f5-como-treinar-ia-customizada-fine-tuning-1",
    title: "OpenAI — guia de supervised fine-tuning",
    publisher: "OpenAI",
    url: "https://developers.openai.com/api/docs/guides/supervised-fine-tuning",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "guia de supervised fine-tuning"
    ]
  },
  "r8-f5-como-treinar-ia-customizada-fine-tuning-2": {
    id: "r8-f5-como-treinar-ia-customizada-fine-tuning-2",
    title: "OpenAI — otimização e avaliação de modelos",
    publisher: "OpenAI",
    url: "https://developers.openai.com/api/docs/guides/model-optimization",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "otimização e avaliação de modelos"
    ]
  },
  "r8-f5-como-treinar-ia-customizada-fine-tuning-3": {
    id: "r8-f5-como-treinar-ia-customizada-fine-tuning-3",
    title: "NIST — perfil de risco para IA generativa (AI 600-1)",
    publisher: "NIST",
    url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "perfil de risco para IA generativa (AI 600-1)"
    ]
  },
  "r8-f5-como-treinar-ia-customizada-fine-tuning-4": {
    id: "r8-f5-como-treinar-ia-customizada-fine-tuning-4",
    title: "OpenAI — boas práticas de prompts para ChatGPT",
    publisher: "OpenAI",
    url: "https://help.openai.com/pt-br/articles/10032626-prompt-engineering-best-practices-for-chatgpt",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "boas práticas de prompts para ChatGPT"
    ]
  },
  "r8-f5-como-treinar-ia-customizada-fine-tuning-5": {
    id: "r8-f5-como-treinar-ia-customizada-fine-tuning-5",
    title: "OpenAI — disponibilidade e encerramento do fine-tuning self-service",
    publisher: "OpenAI",
    url: "https://help.openai.com/en/articles/11162441-getting-started-with-fine-tuning",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "disponibilidade e encerramento do fine-tuning self-service"
    ]
  },
  "r8-f5-como-fazer-backup-celular-android-1": {
    id: "r8-f5-como-fazer-backup-celular-android-1",
    title: "Google — backup e restauração Android",
    publisher: "Google",
    url: "https://support.google.com/android/answer/2819582?hl=pt-br",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "backup e restauração Android"
    ]
  },
  "r8-f5-como-fazer-backup-celular-android-2": {
    id: "r8-f5-como-fazer-backup-celular-android-2",
    title: "Google — backup no Google Fotos",
    publisher: "Google",
    url: "https://support.google.com/photos/answer/6193313?co=GENIE.Platform%3DAndroid&hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "backup no Google Fotos"
    ]
  },
  "r8-f5-como-fazer-backup-celular-android-3": {
    id: "r8-f5-como-fazer-backup-celular-android-3",
    title: "Google — copiar apps e dados para novo Android",
    publisher: "Google",
    url: "https://support.google.com/android/answer/13761358?hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "copiar apps e dados para novo Android"
    ]
  },
  "r8-f5-como-fazer-backup-celular-android-4": {
    id: "r8-f5-como-fazer-backup-celular-android-4",
    title: "Google — recuperar Conta Google ou Gmail",
    publisher: "Google",
    url: "https://support.google.com/accounts/answer/7682439?hl=pt-BR",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "recuperar Conta Google ou Gmail"
    ]
  },
  "r7-f2-como-fazer-manutencao-nobreak-1": {
    id: "r7-f2-como-fazer-manutencao-nobreak-1",
    title: "Schneider Electric — autoteste Back-UPS e condições para teste",
    publisher: "Schneider Electric/APC",
    url: "https://www.se.com/uk/en/faqs/FAQ000281733/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "Autoteste conforme modelo"
    ]
  },
  "r7-f2-como-fazer-manutencao-nobreak-2": {
    id: "r7-f2-como-fazer-manutencao-nobreak-2",
    title: "Schneider Electric — causas de desligamentos em Smart-UPS, carga e autonomia",
    publisher: "Schneider Electric/APC",
    url: "https://www.se.com/us/en/faqs/FA156513/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "sobrecarga e condições de alimentação"
    ]
  },
  "r7-f2-como-fazer-manutencao-nobreak-3": {
    id: "r7-f2-como-fazer-manutencao-nobreak-3",
    title: "APC/Schneider Electric — guia de segurança de UPS e baterias",
    publisher: "Schneider Electric/APC",
    url: "https://iportal.se.com/Contents/docs/UPS-ASTE-6Z8LFW_R0_EN.PDF",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "risco elétrico com bateria"
    ]
  },
  "r7-f2-como-fazer-manutencao-nobreak-4": {
    id: "r7-f2-como-fazer-manutencao-nobreak-4",
    title: "APC/Schneider Electric — manual Smart-UPS, segurança da bateria",
    publisher: "Schneider Electric/APC",
    url: "https://download.se.com/files?p_Doc_Ref=SPD_SCON-7NBSEM_EN",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: [
      "segurança específica do Smart-UPS."
    ]
  },
  "r7-ms-phishing": {
    id: "r7-ms-phishing",
    title: "Microsoft — como se proteger contra fraudes e ataques online",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/support/protect-yourself-from-online-scams-and-attacks",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Verificação de identidade, denúncia de mensagens, resposta a acesso remoto suspeito e proteção do dispositivo."],
  },
  "r7-cisa-phishing-mfa": {
    id: "r7-cisa-phishing-mfa",
    title: "Implementing Phishing-Resistant MFA",
    publisher: "CISA",
    url: "https://www.cisa.gov/sites/default/files/publications/fact-sheet-implementing-phishing-resistant-mfa-508c.pdf",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Limitações de códigos e formas de autenticação resistentes a phishing."],
  },
  "r7-f2-como-fazer-manutencao-impressora-1": {
    id: "r7-f2-como-fazer-manutencao-impressora-1",
    title: "HP — problemas de qualidade e limpeza do cabeçote (Smart Tank)",
    publisher: "HP",
    url: "https://support.hp.com/us-en/document/ish_4513541-4038068-16",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["problemas de qualidade e limpeza do cabeçote (Smart Tank)"],
  },
  "r7-f2-como-fazer-manutencao-impressora-2": {
    id: "r7-f2-como-fazer-manutencao-impressora-2",
    title: "HP — atolamento de papel em impressoras laser",
    publisher: "HP",
    url: "https://support.hp.com/us-en/document/ish_11863900-11864026-16",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["atolamento de papel em impressoras laser"],
  },
  "r7-f2-como-fazer-manutencao-impressora-3": {
    id: "r7-f2-como-fazer-manutencao-impressora-3",
    title: "HP — impressora não imprime e recursos de diagnóstico",
    publisher: "HP",
    url: "https://support.hp.com/br-pt/document/ish_14746154-14746200-16?fallbackLocale=us-en&validated=true",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["impressora não imprime e recursos de diagnóstico"],
  },
  "r7-f2-como-fazer-overclock-cpu-com-seguranca-1": {
    id: "r7-f2-como-fazer-overclock-cpu-com-seguranca-1",
    title: "Intel — requisitos de hardware para overclock",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/support/articles/000097808/processors/intel-core-processors.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["requisitos de hardware para overclock"],
  },
  "r7-f2-como-fazer-overclock-cpu-com-seguranca-2": {
    id: "r7-f2-como-fazer-overclock-cpu-com-seguranca-2",
    title: "Intel — princípios e procedimentos de overclock de processador desbloqueado",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/gaming/resources/how-to-overclock.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["princípios e procedimentos de overclock de processador desbloqueado"],
  },
  "r7-f2-como-fazer-overclock-cpu-com-seguranca-3": {
    id: "r7-f2-como-fazer-overclock-cpu-com-seguranca-3",
    title: "Intel — efeitos de alteração de frequência ou tensão e garantia",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/support/articles/000094219/processors.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["efeitos de alteração de frequência ou tensão e garantia"],
  },
  "r7-f2-como-instalar-windows-11-pc-antigo-1": {
    id: "r7-f2-como-instalar-windows-11-pc-antigo-1",
    title: "Microsoft — requisitos do Windows 11",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/en-gb/windows/experience/compatibility/windows-11-system-requirements",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["requisitos do Windows 11"],
  },
  "r7-f2-como-instalar-windows-11-pc-antigo-2": {
    id: "r7-f2-como-instalar-windows-11-pc-antigo-2",
    title: "Microsoft — formas de instalar o Windows 11",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/deployment/install-upgrade/ways-to-install-windows-11",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["formas de instalar o Windows 11"],
  },
  "r7-f2-como-instalar-windows-11-pc-antigo-3": {
    id: "r7-f2-como-instalar-windows-11-pc-antigo-3",
    title: "Microsoft — instalação em equipamentos incompatíveis",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/compatibility/windows-11-on-devices-that-don-t-meet-minimum-system-requirements",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["instalação em equipamentos incompatíveis"],
  },
  "r7-f2-como-instalar-windows-11-pc-antigo-4": {
    id: "r7-f2-como-instalar-windows-11-pc-antigo-4",
    title: "Microsoft — fim do suporte ao Windows 10",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["fim do suporte ao Windows 10"],
  },
  "r7-f2-como-montar-pc-do-zero-guia-completo-1": {
    id: "r7-f2-como-montar-pc-do-zero-guia-completo-1",
    title: "Intel — guia de montagem e componentes",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["guia de montagem e componentes"],
  },
  "r7-f2-como-montar-pc-do-zero-guia-completo-2": {
    id: "r7-f2-como-montar-pc-do-zero-guia-completo-2",
    title: "Dell — segurança elétrica e descarga eletrostática",
    publisher: "Dell",
    url: "https://www.dell.com/support/kbdoc/en-kz/000137973/safety-precautions-when-working-with-electrical-equipment",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["segurança elétrica e descarga eletrostática"],
  },
  "r7-f2-como-montar-pc-gamer-2026-1": {
    id: "r7-f2-como-montar-pc-gamer-2026-1",
    title: "Intel — como escolher processador para jogos",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/gaming/resources/gaming-cpu.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["como escolher processador para jogos"],
  },
  "r7-f2-como-montar-pc-gamer-2026-2": {
    id: "r7-f2-como-montar-pc-gamer-2026-2",
    title: "Intel — componentes e compatibilidade na montagem gamer",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["componentes e compatibilidade na montagem gamer"],
  },
  "r7-f2-como-montar-pc-gamer-2026-3": {
    id: "r7-f2-como-montar-pc-gamer-2026-3",
    title: "Intel — critérios para computador gamer pré-montado",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/gaming/resources/how-to-choose-prebuilt-gaming-pc.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["critérios para computador gamer pré-montado"],
  },
  "r7-f2-dicas-manter-notebook-funcionando-bem-1": {
    id: "r7-f2-dicas-manter-notebook-funcionando-bem-1",
    title: "Dell — boas práticas de cuidado e limpeza de notebooks",
    publisher: "Dell",
    url: "https://www.dell.com/support/kbdoc/en-us/000124304/notebook-best-practices-for-care-and-use",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["boas práticas de cuidado e limpeza de notebooks"],
  },
  "r7-f2-dicas-manter-notebook-funcionando-bem-2": {
    id: "r7-f2-dicas-manter-notebook-funcionando-bem-2",
    title: "Dell — manual de serviço: bateria de lítio inchada",
    publisher: "Dell",
    url: "https://www.dell.com/support/manuals/en-uk/inspiron-15-5591-2-in-1-laptop/inspiron-5591-2n1-service-manual/handling-swollen-lithium-ion-batteries?guid=guid-e3342b2e-3097-42e7-a605-284fd4d652a4&lang=en-us",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Interromper uso diante de bateria inchada e não pressionar, perfurar ou tentar liberar o pack preso; procurar suporte."],
  },
  "r7-f2-dicas-manter-notebook-funcionando-bem-3": {
    id: "r7-f2-dicas-manter-notebook-funcionando-bem-3",
    title: "Dell — manutenção geral do computador",
    publisher: "Dell",
    url: "https://www.dell.com/support/kbdoc/en-ed/000124077/general-maintenance-guidelines-for-a-dell-computer",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["manutenção geral do computador"],
  },
  "r7-f2-manutencao-preventiva-computador-guia-1": {
    id: "r7-f2-manutencao-preventiva-computador-guia-1",
    title: "Dell — limpeza e manutenção de computadores",
    publisher: "Dell",
    url: "https://www.dell.com/support/kbdoc/en-ed/000124077/general-maintenance-guidelines-for-a-dell-computer",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["limpeza e manutenção de computadores"],
  },
  "r7-f2-manutencao-preventiva-computador-guia-2": {
    id: "r7-f2-manutencao-preventiva-computador-guia-2",
    title: "Dell — problemas térmicos e desligamentos",
    publisher: "Dell",
    url: "https://www.dell.com/support/kbdoc/en-us/000130867/how-to-troubleshoot-a-overheating-shutdown-or-thermal-issue-on-a-dell-pc",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["problemas térmicos e desligamentos"],
  },
  "r7-f2-manutencao-preventiva-computador-guia-3": {
    id: "r7-f2-manutencao-preventiva-computador-guia-3",
    title: "Microsoft — como melhorar o desempenho do PC",
    publisher: "Microsoft",
    url: "https://support.microsoft.com/pt-br/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["como melhorar o desempenho do PC"],
  },
  "r6-gnu-bash": {
    id: "r6-gnu-bash",
    title: "Bash Reference Manual",
    publisher: "GNU / Free Software Foundation",
    url: "https://www.gnu.org/software/bash/manual/bash.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Aspas, expansão, argumentos, controle de fluxo e exceções do tratamento automático de falhas."],
  },
  "r6-apache-configtest": {
    id: "r6-apache-configtest",
    title: "apachectl: controle e validação de configuração",
    publisher: "Apache Software Foundation",
    url: "https://httpd.apache.org/docs/2.4/programs/apachectl.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Validação de sintaxe e recarregamento controlado."],
  },
  "r6-apache-vhosts": {
    id: "r6-apache-vhosts",
    title: "Virtual Host documentation",
    publisher: "Apache Software Foundation",
    url: "https://httpd.apache.org/docs/2.4/vhosts/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Hosts por nome ou endereço e diagnóstico com apachectl -S."],
  },
  "r6-nginx-switches": {
    id: "r6-nginx-switches",
    title: "Command-line parameters",
    publisher: "Projeto Nginx",
    url: "https://nginx.org/en/docs/switches.html",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Teste de sintaxe e leitura de arquivos com nginx -t; recarregamento."],
  },
  "r6-ubuntu-apache": {
    id: "r6-ubuntu-apache",
    title: "How to install Apache2",
    publisher: "Canonical",
    url: "https://ubuntu.com/server/docs/how-to/web-services/install-apache2/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Instalação e organização de configuração do Apache no Ubuntu."],
  },
  "r6-ubuntu-php": {
    id: "r6-ubuntu-php",
    title: "How to install and configure PHP",
    publisher: "Canonical",
    url: "https://ubuntu.com/server/docs/how-to/web-services/install-php/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Configuração de PHP e integração com Apache e MySQL no Ubuntu."],
  },
  "r6-ubuntu-mysql": {
    id: "r6-ubuntu-mysql",
    title: "Install and configure a MySQL server",
    publisher: "Canonical",
    url: "https://ubuntu.com/server/docs/how-to/databases/install-mysql/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Instalação, status, contas, privilégios, escuta e opções de backup MySQL."],
  },
  "r6-ubuntu-dualboot": {
    id: "r6-ubuntu-dualboot",
    title: "Install Ubuntu Desktop 24.04",
    publisher: "Canonical",
    url: "https://ubuntu.com/desktop/docs/en/24.04/tutorial/install-ubuntu-desktop/",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Instalação ao lado de outro sistema, limite com BitLocker e alternativa de disco independente."],
  },
  "r6-ms-shrink": {
    id: "r6-ms-shrink",
    title: "Shrink a Basic Volume",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/storage/disk-management/shrink-a-basic-volume",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Limites da redução de volume impostos por arquivos não movíveis."],
  },
  "r4-ms-disk-init": {
    id: "r4-ms-disk-init",
    title: "Inicializar discos novos no Windows",
    publisher: "Microsoft",
    url: "https://github.com/MicrosoftDocs/windowsserverdocs/blob/main/WindowsServerDocs/storage/disk-management/initialize-new-disks.md",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Inicializar é destinado à unidade nova sem dados; mídia já utilizada deve ser preservada antes da escrita."],
  },
  "r4-ms-drive-letter": {
    id: "r4-ms-drive-letter",
    title: "Alterar ou atribuir uma letra de unidade",
    publisher: "Microsoft",
    url: "https://github.com/MicrosoftDocs/windowsserverdocs/blob/main/WindowsServerDocs/storage/disk-management/change-a-drive-letter.md",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Não trocar letras de unidades que contêm Windows ou aplicações; atribuição exige um volume apropriado."],
  },
  "r4-linux-hwmon": {
    id: "r4-linux-hwmon",
    title: "Interface sysfs do subsistema hwmon",
    publisher: "Linux kernel",
    url: "https://github.com/torvalds/linux/blob/master/Documentation/hwmon/sysfs-interface.rst",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Sensores e limites são representados por canais distintos; identificar o sensor antes de interpretar a leitura."],
  },
  "r4-linux-thermal": {
    id: "r4-linux-thermal",
    title: "Interface térmica do kernel Linux",
    publisher: "Linux kernel",
    url: "https://github.com/torvalds/linux/blob/master/Documentation/driver-api/thermal/sysfs-api.rst",
    accessedAt: "2026-12-05",
    sourceType: "official",
    supports: ["Zonas térmicas e pontos de atuação são distintos; temperatura em contexto não implica limite universal."],
  },

  "r3-cronie-crontab": {
    id: "r3-cronie-crontab",
    title: "Cronie — crontab(5)",
    publisher: "Projeto Cronie",
    url: "https://github.com/cronie-crond/cronie/blob/cronie-1.7.2/man/crontab.5",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Sintaxe de cinco campos, identidade de execução, ambiente do cron, correspondência dos dias e limites de horário."],
  },
  "r3-netplan-yaml": {
    id: "r3-netplan-yaml",
    title: "Netplan 0.107 — configuração YAML",
    publisher: "Canonical / Netplan",
    url: "https://github.com/canonical/netplan/blob/0.107/doc/netplan-yaml.md",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Renderer, DHCP, endereços, rotas e DNS na estrutura YAML."],
  },
  "r3-netplan-try": {
    id: "r3-netplan-try",
    title: "Netplan 0.107 — netplan try",
    publisher: "Canonical / Netplan",
    url: "https://github.com/canonical/netplan/blob/0.107/doc/netplan-try.md",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Aplicação temporária, confirmação, tentativa de reversão e limitações documentadas."],
  },
  "r3-systemctl": {
    id: "r3-systemctl",
    title: "systemd v257 — systemctl",
    publisher: "Projeto systemd",
    url: "https://github.com/systemd/systemd/blob/v257/man/systemctl.xml",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Estado de unidades, falhas, start, stop, enable, restart, reload e daemon-reload."],
  },
  "r3-systemd-service": {
    id: "r3-systemd-service",
    title: "systemd v257 — systemd.service",
    publisher: "Projeto systemd",
    url: "https://github.com/systemd/systemd/blob/v257/man/systemd.service.xml",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Definição de unidades Service, ExecStart, Type e política de reinício."],
  },
  "r3-journalctl": {
    id: "r3-journalctl",
    title: "systemd v257 — journalctl",
    publisher: "Projeto systemd",
    url: "https://github.com/systemd/systemd/blob/v257/man/journalctl.xml",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Filtros por unidade, boot, intervalo e leitura de registros."],
  },
  "r3-prometheus-config": {
    id: "r3-prometheus-config",
    title: "Prometheus v3.2.1 — configuração",
    publisher: "Projeto Prometheus",
    url: "https://github.com/prometheus/prometheus/blob/v3.2.1/docs/configuration/configuration.md",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Intervalo e timeout de scrape, configurações de alvos e arquivos de regras."],
  },
  "r3-postgres-start": {
    id: "r3-postgres-start",
    title: "PostgreSQL 17 — primeiros passos",
    publisher: "PostgreSQL Global Development Group",
    url: "https://github.com/postgres/postgres/blob/REL_17_STABLE/doc/src/sgml/start.sgml",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Arquitetura cliente-servidor e uso do cliente psql."],
  },
  "r3-postgres-runtime": {
    id: "r3-postgres-runtime",
    title: "PostgreSQL 17 — configuração do servidor",
    publisher: "PostgreSQL Global Development Group",
    url: "https://github.com/postgres/postgres/blob/REL_17_STABLE/doc/src/sgml/runtime.sgml",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Inicialização, configuração e administração do servidor."],
  },
  "r3-postgres-auth": {
    id: "r3-postgres-auth",
    title: "PostgreSQL 17 — autenticação de clientes",
    publisher: "PostgreSQL Global Development Group",
    url: "https://github.com/postgres/postgres/blob/REL_17_STABLE/doc/src/sgml/client-auth.sgml",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Ordem das regras pg_hba.conf, trust e SCRAM-SHA-256."],
  },
  "r3-postgres-roles": {
    id: "r3-postgres-roles",
    title: "PostgreSQL 17 — papéis de banco de dados",
    publisher: "PostgreSQL Global Development Group",
    url: "https://github.com/postgres/postgres/blob/REL_17_STABLE/doc/src/sgml/user-manag.sgml",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Papéis, LOGIN, atributos e superusuário."],
  },
  "r3-postgres-backup": {
    id: "r3-postgres-backup",
    title: "PostgreSQL 17 — backup e restauração",
    publisher: "PostgreSQL Global Development Group",
    url: "https://github.com/postgres/postgres/blob/REL_17_STABLE/doc/src/sgml/backup.sgml",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Dump lógico consistente, formatos, pg_restore e objetos globais."],
  },
  "r3-docker-ubuntu": {
    id: "r3-docker-ubuntu",
    title: "Docker Engine — instalação no Ubuntu",
    publisher: "Docker Docs",
    url: "https://github.com/docker/docs/blob/main/content/manuals/engine/install/ubuntu.md",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Pacotes, repositório APT, script para teste e hello-world."],
  },
  "r3-docker-volumes": {
    id: "r3-docker-volumes",
    title: "Docker Engine — volumes",
    publisher: "Docker Docs",
    url: "https://github.com/docker/docs/blob/main/content/manuals/engine/storage/volumes.md",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Persistência, volumes, bind mounts e cuidados de backup."],
  },
  "r3-docker-firewall": {
    id: "r3-docker-firewall",
    title: "Docker Engine — filtragem de rede e firewall",
    publisher: "Docker Docs",
    url: "https://github.com/docker/docs/blob/main/content/manuals/engine/network/packet-filtering-firewalls.md",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Regras de rede do Docker e incompatibilidades com UFW e firewalld."],
  },
  "r3-docker-compose-env": {
    id: "r3-docker-compose-env",
    title: "Docker Compose — variáveis de ambiente",
    publisher: "Docker Docs",
    url: "https://github.com/docker/docs/blob/main/content/manuals/compose/how-tos/environment-variables/set-environment-variables.md",
    accessedAt: "2026-12-04",
    sourceType: "official",
    supports: ["Configuração de variáveis, interpolação e cuidado com informações sensíveis."],
  },

  "ms-windows-apipa-20261112": {
    id: "ms-windows-apipa-20261112", title: "Endereçamento TCP/IP automático sem servidor DHCP", publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-server/troubleshoot/how-to-use-automatic-tcpip-addressing-without-a-dh", accessedAt: "2026-11-12", sourceType: "official",
    supports: ["Endereçamento automático IPv4 169.254 e limite de comunicação fora do segmento local."],
  },
  "ms-keyboard-usb-20261111": {
    id: "ms-keyboard-usb-20261111", title: "Problemas com mouse e teclado no Windows", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/input-devices/mouse-and-keyboard-problems-in-windows", accessedAt: "2026-11-11", sourceType: "official",
    supports: ["Teste direto sem hub, outra porta USB e verificação do periférico."],
  },
  "ms-keyboard-layout-20261111": {
    id: "ms-keyboard-layout-20261111", title: "Configurações de idioma e layout de teclado", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/input-devices/manage-the-language-and-keyboard-input-layout-settings-in-windows", accessedAt: "2026-11-11", sourceType: "official",
    supports: ["Layout de entrada e diferença em relação ao idioma de exibição."],
  },
  "ms-keyboard-osk-20261111": {
    id: "ms-keyboard-osk-20261111", title: "Usar o teclado na tela para digitar", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/accessibility/windows/use-the-on-screen-keyboard-osk-to-type", accessedAt: "2026-11-11", sourceType: "official",
    supports: ["Teclado Virtual e acesso pelo menu Acessibilidade na tela de entrada."],
  },
  "ms-keyboard-filter-20261111": {
    id: "ms-keyboard-filter-20261111", title: "Recursos de acessibilidade para dispositivos de entrada", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-gb/accessibility/windows/make-your-mouse-keyboard-and-other-input-devices-easier-to-use", accessedAt: "2026-11-11", sourceType: "official",
    supports: ["Teclas de Filtro podem ignorar toques breves ou repetidos."],
  },
  "dell-laptop-keyboard-20261111": {
    id: "dell-laptop-keyboard-20261111", title: "Diagnóstico de teclado de notebook Dell", publisher: "Dell Support",
    url: "https://www.dell.com/support/contents/en-us/article/product-support/self-support-knowledgebase/mouse-keyboard-touchpad/laptop-keyboard-not-working", accessedAt: "2026-11-11", sourceType: "official",
    supports: ["Exemplo de teste funcional oferecido pelo fabricante para seus equipamentos."],
  },
  "asus-laptop-spill-20261111": {
    id: "asus-laptop-spill-20261111", title: "Limpeza do notebook e orientação para derramamentos", publisher: "ASUS Brasil",
    url: "https://www.asus.com/br/support/faq/1003050/", accessedAt: "2026-11-11", sourceType: "official",
    supports: ["Desligar e desconectar o carregador após líquido, evitar secador e procurar avaliação conforme o modelo."],
  },
  "google-chrome-unwanted-20261110": {
    id: "google-chrome-unwanted-20261110", title: "Remover anúncios e software indesejado no Chrome", publisher: "Google Chrome Help",
    url: "https://support.google.com/chrome/answer/2765944?co=GENIE.Platform%3DDesktop&hl=en-en", accessedAt: "2026-11-10", sourceType: "official",
    supports: ["Notificações de sites e sintomas de extensões ou redirecionamentos indesejados."],
  },
  "google-chrome-managed-20261110": {
    id: "google-chrome-managed-20261110", title: "Verificar se o Chrome é gerenciado", publisher: "Google Chrome Help",
    url: "https://support.google.com/chrome/answer/9281740?hl=pt-BR", accessedAt: "2026-11-10", sourceType: "official",
    supports: ["Extensões e configurações podem ser impostas pela organização; políticas podem ser inspecionadas."],
  },
  "google-chrome-sync-20261110": {
    id: "google-chrome-sync-20261110", title: "Dados do Chrome na Conta do Google", publisher: "Google Chrome Help",
    url: "https://support.google.com/chrome/answer/165139?hl=pt-BR", accessedAt: "2026-11-10", sourceType: "official",
    supports: ["Extensões podem ser vinculadas à conta conforme as configurações de dados."],
  },
  "ms-edge-extension-policy-20261110": {
    id: "ms-edge-extension-policy-20261110", title: "Política de instalação de extensões no Edge", publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/extensioninstallforcelist", accessedAt: "2026-11-10", sourceType: "official",
    supports: ["Extensões exigidas por política não podem ser removidas normalmente pelo usuário."],
  },
  "ms-defender-scan-20261110": {
    id: "ms-defender-scan-20261110", title: "Verificações na Segurança do Windows", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/security/threat-malware-protection/virus-and-threat-protection-in-the-windows-security-app", accessedAt: "2026-11-10", sourceType: "official",
    supports: ["Verificação completa, reinício do Defender Offline e consulta ao Histórico de proteção."],
  },
  "ms-diskpart-list-20261109": {
    id: "ms-diskpart-list-20261109",
    title: "DiskPart: listar discos e volumes",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-server/administration/windows-commands/list",
    accessedAt: "2026-11-09",
    sourceType: "official",
    supports: ["List disk e list volume são comandos de inventário; não identificam por si sós a EFI da instalação correta."],
  },
  "ms-startup-repair-20261109": {
    id: "ms-startup-repair-20261109",
    title: "Reparo de Inicialização no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/startup-boot/startup-repair",
    accessedAt: "2026-11-09",
    sourceType: "official",
    supports: ["Reparo de Inicialização tenta corrigir falhas de boot e pode exigir a chave BitLocker."],
  },
  "ms-office-open-repair-20261113": {
    id: "ms-office-open-repair-20261113", title: "Abrir um documento após um erro de corrupção", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/word/open-a-document-after-a-file-corruption-error", accessedAt: "2026-11-13", sourceType: "official",
    supports: ["Procedimento Abrir e Reparar no Office para desktop."],
  },
  "ms-onedrive-version-restore-20261113": {
    id: "ms-onedrive-version-restore-20261113", title: "Restaurar uma versão anterior no OneDrive ou SharePoint", publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/onedrive/restore-a-previous-version-of-a-file-stored-in-onedrive", accessedAt: "2026-11-13", sourceType: "official",
    supports: ["Histórico de versões e efeito de tornar a versão restaurada a versão atual."],
  },
  "acm-computing-curricula-2020": {
    id: "acm-computing-curricula-2020",
    title: "Computing Curricula 2020 (CC2020)",
    publisher: "Association for Computing Machinery / IEEE Computer Society",
    url: "https://www.acm.org/binaries/content/assets/education/curricula-recommendations/cc2020.pdf",
    accessedAt: "2026-09-30",
    sourceType: "standard",
    supports: [
      "Computing é tratado como um campo amplo com múltiplas disciplinas e especializações, incluindo ciência da computação, engenharia de computação, sistemas de informação, tecnologia da informação e engenharia de software.",
      "As disciplinas de computing compartilham fundamentos, mas diferem em foco, competências e aplicações.",
    ],
  },
  "acm-computing-subdisciplines-2026": {
    id: "acm-computing-subdisciplines-2026",
    title: "The Sub-Disciplines of Computing",
    publisher: "ACM Committee for Computing Education in Community Colleges",
    url: "https://ccecc.acm.org/guidance",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A ACM categoriza computing em disciplinas como Computer Science, Computer Engineering, Software Engineering, Information Systems e Information Technology.",
      "As descrições disciplinares ajudam a diferenciar fundamentos/algoritmos, integração hardware-software, desenvolvimento de software, sistemas organizacionais e infraestrutura/tecnologia da informação.",
    ],
  },
  "acm-cs2023-vision-2026": {
    id: "acm-cs2023-vision-2026",
    title: "CS2023 Vision Statement",
    publisher: "ACM / IEEE-CS / AAAI",
    url: "https://csed.acm.org/vision-statement/",
    accessedAt: "2026-09-30",
    sourceType: "standard",
    supports: [
      "Ciência da Computação é apresentada como disciplina fundamental de computing voltada ao uso de computadores para resolver problemas de forma sistemática.",
      "Competências práticas e disposições profissionais complementam conhecimento conceitual em currículos modernos de computação.",
    ],
  },

  "ms-print-spooler-service-2026": {
    id: "ms-print-spooler-service-2026",
    title: "Corrigir o problema do serviço de spooler de impressão não estar executando erros no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/printer/fix-print-spooler-service-not-running-errors-in-windows",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O Spooler de Impressão gerencia trabalhos de impressão no Windows; quando falha, documentos podem ficar presos na fila e a impressora pode deixar de responder.",
      "A Microsoft orienta reiniciar o serviço e revisar drivers conflitantes ou desatualizados quando o spooler apresenta falhas recorrentes.",
    ],
  },
  "ms-print-job-stuck-queue-2026": {
    id: "ms-print-job-stuck-queue-2026",
    title: "Corrigir o trabalho de impressão travado em erros de fila no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/printer/fix-print-job-stuck-in-queue-errors-in-windows",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A Microsoft orienta primeiro cancelar trabalhos pela fila e reiniciar o Spooler de Impressão.",
      "Quando o cancelamento não limpa a fila, o procedimento oficial é parar o spooler, excluir os arquivos de trabalhos em C:\\Windows\\System32\\spool\\PRINTERS e iniciar o serviço novamente.",
    ],
  },
  "ms-printer-connection-printing-2026": {
    id: "ms-printer-connection-printing-2026",
    title: "Corrigir problemas de conexão e impressão de impressora no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O roteiro oficial separa atualização de driver, limpeza/redefinição do spooler e problemas de status offline, sustentando o diagnóstico por camadas.",
      "A Microsoft recomenda usar o driver mais recente apropriado para a impressora antes de concluir que a fila é a causa de toda falha de impressão.",
    ],
  },

  "dell-bios-recovery-2026": {
    id: "dell-bios-recovery-2026",
    title: "Recuperar o BIOS em um computador ou tablet Dell após uma falha de inicialização ou POST",
    publisher: "Dell Support",
    url: "https://www.dell.com/support/kbdoc/pt-br/000132453/recuperar-o-bios-em-um-computador-ou-tablet-dell-ap%C3%B3s-uma-falha-de-inicializa%C3%A7%C3%A3o-ou-post",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A Dell documenta mecanismos próprios de recuperação de BIOS por imagem no disco e por USB em equipamentos compatíveis, confirmando que recuperação de firmware é específica do fabricante/modelo.",
      "O procedimento oficial exige alimentação adequada e orienta não desligar o equipamento durante a recuperação.",
    ],
  },
  "hp-bios-recovery-2026": {
    id: "hp-bios-recovery-2026",
    title: "HP Notebook – Recuperar o BIOS (Basic Input/Output System)",
    publisher: "HP Support",
    url: "https://support.hp.com/br-pt/document/ish_4120903-4029041-16",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A HP documenta recuperação de BIOS por combinação de teclas ou unidade de recuperação em modelos compatíveis e ressalva que o recurso não é universal.",
      "A recuperação depende do suporte do equipamento e do procedimento específico do fabricante, não de uma sequência genérica aplicável a qualquer placa.",
    ],
  },

  "ms-win11-requirements": {
    id: "ms-win11-requirements",
    title: "Windows 11 requirements",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements",
    accessedAt: "2026-07-12",
    sourceType: "official",
    supports: [
      "Requisitos mínimos de hardware para instalar ou atualizar para o Windows 11.",
    ],
  },
  "ms-win11-installation-media": {
    id: "ms-win11-installation-media",
    title: "Create installation media for Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/create-installation-media-for-windows-99a58364-8c02-206f-aa6f-40c3b507420d",
    accessedAt: "2026-07-12",
    sourceType: "official",
    supports: [
      "Uso de mídia oficial de instalação para instalação limpa ou reinstalação do Windows.",
    ],
  },
  "ms-windows-setup-boot-start-driver": {
    id: "ms-windows-setup-boot-start-driver",
    title: "Install a boot-start driver",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-hardware/drivers/install/installing-a-boot-start-driver",
    accessedAt: "2026-09-26",
    sourceType: "official",
    supports: [
      "O Windows depende de drivers de inicialização para acessar dispositivos necessários ao carregamento do sistema.",
      "Quando o driver necessário não está incluído no Windows, deve ser usado um pacote fornecido pelo fabricante do dispositivo.",
    ],
  },
  "ms-win11-activation": {
    id: "ms-win11-activation",
    title: "Activate Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/activate-windows-c39005d4-95ee-b91e-b399-2820fda32227",
    accessedAt: "2026-07-12",
    sourceType: "official",
    supports: [
      "A ativação do Windows depende de uma licença digital ou chave de produto legítima vinculada ao dispositivo ou conta Microsoft.",
    ],
  },
  "ms-bitlocker-recovery": {
    id: "ms-bitlocker-recovery",
    title: "Finding your BitLocker recovery key in Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/finding-your-bitlocker-recovery-key-in-windows-6b71ad27-0b89-ea08-f143-056f5ab347d6",
    accessedAt: "2026-07-12",
    sourceType: "official",
    supports: [
      "Discos protegidos por BitLocker podem exigir a chave de recuperação; sem ela é possível perder o acesso aos dados.",
    ],
  },
  "ms-w10-support-decision-20261031": {
    id: "ms-w10-support-decision-20261031",
    title: "O suporte ao Windows 10 terminou em 14 de outubro de 2025",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025",
    accessedAt: "2026-10-31",
    sourceType: "official",
    supports: ["Fim do suporte regular em 14/10/2025 e opções de transição por ESU para dispositivos elegíveis."],
  },
  "ms-w11-unsupported-decision-20261031": {
    id: "ms-w11-unsupported-decision-20261031",
    title: "Windows 11 em dispositivos que não atendem aos requisitos mínimos",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/compatibility/windows-11-on-devices-that-don-t-meet-minimum-system-requirements",
    accessedAt: "2026-10-31",
    sourceType: "official",
    supports: ["Hardware inelegível fica sem suporte e sem garantia de receber atualizações, inclusive de segurança."],
  },
  "ms-w11-upgrade-decision-20261031": {
    id: "ms-w11-upgrade-decision-20261031",
    title: "Atualize para o Windows 11: perguntas frequentes",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/deployment/install-upgrade/upgrade-to-windows-11-faq",
    accessedAt: "2026-10-31",
    sourceType: "official",
    supports: ["Compatibilidade, backup antes da mudança e diferença entre atualização e instalação limpa."],
  },
  "ms-w11-install-decision-20261031": {
    id: "ms-w11-install-decision-20261031",
    title: "Maneiras de instalar Windows 11",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/deployment/install-upgrade/ways-to-install-windows-11",
    accessedAt: "2026-10-31",
    sourceType: "official",
    supports: ["Verificação de Integridade do PC e preferência por aguardar a oferta no Windows Update."],
  },
  "ms-w11-return-decision-20261031": {
    id: "ms-w11-return-decision-20261031",
    title: "Volte para a versão anterior do Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/deployment/install-upgrade/go-back-to-the-previous-version-of-windows",
    accessedAt: "2026-10-31",
    sourceType: "official",
    supports: ["Retorno com prazo limitado, dependência de arquivos anteriores e efeitos sobre aplicativos e configurações."],
  },
  "ms-bitlocker-backup-key": {
    id: "ms-bitlocker-backup-key",
    title: "Back up your BitLocker recovery key",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/security/encryption/back-up-your-bitlocker-recovery-key",
    accessedAt: "2026-09-07",
    sourceType: "official",
    supports: [
      "A chave de recuperação do BitLocker deve ser confirmada e copiada para um local acessível antes de alterações de hardware ou firmware.",
    ],
  },
  "ms-initialize-new-disks": {
    id: "ms-initialize-new-disks",
    title: "Initialize new disks",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/storage/disk-management/initialize-new-disks",
    accessedAt: "2026-09-07",
    sourceType: "official",
    supports: [
      "Um disco novo pode precisar ser colocado online e inicializado no Gerenciamento de Disco antes da criação de um volume.",
      "A seleção do disco correto e do estilo de partição precede a criação do volume.",
    ],
  },
  "nvme-official-faq": {
    id: "nvme-official-faq",
    title: "Frequently Asked Questions",
    publisher: "NVM Express",
    url: "https://nvmexpress.org/education/faqs/",
    accessedAt: "2026-09-07",
    sourceType: "standard",
    supports: [
      "M.2 descreve um formato físico que pode transportar SATA ou PCIe; o formato sozinho não confirma compatibilidade NVMe.",
    ],
  },
  "nvme-base-specification-overview": {
    id: "nvme-base-specification-overview",
    title: "NVM Express Base Specification",
    publisher: "NVM Express",
    url: "https://nvmexpress.org/specification/nvm-express-base-specification/",
    accessedAt: "2026-09-07",
    sourceType: "standard",
    supports: [
      "NVMe foi projetado para armazenamento de estado sólido sobre PCI Express e é usado em vários formatos, inclusive M.2.",
    ],
  },
  "intel-atx3-dc-regulation": {
    id: "intel-atx3-dc-regulation",
    title: "ATX Version 3 Multi Rail Desktop Platform Power Supply Design Guide — DC Voltage Regulation",
    publisher: "Intel",
    url: "https://edc.intel.com/content/www/us/en/design/ipla/software-development-platforms/client/platforms/alder-lake-desktop/atx-version-3-0-multi-rail-desktop-platform-power-supply-design-guide/2.1a/dc-voltage-regulation-required/",
    accessedAt: "2026-09-29",
    sourceType: "standard",
    supports: [
      "O guia ATX define faixas de regulação das saídas DC e exige conformidade nas condições especificadas de linha, carga e ambiente.",
      "Uma leitura isolada em repouso não representa, por si só, o comportamento da fonte em todas as condições de carga.",
    ],
  },
  "intel-atx3-short-circuit-protection": {
    id: "intel-atx3-short-circuit-protection",
    title: "ATX Version 3 Multi Rail Desktop Platform Power Supply Design Guide — Short Circuit Protection",
    publisher: "Intel",
    url: "https://edc.intel.com/content/www/us/en/design/ipla/software-development-platforms/client/platforms/alder-lake-desktop/atx-version-3-0-multi-rail-desktop-platform-power-supply-design-guide/2.1/short-circuit-protection-scp-required/",
    accessedAt: "2026-09-29",
    sourceType: "standard",
    supports: [
      "O guia ATX exige proteção contra curto-circuito nas principais saídas da fonte.",
      "O desligamento por proteção é compatível com condição anormal de saída, mas não identifica sozinho qual componente do sistema originou a falha.",
    ],
  },

  "ms-camera-privacy-windows-2026": {
    id: "ms-camera-privacy-windows-2026",
    title: "Gerenciar permissões de aplicativo para uma câmera no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/privacy/manage-app-permissions-for-a-camera-in-windows",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O Windows 11 separa acesso à câmera do dispositivo, acesso para aplicativos da Microsoft Store e acesso para aplicativos de área de trabalho.",
      "Aplicativos de área de trabalho podem não aparecer com controle individual; o acesso deles é governado pela chave específica para apps de desktop.",
      "Quando a configuração de acesso à câmera não pode ser alterada, um administrador do dispositivo pode precisar modificar a política.",
    ],
  },

  "ms-camera-troubleshooting-windows": {
    id: "ms-camera-troubleshooting-windows",
    title: "Camera doesn't work in Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/hardware/camera/camera-doesn-t-work-in-windows",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "Para webcam externa, a Microsoft orienta conferir conexão USB, testar outra porta e testar a câmera em outro dispositivo para separar falha da câmera de falha do computador.",
      "O Gerenciador de Dispositivos é usado para localizar a câmera e verificar alterações de hardware quando ela não aparece.",
      "Muitas webcams USB são compatíveis com UVC e podem usar o driver USB Video Device incluído no Windows, com a ressalva de que recursos específicos do fabricante podem não funcionar com o driver genérico.",
    ],
  },

  "ms-bcdboot": {
    id: "ms-bcdboot",
    title: "BCDBoot command-line options",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/bcdboot-command-line-options-techref-di",
    accessedAt: "2026-11-09",
    sourceType: "official",
    supports: [
      "O BCDBoot configura ou repara o ambiente de inicialização copiando arquivos de boot da instalação do Windows para a partição de sistema.",
      "Os parâmetros de origem, destino e tipo de firmware precisam corresponder à instalação que será reparada.",
      "Em UEFI, a opção /s indica a partição de destino e não cria entrada de boot na NVRAM.",
    ],
  },
  "ms-windows-recovery-environment": {
    id: "ms-windows-recovery-environment",
    title: "Windows recovery environment",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/experience/backup-recovery/windows-recovery-environment",
    accessedAt: "2026-09-10",
    sourceType: "official",
    supports: [
      "O Windows RE reúne ferramentas de recuperação como Reparo de Inicialização, Configurações de Inicialização, Desinstalar Atualizações e Prompt de Comando.",
      "Algumas ferramentas do ambiente de recuperação exigem a chave BitLocker quando o dispositivo está criptografado.",
    ],
  },
  "ms-recovery-options-windows": {
    id: "ms-recovery-options-windows",
    title: "Recovery options in Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/experience/backup-recovery/recovery-options-in-windows",
    accessedAt: "2026-09-10",
    sourceType: "official",
    supports: [
      "As opções de recuperação devem ser tentadas da menos disruptiva para a mais disruptiva.",
      "Algumas opções de recuperação podem causar perda de dados; arquivos importantes devem ser copiados antes de prosseguir.",
      "A desinstalação de atualização, a restauração e a reinstalação têm efeitos e limites diferentes.",
    ],
  },
  "ms-tech-support-scams": {
    id: "ms-tech-support-scams",
    title: "Protect yourself from tech support scams",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/office/protect-yourself-from-tech-support-scams",
    accessedAt: "2026-09-12",
    sourceType: "official",
    supports: [
      "Golpes de falso suporte técnico usam táticas de intimidação; não ligar para números exibidos em alertas.",
    ],
  },
  "ms-phishing-protection": {
    id: "ms-phishing-protection",
    title: "Protect yourself from phishing",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/security/protect-yourself-from-phishing",
    accessedAt: "2026-09-12",
    sourceType: "official",
    supports: [
      "Mensagens de phishing podem usar urgência, ameaças, domínios semelhantes e links ou anexos inesperados.",
      "Ao suspeitar, o acesso deve ser feito por endereço ou canal oficial, sem usar o link da mensagem.",
      "Após exposição de credenciais, deve-se registrar o incidente, trocar senhas reutilizadas, ativar autenticação multifator e avisar a instituição envolvida.",
    ],
  },
  "ms-win11-pro-workstations-2026": {
    id: "ms-win11-pro-workstations-2026",
    title: "Windows 11 Pro para Estações de Trabalho",
    publisher: "Microsoft",
    url: "https://www.microsoft.com/pt-br/windows/business/windows-11-pro-workstations",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Microsoft posiciona o Windows 11 Pro para Estações de Trabalho para cargas de trabalho exigentes e recursos avançados de processamento.",
      "A edição inclui recursos voltados a armazenamento resiliente e compartilhamento acelerado de arquivos em hardware compatível, sem transformar a edição do sistema operacional em substituto para dimensionamento de hardware.",
    ],
  },

  "ms-windows-security-overview": {
    id: "ms-windows-security-overview",
    title: "Windows Security app overview",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/security/windows-security/windows-security-app-overview",
    accessedAt: "2026-09-06",
    sourceType: "official",
    supports: [
      "O Windows Security inclui o Microsoft Defender Antivirus no Windows 10 e no Windows 11.",
      "Quando outro antivírus compatível está instalado e ativo, o Microsoft Defender Antivirus deixa de atuar como antivírus principal e volta a ser ativado se o produto for removido.",
    ],
  },
  "ms-controlled-folder-access": {
    id: "ms-controlled-folder-access",
    title: "Virus and threat protection in the Windows Security app",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/security/threat-malware-protection/virus-and-threat-protection-in-the-windows-security-app",
    accessedAt: "2026-09-06",
    sourceType: "official",
    supports: [
      "O acesso controlado a pastas verifica aplicativos e bloqueia os não autorizados ou não confiáveis de alterar arquivos em pastas protegidas.",
      "Aplicativos legítimos bloqueados podem ser permitidos explicitamente pelo usuário.",
    ],
  },
  "cisa-upskill-checklist": {
    id: "cisa-upskill-checklist",
    title: "Project Upskill Checklist",
    publisher: "CISA",
    url: "https://www.cisa.gov/resources-tools/resources/project-upskill-checklist",
    accessedAt: "2026-09-06",
    sourceType: "official",
    supports: [
      "A proteção antimalware fornecida pelo sistema deve permanecer habilitada e atualizada.",
      "Atualizações, senhas fortes e autenticação multifator continuam necessárias além do antivírus.",
    ],
  },

  "certbr-fasciculos-seguranca-2026": {
    id: "certbr-fasciculos-seguranca-2026",
    title: "Fascículos — Cartilha de Segurança para Internet",
    publisher: "CERT.br / NIC.br",
    url: "https://cartilha.cert.br/fasciculos/",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O CERT.br publica orientações para autenticação forte, incluindo segunda etapa de verificação.",
      "A Cartilha recomenda backups para reduzir o risco de perda de dados e reúne orientações sobre golpes e proteção de computadores.",
    ],
  },

  "certbr-golpes": {
    id: "certbr-golpes",
    title: "Cartilha de Segurança para Internet — Golpes",
    publisher: "CERT.br / NIC.br",
    url: "https://cartilha.cert.br/fasciculos/",
    accessedAt: "2026-09-12",
    sourceType: "official",
    supports: [
      "Como identificar sinais de golpes e fraudes on-line e como agir ao suspeitar de um golpe.",
    ],
  },
  "cisa-stop-ransomware": {
    id: "cisa-stop-ransomware",
    title: "#StopRansomware Guide",
    publisher: "CISA",
    url: "https://www.cisa.gov/stopransomware/ransomware-guide",
    accessedAt: "2026-09-09",
    sourceType: "official",
    supports: [
      "Boas práticas para prevenir, conter e responder a incidentes de ransomware; não pagar resgate como primeira reação.",
    ],
  },
  "cisa-backup": {
    id: "cisa-backup",
    title: "Back Up Business Data",
    publisher: "CISA",
    url: "https://www.cisa.gov/audiences/small-and-medium-businesses/secure-your-business/back-up-business-data",
    accessedAt: "2026-09-09",
    sourceType: "official",
    supports: [
      "Backup como proteção contra perda de dados por falhas, exclusão acidental e ataques.",
    ],
  },
  "nist-sp-800-34": {
    id: "nist-sp-800-34",
    title: "SP 800-34 Rev. 1 — Contingency Planning Guide for Federal Information Systems",
    publisher: "NIST (CSRC)",
    url: "https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final",
    accessedAt: "2026-09-09",
    sourceType: "standard",
    supports: [
      "Planejamento de contingência e restauração de dados; a restauração precisa ser testada, não apenas configurada.",
    ],
  },
  "wifi-alliance-security": {
    id: "wifi-alliance-security",
    title: "Wi-Fi Security | Wi-Fi Alliance",
    publisher: "Wi-Fi Alliance",
    url: "https://www.wi-fi.org/discover-wi-fi/security",
    accessedAt: "2026-08-16",
    sourceType: "official",
    supports: [
      "WPA3 é o padrão de segurança atual para redes Wi-Fi; WPA2 permanece como base mínima aceitável.",
    ],
  },
  "ms-optimize-drives": {
    id: "ms-optimize-drives",
    title: "Desfragmentar e otimizar unidades no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/desfragmentar-o-computador-com-windows-10-048aefac-7f1f-4632-d48a-9700c4ec702a",
    accessedAt: "2026-08-16",
    sourceType: "official",
    supports: [
      "O Windows trata discos mecânicos e unidades de estado sólido de formas diferentes na otimização de unidades.",
    ],
  },
  "wifi-alliance-home": {
    id: "wifi-alliance-home",
    title: "Wi-Fi Alliance connects and expands home Wi-Fi",
    publisher: "Wi-Fi Alliance",
    url: "https://www.wi-fi.org/news-events/newsroom/wi-fi-alliance-connects-and-expands-home-wi-fi",
    accessedAt: "2026-07-12",
    sourceType: "official",
    supports: [
      "Redes residenciais com múltiplos pontos (EasyMesh) para melhorar cobertura em ambientes maiores.",
    ],
  },
  "anatel-ferramentas-medicao-2026": {
    id: "anatel-ferramentas-medicao-2026",
    title: "Ferramentas de medição",
    publisher: "Agência Nacional de Telecomunicações (Anatel)",
    url: "https://www.gov.br/anatel/pt-br/dados/qualidade/qualidade-dos-servicos/medicoes-da-banda-larga",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Anatel apresenta atualmente as ferramentas da ESAQ, incluindo Brasil Banda Larga e aplicativo ESAQ, para medir desempenho de banda larga fixa e móvel.",
      "As ferramentas medem download, upload, latência bidirecional, jitter e perda de pacotes; a Anatel também destaca que terminal, conexão Wi-Fi e provedor influenciam a experiência.",
    ],
  },
  "anatel-velocidade-conexao-2026": {
    id: "anatel-velocidade-conexao-2026",
    title: "Velocidade de conexão",
    publisher: "Agência Nacional de Telecomunicações (Anatel)",
    url: "https://www.gov.br/anatel/pt-br/consumidor/conheca-seus-direitos-2/banda-larga/velocidade-de-conexao",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Anatel orienta o consumidor a verificar a velocidade da banda larga por meio do Brasil Banda Larga e a comparar o desempenho com as condições informadas no contrato.",
      "Uma medição deve ser interpretada no contexto do serviço e das condições do teste, e não como regra universal isolada.",
    ],
  },

  "fcc-home-network-tips": {
    id: "fcc-home-network-tips",
    title: "Home Network Tips",
    publisher: "Federal Communications Commission",
    url: "https://www.fcc.gov/home-network-tips",
    accessedAt: "2026-09-08",
    sourceType: "official",
    supports: [
      "Testes de velocidade registram download e upload, mas o resultado dentro de casa também depende da rede Wi-Fi, da posição do roteador e dos dispositivos conectados.",
      "Comparar medições e observar a rede doméstica ajuda a separar entrega de banda larga de limitações locais.",
    ],
  },
  "fcc-speed-test-app-faq": {
    id: "fcc-speed-test-app-faq",
    title: "FCC Mobile Speed Test App — Frequently Asked Questions",
    publisher: "Federal Communications Commission",
    url: "https://www.fcc.gov/BroadbandData/speed-test-app-faq",
    accessedAt: "2026-09-08",
    sourceType: "official",
    supports: [
      "Uma medição de conexão pode registrar download, upload, latência, jitter e perda de pacotes; esses indicadores descrevem aspectos diferentes da experiência.",
      "Resultados isolados não bastam para caracterizar de forma confiável o comportamento recorrente da conexão.",
    ],
  },
  "intel-no-boot-no-display": {
    id: "intel-no-boot-no-display",
    title: "How to Fix Issues With No Boot or No Display for Self-Build Systems",
    publisher: "Intel Support",
    url: "https://www.intel.com/content/www/us/en/support/articles/000021605/processors.html",
    accessedAt: "2026-10-09",
    sourceType: "official",
    supports: [
      "Em sistemas montados, a triagem de no boot/no display inclui conexões de energia e vídeo, entrada do monitor, encaixe da memória e sinais de POST conforme o manual da placa.",
      "A documentação limita o procedimento ao hardware aplicável e recomenda suporte do fabricante para equipamentos OEM.",
    ],
  },
  "android-acelerar-dispositivo": {
    id: "android-acelerar-dispositivo",
    title: "Acelerar um dispositivo Android lento",
    publisher: "Ajuda do Android",
    url: "https://support.google.com/android/answer/7667018?hl=pt-BR",
    accessedAt: "2026-08-31",
    sourceType: "official",
    supports: [
      "Pouco espaço de armazenamento pode afetar o funcionamento do dispositivo; atualização e identificação de aplicativo problemático são etapas de diagnóstico.",
    ],
  },
  "android-arquivar-apps": {
    id: "android-arquivar-apps",
    title: "Arquive apps não usadas no Android",
    publisher: "Ajuda do Android",
    url: "https://support.google.com/android/answer/15523443?hl=pt",
    accessedAt: "2026-08-31",
    sourceType: "official",
    supports: [
      "Arquivar aplicativos não usados libera espaço sem apagar os dados pessoais mantidos no dispositivo, quando o recurso está disponível.",
    ],
  },
  "android-cache-google-app": {
    id: "android-cache-google-app",
    title: "O Google app não exibe os resultados da pesquisa",
    publisher: "Ajuda da Pesquisa Google",
    url: "https://support.google.com/websearch/answer/6385818?co=GENIE.Platform%3DAndroid&hl=pt-br",
    accessedAt: "2026-08-31",
    sourceType: "official",
    supports: [
      "Limpar cache remove dados temporários; limpar dados remove configurações e dados do aplicativo.",
    ],
  },
  "gnu-ddrescue-manual-2026": {
    id: "gnu-ddrescue-manual-2026",
    title: "GNU ddrescue Manual",
    publisher: "GNU Project",
    url: "https://www.gnu.org/software/ddrescue/manual/ddrescue_manual.html",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O GNU ddrescue copia primeiro as partes legíveis de uma mídia com falhas e usa mapfile para registrar o progresso e retomar o resgate.",
      "O manual orienta fazer uma cópia da unidade com falha e tentar reparar a cópia, não o original, e alerta para não reparar sistema de arquivos diretamente em uma unidade com erros de I/O.",
    ],
  },
  "ms-audio-services-windows-2026": {
    id: "ms-audio-services-windows-2026",
    title: "Corrigir problemas de som ou áudio no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/audio/fix-sound-or-audio-problems-in-windows",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O roteiro oficial da Microsoft inclui reiniciar Windows Audio, Windows Audio Endpoint Builder e Remote Procedure Call (RPC) quando a falha está na camada de serviços de áudio.",
      "O reinício dos serviços é uma etapa de diagnóstico, não uma conclusão universal; se o áudio não volta, a investigação continua por dispositivo, saída, driver e outras camadas.",
    ],
  },

  "ms-audio-output-undetected-2026": {
    id: "ms-audio-output-undetected-2026",
    title: "Corrigir dispositivo de saída de áudio ausente ou não detectado no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/audio/fix-missing-or-undetected-audio-output-device-in-windows",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A Microsoft diferencia dispositivo de saída ausente de problemas de reprodução e orienta verificar Gerenciador de Dispositivos, habilitação e alterações de hardware.",
      "Quando o driver de áudio está ausente ou incompatível, a Microsoft recomenda usar o driver mais recente do fabricante do PC ou dispositivo.",
    ],
  },
  "ms-audio-headphones-no-sound-2026": {
    id: "ms-audio-headphones-no-sound-2026",
    title: "Corrigir problemas de áudio quando nenhum som é reproduzido por alto-falantes ou fones de ouvido no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/audio/fix-audio-issues-when-no-sound-plays-from-speakers-or-headphones-in-windows",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "Quando o dispositivo existe mas não reproduz som, a Microsoft orienta confirmar a saída selecionada, volume e dispositivo padrão antes de etapas mais invasivas.",
      "A página separa ausência de reprodução de ausência de detecção, sustentando a árvore de diagnóstico por camadas.",
    ],
  },
  "ms-microphone-problems-2026": {
    id: "ms-microphone-problems-2026",
    title: "Corrigir problemas do microfone",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/drivers/fix-microphone-problems",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A Microsoft orienta confirmar o dispositivo de entrada e as permissões de microfone quando o áudio do headset funciona mas a captura não.",
      "As permissões de microfone para aplicativos e aplicativos de desktop são camadas separadas da detecção física do headset.",
    ],
  },

  "seagate-bios-sata-not-detected-2026": {
    id: "seagate-bios-sata-not-detected-2026",
    title: "O BIOS não detecta ou reconhece o disco rígido ATA/SATA",
    publisher: "Seagate Support",
    url: "https://www.seagate.com/pt/pt/support/kb/the-bios-does-not-detect-or-recognize-the-ata-sata-hard-drive-168595en/",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A ausência de um HD SATA no BIOS pode envolver porta desabilitada, cabo, alimentação e a própria unidade; o diagnóstico deve isolar essas camadas.",
      "A Seagate orienta verificar habilitação da porta e conexões antes de concluir falha da unidade.",
    ],
  },
  "seagate-bios-ssd-not-detected-2026": {
    id: "seagate-bios-ssd-not-detected-2026",
    title: "O BIOS não detecta ou reconhece a unidade de estado sólido",
    publisher: "Seagate Support",
    url: "https://www.seagate.com/pt/pt/support/kb/the-bios-does-not-detect-or-recognize-the-solid-state-drive-005707en/",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A ausência de um SSD SATA no BIOS pode envolver porta/configuração, conexão e falha da unidade.",
      "Detecção no firmware deve ser resolvida antes de tratar estados de volume no sistema operacional.",
    ],
  },

  "seagate-noisy-drive-2026": {
    id: "seagate-noisy-drive-2026",
    title: "O que eu devo fazer quando o disco rígido faz barulho?",
    publisher: "Seagate Support",
    url: "https://www.seagate.com/br/pt/support/kb/what-should-i-do-for-a-noisy-disk-drive-193731en/",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "Discos rígidos podem produzir vibrações e cliques durante leitura, gravação e verificações internas; som isolado não identifica uma falha mecânica específica.",
      "A Seagate orienta usar ferramenta de diagnóstico quando há preocupação com ruído, em vez de classificar o tipo de defeito apenas pelo som.",
    ],
  },

  "intel-processor-temperature-2026": {
    id: "intel-processor-temperature-2026",
    title: "Information about Temperature for Intel Processors",
    publisher: "Intel Support",
    url: "https://www.intel.com/content/www/us/en/support/articles/000005597/processors.html",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "Limites térmicos e mecanismos de proteção variam por processador e projeto; não existe uma faixa típica universal aplicável a todo notebook.",
      "Processadores podem reduzir potência/frequência e desligar para proteção quando limites térmicos são atingidos.",
    ],
  },
  "hp-notebook-overheating-2026": {
    id: "hp-notebook-overheating-2026",
    title: "Notebooks HP - Reduza o calor dentro do laptop para evitar superaquecimento no Windows",
    publisher: "HP Support",
    url: "https://support.hp.com/br-pt/document/ish_3936214-3919514-16",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "Superfícies macias podem bloquear entradas de ar; fabricantes orientam superfície plana e rígida e limpeza das aberturas externas.",
      "Ventoinha alta, lentidão, reinícios e travamentos podem acompanhar superaquecimento, mas devem ser interpretados junto do fluxo de ar e da carga.",
    ],
  },
  "dell-laptop-battery-swelling-2026": {
    id: "dell-laptop-battery-swelling-2026",
    title: "Dell Laptop Battery - Frequently Asked Questions",
    publisher: "Dell Support",
    url: "https://www.dell.com/support/kbdoc/en-us/000175212/dell-laptop-battery-frequently-asked-questions",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "Baterias de notebook podem inchar; sinais incluem carcaça separando, trackpad/teclado elevados e instabilidade sobre superfície plana.",
      "Bateria inchada deve ser tratada como condição que exige ação, não como mero sintoma térmico a ser ignorado.",
    ],
  },

  "intel-thermal-paste-2026": {
    id: "intel-thermal-paste-2026",
    title: "How to Apply Thermal Paste and How It Works",
    publisher: "Intel",
    url: "https://www.intel.com/content/www/us/en/gaming/resources/how-to-apply-thermal-paste.html",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O material térmico preenche imperfeições microscópicas entre processador e solução de refrigeração para melhorar a transferência de calor.",
      "A Intel orienta consultar as instruções do cooler e do material, evitar adicionar pasta sobre material pré-aplicado e reaplicar quando o cooler é removido.",
    ],
  },
  "amd-thermal-interface-2026": {
    id: "amd-thermal-interface-2026",
    title: "Instruções para instalação e Informações de Garantia para processadores AMD",
    publisher: "AMD",
    url: "https://www.amd.com/pt/resources/support-articles/faqs/CPU-200.html",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A AMD exige solução térmica adequada e material de interface térmica compatível.",
      "Quando a solução térmica é removida após a instalação, a AMD orienta limpar e aplicar novo material de interface antes da reinstalação.",
    ],
  },

  "hp-computer-no-power-2026": {
    id: "hp-computer-no-power-2026",
    title: "HP PCs - Computer does not turn on, start, or boot",
    publisher: "HP Support",
    url: "https://support.hp.com/us-en/document/ish_3974055-3873564-16",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A HP separa problemas de ausência de energia, ausência de vídeo e falha de inicialização e orienta remover periféricos antes de aprofundar o diagnóstico.",
      "A HP documenta um hard reset com energia externa removida em cenários compatíveis, reforçando que o procedimento depende do equipamento e deve seguir suporte oficial.",
    ],
  },
  "dell-lcd-repair-options-2026": {
    id: "dell-lcd-repair-options-2026",
    title: "Opções de reparo para telas LCD rachadas e quebradas em notebooks, tablets e telefones Dell",
    publisher: "Dell Support",
    url: "https://www.dell.com/support/kbdoc/pt-br/000123759/op%C3%A7%C3%B5es-de-reparo-para-telas-lcd-rachadas-e-quebradas-em-notebooks-tablets-e-telefones-dell",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Dell orienta verificar a elegibilidade de componentes para substituição pelo cliente e consultar o suporte/manual do produto antes de reparos de tela.",
      "Danos de tela podem exigir reparo específico do produto e cobertura/garantia deve ser verificada antes da abertura do equipamento.",
    ],
  },
  "lenovo-lcd-panel-replacement-2026": {
    id: "lenovo-lcd-panel-replacement-2026",
    title: "Substituindo o painel do LCD",
    publisher: "Lenovo",
    url: "https://download.lenovo.com/pccbbs/pubs/v310z/pt-br/contents/fru_lcdpanel.html",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Lenovo documenta a substituição de painel como procedimento dependente de sequência específica do equipamento e orienta desligar e desconectar cabos antes do reparo.",
      "O procedimento oficial mostra que acesso ao painel e ao cabo LCD depende da arquitetura do equipamento, reforçando que não existe uma desmontagem universal.",
    ],
  },

  "dell-laptop-no-power-2026": {
    id: "dell-laptop-no-power-2026",
    title: "Solucionar problemas de energia em um notebook Dell",
    publisher: "Dell Technologies Support",
    url: "https://www.dell.com/support/kbdoc/pt-br/000124389/solucionar-problemas-de-energia-em-um-notebook-dell",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A Dell trata ausência de energia como cenário distinto de ausência de POST e de vídeo e usa diagnósticos específicos do fabricante quando suportados.",
      "A Dell orienta consultar o manual do modelo e procedimentos oficiais antes de desmontagem ou substituição de componentes.",
    ],
  },
  "ms-powercfg-batteryreport": {
    id: "ms-powercfg-batteryreport",
    title: "Opções de linha de comando powercfg",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-hardware/design/device-experiences/powercfg-command-line-options",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O comando powercfg /batteryreport gera um relatório HTML com características de uso da bateria ao longo do tempo de vida do sistema.",
      "O relatório de bateria fornece contexto de uso quando o Windows ainda inicia; ele não é um teste elétrico do hardware.",
    ],
  },

  "msi-front-panel-power-test-2026": {
    id: "msi-front-panel-power-test-2026",
    title: "O que fazer quando o PC não inicia ou não dá vídeo",
    publisher: "MSI Support",
    url: "https://br.msi.com/support/technical_details/MB_Boot_No_Display",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "A MSI orienta confirmar o Power Switch no header frontal e, quando o cabo frontal é suspeito, remover esse cabo e acionar diretamente o par Power Switch como teste de diagnóstico.",
      "O teste de painel frontal é apenas uma etapa de uma sequência maior que também verifica compatibilidade e hardware, portanto não valida sozinho todos os componentes.",
    ],
  },
  "msi-jfp1-front-panel-manual": {
    id: "msi-jfp1-front-panel-manual",
    title: "JFP1: Front Panel Connectors",
    publisher: "MSI",
    url: "https://download-2.msi.com/archive/mnu_exe/mb/H610TI-S03_H610TI-S01.pdf",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "O header JFP1 do manual separa Power Switch, Reset Switch, Power LED e HDD LED.",
      "O manual marca polaridade para LEDs e mostra Power Switch/Reset Switch como pares de chave, reforçando que o pinout deve ser consultado no modelo específico.",
    ],
  },

  "ms-bug-check-code-reference": {
    id: "ms-bug-check-code-reference",
    title: "Bug check code reference",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-code-reference2",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "A referência da Microsoft lista os códigos de bug check e orienta usar o WinDbg/!analyze para obter informações e parâmetros do stop code.",
      "Um arquivo de despejo pode conter mais contexto sobre o estado da memória no momento da falha do que o texto exibido na tela.",
    ],
  },
  "ms-blue-screen-data": {
    id: "ms-blue-screen-data",
    title: "Analyze bug check (stop code error) data",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/blue-screen-data",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "Cada bug check possui quatro parâmetros associados que podem acrescentar contexto específico ao código.",
      "Os parâmetros podem ser obtidos no log do sistema ou a partir do arquivo de despejo e analisados com ferramentas de depuração.",
    ],
  },
  "ms-memory-manager-performance-2026": {
    id: "ms-memory-manager-performance-2026",
    title: "Performance Tuning for Cache and Memory Manager Subsystems",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/administration/performance-tuning/subsystem/cache-memory-management/",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "O Windows usa memória para cache de arquivos e páginas em standby podem continuar disponíveis para reutilização, portanto cache alto não equivale automaticamente a falta de RAM.",
      "A investigação de pressão de memória deve considerar memória disponível e consumo real, não apenas a porcentagem total ocupada.",
    ],
  },
  "ms-page-file-introduction-2026": {
    id: "ms-page-file-introduction-2026",
    title: "Introduction to the page file",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/introduction-to-the-page-file",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "A carga de memória confirmada (commit charge) é comparada ao limite de confirmação do sistema; ao atingir o limite, processos podem deixar de obter memória e ocorrer travamentos ou outras falhas.",
      "Arquivos de paginação gerenciados pelo sistema podem crescer quando necessário e quando há espaço disponível, sustentando a recomendação de não desativar o pagefile por regra genérica.",
    ],
  },
  "ms-computer-memory-overview-2026": {
    id: "ms-computer-memory-overview-2026",
    title: "Tudo sobre memória de computador",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/compatibility/all-about-computer-memory",
    accessedAt: "2026-09-30",
    sourceType: "official",
    supports: [
      "RAM mantém dados ativos acessíveis mais rapidamente que o armazenamento e maior capacidade permite manter mais trabalho simultâneo sem a mesma pressão de desempenho.",
      "A necessidade de RAM depende do tipo de uso; valores mínimos ou recomendações gerais não substituem a medição da carga real e a compatibilidade do equipamento.",
    ],
  },

  "ms-small-memory-dump": {
    id: "ms-small-memory-dump",
    title: "Small Memory Dump",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/small-memory-dump",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "Pequenos despejos podem incluir a mensagem de bug check, parâmetros, pilha do kernel e lista de drivers carregados.",
      "Quando esse tipo de dump é gerado, os arquivos são mantidos no diretório %SystemRoot%\\Minidump.",
    ],
  },
  "ms-whea-hardware-errors": {
    id: "ms-whea-hardware-errors",
    title: "Hardware Errors and Error Sources",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-hardware/drivers/whea/hardware-errors-and-error-sources",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "A WHEA recebe e representa condições de erro de hardware reportadas por diferentes fontes da plataforma.",
      "As fontes podem incluir processador, cache/memória, chipset, barramentos de E/S e dispositivos, portanto um erro WHEA não identifica sozinho uma peça específica.",
    ],
  },

  "memtest86plus-readme": {
    id: "memtest86plus-readme",
    title: "Memtest86+ — README and troubleshooting",
    publisher: "Memtest86+ Project",
    url: "https://memtest.org/readme",
    accessedAt: "2026-09-13",
    sourceType: "official",
    supports: [
      "O Memtest86+ é um testador independente do sistema operacional, compatível com inicialização BIOS e UEFI.",
      "Os erros observados durante o teste podem envolver memória, processador, caches ou placa-mãe; o programa não determina sozinho a peça causadora.",
    ],
  },
  "memtest86plus-official": {
    id: "memtest86plus-official",
    title: "Memtest86+ — The Open-Source Memory Testing Tool",
    publisher: "Memtest86+ Project",
    url: "https://memtest.org/",
    accessedAt: "2026-09-13",
    sourceType: "official",
    supports: [
      "O Memtest86+ é gratuito, de código aberto e executado de forma independente para testar memória em arquiteturas compatíveis.",
      "Memtest86+ e o produto MemTest86 da PassMark são projetos diferentes.",
    ],
  },
  "ms-fix-ethernet-windows": {
    id: "ms-fix-ethernet-windows",
    title: "Fix Ethernet connection problems in Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-ethernet-connection-problems-in-windows",
    accessedAt: "2026-09-14",
    sourceType: "official",
    supports: [
      "O diagnóstico deve começar pelo encaixe, por outro cabo e por outra porta; a Redefinição de Rede fica como etapa final.",
      "A Redefinição de Rede remove e reinstala adaptadores e pode exigir reconfiguração de VPNs e software de rede.",
    ],
  },
  "ms-ipconfig": {
    id: "ms-ipconfig",
    title: "ipconfig",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig",
    accessedAt: "2026-09-14",
    sourceType: "official",
    supports: [
      "Sem parâmetros modificadores, ipconfig exibe IPv4, IPv6, máscara e gateway; /all amplia os dados de configuração dos adaptadores.",
    ],
  },
  "ms-ping": {
    id: "ms-ping",
    title: "ping",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping",
    accessedAt: "2026-09-14",
    sourceType: "official",
    supports: [
      "O comando ping envia solicitações ICMP Echo e ajuda a verificar conectividade IP; ausência de resposta também pode decorrer de filtragem.",
    ],
  },
  "ms-nslookup": {
    id: "ms-nslookup",
    title: "nslookup",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup",
    accessedAt: "2026-09-14",
    sourceType: "official",
    supports: [
      "O nslookup exibe informações usadas para diagnosticar a infraestrutura DNS e consulta o servidor padrão quando outro não é informado.",
    ],
  },
  "cisa-require-mfa": {
    id: "cisa-require-mfa",
    title: "Require Multifactor Authentication",
    publisher: "CISA",
    url: "https://www.cisa.gov/audiences/small-and-medium-businesses/secure-your-business/require-multifactor-authentication",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "MFA adiciona uma camada além da senha e deve ser exigida em contas críticas, especialmente acesso remoto e privilegiado.",
      "Métodos de MFA têm níveis diferentes de resistência; métodos resistentes a phishing devem ser priorizados quando disponíveis.",
      "SMS e e-mail são alternativas mais fracas quando métodos mais fortes não estão disponíveis.",
    ],
  },
  "nist-800-63b-authenticators": {
    id: "nist-800-63b-authenticators",
    title: "SP 800-63B — Authenticators",
    publisher: "NIST",
    url: "https://pages.nist.gov/800-63-4/sp800-63b/authenticators/",
    accessedAt: "2026-09-25",
    sourceType: "standard",
    supports: [
      "Autenticação resistente a phishing depende de mecanismos criptográficos vinculados à sessão/verificador.",
      "Códigos inseridos manualmente, como OTP, não são considerados resistentes a phishing porque podem ser retransmitidos por um impostor.",
    ],
  },
  "cisa-secure-wifi-networks": {
    id: "cisa-secure-wifi-networks",
    title: "A Guide to Securing Networks for Wi-Fi",
    publisher: "CISA",
    url: "https://www.cisa.gov/sites/default/files/publications/A_Guide_to_Securing_Networks_for_Wi-Fi.pdf",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Redes Wi-Fi devem usar controles em camadas para reduzir ameaças sem fio.",
      "A segurança da WLAN depende de configuração, autenticação, criptografia, segmentação e gestão, não apenas do nome ou ocultação do SSID.",
    ],
  },
  "netgate-pfsense-docs": {
    id: "netgate-pfsense-docs",
    title: "pfSense Documentation",
    publisher: "Netgate",
    url: "https://docs.netgate.com/pfsense/en/latest/",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "A documentação oficial organiza pfSense em instalação, interfaces, firewall, NAT, VLANs, VPN, autenticação, logs e recuperação.",
    ],
  },
  "netgate-pfsense-firewall": {
    id: "netgate-pfsense-firewall",
    title: "Firewall",
    publisher: "Netgate",
    url: "https://docs.netgate.com/pfsense/en/latest/firewall/index.html",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Regras de firewall controlam o tráfego permitido ou bloqueado e devem ser desenhadas conforme origem, destino, protocolo e intenção.",
    ],
  },
  "netgate-pfsense-backup": {
    id: "netgate-pfsense-backup",
    title: "Backup and Recovery",
    publisher: "Netgate",
    url: "https://docs.netgate.com/pfsense/en/latest/backup/index.html",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "A configuração do pfSense deve ser copiada com frequência, armazenada com segurança e ter processo de restauração conhecido.",
      "O arquivo de configuração concentra a maior parte do estado necessário para reconstrução do firewall.",
    ],
  },
  "ms-ad-ds-install-2026": {
    id: "ms-ad-ds-install-2026",
    title: "Instalar o Active Directory Domain Services no Windows Server",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-server/identity/ad-ds/deploy/install-active-directory-domain-services--level-100-",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Microsoft documenta instalação do AD DS pelo Server Manager ou PowerShell e diferencia nova floresta, domínio adicional e controlador adicional em domínio existente.",
      "A documentação atual se aplica a Windows Server 2025, 2022, 2019 e 2016 e inclui validação de pré-requisitos e credenciais conforme o cenário.",
    ],
  },
  "ms-ad-ds-system-state-backup-2026": {
    id: "ms-ad-ds-system-state-backup-2026",
    title: "Active Directory Forest Recovery - Back up the System State data",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-backing-up-system-state",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Microsoft documenta backup de estado do sistema como parte do processo de recuperação de controladores de domínio.",
      "O guia de recuperação de floresta trata backup e restauração do AD como procedimentos próprios, não como simples cópia de arquivos ou snapshot genérico.",
    ],
  },

  "ms-ad-ds-overview": {
    id: "ms-ad-ds-overview",
    title: "Active Directory Domain Services overview",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/active-directory-domain-services",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "AD DS organiza de forma hierárquica objetos de rede como usuários e computadores e disponibiliza esses dados a administradores e usuários autorizados.",
    ],
  },
  "ms-ad-ds-dns": {
    id: "ms-ad-ds-dns",
    title: "DNS and AD DS",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/dns-and-ad-ds",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "AD DS usa DNS para clientes localizarem controladores de domínio e para a comunicação entre controladores.",
      "Zonas DNS integradas ao Active Directory simplificam replicação de dados DNS no ambiente de domínio.",
    ],
  },
  "ms-ad-ds-security": {
    id: "ms-ad-ds-security",
    title: "Best practices for securing Active Directory",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Segurança de AD DS exige reduzir superfície de ataque, proteger controladores, aplicar privilégio mínimo, monitorar e planejar recuperação de comprometimento.",
    ],
  },

  "tplink-onemesh-wps": {
    id: "tplink-onemesh-wps",
    title: "Como configurar o extensor de alcance OneMesh através do botão WPS",
    publisher: "TP-Link Brasil",
    url: "https://www.tp-link.com/br/support/faq/2508/",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Em modelos compatíveis, a configuração WPS começa com o extensor próximo ao roteador e exige acionar WPS nos dois equipamentos dentro da janela indicada.",
      "O procedimento depende de modelo e revisão de hardware; a página de suporte do produto deve ser consultada.",
    ],
  },
  "ubuntu-try-desktop": {
    id: "ubuntu-try-desktop",
    title: "Try Ubuntu Desktop",
    publisher: "Ubuntu",
    url: "https://ubuntu.com/desktop/docs/en/26.04/tutorial/try-ubuntu-desktop/",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Ubuntu Desktop pode ser executado a partir de USB em modo de teste sem fazer alterações permanentes no computador.",
      "O modo de teste permite verificar o funcionamento do hardware antes da instalação.",
    ],
  },
  "ubuntu-install-desktop": {
    id: "ubuntu-install-desktop",
    title: "Install Ubuntu Desktop",
    publisher: "Ubuntu",
    url: "https://ubuntu.com/desktop/docs/en/26.04/tutorial/install-ubuntu-desktop/",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "A documentação recomenda backup dos dados antes da instalação e oferece instalação ao lado de outro sistema quando o cenário é compatível.",
      "BitLocker ativo pode impedir que o instalador manipule com segurança a instalação Windows no mesmo disco até que a situação seja tratada.",
    ],
  },
  "kingston-memory-support": {
    id: "kingston-memory-support",
    title: "Memória de Desktop/Notebook — Suporte",
    publisher: "Kingston Technology",
    url: "https://www.kingston.com/br/support/technical/products/desktop-notebook-memory",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Compatibilidade de memória depende de plataforma, densidade dos chips, organização dos módulos e suporte de BIOS, não apenas da geração DDR.",
      "O fabricante recomenda consultar compatibilidade do sistema e atualizar BIOS quando necessário para suportar módulos mais novos.",
    ],
  },
  "kingston-ssd-faq": {
    id: "kingston-ssd-faq",
    title: "Perguntas frequentes sobre SSDs SATA, NVMe e M.2",
    publisher: "Kingston Technology",
    url: "https://www.kingston.com/br/ssd/ssd-faq",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "M.2 é um formato que pode transportar SATA ou PCIe; SSD M.2 SATA e M.2 PCIe/NVMe não são automaticamente intercambiáveis.",
      "Alguns slots M.2 compartilham lanes/portas e podem desabilitar outros dispositivos conforme a placa-mãe.",
    ],
  },
  "wireguard-quickstart": {
    id: "wireguard-quickstart",
    title: "WireGuard Quick Start",
    publisher: "WireGuard",
    url: "https://www.wireguard.com/quickstart/",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "WireGuard configura interfaces, pares, chaves, endpoints e AllowedIPs; AllowedIPs participa da associação/roteamento do tráfego entre peers.",
    ],
  },
  "openvpn-community-docs": {
    id: "openvpn-community-docs",
    title: "OpenVPN Community Documentation",
    publisher: "OpenVPN",
    url: "https://openvpn.net/community-docs/",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "A documentação oficial do projeto cobre configuração, roteamento, segurança, gerenciamento e troubleshooting do OpenVPN.",
    ],
  },
  "google-2sv-troubleshooting": {
    id: "google-2sv-troubleshooting",
    title: "Problemas com a verificação em duas etapas",
    publisher: "Ajuda da Conta do Google",
    url: "https://support.google.com/accounts/answer/185834?hl=pt-BR",
    accessedAt: "2026-11-15",
    sourceType: "official",
    supports: ["Opções de verificação reserva e resposta a perda ou roubo do aparelho."],
  },
  "google-account-recovery-tips": {
    id: "google-account-recovery-tips",
    title: "Dicas para recuperar a Conta Google",
    publisher: "Ajuda da Conta do Google",
    url: "https://support.google.com/accounts/answer/7299973?hl=pt-BR",
    accessedAt: "2026-11-15",
    sourceType: "official",
    supports: ["Fluxo oficial de recuperação em dispositivo, navegador e local conhecidos."],
  },
  "google-backup-codes": {
    id: "google-backup-codes",
    title: "Códigos alternativos para fazer login",
    publisher: "Ajuda da Conta do Google",
    url: "https://support.google.com/accounts/answer/1187538?hl=pt-BR",
    accessedAt: "2026-11-15",
    sourceType: "official",
    supports: ["Códigos alternativos são de uso único; gerar um conjunto novo invalida o anterior."],
  },
  "google-authenticator-transfer": {
    id: "google-authenticator-transfer",
    title: "Códigos e transferência no Google Authenticator",
    publisher: "Ajuda da Conta do Google",
    url: "https://support.google.com/accounts/answer/1066447?hl=pt-BR",
    accessedAt: "2026-11-15",
    sourceType: "official",
    supports: ["Transferência de códigos do aplicativo é distinta da portabilidade do número."],
  },
  "google-account-compromised": {
    id: "google-account-compromised",
    title: "Proteger uma Conta do Google invadida ou comprometida",
    publisher: "Google Account Help",
    url: "https://support.google.com/accounts/answer/6294825?hl=pt",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Quando há atividade desconhecida, o Google orienta usar a recuperação oficial, revisar atividade e dispositivos e reforçar a segurança da conta.",
      "Se não for possível entrar, o fluxo oficial de recuperação deve ser usado para retomar o acesso.",
    ],
  },
  "microsoft-account-compromised": {
    id: "microsoft-account-compromised",
    title: "Como recuperar uma conta Microsoft invadida ou comprometida",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/accounts-billing/manage/how-to-recover-a-hacked-or-compromised-microsoft-account",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "A Microsoft orienta verificar malware antes de confiar uma nova senha ao dispositivo, alterar ou redefinir a senha e revisar configurações da conta.",
    ],
  },

  "ms-pc-performance": {
    id: "ms-pc-performance",
    title: "Dicas para melhorar o desempenho do PC no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Atualizações, espaço de armazenamento, aplicativos de inicialização e observação de recursos são etapas documentadas de diagnóstico de desempenho.",
      "Hardware antigo pode limitar o ganho obtido apenas com otimizações de software.",
    ],
  },
  "ms-startup-apps": {
    id: "ms-startup-apps",
    title: "Configurar aplicações de Arranque no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/startup-boot/configure-startup-applications-in-windows",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Aplicativos que iniciam automaticamente podem afetar tempo de inicialização e atividade do sistema.",
    ],
  },
  "ms-file-history": {
    id: "ms-file-history",
    title: "Fazer backup e restaurar com o Histórico de Arquivos",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/backup-and-restore-with-file-history",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "O Histórico de Arquivos mantém cópias de arquivos pessoais e permite restaurar versões anteriores quando previamente configurado.",
    ],
  },
  "ms-windows-update-cache-2026": {
    id: "ms-windows-update-cache-2026",
    title: "Solucionar problemas de atualização do Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/deployment/updates-lifecycle/troubleshoot-problems-updating-windows",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Microsoft orienta começar por diagnóstico básico e pelo solucionador do Windows Update antes de avançar para procedimentos manuais.",
      "O guia oficial inclui limpeza do cache do Windows Update como etapa específica quando arquivos temporários corrompidos podem estar causando erros.",
      "A limpeza do cache não substitui investigação de conectividade, espaço, hardware externo ou outros fatores que impedem a atualização.",
    ],
  },

  "ms-windows-update-troubleshoot": {
    id: "ms-windows-update-troubleshoot",
    title: "Solução de problemas do Windows Update",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/solu%C3%A7%C3%A3o-de-problemas-do-windows-update-19bc41ca-ad72-ae67-af3c-89ce169755dd",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "No Windows 11, a Microsoft orienta começar a investigação de falhas de atualização pelo solucionador do Windows Update no aplicativo Obter Ajuda.",
    ],
  },
  "ms-windows-file-recovery": {
    id: "ms-windows-file-recovery",
    title: "Recuperação de arquivos do Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/backup-recovery/windows-file-recovery",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Windows File Recovery pode tentar recuperar arquivos apagados de armazenamento local quando não estão disponíveis na Lixeira ou em backup.",
      "Minimizar o uso do computador após a exclusão pode aumentar a chance de recuperação.",
    ],
  },

  "ms-password-reset-windows": {
    id: "ms-password-reset-windows",
    title: "Altere ou redefina a senha da sua conta Microsoft no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/accounts-billing/security/change-or-reset-your-microsoft-account-password-in-windows",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "A recuperação de uma conta Microsoft pode ser iniciada pela tela de entrada do Windows ou pelo fluxo oficial de redefinição.",
      "Uma conta local pode oferecer Redefinir senha com perguntas de segurança configuradas anteriormente.",
      "O suporte da Microsoft não recupera nem contorna uma senha esquecida.",
    ],
  },
  "ms-local-password-reset-disk": {
    id: "ms-local-password-reset-disk",
    title: "Criar um disco de redefinição de senha para uma conta local no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/security/identity-signin/create-a-password-reset-disk-for-a-local-account-in-windows",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "O disco de redefinição é uma medida preventiva para contas locais e precisa ser criado enquanto a conta está acessível.",
    ],
  },
  "ms-diskpart-attributes-disk-2026": {
    id: "ms-diskpart-attributes-disk-2026",
    title: "attributes disk",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-server/administration/windows-commands/attributes-disk",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "O DiskPart pode exibir, definir e limpar o atributo readonly do disco selecionado.",
      "O disco precisa ser selecionado antes de executar attributes disk, por isso a identificação correta do alvo faz parte do procedimento seguro.",
    ],
  },
  "ms-diskpart-attributes-volume-2026": {
    id: "ms-diskpart-attributes-volume-2026",
    title: "attributes volume",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-server/administration/windows-commands/attributes-volume",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "O DiskPart também expõe e altera atributos do volume selecionado, incluindo readonly.",
      "Atributos de disco e de volume são escopos diferentes e não devem ser tratados como prova de falha física.",
    ],
  },
  "ms-chkdsk-2026": {
    id: "ms-chkdsk-2026",
    title: "chkdsk",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-server/administration/windows-commands/chkdsk",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "O CHKDSK verifica o sistema de arquivos e metadados do volume; parâmetros como /f e /r fazem reparos específicos.",
      "CHKDSK atua sobre a estrutura lógica do volume e não substitui diagnóstico de trava física, política ou falha do controlador da mídia.",
    ],
  },

  "ms-usb-not-recognized-2026": {
    id: "ms-usb-not-recognized-2026",
    title: "Corrigir problemas com a USB-C no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/usb/fix-usb-c-problems-in-windows",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "A Microsoft relaciona a mensagem de dispositivo USB não reconhecido a problema reportado pelo dispositivo ou a falha de driver e orienta consultar o código no Gerenciador de Dispositivos.",
      "O estado e o código do dispositivo ajudam a distinguir reconhecimento/driver de outras falhas do caminho USB.",
    ],
  },
  "ms-device-manager-error-codes-2026": {
    id: "ms-device-manager-error-codes-2026",
    title: "Códigos de erro no Gerenciador de Dispositivos no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/hardware/drivers/error-codes-in-device-manager-in-windows",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "O Gerenciador de Dispositivos expõe códigos de erro no status do dispositivo e diferentes códigos possuem causas e resoluções distintas.",
      "Atualização ou reinstalação de driver é apropriada para códigos específicos, não como explicação universal para qualquer falha USB.",
    ],
  },
  "ms-usb-enumeration-unknown-device-2026": {
    id: "ms-usb-enumeration-unknown-device-2026",
    title: "Case Study - Troubleshooting an Unknown USB Device",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-hardware/drivers/usbcon/case-study--troubleshooting-an-unknown-usb-device-by-using-etw-and-netmon",
    accessedAt: "2026-10-01",
    sourceType: "official",
    supports: [
      "Falhas durante a enumeração USB podem fazer o hub reportar a chegada do dispositivo, mas o Windows marcá-lo como desconhecido.",
      "Falhas de reset de porta, atribuição de endereço ou leitura/validação de descritores podem impedir a enumeração antes da identificação normal do dispositivo.",
    ],
  },

  "ms-file-explorer-windows": {
    id: "ms-file-explorer-windows",
    title: "Explorador de Arquivos no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/fileexplorer/file-explorer-in-windows",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "O Explorador de Arquivos gerencia arquivos e pastas locais e de nuvem e permite fixar pastas no Acesso Rápido.",
    ],
  },
  "ms-find-files-windows": {
    id: "ms-find-files-windows",
    title: "Localizar seus arquivos e aplicativos no Windows",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/find-your-files-and-apps-in-windows",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "A Pesquisa do Windows e a pesquisa do Explorador podem localizar documentos no computador e no OneDrive.",
    ],
  },
  "ms-onedrive-folder-backup": {
    id: "ms-onedrive-folder-backup",
    title: "Fazer backup de suas pastas com o OneDrive",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/pt-BR/onedrive/back-up-your-folders-with-onedrive",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "O OneDrive pode proteger e sincronizar pastas conhecidas do Windows, incluindo Área de Trabalho, Documentos e Imagens.",
      "Parar o backup de uma pasta exige decidir onde os arquivos permanecerão e pode exigir baixar itens somente online.",
    ],
  },
  "nsa-router-hygiene-2026": {
    id: "nsa-router-hygiene-2026",
    title: "Improve Router Hygiene to Protect Against Russian State-Sponsored Targeting",
    publisher: "National Security Agency",
    url: "https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4541059/nsa-and-partners-release-guidance-on-improving-router-hygiene-to-protect-agains/",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Roteadores devem usar senhas fortes e exclusivas e manter imagens de software/firmware atualizadas.",
    ],
  },

  "ms-msinfo32-2026": {
    id: "ms-msinfo32-2026",
    title: "msinfo32",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-server/administration/windows-commands/msinfo32",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "O msinfo32 abre Informações do Sistema e reúne informações de hardware, componentes e ambiente de software do computador.",
      "A ferramenta pode ser usada como ponto de verificação do modo em que o Windows foi inicializado.",
    ],
  },
  "ms-boot-uefi-legacy-2026": {
    id: "ms-boot-uefi-legacy-2026",
    title: "Inicializar no modo UEFI ou no modo BIOS herdado",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows-hardware/manufacture/desktop/boot-to-uefi-mode-or-legacy-bios-mode?view=windows-11",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "Depois que o Windows é instalado, o dispositivo normalmente continua inicializando no mesmo modo usado durante a instalação.",
      "Para instalações novas e suportadas, a documentação recomenda o modo UEFI mais recente.",
    ],
  },
  "ms-mbr2gpt-2026": {
    id: "ms-mbr2gpt-2026",
    title: "MBR2GPT",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/windows/deployment/mbr-to-gpt",
    accessedAt: "2026-09-29",
    sourceType: "official",
    supports: [
      "O MBR2GPT valida o layout e pode converter o disco do sistema de MBR para GPT em cenários suportados sem usar a reformatação como etapa obrigatória.",
      "Depois da conversão para GPT, o firmware precisa ser configurado para inicializar em UEFI.",
    ],
  },

  "ms-secure-boot-windows11-2026": {
    id: "ms-secure-boot-windows11-2026",
    title: "Windows 11 and Secure Boot",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/security/devicesecurity/windows-11-and-secure-boot",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Secure Boot ajuda a impedir software malicioso no processo de inicialização.",
      "O Windows oferece acesso às Configurações de Firmware UEFI pela Inicialização avançada.",
      "A Microsoft recomenda reabilitar Secure Boot após uma desativação temporária necessária.",
    ],
  },
  "ms-enable-tpm2-2026": {
    id: "ms-enable-tpm2-2026",
    title: "Enable TPM 2.0 on your PC",
    publisher: "Microsoft Support",
    url: "https://support.microsoft.com/en-us/windows/security/devicesecurity/enable-tpm-2-0-on-your-pc",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "TPM 2.0 é requisito do Windows 11 e pode aparecer no firmware com rótulos como Intel PTT ou AMD fTPM.",
      "A localização e o nome da configuração variam conforme fabricante e dispositivo.",
    ],
  },
  "ms-smb-overview-2026": {
    id: "ms-smb-overview-2026",
    title: "What is SMB File Sharing for Windows and Windows Server?",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/storage/file-server/file-server-smb-overview",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "Windows cliente e Windows Server incluem componentes cliente e servidor SMB.",
      "Recursos de SMB variam conforme sistema e versão.",
    ],
  },
  "ms-smb-hardening-2026": {
    id: "ms-smb-hardening-2026",
    title: "SMB security hardening in Windows Server and Windows Client",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-security-hardening",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: ["Versões recentes do Windows reforçam assinatura, autenticação e outros controles de segurança do SMB."],
  },
  "ms-smb-secure-traffic-2026": {
    id: "ms-smb-secure-traffic-2026",
    title: "Secure SMB Traffic in Windows Server",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-secure-traffic",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: ["A Microsoft recomenda bloquear TCP 445 na borda da internet e usar segmentação como defesa em profundidade."],
  },
  "samba-smb-conf-current-2026": {
    id: "samba-smb-conf-current-2026",
    title: "smb.conf — Samba current documentation",
    publisher: "Samba",
    url: "https://www.samba.org/samba/docs/current/man-html/smb.conf.5",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "guest ok = yes permite acesso ao serviço sem senha e o padrão é guest ok = no.",
      "valid users limita quais usuários podem entrar no serviço.",
    ],
  },
  "ubuntu-ufw-firewall-2026": {
    id: "ubuntu-ufw-firewall-2026",
    title: "Firewall — Ubuntu Server documentation",
    publisher: "Ubuntu",
    url: "https://ubuntu.com/server/docs/how-to/security/firewalls/",
    accessedAt: "2026-09-25",
    sourceType: "official",
    supports: [
      "UFW é a ferramenta padrão do Ubuntu para firewall de host e começa desabilitada por padrão.",
      "A documentação cobre enable, allow, deny, status numbered, delete, regras por origem, --dry-run, perfis de aplicação e logging.",
    ],
  },


  "ubuntu-desktop-install-2604": {
    id: "ubuntu-desktop-install-2604",
    title: "Install Ubuntu Desktop",
    publisher: "Ubuntu",
    url: "https://ubuntu.com/desktop/docs/en/26.04/tutorial/install-ubuntu-desktop/",
    accessedAt: "2026-09-26",
    sourceType: "official",
    supports: [
      "O instalador diferencia apagar o disco, instalação ao lado e particionamento manual.",
      "BitLocker pode impedir uma instalação segura ao lado do Windows enquanto a instalação permanece criptografada.",
      "A criptografia por senha exige que a credencial seja guardada fora do sistema.",
      "Após a instalação, o Ubuntu recomenda aplicar atualizações do sistema.",
    ],
  },
  "ubuntu-bootable-usb-current": {
    id: "ubuntu-bootable-usb-current",
    title: "Create a bootable USB stick",
    publisher: "Ubuntu Desktop documentation",
    url: "https://documentation.ubuntu.com/desktop/en/latest/how-to/create-a-bootable-usb-stick/",
    accessedAt: "2026-09-26",
    sourceType: "official",
    supports: [
      "A imagem precisa ser gravada no pendrive; copiar o arquivo ISO não cria a mídia de instalação.",
      "A criação da mídia apaga o conteúdo do pendrive e exige seleção cuidadosa do dispositivo correto.",
      "O procedimento oficial documenta ferramentas gráficas e também alerta para o risco do dd quando o destino é informado incorretamente.",
    ],
  },
  "ubuntu-cli-beginners-2026": {
    id: "ubuntu-cli-beginners-2026",
    title: "The Linux command line for beginners",
    publisher: "Ubuntu",
    url: "https://ubuntu.com/tutorials/command-line-for-beginners",
    accessedAt: "2026-09-27",
    sourceType: "official",
    supports: [
      "Navegação por caminhos absolutos e relativos, arquivos, diretórios, pipes, redirecionamento e comandos básicos.",
      "Uso pedagógico do terminal por iniciantes com atenção ao efeito de operações que alteram ou removem dados.",
    ],
  },
  "ubuntu-package-management-2026": {
    id: "ubuntu-package-management-2026",
    title: "Install and manage packages",
    publisher: "Ubuntu Server documentation",
    url: "https://ubuntu.com/server/docs/how-to/software/package-management/",
    accessedAt: "2026-09-27",
    sourceType: "official",
    supports: [
      "Uso de APT para atualizar índice, pesquisar, instalar, remover e atualizar pacotes em Ubuntu.",
      "Diferença operacional entre upgrade e full-upgrade e necessidade de revisar mudanças propostas.",
      "APT é voltado ao uso interativo; apt-get é indicado pela documentação para scripts não interativos.",
    ],
  },
  "dnf5-command-reference-2026": {
    id: "dnf5-command-reference-2026",
    title: "DNF5 Package Management Utility",
    publisher: "DNF5 documentation",
    url: "https://dnf5.readthedocs.io/en/latest/dnf5.8.html",
    accessedAt: "2026-09-27",
    sourceType: "official",
    supports: [
      "DNF5 gerencia pacotes em distribuições RPM e oferece busca, informações, instalação, remoção e atualização.",
      "A transação é resolvida a partir dos repositórios configurados e precisa ser revisada antes de confirmação.",
    ],
  },
  "ubuntu-openssh-server-2026": {
    id: "ubuntu-openssh-server-2026",
    title: "OpenSSH server",
    publisher: "Ubuntu Server documentation",
    url: "https://ubuntu.com/server/docs/how-to/security/openssh-server/",
    accessedAt: "2026-09-27",
    sourceType: "official",
    supports: [
      "Instalação do OpenSSH Server no Ubuntu e administração do serviço ssh.",
      "Uso do arquivo principal e de snippets em sshd_config.d para configuração do servidor.",
      "Validação da configuração antes de aplicar mudanças e uso de autenticação por chave.",
    ],
  },
  "openssh-sshd-config-2026": {
    id: "openssh-sshd-config-2026",
    title: "sshd_config(5)",
    publisher: "OpenBSD manual pages / OpenSSH",
    url: "https://man.openbsd.org/sshd_config",
    accessedAt: "2026-09-27",
    sourceType: "official",
    supports: [
      "Semântica das diretivas PubkeyAuthentication, PasswordAuthentication, PermitRootLogin, AllowUsers e AllowGroups.",
      "Composição da configuração do daemon OpenSSH e opções de autenticação, usuários, forwarding e timeouts.",
    ],
  },
  "rsync-manpage-2026": {
    id: "rsync-manpage-2026",
    title: "rsync(1) manpage",
    publisher: "rsync / Samba",
    url: "https://rsync.samba.org/ftp/rsync/rsync.1",
    accessedAt: "2026-09-27",
    sourceType: "official",
    supports: [
      "Sintaxe e cópia local/remota, incluindo a diferença causada pela barra final no caminho de origem.",
      "Modo archive e opções de inspeção como --dry-run/-n e --itemize-changes/-i.",
      "Comportamento destrutivo de --delete e recomendação explícita do manual para ensaiar com --dry-run antes de excluir.",
    ],
  },

};

// ─────────────────────────────────────────────────────────────
// MANIFESTO POR ARTIGO — fechamento técnico (PROMPT 33).
//
// Estado desta rodada:
//   • Os dois desalinhamentos críticos (notebook / Windows 11) foram
//     resolvidos no conteúdo e realinhados ao slug. Ambos saíram de
//     "blocked".
//   • Fact-check material concluído para os oito pilotos: cada afirmação
//     instável foi confirmada por fonte primária ou qualificada no texto.
//   • Resultado: 8 "reviewed", 0 "pending", 0 "blocked".
//   • Artigos sem fonte visível se sustentam em conhecimento técnico
//     estável (stableKnowledge:true), justificado em notes.
//   • factCheckedAt é a data interna real da checagem. NÃO altera
//     dateModified público e NÃO aprova nem indexa o artigo. A única
//     fonte de indexabilidade continua sendo APPROVED_EDITORIAL_CONTENT
//     (vazio) em blogEditorialRegistry.ts.
// ─────────────────────────────────────────────────────────────
export const ARTICLE_SOURCE_MANIFEST: Record<string, ArticleSourceManifest> = {
  "linux-vs-windows-diferencas-qual-escolher": {
    slug: "linux-vs-windows-diferencas-qual-escolher",
    sources: [
      "r8-f2-linux-vs-windows-diferencas-qual-escolher-1",
      "r8-f2-linux-vs-windows-diferencas-qual-escolher-2",
      "r8-f2-linux-vs-windows-diferencas-qual-escolher-3",
      "r8-f2-linux-vs-windows-diferencas-qual-escolher-4",
      "r8-f2-ubuntu-packages"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão documental; não aprovação nem teste físico. Complemento documental e operacional em R8, sem garantia de desempenho ou teste físico."
  },
  "distribuicoes-linux-qual-melhor-para-voce": {
    slug: "distribuicoes-linux-qual-melhor-para-voce",
    sources: [
      "r8-f2-distribuicoes-linux-qual-melhor-para-voce-1",
      "r8-f2-distribuicoes-linux-qual-melhor-para-voce-2",
      "r8-f2-distribuicoes-linux-qual-melhor-para-voce-3",
      "r8-f2-distribuicoes-linux-qual-melhor-para-voce-4",
      "r8-f2-distribuicoes-linux-qual-melhor-para-voce-5",
      "r8-f2-distribuicoes-linux-qual-melhor-para-voce-6"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão documental; não aprovação nem teste físico. Complemento documental e operacional em R8, sem garantia de desempenho ou teste físico."
  },
  "linux-para-pc-antigo-leve-rapido": {
    slug: "linux-para-pc-antigo-leve-rapido",
    sources: [
      "r8-f2-linux-para-pc-antigo-leve-rapido-1",
      "r8-f2-linux-para-pc-antigo-leve-rapido-2",
      "r8-f2-linux-para-pc-antigo-leve-rapido-3",
      "r8-f2-linux-para-pc-antigo-leve-rapido-4",
      "r8-f2-linux-para-pc-antigo-leve-rapido-5",
      "r8-f2-ubuntu-2604"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão documental; não aprovação nem teste físico. Complemento documental e operacional em R8, sem garantia de desempenho ou teste físico."
  },
  "como-criar-conta-usuario-windows-criancas": {
    slug: "como-criar-conta-usuario-windows-criancas",
    sources: [
      "r8-f2-como-criar-conta-usuario-windows-criancas-1",
      "r8-f2-como-criar-conta-usuario-windows-criancas-2",
      "r8-f2-como-criar-conta-usuario-windows-criancas-3",
      "r8-f2-como-criar-conta-usuario-windows-criancas-4",
      "r8-f2-como-criar-conta-usuario-windows-criancas-5",
      "r8-f2-como-criar-conta-usuario-windows-criancas-6",
      "r8-f2-como-criar-conta-usuario-windows-criancas-7",
      "r8-f2-como-criar-conta-usuario-windows-criancas-8",
      "r8-f2-ms-family-deprecation"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão documental; não aprovação nem teste físico. Complemento documental e operacional em R8, sem garantia de desempenho ou teste físico."
  },
  "melhores-ferramentas-ia-gratuitas-2026": {
    slug: "melhores-ferramentas-ia-gratuitas-2026",
    sources: [
      "r8-f5-melhores-ferramentas-ia-gratuitas-2026-1",
      "r8-f5-melhores-ferramentas-ia-gratuitas-2026-2",
      "r8-f5-melhores-ferramentas-ia-gratuitas-2026-3",
      "r8-f5-melhores-ferramentas-ia-gratuitas-2026-4",
      "r8-f5-melhores-ferramentas-ia-gratuitas-2026-5",
      "r8-f5-melhores-ferramentas-ia-gratuitas-2026-6",
      "r8-f5-melhores-ferramentas-ia-gratuitas-2026-7"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão técnica editorial; não implica aprovação ou teste físico."
  },
  "melhores-ias-para-programacao-2026": {
    slug: "melhores-ias-para-programacao-2026",
    sources: [
      "r8-f5-melhores-ias-para-programacao-2026-1",
      "r8-f5-melhores-ias-para-programacao-2026-2",
      "r8-f5-melhores-ias-para-programacao-2026-3",
      "r8-f5-melhores-ias-para-programacao-2026-4",
      "r8-f5-melhores-ias-para-programacao-2026-5",
      "r8-f5-melhores-ias-para-programacao-2026-6"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão técnica editorial; não implica aprovação ou teste físico."
  },
  "sinais-computador-com-virus": {
    slug: "sinais-computador-com-virus",
    sources: [
      "r8-f3-malware",
      "r8-f3-malware2",
      "r8-f3-ransom"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "seguranca-digital-empresas-guia-2024": {
    slug: "seguranca-digital-empresas-guia-2024",
    sources: [
      "r8-f3-cisa",
      "r8-f3-ransom",
      "r8-f3-anpd"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-detectar-invasao-rede": {
    slug: "como-detectar-invasao-rede",
    sources: [
      "r8-f3-logs",
      "r8-f3-cisa",
      "r8-f3-ransom"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "melhores-antivirus-2026-comparativo": {
    slug: "melhores-antivirus-2026-comparativo",
    sources: [
      "r8-f3-av",
      "r8-f3-compat",
      "r8-f3-eset",
      "r8-f3-esethome",
      "r8-f3-malware"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-fazer-pentest-basico-rede": {
    slug: "como-fazer-pentest-basico-rede",
    sources: [
      "r8-f3-nist",
      "r8-f3-roe",
      "r8-f3-cisa"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-recuperar-dados-hd-defeituoso": {
    slug: "como-recuperar-dados-hd-defeituoso",
    sources: [
      "r8-f3-hd",
      "r8-f3-hd2",
      "r8-f3-file"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-fazer-backup-completo-windows-11": {
    slug: "como-fazer-backup-completo-windows-11",
    sources: [
      "r8-f3-wb",
      "r8-f3-fh",
      "r8-f3-rd",
      "r8-f3-bit",
      "r8-f3-rec"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-criar-prompts-eficazes-chatgpt": {
    slug: "como-criar-prompts-eficazes-chatgpt",
    sources: [
      "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-1",
      "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-2",
      "r8-f5-l2-como-criar-prompts-eficazes-chatgpt-3"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material F5 R8 lote 2; Especificar instruções, contexto, formato e teste de resposta; não ajustar parâmetros do modelo nem escolher ferramenta de programação."
  },
  "ia-para-pequenas-empresas-como-comecar": {
    slug: "ia-para-pequenas-empresas-como-comecar",
    sources: [
      "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-1",
      "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-2",
      "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-3",
      "r8-f5-l2-ia-para-pequenas-empresas-como-comecar-4"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material F5 R8 lote 2; Governança e aceite de piloto empresarial de IA, com privacidade e responsável; não implantar automações n8n/Make nem promover contratação."
  },
  "diferenca-llm-machine-learning-deep-learning": {
    slug: "diferenca-llm-machine-learning-deep-learning",
    sources: [
      "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-1",
      "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-2",
      "r8-f5-l2-diferenca-llm-machine-learning-deep-learning-3"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material F5 R8 lote 2; Conceitos e taxonomia técnica com exemplos, sem orientar treinamento, instalação de modelos ou uso de ferramentas específicas."
  },
  "office-365-vs-office-tradicional": {
    slug: "office-365-vs-office-tradicional",
    sources: [
      "r8-f5-l2-office-365-vs-office-tradicional-1",
      "r8-f5-l2-office-365-vs-office-tradicional-2",
      "r8-f5-l2-office-365-vs-office-tradicional-3"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material F5 R8 lote 2; Comparação de direito de uso entre assinatura e compra única, incluindo ciclo de suporte; não planejamento de migração empresarial ou configuração de e-mail."
  },
  "configurar-email-outlook-office-365": {
    slug: "configurar-email-outlook-office-365",
    sources: [
      "r8-f5-l2-configurar-email-outlook-office-365-1",
      "r8-f5-l2-configurar-email-outlook-office-365-2",
      "r8-f5-l2-configurar-email-outlook-office-365-3",
      "r8-f5-l2-configurar-email-outlook-office-365-4"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material F5 R8 lote 2; Configurar cliente Outlook em caixa postal existente e verificar conta/conexão; não decidir plano/licença ou executar migração geral de domínio."
  },
  "como-transferir-dados-celular-novo": {
    slug: "como-transferir-dados-celular-novo",
    sources: [
      "r8-f5-l2-como-transferir-dados-celular-novo-1",
      "r8-f5-l2-como-transferir-dados-celular-novo-2",
      "r8-f5-l2-como-transferir-dados-celular-novo-3",
      "r8-f5-l2-como-transferir-dados-celular-novo-4"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material F5 R8 lote 2; Migração pontual entre dispositivos e aceite antes de apagar o aparelho anterior; backup contínuo e gerenciamento de biblioteca de fotos permanecem separados."
  },
  "como-recuperar-conta-google-bloqueada": {
    slug: "como-recuperar-conta-google-bloqueada",
    sources: [
      "r8-f5-l2-como-recuperar-conta-google-bloqueada-1",
      "r8-f5-l2-como-recuperar-conta-google-bloqueada-2",
      "r8-f5-l2-como-recuperar-conta-google-bloqueada-3"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material F5 R8 lote 2; Recuperação reativa e legítima do titular de Conta Google por meios oficiais; prevenção 2FA, incidente de invasão e desbloqueio de aparelhos são intenções distintas."
  },
  "como-usar-google-fotos-iniciantes": {
    slug: "como-usar-google-fotos-iniciantes",
    sources: [
      "r8-f5-l2-como-usar-google-fotos-iniciantes-1",
      "r8-f5-l2-como-usar-google-fotos-iniciantes-2",
      "r8-f5-l2-como-usar-google-fotos-iniciantes-3",
      "r8-f5-l2-como-usar-google-fotos-iniciantes-4"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material F5 R8 lote 2; Gerenciar a biblioteca de fotos/vídeos, exclusão, cópia e espaço local; não fazer backup completo do Android ou migrar telefone."
  },
  "como-instalar-aplicativos-celular-com-seguranca": {
    slug: "como-instalar-aplicativos-celular-com-seguranca",
    sources: [
      "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-1",
      "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-2",
      "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-3",
      "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-4",
      "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-5",
      "r8-f5-l2-como-instalar-aplicativos-celular-com-seguranca-6"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão técnica e fontes oficiais F5 R8 preservadas; capa licenciada R9 e qualificação editorial final comprovadas na candidata, sem teste físico ou publicação."
  },
  "como-economizar-bateria-celular": {
    slug: "como-economizar-bateria-celular",
    sources: [
      "r8-f5-l2-como-economizar-bateria-celular-1",
      "r8-f5-l2-como-economizar-bateria-celular-2"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão técnica e fontes oficiais F5 R8 preservadas; capa licenciada R9 e qualificação editorial final comprovadas na candidata, sem teste físico ou publicação."
  },
  "wifi-lento-como-melhorar": {
    slug: "wifi-lento-como-melhorar",
    sources: [
      "r8-f3-wifi",
      "r8-f3-slow",
      "r8-f3-ssid"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-configurar-rede-wifi-empresarial": {
    slug: "como-configurar-rede-wifi-empresarial",
    sources: [
      "r8-f3-roam",
      "r8-f3-vlan",
      "r8-f3-guest",
      "r8-f3-vsecurity"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-crimpar-cabo-de-rede-rj45": {
    slug: "como-crimpar-cabo-de-rede-rj45",
    sources: [
      "r8-f3-cable",
      "r8-f3-wiremap"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-montar-rack-de-rede": {
    slug: "como-montar-rack-de-rede",
    sources: [
      "r8-f3-rack",
      "r8-f3-rack2",
      "r8-f3-switch"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-configurar-vlan-rede-corporativa": {
    slug: "como-configurar-vlan-rede-corporativa",
    sources: [
      "r8-f3-vlan",
      "r8-f3-switch",
      "r8-f3-vsecurity"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-usar-rede-wifi-para-visitas": {
    slug: "como-usar-rede-wifi-para-visitas",
    sources: [
      "r8-f3-guest",
      "r8-f3-guest2",
      "r8-f3-ssid"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-mudar-nome-rede-wifi": {
    slug: "como-mudar-nome-rede-wifi",
    sources: [
      "r8-f3-ssid",
      "r8-f3-wifi"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material baseada nas fontes primárias listadas; procedimentos não executados em equipamentos ou redes reais."
  },
  "como-deixar-computador-mais-rapido": {
    slug: "como-deixar-computador-mais-rapido",
    sources: [
      "r7-f2-como-deixar-computador-mais-rapido-1",
      "r7-f2-como-deixar-computador-mais-rapido-2",
      "r7-f2-como-deixar-computador-mais-rapido-3"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material; não equivale à aprovação, teste físico ou demanda de busca comprovada."
  },
  "quando-trocar-computador-ou-reparar": {
    slug: "quando-trocar-computador-ou-reparar",
    sources: [
      "r7-f2-quando-trocar-computador-ou-reparar-1",
      "r7-f2-quando-trocar-computador-ou-reparar-2",
      "r7-f2-quando-trocar-computador-ou-reparar-3"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material; não equivale à aprovação, teste físico ou demanda de busca comprovada."
  },
  "como-imprimir-pdf-windows": {
    slug: "como-imprimir-pdf-windows",
    sources: [
      "r7-f2-como-imprimir-pdf-windows-1",
      "r7-f2-como-imprimir-pdf-windows-2",
      "r7-f2-como-imprimir-pdf-windows-3",
      "r7-f2-como-imprimir-pdf-windows-4",
      "r7-f2-como-imprimir-pdf-windows-5"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material; não equivale à aprovação, teste físico ou demanda de busca comprovada."
  },
  "como-trocar-papel-de-parede-tela-bloqueio-windows": {
    slug: "como-trocar-papel-de-parede-tela-bloqueio-windows",
    sources: [
      "r7-f2-como-trocar-papel-de-parede-tela-bloqueio-windows-1",
      "r7-f2-como-trocar-papel-de-parede-tela-bloqueio-windows-2"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material; não equivale à aprovação, teste físico ou demanda de busca comprovada."
  },
  "windows-11-atualizacao-kb5074105-novidades": {
    slug: "windows-11-atualizacao-kb5074105-novidades",
    sources: [
      "r7-f2-windows-11-atualizacao-kb5074105-novidades-1",
      "r7-f2-windows-11-atualizacao-kb5074105-novidades-2"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material; não equivale à aprovação, teste físico ou demanda de busca comprovada."
  },
  "diagnostico-tecnico-por-que-e-pago": {
    slug: "diagnostico-tecnico-por-que-e-pago",
    sources: [
      "r7-f2-diagnostico-tecnico-por-que-e-pago-1",
      "r7-f2-diagnostico-tecnico-por-que-e-pago-2",
      "r7-f2-diagnostico-tecnico-por-que-e-pago-3"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material; não equivale à aprovação, teste físico ou demanda de busca comprovada."
  },
  "office-365-guia-completo-empresas": {
    slug: "office-365-guia-completo-empresas",
    sources: [
      "r8-f5-office-365-guia-completo-empresas-1",
      "r8-f5-office-365-guia-completo-empresas-2",
      "r8-f5-office-365-guia-completo-empresas-3",
      "r8-f5-office-365-guia-completo-empresas-4"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material R7 F5, reaproveitada pela F4; Seleção de licença, implantação e aceitação empresarial de Microsoft 365; não configuração de uma conta Outlook nem comparação pessoal de assinatura."
  },
  "como-rodar-ia-localmente-no-pc": {
    slug: "como-rodar-ia-localmente-no-pc",
    sources: [
      "r8-f5-como-rodar-ia-localmente-no-pc-1",
      "r8-f5-como-rodar-ia-localmente-no-pc-2",
      "r8-f5-como-rodar-ia-localmente-no-pc-3"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material R7 F5, reaproveitada pela F4; Dimensionamento do hardware, preparação e verificação offline da inferência local; não geração de imagem ou ajuste de parâmetros."
  },
  "automatizar-tarefas-com-ia-n8n-make": {
    slug: "automatizar-tarefas-com-ia-n8n-make",
    sources: [
      "r8-f5-automatizar-tarefas-com-ia-n8n-make-1",
      "r8-f5-automatizar-tarefas-com-ia-n8n-make-2",
      "r8-f5-automatizar-tarefas-com-ia-n8n-make-3",
      "r8-f5-automatizar-tarefas-com-ia-n8n-make-4",
      "r8-f5-automatizar-tarefas-com-ia-n8n-make-5",
      "r8-f5-automatizar-tarefas-com-ia-n8n-make-6",
      "r8-f5-melhores-ferramentas-ia-gratuitas-2026-7"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material R7 F5, reaproveitada pela F4; Implantação de fluxo de automação controlado com revisão humana, custos e contingência; não fine-tuning nem uso geral de IA."
  },
  "como-treinar-ia-customizada-fine-tuning": {
    slug: "como-treinar-ia-customizada-fine-tuning",
    sources: [
      "r8-f5-como-treinar-ia-customizada-fine-tuning-1",
      "r8-f5-como-treinar-ia-customizada-fine-tuning-2",
      "r8-f5-como-treinar-ia-customizada-fine-tuning-3",
      "r8-f5-como-treinar-ia-customizada-fine-tuning-4",
      "r8-f5-como-treinar-ia-customizada-fine-tuning-5"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material R7 F5, reaproveitada pela F4; Decidir, preparar e avaliar ajuste de parâmetros, em contraste com prompts e RAG; não ensinar download de modelos nem prometer disponibilidade. Rever cronograma após a data documentada."
  },
  "como-fazer-backup-celular-android": {
    slug: "como-fazer-backup-celular-android",
    sources: [
      "r8-f5-como-fazer-backup-celular-android-1",
      "r8-f5-como-fazer-backup-celular-android-2",
      "r8-f5-como-fazer-backup-celular-android-3",
      "r8-f5-como-fazer-backup-celular-android-4"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material R7 F5, reaproveitada pela F4; Backup contínuo, cobertura de aplicativos e prova de restauração em Android; distinto de migração pontual e backup exclusivo de fotografias."
  },
  "como-fazer-manutencao-nobreak": {
    slug: "como-fazer-manutencao-nobreak",
    sources: [
      "r7-f2-como-fazer-manutencao-nobreak-1",
      "r7-f2-como-fazer-manutencao-nobreak-2",
      "r7-f2-como-fazer-manutencao-nobreak-3",
      "r7-f2-como-fazer-manutencao-nobreak-4"
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "Revisão material; não equivale à aprovação, teste físico ou demanda de busca comprovada. Fontes oficiais classificadas na R8; foto dedicada confirmada no blob e qualificação editorial registrada, sujeita à integração F2."
  },
  "como-configurar-backup-automatizado": {
    slug: "como-configurar-backup-automatizado",
    sources: ["ms-file-history","ms-onedrive-folder-backup","ms-onedrive-version-restore-20261113","cisa-backup"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7 F4: revisão documental da rotina e dos limites; sem teste em dados reais.",
  },
  "como-fazer-manutencao-impressora": {
    slug: "como-fazer-manutencao-impressora",
    sources: ["r7-f2-como-fazer-manutencao-impressora-1","r7-f2-como-fazer-manutencao-impressora-2","r7-f2-como-fazer-manutencao-impressora-3"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7: revisão documental; Manutenção física e qualidade de impressão; separada de instalação, comunicação e fila do Windows. Sem alegação de teste físico.",
  },
  "como-fazer-overclock-cpu-com-seguranca": {
    slug: "como-fazer-overclock-cpu-com-seguranca",
    sources: ["r7-f2-como-fazer-overclock-cpu-com-seguranca-1","r7-f2-como-fazer-overclock-cpu-com-seguranca-2","r7-f2-como-fazer-overclock-cpu-com-seguranca-3"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7: revisão documental; Decisão fundamentada de alterar frequência da CPU; foco em risco e validação, não receita de voltagem. Sem alegação de teste físico.",
  },
  "como-instalar-windows-11-pc-antigo": {
    slug: "como-instalar-windows-11-pc-antigo",
    sources: ["r7-f2-como-instalar-windows-11-pc-antigo-1","r7-f2-como-instalar-windows-11-pc-antigo-2","r7-f2-como-instalar-windows-11-pc-antigo-3","r7-f2-como-instalar-windows-11-pc-antigo-4"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7: revisão documental; Elegibilidade de computador antigo para migração suportada (não instalação do zero). Sem alegação de teste físico.",
  },
  "como-montar-pc-do-zero-guia-completo": {
    slug: "como-montar-pc-do-zero-guia-completo",
    sources: ["r7-f2-como-montar-pc-do-zero-guia-completo-1","r7-f2-como-montar-pc-do-zero-guia-completo-2"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7: revisão documental; Execução física e validação inicial de montagem desktop; não seleção de peças gamer. Sem alegação de teste físico.",
  },
  "como-montar-pc-gamer-2026": {
    slug: "como-montar-pc-gamer-2026",
    sources: ["r7-f2-como-montar-pc-gamer-2026-1","r7-f2-como-montar-pc-gamer-2026-2","r7-f2-como-montar-pc-gamer-2026-3"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7: revisão documental; Escolha e planejamento de configuração gamer por carga de trabalho, não montagem física. Sem alegação de teste físico.",
  },
  "dicas-manter-notebook-funcionando-bem": {
    slug: "dicas-manter-notebook-funcionando-bem",
    sources: ["r7-f2-dicas-manter-notebook-funcionando-bem-1","r7-f2-dicas-manter-notebook-funcionando-bem-2","r7-f2-dicas-manter-notebook-funcionando-bem-3"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7: revisão documental; Cuidados cotidianos e transporte do notebook; não limpeza interna nem diagnóstico de superaquecimento. Sem alegação de teste físico.",
  },
  "manutencao-preventiva-computador-guia": {
    slug: "manutencao-preventiva-computador-guia",
    sources: ["r7-f2-manutencao-preventiva-computador-guia-1","r7-f2-manutencao-preventiva-computador-guia-2","r7-f2-manutencao-preventiva-computador-guia-3"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7: revisão documental; Rotina preventiva de desktop, não reparo de sintomas nem manutenção empresarial. Sem alegação de teste físico.",
  },
  "phishing-como-identificar-golpes": {
    slug: "phishing-como-identificar-golpes",
    sources: ["r7-ms-phishing","certbr-golpes","r7-cisa-phishing-mfa"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R7: revisão documental; Verificação independente e recuperação de conta após engenharia social, não diagnóstico de malware. Sem alegação de teste físico.",
  },
  "como-criar-script-bash-iniciantes": {
    slug: "como-criar-script-bash-iniciantes",
    sources: ["r6-gnu-bash"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R6 F4: revisão documental autoral, limites e critérios de parada; comandos de laboratório não executados em equipamento real.",
  },
  "como-configurar-servidor-web-apache-nginx-linux": {
    slug: "como-configurar-servidor-web-apache-nginx-linux",
    sources: ["r6-apache-configtest","r6-apache-vhosts","r6-nginx-switches","r6-ubuntu-apache"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R6 F4: revisão documental autoral, limites e critérios de parada; comandos de laboratório não executados em equipamento real.",
  },
  "como-instalar-lamp-stack-ubuntu": {
    slug: "como-instalar-lamp-stack-ubuntu",
    sources: ["r6-ubuntu-apache","r6-ubuntu-php","r6-ubuntu-mysql"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R6 F4: revisão documental autoral, limites e critérios de parada; comandos de laboratório não executados em equipamento real.",
  },
  "como-instalar-linux-dual-boot-windows": {
    slug: "como-instalar-linux-dual-boot-windows",
    sources: ["r6-ubuntu-dualboot","r6-ms-shrink","ms-bitlocker-backup-key"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes: "R6 F4: revisão documental autoral, limites e critérios de parada; comandos de laboratório não executados em equipamento real.",
  },
  "como-usar-docker-linux-guia-completo": {
    slug: "como-usar-docker-linux-guia-completo",
    sources: ["r3-docker-ubuntu","r3-docker-volumes","r3-docker-firewall","r3-docker-compose-env"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-04",
    notes: "Reescrita F4 R3 após consulta aos manuais primários no GitHub; exemplos ilustrativos e limites de operação. Sem teste em hardware/servidor, sem aprovação editorial ou licença de capa confirmada. Mantido noindex.",
  },
  "como-instalar-postgresql-linux": {
    slug: "como-instalar-postgresql-linux",
    sources: ["r3-postgres-start","r3-postgres-runtime","r3-postgres-auth","r3-postgres-roles","r3-postgres-backup"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-04",
    notes: "Reescrita F4 R3 após consulta aos manuais primários no GitHub; exemplos ilustrativos e limites de operação. Sem teste em hardware/servidor, sem aprovação editorial ou licença de capa confirmada. Mantido noindex.",
  },
  "como-monitorar-servidor-linux": {
    slug: "como-monitorar-servidor-linux",
    sources: ["r3-systemctl","r3-journalctl","r3-prometheus-config"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-04",
    notes: "Reescrita F4 R3 após consulta aos manuais primários no GitHub; exemplos ilustrativos e limites de operação. Sem teste em hardware/servidor, sem aprovação editorial ou licença de capa confirmada. Mantido noindex.",
  },
  "como-usar-systemd-linux": {
    slug: "como-usar-systemd-linux",
    sources: ["r3-systemctl","r3-systemd-service","r3-journalctl"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-04",
    notes: "Reescrita F4 R3 após consulta aos manuais primários no GitHub; exemplos ilustrativos e limites de operação. Sem teste em hardware/servidor, sem aprovação editorial ou licença de capa confirmada. Mantido noindex.",
  },
  "como-configurar-rede-linux-netplan": {
    slug: "como-configurar-rede-linux-netplan",
    sources: ["r3-netplan-yaml","r3-netplan-try"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-04",
    notes: "Reescrita F4 R3 após consulta aos manuais primários no GitHub; exemplos ilustrativos e limites de operação. Sem teste em hardware/servidor, sem aprovação editorial ou licença de capa confirmada. Mantido noindex.",
  },
  "como-configurar-cron-jobs-linux": {
    slug: "como-configurar-cron-jobs-linux",
    sources: ["r3-cronie-crontab"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-04",
    notes: "Reescrita F4 R3 após consulta aos manuais primários no GitHub; exemplos ilustrativos e limites de operação. Sem teste em hardware/servidor, sem aprovação editorial ou licença de capa confirmada. Mantido noindex.",
  },
  "comandos-linux-essenciais-iniciantes": {
    slug: "comandos-linux-essenciais-iniciantes",
    sources: ["ubuntu-cli-beginners-2026"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-27",
    notes:
      "Reescrita material concluída: remove contagem promocional e receitas destrutivas sem contexto; organiza navegação, arquivos, busca, pipes, permissões, processos e rede com laboratório seguro, man/--help e critérios de parada. rm -rf, kill -9, chmod 777 e sudo deixam de ser recomendações padrão. Promovido em 2026-09-27 após capa própria/proveniência, ownership e gates editoriais.",
  },
  "como-gerenciar-pacotes-apt-dnf-linux": {
    slug: "como-gerenciar-pacotes-apt-dnf-linux",
    sources: ["ubuntu-package-management-2026", "dnf5-command-reference-2026"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-27",
    notes:
      "Reescrita material concluída: separa APT de DNF/DNF5, remove repositórios fictícios e confirmações -y indiscriminadas, diferencia apt de apt-get em automação, trata full-upgrade/autoremove como transações a revisar e proíbe contornar assinatura. Promovido em 2026-09-27 após capa própria/proveniência, ownership e gates editoriais.",
  },
  "como-configurar-ssh-seguro-linux": {
    slug: "como-configurar-ssh-seguro-linux",
    sources: ["ubuntu-openssh-server-2026", "openssh-sshd-config-2026"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-27",
    notes:
      "Reescrita material concluída: remove estatísticas de bots, promessa de porta customizada, receita genérica de fail2ban/MFA e parâmetros arbitrários; prioriza chave testada em segunda sessão, configuração efetiva, sshd -t, reload com rollback e critérios explícitos de parada. Promovido em 2026-09-27 após capa licenciada/proveniência, ownership e gates editoriais.",
  },
  "como-usar-rsync-backup-linux": {
    slug: "como-usar-rsync-backup-linux",
    sources: ["rsync-manpage-2026"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-27",
    notes:
      "Reescrita material concluída: rsync é tratado como cópia/sincronização e não como backup por si só; barra final, --dry-run e --delete seguem a manpage oficial; automação só entra após validação manual e o texto exige retenção independente e teste de restauração. Promovido em 2026-09-27 após capa licenciada/proveniência, ownership e gates editoriais.",
  },

  "informatica-basica": {
    slug: "informatica-basica",
    sources: [
      "ms-file-explorer-windows",
      "ms-find-files-windows",
      "ms-onedrive-folder-backup",
      "certbr-fasciculos-seguranca-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 55 impressões, 0 cliques e posição média ~49,36 entre 2026-04-01 e 2026-09-27. Queries reais incluem 'conhecimento basico informatica' (17 impressões), 'informatica basica', 'informatica basica conteudo', 'informatica basica resumo', 'noções básicas de informática' e variações. A versão suplementar substitui editorialmente o texto monolítico antigo com mapa de competências, checklist prático, separação entre básico e avançado, organização de arquivos, produtividade, nuvem/backup e segurança. Fontes Microsoft e CERT.br ficam visíveis.",
  },

  "pc-nao-liga-o-que-fazer": {
    slug: "pc-nao-liga-o-que-fazer",
    sources: ["intel-no-boot-no-display"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-26",
    notes:
      "Revisão material ampliada em 2026-10-09: separa ausência de energia, POST/vídeo e boot; remove ponte com clipe na fonte, reset de CMOS como receita genérica, abrasivos e troca de peça por tentativa. A fonte oficial da Intel sustenta a triagem por conexões, memória e sinais de POST, com limite explícito para sistemas montados. Sem percentual de causa, sem diagnóstico fechado e com critérios claros de parada.",
  },
  "wifi-caindo-toda-hora": {
    slug: "wifi-caindo-toda-hora",
    sources: ["fcc-home-network-tips", "wifi-alliance-home"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-26",
    notes:
      "Revisão material concluída: separa dispositivo, WLAN, roteador/modem e provedor; remove limite universal de conexões e canal obrigatório. FCC sustenta a distinção entre desempenho da rede doméstica e banda larga; Wi-Fi Alliance sustenta cobertura com múltiplos pontos.",
  },
  "como-fazer-backup-na-nuvem": {
    slug: "como-fazer-backup-na-nuvem",
    sources: ["cisa-backup", "nist-sp-800-34"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-26",
    notes:
      "Revisão material concluída: remove franquias, preços e ranking de fornecedores; diferencia sincronização de backup, exige cópia independente e teste de restauração, e trata 3-2-1 como referência de redundância, não regra mágica.",
  },

  "como-deixar-celular-android-mais-rapido": {
    slug: "como-deixar-celular-android-mais-rapido",
    sources: ["android-acelerar-dispositivo", "android-arquivar-apps", "android-cache-google-app"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-08-31",
    notes:
      "Revisão do Ciclo 2: removidas promessas de aceleração, frequência fixa de reinício e alteração de opções de desenvolvedor. O texto diferencia cache de dados, armazenamento de memória RAM e limita procedimentos potencialmente destrutivos.",
  },
  "como-escolher-um-bom-antivirus": {
    slug: "como-escolher-um-bom-antivirus",
    sources: [
      "ms-windows-security-overview",
      "ms-controlled-folder-access",
      "cisa-upskill-checklist",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-06",
    notes:
      "Revisão material em 2026-09-06: funcionamento da proteção nativa, convivência com produto de terceiros e acesso controlado a pastas foram conferidos em documentação oficial; removidas promessas amplas de cobertura e afirmações absolutas sobre dois antivírus. Sem ranking de fabricante, indicação comercial ou promessa de detecção total.",
  },
  "como-proteger-computador-golpes-internet": {
    slug: "como-proteger-computador-golpes-internet",
    sources: ["certbr-golpes", "ms-phishing-protection", "ms-tech-support-scams"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-12",
    notes:
      "Revisão aprofundada em 2026-09-12: resposta proporcional a mensagem, clique, credencial, acesso remoto e fraude financeira; preservação de evidências e canais oficiais priorizados. Fontes primárias visíveis, sem aplicativo de terceiros, estatística ou promessa de recuperação de valores.",
  },
  "o-que-e-informatica": {
    slug: "o-que-e-informatica",
    sources: [
      "acm-computing-curricula-2020",
      "acm-computing-subdisciplines-2026",
      "acm-cs2023-vision-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 78 impressões, 0 cliques e posição média ~64,68 entre 2026-04-01 e 2026-09-27; as consultas expostas incluem 'informatica', 'informática', 'o que e informatica', 'o que significa informatica', 'o que estuda a informática', 'area de informatica' e variações ortográficas. A versão suplementar transforma o pilar em definição ampla e estruturada, separando informática do uso cotidiano, TI, Ciência da Computação, Engenharia de Computação, Sistemas de Informação e Engenharia de Software, com exemplos, áreas e aplicações. Nenhuma equivalência disciplinar foi inventada; a taxonomia é ancorada em ACM/IEEE.",
  },

  "como-aprender-informatica": {
    slug: "como-aprender-informatica",
    sources: [
      "ms-file-explorer-windows",
      "ms-find-files-windows",
      "ms-onedrive-folder-backup",
      "ms-windows-security-overview",
      "cisa-backup",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 21 impressões, 0 cliques e posição média ~49,10 entre 2026-04-01 e 2026-09-27. Queries reais incluem 'aprender informática passo a passo', 'como aprender informática', 'como aprender informática do zero', 'como aprender informática sozinho', 'informática para iniciantes' e consultas de dicas. A versão suplementar substitui a abordagem genérica por uma trilha baseada em competências e projetos: arquivos/pastas, Windows, internet/e-mail, documentos, planilhas, nuvem/backup, segurança, hardware, rede e diagnóstico. Fontes Microsoft e CISA sustentam arquivos, pesquisa, sincronização/backup e proteção; nenhum prazo universal ou promessa de profissionalização foi inventado.",
  },

  "como-configurar-roteador-wifi-iniciantes": {
    slug: "como-configurar-roteador-wifi-iniciantes",
    sources: [
      "wifi-alliance-security",
      "wifi-alliance-home",
      "cisa-secure-wifi-networks",
      "nsa-router-hygiene-2026",
      "fcc-home-network-tips",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 14 impressões, 0 cliques e posição média ~34,43 entre 2026-04-01 e 2026-09-27. Queries reais incluem 'como configurar o wi fi', 'como criar uma rede wi fi com roteador', variações de 'como usar roteador', 'configuração de wi-fi', 'configuração do modem' e 'roteador wifi como configurar'. A versão suplementar organiza configuração por camadas (provedor/WAN, LAN/DHCP, Wi‑Fi e administração), separa gateway/roteador/ponto de acesso, evita IPs e painéis universais, reduz risco de duplo NAT e ancora segurança/firmware/cobertura em Wi‑Fi Alliance, CISA, NSA e FCC.",
  },
  "como-saber-quem-esta-usando-meu-wifi": {
    slug: "como-saber-quem-esta-usando-meu-wifi",
    sources: [
      "wifi-alliance-security",
      "nsa-router-hygiene-2026",
      "cisa-secure-wifi-networks",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 105 impressões, 1 clique e posição média ~10,96 entre 2026-04-01 e 2026-09-28. As queries individuais expostas foram 'como ver quantas pessoas estão conectadas no wifi' e 'como ver quem está usando meu wifi'. A versão suplementar transforma a owner em inventário seguro de clientes do roteador, explica hostname/IP/MAC/fabricante, MAC privado/aleatório, estado online/offline, rede de convidados e resposta proporcional a dispositivo realmente desconhecido. Reforça WPA2/WPA3, senha administrativa forte e firmware atualizado; filtro MAC não é tratado como proteção principal e nenhum app de terceiros é recomendado.",
  },
  "como-fazer-upgrade-ssd-nvme": {
    slug: "como-fazer-upgrade-ssd-nvme",
    sources: [
      "nvme-official-faq",
      "nvme-base-specification-overview",
      "ms-bitlocker-backup-key",
      "ms-initialize-new-disks",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: separa formato M.2 de protocolo/interface, substitui promessas subjetivas por uma matriz de decisão, remove alegações internas de bancada, explicita clonagem versus instalação limpa, preservação de dados, BitLocker, validação pós-instalação e critérios de parada. Mantém as fontes primárias NVM Express e Microsoft já verificadas.",
  },
  "como-recuperar-dados-hd-com-defeito": {
    slug: "como-recuperar-dados-hd-com-defeito",
    sources: [
      "ms-windows-file-recovery",
      "gnu-ddrescue-manual-2026",
      "seagate-noisy-drive-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 6 impressões, 0 cliques e posição média 17 entre 2026-04-01 e 2026-09-27. A query exposta 'conserto de hd' foi tratada distinguindo recuperar dados de voltar a confiar na unidade. A versão suplementar substitui editorialmente o texto monolítico antigo, remove diagnóstico de falha mecânica apenas por clique/ruído, separa exclusão lógica de erros de I/O e falha física, prioriza origem/destino separados e imagem antes de reparo quando a mídia está instável, e reforça que recuperação não tem garantia de sucesso.",
  },

  "notebook-nao-liga-o-que-fazer": {
    slug: "notebook-nao-liga-o-que-fazer",
    sources: [
      "hp-computer-no-power-2026",
      "dell-laptop-no-power-2026",
      "ms-powercfg-batteryreport",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 11 impressões, 0 cliques e posição média ~10,91 entre 2026-04-01 e 2026-09-27. A versão suplementar substitui editorialmente o texto monolítico antigo, preservando a mesma URL. A triagem passa a separar sem energia, sem POST, sem vídeo e sem boot; remove carregador/bateria/placa como conclusões automáticas; condiciona reset elétrico e códigos de diagnóstico ao fabricante/modelo; adiciona batteryreport apenas quando o Windows ainda inicia e reforça critérios de parada para líquido, bateria deformada, cheiro e calor anormal. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada.",
  },

  "computador-lento-causas-solucoes": {
    slug: "computador-lento-causas-solucoes",
    sources: [
      "ms-pc-performance",
      "ms-startup-apps",
      "ms-windows-security-overview",
      "ms-optimize-drives",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 1 impressão, 0 cliques e posição média 9 entre 2026-04-01 e 2026-09-27. A versão suplementar passa a sobrepor editorialmente o conteúdo-base, preservando a mesma URL. O diagnóstico separa lentidão de inicialização, carga, aplicativo e armazenamento; trata Gerenciador de Tarefas como sinal e não diagnóstico; remove formatação, SSD, RAM e malware como respostas automáticas; inclui matriz de decisão, critérios de parada e fontes oficiais Microsoft. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada.",
  },
  "como-instalar-windows-11-do-zero": {
    slug: "como-instalar-windows-11-do-zero",
    sources: [
      "ms-win11-requirements",
      "ms-win11-installation-media",
      "ms-win11-activation",
      "ms-bitlocker-recovery",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada por sinal real de página no GSC: 2 impressões, 0 cliques e posição média 9 entre 2026-04-01 e 2026-09-28. Nenhuma query individual foi exposta e nenhuma foi inventada. A versão suplementar aprofunda decisão de instalação limpa, requisitos, backup validado, BitLocker, mídia oficial, seleção segura de disco/partições, ativação, drivers oficiais, validação pós-instalação e critérios de parada. Sem ativador, crack, bypass de requisitos ou ISO modificada. R15 (06/12/2026): recupera verificação de SSD ausente no instalador antes de gravar dados, ponte para diagnóstico dedicado e critérios de parada por instabilidade. Revisão do delta histórico; fonte e data de fact-check anteriores preservadas.",
  },
  "quando-trocar-hd-por-ssd": {
    slug: "quando-trocar-hd-por-ssd",
    sources: ["ms-optimize-drives", "ms-bitlocker-recovery"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-07-12",
    stableKnowledge: true,
    notes:
      "Fact-check concluído: compatibilidade física e lógica (SATA/NVMe e espaço) tratada como verificação, clonagem pode carregar problemas existentes, sem promessa de velocidade, sem 'fica como novo' e sem compatibilidade universal. Conhecimento técnico estável; nenhum número de desempenho promocional — sem fonte visível.",
  },
  "notebook-superaquecendo-o-que-fazer": {
    slug: "notebook-superaquecendo-o-que-fazer",
    sources: [
      "intel-processor-temperature-2026",
      "hp-notebook-overheating-2026",
      "dell-laptop-battery-swelling-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 4 impressões, 0 cliques e posição média ~50,75 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'notebook superaquecendo' (4 impressões), tratada diretamente sem inventar variações. A versão suplementar separa carga normal, ventilação bloqueada, throttling, ventoinha, poeira, interface térmica e sinais de segurança como desligamentos e bateria estufada; evita temperatura e intervalo de pasta universais. Fontes Intel, HP e Dell ficam visíveis.",
  },
  "backup-como-proteger-seus-arquivos": {
    slug: "backup-como-proteger-seus-arquivos",
    sources: ["cisa-backup", "nist-sp-800-34", "cisa-stop-ransomware"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-07-12",
    notes:
      "Fact-check concluído: sincronização não equivale sempre a backup, cópia no mesmo disco não protege contra falha do disco, sem garantia de recuperação e estratégia de múltiplas cópias apresentada como referência (não regra única). Restauração precisa ser testada. Fontes CISA/NIST.",
  },
  "como-saber-se-pc-tem-virus-malware": {
    slug: "como-saber-se-pc-tem-virus-malware",
    sources: [
      "ms-windows-security-overview",
      "ms-controlled-folder-access",
      "certbr-golpes",
      "cisa-stop-ransomware",
      "ms-tech-support-scams",
      "ms-phishing-protection",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 7 impressões, 0 cliques e posição média ~24,43 entre 2026-04-01 e 2026-09-27. A única query individual exposta foi 'como saber se o notebook esta com virus' (1 impressão, posição 40), tratada diretamente sem inventar variações. A versão suplementar separa sintoma de evidência, navegador de sistema, malware de comprometimento de conta e golpe de falso suporte, confirma a proteção ativa antes de recomendar qualquer ferramenta, prioriza contenção em ransomware/acesso remoto e evita promessas de detecção ou remoção total. Fontes oficiais Microsoft, CISA e CERT.br ficam visíveis.",
  },
  "como-melhorar-sinal-wifi-em-casa": {
    slug: "como-melhorar-sinal-wifi-em-casa",
    sources: ["wifi-alliance-home", "fcc-home-network-tips"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 1 impressão, 0 cliques e posição média 77 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'sinal de wifi fraco'. A versão suplementar preserva a URL e separa cobertura de internet lenta, cliente de rede, posicionamento, bandas, interferência, capacidade, repetidor/mesh e backhaul, sem canal universal, potência universal ou promessa de cobertura. Fontes oficiais Wi-Fi Alliance e FCC permanecem visíveis; nenhuma query adicional foi inventada.",
  },
  "organizacao-de-ti-para-pequenos-escritorios": {
    slug: "organizacao-de-ti-para-pequenos-escritorios",
    sources: ["cisa-backup", "nist-sp-800-34", "cisa-upskill-checklist"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada por sinal real de página no GSC: 1 impressão, 0 cliques e posição média 2 entre 2026-04-01 e 2026-09-28. Nenhuma query individual foi exposta e nenhuma foi inventada. A versão suplementar aprofunda inventário, responsáveis, privilégios administrativos, MFA, backup com restauração testada, rede, dispositivos compartilhados, entrada/saída de usuários e documentação mínima, sem inventar SLA, conformidade ou garantia de continuidade.",
  },
  "como-escolher-uma-workstation": {
    slug: "como-escolher-uma-workstation",
    sources: [
      "ms-win11-pro-workstations-2026",
      "nvme-official-faq",
      "ms-computer-memory-overview-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 2 impressões, 0 cliques e posição média ~30,5 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'o que é workstation' (1 impressão, posição 57). A versão suplementar define workstation sem reduzir o conceito a 'PC caro', organiza seleção por carga real, software, CPU, GPU, RAM, armazenamento, rede, expansão, suporte e continuidade, sem configuração universal, benchmark inventado ou recomendação comercial. Fontes oficiais Microsoft/NVM Express e documentação de memória já registrada ficam visíveis; nenhuma query adicional foi inventada.",
  },
  "como-resolver-tela-azul-windows": {
    slug: "como-resolver-tela-azul-windows",
    sources: ["ms-bug-check-code-reference", "ms-blue-screen-data", "ms-windows-recovery-environment"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 1 impressão, 0 cliques e posição média 63 entre 2026-04-01 e 2026-09-28; a única query individual exposta foi 'tela azul'. A versão suplementar trata bug check/stop code como pista, registra contexto e alterações recentes, separa software de hardware, orienta backup, Windows RE e dumps, e inclui critérios de parada sem prometer diagnóstico pelo código nem recomendar formatação por tentativa. Fontes oficiais Microsoft ficam visíveis; nenhuma query adicional foi inventada.",
  },
  "como-trocar-tela-notebook-passo-a-passo": {
    slug: "como-trocar-tela-notebook-passo-a-passo",
    sources: [
      "dell-lcd-repair-options-2026",
      "lenovo-lcd-panel-replacement-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 23 impressões, 0 cliques e posição média ~25,35 entre 2026-04-01 e 2026-09-28. Queries reais incluem 'como trocar a tela do notebook', 'como trocar tela de notebook', 'troca de tela de notebook', 'troca tela notebook', 'trocar tela do notebook' e variações. A versão suplementar aprofunda diagnóstico antes da compra, compatibilidade por painel/conector/resolução/fixação/touch, desenergização e isolamento de bateria, cabo/dobradiça, teste antes do fechamento e critérios de parada. Fontes oficiais Dell e Lenovo ficam visíveis; nenhuma query adicional foi inventada. R15 (06/12/2026): recupera registro do caminho do cabo e testes de movimento da tampa, toque e suspensão, respeitando manual e isolamento da alimentação. Revisão do delta histórico; fonte e data de fact-check anteriores preservadas.",
  },
  "como-limpar-notebook-por-dentro": {
    slug: "como-limpar-notebook-por-dentro",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-08-12",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 5D): distinção entre obstrução de aletas, rolamento gasto e lentidão lógica; alerta de desconexão da bateria interna antes de qualquer manuseio; recusa explícita de ar comprimido externo e aspirador; sem promessa numérica de queda de temperatura, sem indicação de marca e com aviso de garantia de fábrica. Conhecimento técnico estável — sem fonte visível.",
  },
  "como-trocar-pasta-termica-notebook": {
    slug: "como-trocar-pasta-termica-notebook",
    sources: [
      "intel-thermal-paste-2026",
      "amd-thermal-interface-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 24 impressões, 0 cliques e posição média ~17,33 entre 2026-04-01 e 2026-09-27. Queries reais incluem 'como trocar a pasta termica do notebook', 'como trocar pasta termica', 'troca da pasta termica', 'troca de pasta térmica' e variações. A versão suplementar substitui editorialmente o texto monolítico antigo e reforça diagnóstico antes da desmontagem, manual do modelo, isolamento de bateria, preservação de thermal pads, reaplicação após remoção do dissipador, ausência de quantidade universal para notebook, validação antes/depois sob a mesma carga e critérios de parada.",
  },

  "como-clonar-hd-para-ssd": {
    slug: "como-clonar-hd-para-ssd",
    sources: ["ms-bitlocker-backup-key", "ms-bcdboot"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: 52 impressões, 0 cliques e posição média ~7,92 entre 2026-04-01 e 2026-09-27. O conteúdo passa a separar clonar, reinstalar e primeiro preservar dados; corrige a simplificação de SSD menor, trata partições de boot e BitLocker, valida o primeiro boot antes de apagar a origem e adiciona critérios de parada para HD instável. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada. BitLocker e BCDBoot são ancorados em documentação oficial Microsoft.",
  },
  "como-instalar-segundo-ssd-notebook": {
    slug: "como-instalar-segundo-ssd-notebook",
    sources: [
      "ms-initialize-new-disks",
      "nvme-official-faq",
      "kingston-ssd-faq",
      "ms-bitlocker-backup-key",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: 7 impressões, 0 cliques e posição média ~8,43 entre 2026-04-01 e 2026-09-27. A versão suplementar substitui editorialmente a versão monolítica antiga, preservando a mesma URL. O artigo separa formato M.2 de protocolo SATA/NVMe, exige confirmação do segundo slot no modelo exato, orienta montagem reversível, diferencia disco de dados de migração do Windows, explica inicialização segura no Gerenciamento de Disco e adiciona critérios de parada. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada. Compatibilidade M.2/NVMe, inicialização de disco e BitLocker são ancorados em fontes oficiais/primárias.",
  },

  "ransomware-como-proteger-empresa": {
    slug: "ransomware-como-proteger-empresa",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-08-12",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 5F): vetores de entrada em empresa pequena, motivo de o backup conectado ser criptografado junto, ordem de contenção nas primeiras horas e recomendação de não pagar resgate sem prometer recuperação. Sem marca de ferramenta e sem estatística não verificável. Conhecimento técnico estável — sem fonte visível.",
  },
  "backup-nuvem-empresas-qual-escolher": {
    slug: "backup-nuvem-empresas-qual-escolher",
    sources: ["cisa-backup", "nist-sp-800-34", "cisa-stop-ransomware"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-08-12",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 5F): distinção entre sincronização e backup, critérios de comparação (retenção, granularidade, escopo, imutabilidade, tempo de restauração), camadas de cópia e teste mensal de restauração. Reescrito sem citar marcas nem planos comerciais. Conhecimento técnico estável — sem fonte visível.",
  },
  "como-instalar-impressora-windows-passo-a-passo": {
    slug: "como-instalar-impressora-windows-passo-a-passo",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-08-12",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 5G): diferença entre instalação por cabo e por endereço de rede, causa real do sumiço (empréstimo de endereço), reserva no roteador, driver oficial, isolamento de clientes, rede de visitantes e limite de escopo (sem reparo mecânico/eletrônico). Sem marca comercial e sem promessa. Conhecimento técnico estável — sem fonte visível.",
  },
  "como-conectar-wifi-tv-nao-conecta": {
    slug: "como-conectar-wifi-tv-nao-conecta",
    sources: ["fcc-home-network-tips"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: 257 impressões, 0 cliques e posição média ~9,22 na janela assentada até 2026-09-27. O texto deixa de tratar banda, cabo ou reset como respostas automáticas; separa descoberta, autenticação, acesso à internet, quedas e descoberta local. Comparação no mesmo ponto e influência da rede doméstica são ancoradas na orientação oficial da FCC. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada.",
  },
  "como-testar-fonte-de-alimentacao-pc": {
    slug: "como-testar-fonte-de-alimentacao-pc",
    sources: ["intel-atx3-dc-regulation", "intel-atx3-short-circuit-protection"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: remove o teste energizado como checklist doméstico, separa sintoma de diagnóstico, explica os limites do acionamento e da leitura em repouso, prioriza substituição controlada e critérios de parada e ancora regulação/proteção em documentação oficial do guia ATX da Intel.",
  },
  "como-diagnosticar-placa-mae-defeituosa": {
    slug: "como-diagnosticar-placa-mae-defeituosa",
    sources: [
      "intel-atx3-dc-regulation",
      "intel-atx3-short-circuit-protection",
      "memtest86plus-readme",
      "memtest86plus-official",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: 58 impressões, 0 cliques e posição média ~9,88 entre 2026-04-01 e 2026-09-27. O artigo agora trata placa-mãe como diagnóstico por exclusão documentada, separa alimentação, POST, memória, vídeo, firmware e falhas parciais, explicita os limites de configuração mínima, LEDs/códigos e testes de memória e inclui critérios claros de parada. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada. Regulação/proteção da fonte é ancorada no guia ATX da Intel e os limites diagnósticos dos testes de memória na documentação oficial do Memtest86+.",
  },

  "windows-11-lento-como-resolver": {
    slug: "windows-11-lento-como-resolver",
    sources: ["ms-pc-performance", "ms-startup-apps"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: remove limiares arbitrários de RAM e disco, separa saturação observada de causa diagnosticada, trata temperatura como hipótese verificável, elimina alegações internas de bancada e inclui critérios de parada. Diagnóstico de desempenho e aplicativos de inicialização ancorados em documentação oficial Microsoft.",
  },
  "como-remover-virus-windows-iniciantes": {
    slug: "como-remover-virus-windows-iniciantes",
    sources: ["ms-windows-security-overview", "cisa-stop-ransomware", "cisa-upskill-checklist", "google-chrome-unwanted-20261110", "google-chrome-managed-20261110", "google-chrome-sync-20261110", "ms-edge-extension-policy-20261110", "ms-defender-scan-20261110"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-10",
    notes:
      "Revisão material em 2026-11-10 na versão suplementar efetiva: diferencia notificação de site, perfil, sincronização, política e sintoma no sistema; reforça contenção, histórico do Defender, sessões e limites da reinstalação. Fila anterior baseada em GSC histórico, sem nova medição nesta rodada.",
  },
  "como-formatar-pc-sem-perder-arquivos": {
    slug: "como-formatar-pc-sem-perder-arquivos",
    sources: [
      "ms-recovery-options-windows",
      "ms-bitlocker-backup-key",
      "ms-win11-installation-media",
      "ms-win11-activation",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 109 impressões, 1 clique e posição média ~9,53 entre 2026-04-01 e 2026-09-27. A versão suplementar substitui editorialmente o texto monolítico antigo e esclarece que formatar/apagar uma partição não preserva os dados nela: preservação depende de backup verificado ou de opções específicas de recuperação. Separa Redefinir este PC > Manter meus arquivos, reparo/reinstalação e instalação limpa; reforça BitLocker, ativação, mídia oficial, identificação do disco e parada diante de falha física. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada.",
  },

  "quanto-custa-formatar-um-computador": {
    slug: "quanto-custa-formatar-um-computador",
    sources: [
      "ms-win11-installation-media",
      "ms-win11-activation",
      "ms-bitlocker-recovery",
      "ms-onedrive-folder-backup",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 1 impressão, 0 cliques e posição média 11 entre 2026-04-01 e 2026-09-27. A nova owner suplementar preserva a fonte única de preços em src/lib/precosConfig.ts e importa MODALIDADES diretamente, sem duplicar valores em conteúdo. Diferencia mão de obra, backup, BitLocker, licença, peças e instalação por mídia oficial; remove comparação com média de mercado e trata formatação como decisão de escopo, não solução universal. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada.",
  },
  "computador-entra-direto-na-bios": {
    slug: "computador-entra-direto-na-bios",
    sources: [
      "ms-boot-uefi-legacy-2026",
      "ms-bcdboot",
      "ms-bitlocker-backup-key",
      "ms-secure-boot-windows11-2026",
      "nvme-official-faq",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: 12 impressões, 0 cliques e posição média ~13,08 entre 2026-04-01 e 2026-09-27. A versão suplementar substitui editorialmente o texto monolítico antigo, preservando a mesma URL. Remove absolutos como 'entrou na BIOS = não encontrou sistema', lista fechada de quatro causas, regras universais de GPT/MBR, Secure Boot/Fast Boot e vida útil de CMOS; reorganiza a investigação em detecção física do disco, entrada de boot, UEFI/Legacy, estrutura do carregador, retenção de configuração e preservação de dados. A única query individual exposta foi 'como entrar na bios com o pc ligado', tratada em seção própria via Inicialização Avançada sem desviar a intenção principal. Fontes Microsoft/NVM Express sustentam firmware, BCDBoot, BitLocker, Secure Boot e M.2/NVMe.",
  },

  "erro-no-bootable-device-como-resolver": {
    slug: "erro-no-bootable-device-como-resolver",
    sources: [
      "ms-bcdboot",
      "ms-diskpart-list-20261109",
      "ms-startup-repair-20261109",
      "ms-bitlocker-recovery",
      "ms-bitlocker-backup-key",
      "ms-windows-recovery-environment",
      "ms-recovery-options-windows",
      "ms-boot-uefi-legacy-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-09",
    notes:
      "Revisão material em 2026-11-09 na versão suplementar efetiva: inventário sem escrita, identificação BitLocker, distinção entre destino EFI e entrada na NVRAM, e uma única FAQ em paridade com o corpo. A seleção original foi guiada pelo GSC de abril a setembro de 2026; não representa demanda medida nesta rodada.",
  },
  "troquei-o-ssd-e-o-pc-so-abre-a-bios": {
    slug: "troquei-o-ssd-e-o-pc-so-abre-a-bios",
    sources: [
      "nvme-official-faq",
      "ms-initialize-new-disks",
      "ms-boot-uefi-legacy-2026",
      "ms-bcdboot",
      "ms-bitlocker-backup-key",
      "ms-win11-installation-media",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 89 impressões, 1 clique e posição média ~9,20 entre 2026-04-01 e 2026-09-27. A versão suplementar substitui editorialmente o texto monolítico antigo e reorganiza o diagnóstico em detecção física do SSD, tipo de cenário (novo/clonado/reaproveitado/segundo disco), Windows Boot Manager, UEFI/Legacy, controlador e estrutura de boot. Remove a ideia de que SSD novo precisa ser preparado manualmente antes da instalação, evita toggles de AHCI/RAID/VMD/CSM por tentativa, reforça BitLocker e preservação do disco antigo e usa fontes oficiais NVM Express/Microsoft visíveis. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada.",
  },

  "limpar-arquivos-temporarios-windows": {
    slug: "limpar-arquivos-temporarios-windows",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-08-25",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 10C): papel do espaço livre no arquivo de paginação e na escrita em SSD, escopo real do Sensor de Armazenamento e da Limpeza de Disco, efeito de remover Windows.old e por que limpadores de registro e desfragmentação de SSD não são recomendados. Conhecimento técnico estável — sem fonte visível.",
  },
  "memoria-ram-insuficiente-sintomas": {
    slug: "memoria-ram-insuficiente-sintomas",
    sources: [
      "ms-memory-manager-performance-2026",
      "ms-page-file-introduction-2026",
      "ms-computer-memory-overview-2026",
      "memtest86plus-official",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 4 impressões, 0 cliques e posição média ~24 entre 2026-04-01 e 2026-09-27. A única query individual exposta foi 'memoria insuficiente' (2 impressões, posição média 40,5); nenhuma variação foi inventada. A versão suplementar separa uso alto, cache, memória disponível, commit/pagefile, vazamento de processo, paginação, gargalo de disco e defeito físico; remove regras universais de quantidade de RAM e exige compatibilidade antes de upgrade. Fontes Microsoft e Memtest86+ ficam visíveis.",
  },
  "codigos-de-erro-tela-azul-windows": {
    slug: "codigos-de-erro-tela-azul-windows",
    sources: [
      "ms-bug-check-code-reference",
      "ms-blue-screen-data",
      "ms-small-memory-dump",
      "ms-whea-hardware-errors",
      "memtest86plus-readme",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: 6 impressões, 0 cliques e posição média ~7,17 entre 2026-04-01 e 2026-09-27. A versão suplementar substitui editorialmente o texto monolítico antigo e remove inferências determinísticas como stop code = peça, arquivo .sys = culpado e códigos variáveis = RAM/fonte/temperatura. Passa a usar stop code, parâmetros, contexto, dumps e recorrência como evidências complementares; WHEA é tratado como arquitetura de erro de hardware, não diagnóstico de uma peça específica. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada. Fontes Microsoft visíveis sustentam bug checks, parâmetros, minidumps e WHEA.",
  },

  "testar-memoria-ram-memtest86": {
    slug: "testar-memoria-ram-memtest86",
    sources: ["memtest86plus-readme", "memtest86plus-official"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 3 impressões, 0 cliques e posição média ~23,67 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'teste de memoria ram' (1 impressão, posição 57). A versão suplementar aprofunda execução e interpretação do Memtest86+, reforça linha de base sem XMP/EXPO, isolamento cruzado módulo/slot, diferença entre detectar instabilidade e identificar a peça, limites de um teste sem erros e distinção entre RAM insuficiente e RAM defeituosa. Fontes oficiais Memtest86+ mantidas visíveis; nenhuma query adicional foi inventada.",
  },
  "botao-power-nao-funciona-jump-start-placa-mae": {
    slug: "botao-power-nao-funciona-jump-start-placa-mae",
    sources: [
      "msi-front-panel-power-test-2026",
      "msi-jfp1-front-panel-manual",
      "intel-atx3-dc-regulation",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: 8 impressões, 0 cliques e posição média ~10,88 entre 2026-04-01 e 2026-09-27. A versão suplementar substitui editorialmente o texto monolítico antigo, preservando a mesma URL. O acionamento direto do PWR_SW passa a ser tratado como teste de isolamento de botão/cabo, não como prova de fonte ou placa saudáveis; o pinout depende do manual do modelo, laptops/all-in-one são excluídos do procedimento genérico e foram adicionados critérios de parada. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada. O teste do header e o papel do JFP1 são ancorados em documentação oficial MSI; limites de validação da fonte são coerentes com o guia ATX da Intel.",
  },

  "curto-circuito-placa-mae-como-identificar": {
    slug: "curto-circuito-placa-mae-como-identificar",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    stableKnowledge: true,
    notes:
      "Revisão material em 2026-09-29: o desligamento imediato passa a ser tratado como sintoma, não prova de curto; o roteiro separa fonte, cabeamento, montagem, periféricos e placa por comparação controlada, inclui segurança de cabos modulares, limites do teste de continuidade, critérios de parada e remove generalizações de frequência e custo. Conhecimento técnico estável — sem fonte visível.",
  },
  "bios-corrompida-reset-cmos-atualizacao": {
    slug: "bios-corrompida-reset-cmos-atualizacao",
    sources: [
      "dell-bios-recovery-2026",
      "hp-bios-recovery-2026",
      "ms-bitlocker-backup-key",
      "ms-bitlocker-recovery",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 11 impressões, 0 cliques e posição média 27 entre 2026-04-01 e 2026-09-27. As únicas queries individuais expostas foram 'bios corrompida' (3 impressões) e 'reparar bios' (2); o restante ficou suprimido pelo GSC e nenhuma query foi inventada. A versão suplementar separa configuração/CMOS, atualização e recuperação de firmware; trata ausência de POST como sintoma, exige procedimento do fabricante/modelo e alimentação estável, e reforça a chave BitLocker antes de alterações de firmware. Fontes oficiais Dell, HP e Microsoft ficam visíveis.",
  },
  // ── Onda 10C — Lote 2 (internet/Wi-Fi e impressoras).
  "internet-lenta-provedor-ou-roteador": {
    slug: "internet-lenta-provedor-ou-roteador",
    sources: [
      "fcc-home-network-tips",
      "fcc-speed-test-app-faq",
      "wifi-alliance-home",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-08",
    notes:
      "Revisão material em 2026-09-08 com fontes oficiais visíveis: protocolo de triagem por cabo × Wi-Fi perto × Wi-Fi longe, validação do limite físico do enlace, leitura separada de download, upload, latência, jitter e perda e critérios objetivos para registrar o chamado. Sem estatística inventada, limiar universal ou promessa de velocidade.",
  },
  "impressora-offline-como-resolver": {
    slug: "impressora-offline-como-resolver",
    sources: [
      "ms-printer-connection-printing-2026",
      "ms-print-job-stuck-queue-2026",
      "ms-print-spooler-service-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 5 impressões, 0 cliques e posição média ~47,8 entre 2026-04-01 e 2026-09-28. Queries reais expostas: 'como tirar impressora do offline' e 'porque a impressora fica offline'. A versão suplementar separa energia/USB/rede de fila/spooler, compara IP real com porta cadastrada, trata DHCP/reserva, isolamento de clientes, filas duplicadas, driver e impressora padrão sem canibalizar o guia específico de spooler. Fontes Microsoft visíveis; nenhuma query inventada. R15 (06/12/2026): recupera diagnóstico da fila compartilhada por host/servidor e limite de autorização em rede gerenciada. Revisão do delta histórico; fonte e data de fact-check anteriores preservadas.",
  },
  "fila-de-impressao-travada-spooler-windows": {
    slug: "fila-de-impressao-travada-spooler-windows",
    sources: [
      "ms-print-spooler-service-2026",
      "ms-print-job-stuck-queue-2026",
      "ms-printer-connection-printing-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 9 impressões, 0 cliques e posição média ~45,56 entre 2026-04-01 e 2026-09-27. Queries reais incluem 'enviando dados para o spool', 'reiniciar spooler de impressão', 'reiniciar spooler de impressão cmd', 'spooler de impressão não inicia' e 'spooler de impressão parando sozinho'. A versão suplementar separa trabalho preso, serviço parado, falha recorrente de driver/componente, status offline e conectividade; limita a limpeza manual à pasta PRINTERS com o serviço parado e não recomenda DLL/driver de terceiros. Fontes Microsoft visíveis.",
  },
  "hd-nao-e-reconhecido-na-bios-o-que-fazer": {
    slug: "hd-nao-e-reconhecido-na-bios-o-que-fazer",
    sources: [
      "seagate-bios-sata-not-detected-2026",
      "seagate-bios-ssd-not-detected-2026",
      "ms-initialize-new-disks",
      "nvme-official-faq",
      "seagate-noisy-drive-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 68 impressões, 0 cliques e posição média ~25,94 entre 2026-04-01 e 2026-09-27. Queries reais incluem 'computador nao reconhece hd' (17 impressões), 'pc não reconhece hd' (14), 'ssd nao reconhecido', 'bios não reconhece ssd' e variações. A versão suplementar substitui editorialmente o texto monolítico antigo, separa BIOS/UEFI de Windows, SATA de M.2/NVMe, detecção de boot de estado do volume e reforça preservação de dados antes de inicialização/formatação. Fontes Seagate, Microsoft e NVM Express ficam visíveis.",
  },

  "ssd-nvme-nao-aparece-no-gerenciador-de-discos": {
    slug: "ssd-nvme-nao-aparece-no-gerenciador-de-discos",
    sources: ["r4-ms-disk-init", "r4-ms-drive-letter"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes:
      "Revisão concluída (Onda 10C, Lote 3): estados reais do Gerenciamento de Disco (não inicializado, não alocado, sem letra, RAW, off-line), escolha entre GPT e MBR, modos do slot M.2 e alerta de que formatar destrói dados recuperáveis. Sem marca comercial e sem promessa. Complemento R4 com consulta de documentação oficial; preservadas as verificações anteriores.",
  },
  "disco-com-setores-defeituosos-smart-o-que-fazer": {
    slug: "disco-com-setores-defeituosos-smart-o-que-fazer",
    sources: ["seagate-smart-warning-20261101", "seagate-smart-interpretation-20261101", "ms-chkdsk-2026", "gnu-ddrescue-manual-2026", "seagate-noisy-drive-2026"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-01",
    notes:
      "Revisão material em 2026-11-01 na fonte base canônica: remove espera por dias em falha ativa, corte universal de 90% para SSD, ruído como diagnóstico definitivo e clonagem como obrigação doméstica. Distingue leitura, reparo lógico e resgate; CRC histórico não deve ser zerado. Cinco fontes primárias visíveis e cinco FAQs com fonte única. Aprovação e indexabilidade existentes preservadas, sem nova promoção.",
  },
  "computador-sem-som-o-que-verificar": {
    slug: "computador-sem-som-o-que-verificar",
    sources: [
      "ms-audio-services-windows-2026",
      "ms-audio-output-undetected-2026",
      "ms-audio-headphones-no-sound-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 4 impressões, 0 cliques e posição média 49 entre 2026-04-01 e 2026-09-28. As queries expostas foram 'sem som' (3 impressões) e 'testar som pc' (1). A versão suplementar organiza diagnóstico por saída, mixer, detecção, conexão física, driver e serviço; separa P2/USB/Bluetooth/HDMI e interliga os guias específicos de fone e Windows Audio. Fontes Microsoft visíveis.",
  },
  "fone-de-ouvido-nao-e-reconhecido-no-pc": {
    slug: "fone-de-ouvido-nao-e-reconhecido-no-pc",
    sources: [
      "ms-audio-output-undetected-2026",
      "ms-audio-headphones-no-sound-2026",
      "ms-microphone-problems-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 40 impressões, 0 cliques e posição média ~25,08 entre 2026-04-01 e 2026-09-27. Queries reais incluem 'fone de ouvido não funciona no notebook', 'meu fone de ouvido não funciona no pc', 'pc não reconhece fone', 'entrada frontal fone de ouvido não funciona' e 'como saber se a entrada p2 esta funcionando'. A versão suplementar substitui editorialmente o texto monolítico antigo, separando P2, USB e Bluetooth, ausência de detecção de ausência de som, painel frontal de driver e áudio de microfone/permissões. Fontes Microsoft ficam visíveis.",
  },

  "servico-de-audio-do-windows-nao-esta-em-execucao": {
    slug: "servico-de-audio-do-windows-nao-esta-em-execucao",
    sources: [
      "ms-audio-services-windows-2026",
      "ms-audio-output-undetected-2026",
      "ms-audio-headphones-no-sound-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 5 impressões, 0 cliques e posição média ~22,4 entre 2026-04-01 e 2026-09-27. As únicas queries individuais expostas foram 'audio.exe', 'o windows não pode encontrar audio.exe' e 'windows não pode encontrar audio.exe'. A versão suplementar separa serviço Windows Audio parado de dispositivo/driver ausente, dispositivo detectado sem reprodução e referência quebrada a um executável chamado audio.exe; não recomenda baixar EXE ou DLL avulso. Fontes oficiais Microsoft ficam visíveis e sustentam serviços, detecção e reprodução.",
  },
  "webcam-nao-funciona-o-que-verificar": {
    slug: "webcam-nao-funciona-o-que-verificar",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-08-26",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 10C, Lote 4): cadeia sensor→conexão→driver→permissão→aplicativo, teste cruzado pelo aplicativo Câmera, ressalva de que obturador, tecla de função e opção de Setup não são universais e critério para suspeitar de cabo/módulo. Sem marca comercial e sem promessa. Conhecimento técnico estável — sem fonte visível.",
  },
  "permissoes-de-camera-no-windows": {
    slug: "permissoes-de-camera-no-windows",
    sources: [
      "ms-camera-privacy-windows-2026",
      "ms-camera-troubleshooting-windows",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 4 impressões, 0 cliques e posição média ~8,75 entre 2026-04-01 e 2026-09-27. A versão suplementar substitui editorialmente o texto monolítico antigo, preservando a mesma URL. A investigação passa a separar acesso do dispositivo, apps da Microsoft Store, apps de desktop, permissão do navegador/site e seleção da câmera no app. Queries individuais não foram expostas pelo GSC e nenhuma foi inventada. Fontes Microsoft visíveis sustentam a hierarquia de permissões, exceções de apps desktop, política administrativa e retorno para detecção/driver quando a câmera também falha no app Câmera.",
  },

  "webcam-usb-nao-e-detectada": {
    slug: "webcam-usb-nao-e-detectada",
    sources: ["ms-camera-troubleshooting-windows"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: separa ausência de enumeração de falha de captura/permissão, elimina conclusões determinísticas sobre porta, hub e USB 2/3, adiciona teste cruzado, critérios de parada e uso condicional do driver UVC. Fonte oficial Microsoft visível.",
  },
  "windows-update-nao-funciona-o-que-verificar": {
    slug: "windows-update-nao-funciona-o-que-verificar",
    sources: [
      "ms-windows-update-troubleshoot",
      "ms-windows-update-cache-2026",
      "ms-windows-recovery-environment",
      "ms-recovery-options-windows",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada por sinal real de página no GSC: 2 impressões, 0 cliques e posição média 51,5 entre 2026-04-01 e 2026-09-28. A query individual exposta ('estagio da correção c') foi tratada como ruidosa e não virou pauta. A versão suplementar organiza a falha por estágios, prioriza código/KB, espaço, rede, solucionador oficial, cache apenas quando pertinente e Windows RE quando o sistema não inicia; sem desativação permanente de serviços ou formatação por tentativa.",
  },
  "limpar-cache-do-windows-update-softwaredistribution": {
    slug: "limpar-cache-do-windows-update-softwaredistribution",
    sources: [
      "ms-windows-update-cache-2026",
      "ms-windows-update-troubleshoot",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 6 impressões, 0 cliques e posição média ~54,33 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'software distribution' (1 impressão, posição 46). A versão suplementar explica função e limites da pasta, prioriza solucionador/triagem antes do reset, prefere renomeação reversível em vez de exclusão, separa cache de DISM/SFC/driver/espaço e recusa scripts genéricos de reset. Fontes Microsoft visíveis; nenhuma query adicional foi inventada.",
  },
  "windows-update-travado-desfazendo-alteracoes": {
    slug: "windows-update-travado-desfazendo-alteracoes",
    sources: [
      "ms-windows-update-troubleshoot",
      "ms-windows-recovery-environment",
      "ms-recovery-options-windows",
      "ms-bitlocker-recovery",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-30",
    notes:
      "Revisão material em 2026-09-30 guiada pelo GSC: 8 impressões, 0 cliques e posição média 12 entre 2026-04-01 e 2026-09-27. A query exposta 'desfazendo alterações feitas no computador' foi incorporada diretamente ao título/resposta. A versão suplementar substitui editorialmente o texto monolítico antigo, removendo tempo/LED/ventoinha como critérios determinísticos, priorizando backup, histórico/KB/código, solucionador oficial do Windows Update, hardware externo não essencial e, quando o Windows não inicia, Windows RE/Desinstalar Atualizações com chave BitLocker. Limpeza de cache deixa de ser primeira reação e formatação fica como opção posterior, não automática.",
  },

  "boot-uefi-ou-legacy-como-identificar": {
    slug: "boot-uefi-ou-legacy-como-identificar",
    sources: [
      "ms-msinfo32-2026",
      "ms-boot-uefi-legacy-2026",
      "ms-mbr2gpt-2026",
      "ms-secure-boot-windows11-2026",
      "ms-bitlocker-backup-key",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-29",
    notes:
      "Revisão material em 2026-09-29 guiada pelo GSC: 49 impressões, 0 cliques e posição média ~9,49 entre 2026-04-01 e 2026-09-27. O conteúdo responde diretamente a boot mode UEFI/Legacy, separa firmware, CSM, GPT/MBR e Secure Boot, explica os riscos de alternar o modo após a instalação e trata MBR2GPT e BitLocker com critérios de parada. Queries expostas incluem variações de 'boot mode uefi ou legacy'; nenhuma consulta além das retornadas pelo GSC foi inventada. Fontes Microsoft visíveis sustentam identificação, boot mode, conversão e segurança.",
  },

  "ordem-de-boot-na-bios-como-configurar": {
    slug: "ordem-de-boot-na-bios-como-configurar",
    sources: ["ms-boot-uefi-legacy-2026", "ms-secure-boot-windows11-2026", "ms-bitlocker-recovery"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada por sinal real de página no GSC: 1 impressão, 0 cliques e posição média 5 entre 2026-04-01 e 2026-09-28. Nenhuma query individual foi exposta e nenhuma foi inventada. A versão suplementar diferencia menu de boot temporário de prioridade permanente, explica Windows Boot Manager, UEFI/Legacy, Secure Boot, BitLocker, validação de mídia e critérios de parada. Fontes oficiais Microsoft ficam visíveis.",
  },
  "windows-reparo-automatico-em-loop": {
    slug: "windows-reparo-automatico-em-loop",
    sources: [
      "ms-windows-recovery-environment",
      "ms-recovery-options-windows",
      "ms-bitlocker-recovery",
      "ms-bcdboot",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-10",
    notes:
      "Revisão aprofundada em 2026-09-10: sequência do Windows RE da opção menos disruptiva à mais disruptiva, backup e chave BitLocker antes de intervenção, limites explícitos para comandos de boot e critérios de parada diante de possível falha física. Fontes Microsoft visíveis, sem promessa de resultado.",
  },
  "manutencao-preventiva-de-computador-guia-completo": {
    slug: "manutencao-preventiva-de-computador-guia-completo",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-03",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 11C): calendário de verificação por frequência, prioridade ao armazenamento e ao teste de restauração, proibição de troca de pasta térmica por rotina e ressalva sobre garantia ao abrir o equipamento. Sem marca comercial, sem promessa de prazo. Conhecimento técnico estável — sem fonte visível.",
  },
  "dispositivo-usb-nao-reconhecido-o-que-fazer": {
    slug: "dispositivo-usb-nao-reconhecido-o-que-fazer",
    sources: [
      "ms-usb-not-recognized-2026",
      "ms-device-manager-error-codes-2026",
      "ms-usb-enumeration-unknown-device-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 2 impressões, 0 cliques e posição média ~44,5 entre 2026-04-01 e 2026-09-28. Queries reais expostas: 'dispositivo usb não reconhecido' e 'usb não reconhecido'. A versão suplementar aprofunda isolamento por porta/cabo/dispositivo/alimentação, enumeração USB, códigos do Gerenciador de Dispositivos, limites de reinstalação de driver e proteção de dados em armazenamento externo. Fontes Microsoft visíveis; nenhuma query inventada.",
  },
  "como-testar-restauracao-de-backup": {
    slug: "como-testar-restauracao-de-backup",
    sources: ["cisa-backup", "nist-sp-800-34", "cisa-stop-ransomware"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-09",
    notes:
      "Revisão material em 2026-09-09 com fontes primárias visíveis: escopo e critérios de aprovação definidos antes do teste, restauração em destino separado, amostragem representativa, registro de ponto e tempo de recuperação e cadência orientada a impacto e mudanças. Sem produto, fornecedor ou frequência universal.",
  },
  "como-monitorar-temperatura-do-computador": {
    slug: "como-monitorar-temperatura-do-computador",
    sources: ["r4-linux-hwmon", "r4-linux-thermal"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-12-05",
    notes:
      "Revisão concluída (Onda 11D): método de medição em repouso e sob carga com registro da temperatura ambiente, leitura de redução de frequência por calor, causas físicas mais frequentes e proibição de desativar proteção térmica. Sem número absoluto apresentado como limite universal. Complemento R4 com consulta de documentação oficial; preservadas as verificações anteriores.",
  },
  "pendrive-somente-leitura-protegido-contra-gravacao": {
    slug: "pendrive-somente-leitura-protegido-contra-gravacao",
    sources: [
      "ms-diskpart-attributes-disk-2026",
      "ms-diskpart-attributes-volume-2026",
      "ms-chkdsk-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 2 impressões, 0 cliques e posição média ~24,5 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'usb protegido contra gravação' (1 impressão, posição 34). A versão suplementar separa trava física, atributo readonly de disco/volume, política, corrupção lógica e possível falha de controlador; prioriza cópia dos dados, usa DiskPart apenas no alvo identificado e limita CHKDSK ao sistema de arquivos. Fontes Microsoft visíveis; nenhuma query adicional foi inventada.",
  },
  "historico-de-arquivos-windows-como-configurar": {
    slug: "historico-de-arquivos-windows-como-configurar",
    sources: [
      "ms-file-history",
      "ms-onedrive-folder-backup",
      "cisa-backup",
      "nist-sp-800-34",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 1 impressão, 0 cliques e posição 10 entre 2026-04-01 e 2026-09-28. O GSC não expôs queries individuais para a URL e nenhuma consulta foi inventada. A versão suplementar aprofunda configuração, destino separado, escopo, capacidade, retenção, restauração de teste, diferença entre Histórico de Arquivos e sincronização, papel complementar do OneDrive e limites do recurso como única estratégia de backup. Fontes Microsoft, CISA e NIST ficam visíveis.",
  },
  "monitor-sem-sinal-o-que-verificar": {
    slug: "monitor-sem-sinal-o-que-verificar",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-03",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 11E): separação entre monitor vivo (exibe o próprio menu), caminho do vídeo e computador que não inicia; sequência de eliminação com entrada, cabo, saída dedicada versus integrada e teste cruzado; alerta de carga residual na fonte do monitor. Conhecimento técnico estável — sem fonte visível.",
  },
  "bateria-de-notebook-nao-carrega-o-que-verificar": {
    slug: "bateria-de-notebook-nao-carrega-o-que-verificar",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-03",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 11E): quatro cenários distintos de falha de carga, verificação de fonte e conector antes da bateria, leitura da capacidade atual contra a de projeto, limite de carga do fabricante como comportamento normal e parada obrigatória diante de célula estufada. Sem indicar marca de bateria. Conhecimento técnico estável — sem fonte visível.",
  },
  "como-migrar-arquivos-para-um-computador-novo": {
    slug: "como-migrar-arquivos-para-um-computador-novo",
    sources: ["ms-migration-external-20261102", "ms-migration-onedrive-20261102", "ms-migration-on-demand-20261102", "ms-migration-apps-20261102", "ms-migration-hash-20261102", "ms-migration-reset-20261102"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-02",
    notes:
      "Revisão material em 2026-11-02: inventário e critérios de aceite, cópia sem recorte, arquivos somente online, aplicativos e dados próprios, limites de contagem/tamanho e hash, backup independente e sanitização proporcional. Seis fontes Microsoft visíveis e cinco FAQs técnicas. URL e aprovação existentes preservadas.",
  },
  "teclado-de-notebook-nao-funciona-o-que-verificar": {
    slug: "teclado-de-notebook-nao-funciona-o-que-verificar",
    sources: ["ms-keyboard-usb-20261111", "ms-keyboard-layout-20261111", "ms-keyboard-osk-20261111", "ms-keyboard-filter-20261111", "dell-laptop-keyboard-20261111", "asus-laptop-spill-20261111"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-11",
    notes:
      "Revisão material em 2026-11-11: parada por líquido antes de testar, comparação em dois programas, layout e acessibilidade, limites do teste USB e de pré-inicialização e registro antes da compra. Seis fontes oficiais visíveis e cinco FAQs.",
  },
  "computador-desliga-sozinho-o-que-verificar": {
    slug: "computador-desliga-sozinho-o-que-verificar",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-03",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 11F): distinção entre travamento e corte de energia, leitura do padrão temporal, eliminação do ponto elétrico antes da fonte, medição de temperatura comparada e proibição de desativar proteção térmica. Conhecimento técnico estável — sem fonte visível.",
  },
  "computador-nao-conecta-na-internet-por-cabo": {
    slug: "computador-nao-conecta-na-internet-por-cabo",
    sources: ["ms-fix-ethernet-windows", "ms-ipconfig", "ms-ping", "ms-nslookup", "ms-windows-apipa-20261112"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-12",
    notes:
      "Revisão material em 2026-11-12: isola o caminho usado, diferencia ligação direta e ponto de parede, explicita o limite do IPv4 automático e do nslookup e evita alteração em sessão remota ou equipamento gerenciado. Cinco fontes Microsoft visíveis.",
  },
  "ventoinha-do-computador-fazendo-barulho-o-que-verificar": {
    slug: "ventoinha-do-computador-fazendo-barulho-o-que-verificar",
    sources: [],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-03",
    stableKnowledge: true,
    notes:
      "Revisão concluída (Onda 11G): classificação do ruído por tipo de som, relação entre rotação e temperatura, verificação de obstrução e fixação antes de trocar peça, e proibição de travar ou desconectar ventoinha para silenciar. Conhecimento técnico estável — sem fonte visível.",
  },
  "rede-wifi-nao-aparece-na-lista-o-que-verificar": {
    slug: "rede-wifi-nao-aparece-na-lista-o-que-verificar",
    sources: ["wifi-windows-20261104", "wifi-scan-intel-20261104", "wifi-6ghz-intel-20261104"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-04",
    notes:
      "Revisão material: comparação controlada entre aparelhos, distinção entre detecção e autenticação, bandas e DFS sem lista regional genérica, critérios de parada e fontes primárias visíveis.",
  },
  "arquivo-corrompido-nao-abre-o-que-fazer": {
    slug: "arquivo-corrompido-nao-abre-o-que-fazer",
    sources: [
      "ms-file-history",
      "ms-windows-file-recovery",
      "ms-onedrive-version-restore-20261113",
      "ms-office-open-repair-20261113",
      "ms-chkdsk-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-13",
    notes:
      "Revisão material em 2026-11-13 na versão suplementar: primeiro avaliar a mídia, depois preservar original, cópia e resultado; detalha Histórico de Versões e Abrir e Reparar, com verificação do conteúdo recuperado e FAQ única.",
  },
  "windows-11-vale-a-pena-atualizar": {
    slug: "windows-11-vale-a-pena-atualizar",
    sources: ["ms-w10-support-decision-20261031", "ms-w11-unsupported-decision-20261031", "ms-w11-upgrade-decision-20261031", "ms-w11-install-decision-20261031", "ms-w11-return-decision-20261031", "ms-bitlocker-backup-key"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-31",
    notes: "Reconstrução na fonte base canônica, sem sombra suplementar. Decisão por suporte, elegibilidade, dependências, backup e retorno; FAQ técnico único. Data original preservada. Revisão de conteúdo não equivale à aprovação para indexação: promoção editorial e gates globais permanecem pendentes.",
  },
  "como-configurar-2fa-em-tudo": {
    slug: "como-configurar-2fa-em-tudo",
    sources: [
      "cisa-require-mfa",
      "nist-800-63b-authenticators",
      "google-2sv-troubleshooting",
      "google-account-recovery-tips",
      "google-backup-codes",
      "google-authenticator-transfer",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-11-15",
    notes:
      "Base CISA/NIST revisada na #352 em 2026-10-03 (recuperada nesta rodada). A seção de recuperação da Conta Google e suas quatro perguntas originais foram verificadas em 2026-11-15 nas fontes oficiais do Google (#432); preservadas com uma pergunta adicional sobre SMS da #352. R14 recuperou as perguntas de TOTP e passkey/chave física dessa revisão, sem alegar nova consulta externa nem alterar a data da verificação documental original.",
  },
  "como-proteger-rede-wifi-empresa": {
    slug: "como-proteger-rede-wifi-empresa",
    sources: ["wifi-alliance-security", "cisa-secure-wifi-networks"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita material completa em 2026-09-25: foco em criptografia, segmentação, administração, ciclo de firmware e validação; removidas métricas inventadas, marcas recomendadas e alegações locais não comprovadas.",
  },
  "como-configurar-firewall-pfsense": {
    slug: "como-configurar-firewall-pfsense",
    sources: ["netgate-pfsense-docs", "netgate-pfsense-firewall", "netgate-pfsense-backup"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita material completa em 2026-09-25 contra a documentação atual da Netgate: removidos preços, senhas/defaults e prescrições de pacotes dependentes de versão; preservados planejamento, regras, NAT, VLANs, backup e recuperação.",
  },
  "como-configurar-active-directory": {
    slug: "como-configurar-active-directory",
    sources: [
      "ms-ad-ds-overview",
      "ms-ad-ds-dns",
      "ms-ad-ds-security",
      "ms-ad-ds-install-2026",
      "ms-ad-ds-system-state-backup-2026",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 1 impressão, 0 cliques e posição 44 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'servidor ad'. A versão suplementar organiza a implantação por arquitetura: nova floresta versus DC adicional, namespace/DNS, IP estável, promoção, DSRM, validação de SYSVOL/NETLOGON, OUs/GPOs, redundância/replicação, horário, contas privilegiadas e backup de estado do sistema. Fontes Microsoft Learn atuais para Windows Server ficam visíveis; nenhuma query adicional foi inventada.",
  },

  "como-configurar-repetidor-wifi": {
    slug: "como-configurar-repetidor-wifi",
    sources: ["tplink-onemesh-wps", "wifi-alliance-security"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita completa em 2026-09-25: remove senha/endereço genéricos e regra falsa de perda exata de 50%; prioriza posição, manual do modelo, WPS compatível e validação antes/depois.",
  },
  "trocar-windows-por-linux-vale-a-pena": {
    slug: "trocar-windows-por-linux-vale-a-pena",
    sources: ["ubuntu-try-desktop", "ubuntu-install-desktop", "ms-win11-requirements"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita material em 2026-09-25: remove generalizações sobre 2 GB, telemetria e compatibilidade de jogos; usa teste live, backup, BitLocker e requisitos atuais como critérios de decisão.",
  },
  "erros-comuns-upgrade-computador": {
    slug: "erros-comuns-upgrade-computador",
    sources: [
      "kingston-memory-support",
      "kingston-ssd-faq",
      "nvme-official-faq",
      "nvme-base-specification-overview",
      "ms-win11-requirements",
      "ms-bitlocker-backup-key",
      "intel-atx3-dc-regulation",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 1 impressão, 0 cliques e posição 3 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'compatibilidade pc'. A versão suplementar transforma a owner em matriz prática de compatibilidade para RAM, SSD M.2/SATA/NVMe, GPU, fonte, CPU, BIOS/UEFI e Windows 11; reforça BitLocker, atualização de firmware por necessidade, validação uma peça por vez e plano de rollback. Fontes Kingston, NVM Express, Microsoft e Intel visíveis; nenhuma query adicional foi inventada.",
  },
  "como-configurar-vpn-empresarial": {
    slug: "como-configurar-vpn-empresarial",
    sources: ["wireguard-quickstart", "openvpn-community-docs", "cisa-require-mfa", "netgate-pfsense-docs"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita material em 2026-09-25: substitui script/copiar-colar por arquitetura defensiva de acesso remoto, identidade individual, MFA, rotas, segmentação, DNS, logs, revogação e plano de recuperação.",
  },
  "como-recuperar-conta-hackeada": {
    slug: "como-recuperar-conta-hackeada",
    sources: ["google-account-compromised", "microsoft-account-compromised", "cisa-require-mfa", "ms-phishing-protection"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita completa em 2026-09-25: remove estatísticas/valores sem fonte, stack comercial e alegações locais; foca recuperação oficial, sessão, recovery, MFA, dispositivo e preservação de evidências.",
  },

  "como-deixar-windows-11-mais-rapido-iniciantes": {
    slug: "como-deixar-windows-11-mais-rapido-iniciantes",
    sources: ["ms-pc-performance", "ms-startup-apps"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita material: substitui receitas genéricas por diagnóstico por recurso, inicialização, armazenamento, atualização e limite de hardware; remove porcentagem mágica de espaço e alegação de atendimento local.",
  },
  "como-fazer-backup-fotos-windows-iniciantes": {
    slug: "como-fazer-backup-fotos-windows-iniciantes",
    sources: ["ms-file-history", "cisa-backup", "nist-sp-800-34"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita material: diferencia cópia, sincronização, versionamento e restauração; adiciona inventário, verificação e critério de parada diante de mídia instável.",
  },
  "como-atualizar-windows-corretamente": {
    slug: "como-atualizar-windows-corretamente",
    sources: ["ms-windows-update-troubleshoot", "ms-pc-performance"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita material: remove cronômetros universais e instrução de forçar desligamento; prioriza preparação, Windows Update, registro de erro, Obter Ajuda e validação pós-atualização.",
  },
  "como-recuperar-arquivos-apagados-windows": {
    slug: "como-recuperar-arquivos-apagados-windows",
    sources: ["ms-windows-file-recovery", "ms-file-history"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Reescrita material: prioriza Lixeira/backup, reduz gravações na mídia, usa Windows File Recovery com destino separado e define limites para SSD e falha física.",
  },
  "como-fazer-teste-velocidade-internet": {
    slug: "como-fazer-teste-velocidade-internet",
    sources: [
      "anatel-ferramentas-medicao-2026",
      "anatel-velocidade-conexao-2026",
      "fcc-home-network-tips",
      "fcc-speed-test-app-faq",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 1 impressão, 0 cliques e posição média 5 entre 2026-04-01 e 2026-09-28. A única query exposta foi 'eaq teste velocidade' (1 impressão, posição 5). A versão suplementar esclarece que EAQ é referência histórica e que a Anatel atualmente apresenta as ferramentas da ESAQ/Brasil Banda Larga; aprofunda método comparável, referência cabeada, controle de tráfego, download/upload/latência/jitter/perda, influência de terminal/Wi-Fi/provedor e limites de uma medição isolada. Fontes oficiais Anatel e FCC ficam visíveis; nenhuma query adicional foi inventada.",
  },

  "como-resetar-senha-windows": {
    slug: "como-resetar-senha-windows",
    sources: ["ms-password-reset-windows", "ms-local-password-reset-disk", "ms-bitlocker-recovery"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Onda 11K: removido bypass por substituição de utilman.exe/cmd.exe; conteúdo agora diferencia PIN, conta Microsoft, conta local, conta corporativa e BitLocker e usa apenas recuperação oficial.",
  },
  "como-organizar-arquivos-windows-iniciantes": {
    slug: "como-organizar-arquivos-windows-iniciantes",
    sources: ["ms-file-explorer-windows", "ms-find-files-windows", "ms-onedrive-folder-backup"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 2 impressões, 0 cliques e posição média 59,5 entre 2026-04-01 e 2026-09-28. A única query individual exposta foi 'como organizar arquivos no computador'. A versão suplementar aprofunda estrutura de pastas, nomenclatura, datas, busca, Acesso Rápido, Downloads, OneDrive, duplicatas, backup e movimentação segura, sem inventar consultas ou transformar sincronização em backup. Fontes Microsoft permanecem visíveis.",
  },
  "como-trocar-senha-wifi": {
    slug: "como-trocar-senha-wifi",
    sources: ["wifi-alliance-security", "nsa-router-hygiene-2026"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes:
      "Onda 11K: removidas credenciais e endereços genéricos, reset de fábrica como primeira opção e regra fixa de senha; adicionados painel oficial, separação de credenciais, WPA2/WPA3, firmware, validação e limites para roteador gerenciado.",
  },

  "como-configurar-bios-uefi-corretamente": {
    slug: "como-configurar-bios-uefi-corretamente",
    sources: ["ms-boot-uefi-legacy-2026", "ms-secure-boot-windows11-2026", "ms-enable-tpm2-2026", "ms-bitlocker-backup-key"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-10-01",
    notes:
      "Revisão material em 2026-10-01 guiada pelo GSC: 2 impressões, 0 cliques e posição média 58,5 entre 2026-04-01 e 2026-09-28; a query individual exposta foi 'uefi' (1 impressão, posição 112). A versão suplementar aprofunda baseline, UEFI/Legacy, Secure Boot, TPM, BitLocker, armazenamento, perfis de memória, virtualização, firmware, rollback e critérios de parada, sem receita universal ou alteração por tentativa.",
  },
  "como-configurar-servidor-de-arquivos": {
    slug: "como-configurar-servidor-de-arquivos",
    sources: ["ms-smb-overview-2026", "ms-smb-hardening-2026", "ms-smb-secure-traffic-2026", "samba-smb-conf-current-2026"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes: "Onda 11L: removidos senha em comando, guest share e números fixos de capacidade; conteúdo agora prioriza identidade, grupos, SMB autenticado, segmentação, backup e restauração.",
  },
  "como-configurar-firewall-ufw-linux": {
    slug: "como-configurar-firewall-ufw-linux",
    sources: ["ubuntu-ufw-firewall-2026"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-25",
    notes: "Onda 11L: removidas estatísticas e stack comercial sem fonte; reescrito em torno do UFW oficial, preservação de SSH, dry-run, origem, perfis, logs, rollback e limites de firewall de host.",
  },

  "ssd-nao-aparece-no-instalador-do-windows": {
    slug: "ssd-nao-aparece-no-instalador-do-windows",
    sources: [
      "ms-win11-installation-media",
      "ms-windows-setup-boot-start-driver",
      "ms-bitlocker-backup-key",
      "nvme-official-faq",
    ],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-26",
    notes:
      "Revisão material concluída com documentação oficial Microsoft e NVM Express: firmware separado do Windows Setup, driver de armazenamento do fabricante, cautela com VMD/RST/RAID/AHCI, compatibilidade M.2/NVMe, mídia oficial, BitLocker e limite destrutivo do DiskPart.",
  },

  "como-instalar-ubuntu-do-zero": {
    slug: "como-instalar-ubuntu-do-zero",
    sources: ["ubuntu-desktop-install-2604", "ubuntu-bootable-usb-current"],
    technicalReview: "reviewed",
    factChecked: true,
    factCheckedAt: "2026-09-26",
    notes:
      "Reescrita material com documentação oficial Ubuntu 26.04 e documentação corrente de mídia bootável: prioriza backup, seleção correta do disco, diferença entre apagar/dual boot/manual, alerta de BitLocker, proteção da senha de criptografia, mídia oficial e atualização pós-instalação. Sem comando destrutivo apresentado como rotina e sem promessa de compatibilidade universal.",
  },

};



/** Retorna a fonte tipada por id (ou undefined). */
export function getSource(id: string): EditorialSource | undefined {
  return EDITORIAL_SOURCES[id];
}

/** Fontes resolvidas de um artigo, na ordem declarada. */
export function getArticleSources(slug: string): EditorialSource[] {
  const manifest = ARTICLE_SOURCE_MANIFEST[slug];
  if (!manifest) return [];
  return manifest.sources
    .map((id) => EDITORIAL_SOURCES[id])
    .filter((s): s is EditorialSource => Boolean(s));
}

/** Status técnico de um slug (padrão: "pending"). */
export function getTechnicalReviewStatus(slug: string): TechnicalReviewStatus {
  return ARTICLE_SOURCE_MANIFEST[slug]?.technicalReview ?? "pending";
}

export default ARTICLE_SOURCE_MANIFEST;
