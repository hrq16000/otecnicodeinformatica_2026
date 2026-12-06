import { Link } from "@/lib/router-compat";
import { isEditorialApproved } from "@/lib/blogEditorialRegistry";
import { ArrowRight, BookOpen } from "lucide-react";

type EditorialPillar = { to: string; label: string };

/**
 * Complemento fail-closed para artigos aprovados que ainda não pertencem ao
 * mapa comercial legado de `editorialClusters`. Mantém uma saída editorial
 * explícita antes do CTA e espelha o pilar aprovado na onda de publicação.
 */
const EDITORIAL_PILLARS: Record<string, EditorialPillar> = {
  "como-economizar-bateria-celular": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática",
  },
  "como-instalar-aplicativos-celular-com-seguranca": {
    to: "/seguranca-dos-dados",
    label: "Segurança dos dados",
  },
  "linux-vs-windows-diferencas-qual-escolher": {
    to: "/servicos/formatacao",
    label: "Formatação e instalação de sistemas"
  },
  "distribuicoes-linux-qual-melhor-para-voce": {
    to: "/servicos/formatacao",
    label: "Formatação e instalação de sistemas"
  },
  "linux-para-pc-antigo-leve-rapido": {
    to: "/servicos/upgrade-ssd-ram",
    label: "Avaliação de capacidade"
  },
  "como-criar-conta-usuario-windows-criancas": {
    to: "/blog/como-trocar-papel-de-parede-tela-bloqueio-windows",
    label: "Configuração do Windows por conta"
  },
  "como-fazer-manutencao-nobreak": {
    to: "/servicos/manutencao-de-computador",
    label: "Manutenção de computadores"
  },
  "melhores-ferramentas-ia-gratuitas-2026": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "melhores-ias-para-programacao-2026": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "sinais-computador-com-virus": {
    to: "/servicos/remocao-de-virus",
    label: "Remoção de vírus e malware"
  },
  "seguranca-digital-empresas-guia-2024": {
    to: "/servicos/suporte-tecnico-empresarial",
    label: "Suporte técnico empresarial"
  },
  "como-detectar-invasao-rede": {
    to: "/servicos/suporte-tecnico-empresarial",
    label: "Suporte técnico empresarial"
  },
  "melhores-antivirus-2026-comparativo": {
    to: "/servicos/remocao-de-virus",
    label: "Remoção de vírus e malware"
  },
  "como-fazer-pentest-basico-rede": {
    to: "/servicos/suporte-tecnico-empresarial",
    label: "Suporte técnico empresarial"
  },
  "como-recuperar-dados-hd-defeituoso": {
    to: "/servicos/recuperacao-de-dados",
    label: "Recuperação de dados"
  },
  "como-fazer-backup-completo-windows-11": {
    to: "/servicos/recuperacao-de-dados",
    label: "Recuperação de dados"
  },
  "como-criar-prompts-eficazes-chatgpt": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "ia-para-pequenas-empresas-como-comecar": {
    to: "/empresa-de-ti-curitiba",
    label: "TI para empresas"
  },
  "diferenca-llm-machine-learning-deep-learning": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "office-365-vs-office-tradicional": {
    to: "/empresa-de-ti-curitiba",
    label: "TI para empresas"
  },
  "configurar-email-outlook-office-365": {
    to: "/empresa-de-ti-curitiba",
    label: "TI para empresas"
  },
  "como-transferir-dados-celular-novo": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "como-recuperar-conta-google-bloqueada": {
    to: "/seguranca-dos-dados",
    label: "Segurança dos dados"
  },
  "como-usar-google-fotos-iniciantes": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "wifi-lento-como-melhorar": {
    to: "/servicos/redes-e-wifi",
    label: "Redes e Wi-Fi"
  },
  "como-configurar-rede-wifi-empresarial": {
    to: "/servicos/redes-e-wifi",
    label: "Redes e Wi-Fi"
  },
  "como-crimpar-cabo-de-rede-rj45": {
    to: "/servicos/redes-e-wifi",
    label: "Redes e Wi-Fi"
  },
  "como-montar-rack-de-rede": {
    to: "/servicos/redes-e-wifi",
    label: "Redes e Wi-Fi"
  },
  "como-configurar-vlan-rede-corporativa": {
    to: "/servicos/redes-e-wifi",
    label: "Redes e Wi-Fi"
  },
  "como-usar-rede-wifi-para-visitas": {
    to: "/servicos/redes-e-wifi",
    label: "Redes e Wi-Fi"
  },
  "como-mudar-nome-rede-wifi": {
    to: "/servicos/redes-e-wifi",
    label: "Redes e Wi-Fi"
  },
  "como-deixar-computador-mais-rapido": {
    to: "/servicos/upgrade-ssd-ram",
    label: "Avaliação de upgrades"
  },
  "quando-trocar-computador-ou-reparar": {
    to: "/quando-nao-compensa",
    label: "Quando avaliar alternativa ao reparo"
  },
  "como-imprimir-pdf-windows": {
    to: "/conserto-impressora-curitiba",
    label: "Assistência de impressoras físicas"
  },
  "como-trocar-papel-de-parede-tela-bloqueio-windows": {
    to: "/servicos/formatacao",
    label: "Configuração de sistema"
  },
  "windows-11-atualizacao-kb5074105-novidades": {
    to: "/servicos/formatacao",
    label: "Sistema operacional"
  },
  "diagnostico-tecnico-por-que-e-pago": {
    to: "/diagnostico-tecnico",
    label: "Diagnóstico técnico: escopo comercial"
  },
  "office-365-guia-completo-empresas": {
    to: "/empresa-de-ti-curitiba",
    label: "TI para empresas"
  },
  "como-rodar-ia-localmente-no-pc": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "automatizar-tarefas-com-ia-n8n-make": {
    to: "/empresa-de-ti-curitiba",
    label: "TI para empresas"
  },
  "como-treinar-ia-customizada-fine-tuning": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "como-fazer-backup-celular-android": {
    to: "/guia-tecnico-informatica",
    label: "Guia técnico de informática"
  },
  "computador-entra-direto-na-bios": { to: "/servicos/manutencao-de-computador", label: "Manutenção e conserto de computador" },
  "botao-power-nao-funciona-jump-start-placa-mae": { to: "/servicos/manutencao-de-computador", label: "Conserto de computador" },
  "bios-corrompida-reset-cmos-atualizacao": { to: "/blog/computador-entra-direto-na-bios", label: "Computador entra direto na BIOS" },
  "limpar-cache-do-windows-update-softwaredistribution": { to: "/servicos/manutencao-de-computador", label: "Manutenção de computador" },
  "windows-reparo-automatico-em-loop": { to: "/servicos/manutencao-de-computador", label: "Manutenção de computador" },
  "historico-de-arquivos-windows-como-configurar": { to: "/servicos/backup-para-empresas", label: "Backup para empresas" },
  "como-configurar-2fa-em-tudo": { to: "/seguranca-dos-dados", label: "Segurança dos dados" },
  "trocar-windows-por-linux-vale-a-pena": { to: "/guia-tecnico-informatica", label: "Guia do técnico de informática" },
  "como-recuperar-conta-hackeada": { to: "/seguranca-dos-dados", label: "Segurança dos dados" },
  "como-fazer-backup-fotos-windows-iniciantes": { to: "/seguranca-dos-dados", label: "Segurança dos dados" },
  "como-atualizar-windows-corretamente": { to: "/guia-tecnico-informatica", label: "Guia do técnico de informática" },
  "como-organizar-arquivos-windows-iniciantes": { to: "/guia-tecnico-informatica", label: "Guia do técnico de informática" },
  "como-configurar-bios-uefi-corretamente": { to: "/guia-tecnico-informatica", label: "Guia do técnico de informática" },
  "como-configurar-servidor-de-arquivos": { to: "/empresa-de-ti-curitiba", label: "TI para empresas" },
  "como-configurar-firewall-ufw-linux": { to: "/seguranca-dos-dados", label: "Segurança dos dados" },
  "como-fazer-backup-na-nuvem": { to: "/seguranca-dos-dados", label: "Segurança dos dados" },
  "como-instalar-ubuntu-do-zero": { to: "/guia-tecnico-informatica", label: "Guia do técnico de informática" },
  "como-gerenciar-pacotes-apt-dnf-linux": { to: "/blog/comandos-linux-essenciais-iniciantes", label: "Comandos Linux para iniciantes" },
  "windows-11-vale-a-pena-atualizar": { to: "/guia-tecnico-informatica", label: "Guia técnico de informática" },
  "como-configurar-cron-jobs-linux": { to: "/guia-tecnico-informatica", label: "Guia técnico de informática" },
  "como-configurar-rede-linux-netplan": { to: "/guia-tecnico-informatica", label: "Guia técnico de informática" },
  "como-usar-systemd-linux": { to: "/guia-tecnico-informatica", label: "Guia técnico de informática" },
  "como-monitorar-servidor-linux": { to: "/guia-tecnico-informatica", label: "Guia técnico de informática" },
  "como-instalar-postgresql-linux": { to: "/guia-tecnico-informatica", label: "Guia técnico de informática" },
  "como-usar-docker-linux-guia-completo": { to: "/guia-tecnico-informatica", label: "Guia técnico de informática" },
};

export function EditorialPillarLink({ slug }: { slug: string }) {
  const pilar = EDITORIAL_PILLARS[slug];
  if (!pilar || !isEditorialApproved(slug)) return null;

  return (
    <aside className="not-prose mt-8 rounded-xl border border-border bg-muted/25 p-5" aria-label="Próxima leitura recomendada">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent">
        <BookOpen className="h-4 w-4" aria-hidden="true" />
        Continue no portal
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Consulte o pilar relacionado para conectar este procedimento a decisões, limites e próximos passos.
      </p>
      <Link to={pilar.to} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">
        {pilar.label}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </aside>
  );
}
