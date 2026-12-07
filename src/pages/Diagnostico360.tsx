import { ArrowDownToLine, ArrowRight, ClipboardList, Cpu, FileCheck2, HardDrive, Monitor, ShieldCheck } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { PageSEO } from "@/components/PageSEO";
import { Link } from "@/lib/router-compat";
import { SITE_BASE_URL } from "@/lib/siteConfig";

const PATH = "/diagnostico-360";
const TITLE = "OTI Diagnóstico 360° | Laudo técnico para computadores";
const DESCRIPTION = "OTI Diagnóstico 360°: crie laudos técnicos, importe evidências do coletor Windows R2.1, registre achados, orçamento e exporte PDF, HTML ou JSON.";
const ASSETS = "/diagnostico360/v2";
const SCREEN = `${ASSETS}/laudo-tecnico.webp`;
const evidence = [
  { icon: Cpu, title: "Inventário de hardware", detail: "Processador, placa-mãe, BIOS, memória e adaptadores identificados pelas interfaces do Windows." },
  { icon: HardDrive, title: "Armazenamento e alertas", detail: "Volumes, espaço, indicadores SMART e contadores disponíveis; ausência de sensor não significa disco saudável." },
  { icon: Monitor, title: "Evidências e verificação", detail: "Bateria, vídeo, rede e eventos do coletor; verificações locais do navegador e resposta do portal, com limites explícitos." },
  { icon: FileCheck2, title: "Laudo e decisão", detail: "Organize achados, compare um JSON anterior, revise cada item do orçamento e exporte o laudo." },
];
const related = [
  { path: "/ferramentas", title: "Ferramentas e checklists", detail: "Observe o sintoma antes de executar testes." },
  { path: "/diagnostico-tecnico", title: "Diagnóstico técnico profissional", detail: "Entenda como o equipamento é avaliado e como a intervenção é aprovada." },
  { path: "/problemas/computador-lento", title: "Computador lento", detail: "Diferencie gargalos de memória, armazenamento e software." },
  { path: "/glossario/smart", title: "O que é SMART", detail: "Interprete os indicadores de saúde sem confundi-los com uma garantia." },
  { path: "/seguranca-dos-dados", title: "Segurança dos dados", detail: "Proteja arquivos antes de testar ou compartilhar evidências." },
  { path: "/servicos/upgrade-ssd-ram", title: "Upgrade de SSD e memória", detail: "Avalie compatibilidade e necessidade de uma intervenção." },
];

export default function Diagnostico360() {
  return (
    <div className="min-h-screen bg-background">
      <PageSEO title={TITLE} description={DESCRIPTION} path={PATH}
        ogImage={`${SITE_BASE_URL}${SCREEN}`}
        primaryImage={{ contentUrl: `${SITE_BASE_URL}${SCREEN}`, width: 1200, height: 860, caption: "Tela real do editor de laudo OTI Diagnóstico 360° em branco." }}
        breadcrumbs={[{ name: "Início", path: "/" }, { name: "Ferramentas e checklists", path: "/ferramentas" }, { name: "OTI Diagnóstico 360°", path: PATH }]} />
      <Header />
      <Breadcrumbs items={[{ label: "Ferramentas e checklists", href: "/ferramentas" }, { label: "OTI Diagnóstico 360°" }]} />
      <main>
        <section className="bg-[hsl(var(--hero-bg))] text-white">
          <div className="container mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-[.95fr_1.05fr] md:py-16">
            <div>
              <p className="mb-4 inline-flex rounded-full border border-white/30 px-3 py-1 text-xs font-semibold tracking-wide text-white">LAUDO TÉCNICO · R2.1 / 2.0.0</p>
              <h1 className="mb-4 font-heading text-4xl font-bold leading-tight md:text-5xl">OTI Diagnóstico 360°</h1>
              <p className="mb-5 max-w-xl text-lg leading-relaxed text-white/90">Um laudo que transforma inventário, evidências e observações em um plano de intervenção revisável.</p>
              <p className="mb-6 text-sm leading-relaxed text-white/80">Crie um laudo, execute verificações reais do navegador ou importe a coleta OTI R2.1 em JSON. Registre os achados e gere o relatório. O navegador não acessa diretamente o hardware; o coletor Windows está em homologação.</p>
              <div className="flex flex-wrap gap-3">
                <a href={`${ASSETS}/laudo.html`} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Criar laudo técnico <ArrowRight aria-hidden="true" className="h-5 w-5" /></a>
                <a href={`${ASSETS}/laudo.html#browser-diagnostics`} className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Diagnóstico avançado online</a>
              </div>
            </div>
            <figure className="overflow-hidden rounded-xl border border-white/20 bg-slate-900/30">
              <img src={SCREEN} width={1200} height={860} alt="Laudo OTI 360° com campos de identificação e importação de evidências" className="h-auto w-full" fetchPriority="high" />
              <figcaption className="px-4 py-3 text-xs text-white/80">Tela real do editor de laudo, antes do preenchimento ou importação de dados.</figcaption>
            </figure>
          </div>
        </section>

        <div className="container mx-auto max-w-6xl px-4 py-10 md:py-14">
          <section aria-labelledby="evidencias">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">O que o relatório reúne</p>
            <h2 id="evidencias" className="mb-5 font-heading text-2xl font-bold md:text-3xl">Da observação à decisão técnica</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {evidence.map(({ icon: Icon, title, detail }) => (
                <article key={title} className="rounded-xl border border-border bg-card p-5">
                  <Icon className="mb-4 h-7 w-7 text-primary" aria-hidden="true" />
                  <h3 className="mb-2 font-bold text-foreground">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{detail}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="my-12 grid gap-7 md:grid-cols-2 md:items-center" aria-labelledby="fluxo">
            <figure className="overflow-hidden rounded-xl border border-border bg-card">
              <picture>
                <source media="(max-width: 767px)" srcSet="/fotos/bancada-tecnica-mobile.webp" />
                <img src="/fotos/bancada-tecnica.jpg" alt="Interior de um computador desktop aberto para manutenção" width={1024} height={735} loading="lazy" decoding="async" className="h-auto w-full" />
              </picture>
              <figcaption className="px-4 py-3 text-xs text-muted-foreground">Foto: <a className="underline" href="https://www.flickr.com/photos/10154402@N03/5325490543">Bruce Guenter</a> · <a className="underline" href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>. Não é uma foto da bancada da OTI.</figcaption>
            </figure>
            <div>
              <h2 id="fluxo" className="mb-4 font-heading text-2xl font-bold">Como usar o laudo</h2>
              <ol className="list-decimal space-y-4 pl-5 text-muted-foreground">
                <li><strong className="text-foreground">Registre:</strong> preencha a identificação, os testes realizados e a conclusão. Importe o JSON da coleta quando disponível.</li>
                <li><strong className="text-foreground">Interprete:</strong> confirme o contexto de cada alerta. A coleta não substitui avaliação física, teste especializado ou backup.</li>
                <li><strong className="text-foreground">Decida:</strong> no laudo, use o orçamento editável e a comparação local; exporte HTML, JSON ou PDF pelo navegador. Nenhum valor é cobrado.</li>
              </ol>
              <a href={`${ASSETS}/laudo.html`} className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4">Abrir editor de laudo <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
            </div>
          </section>
          <section id="beta" aria-labelledby="beta-title" className="my-12 scroll-mt-24 rounded-2xl border border-border bg-card p-6 md:p-8">
            <div className="flex items-center gap-3"><ShieldCheck className="h-7 w-7 shrink-0 text-primary" aria-hidden="true"/><p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Coletor Windows em homologação</p></div>
            <h2 id="beta-title" className="mb-4 mt-3 font-heading text-2xl font-bold">Kit portátil R2.1 para homologação profissional</h2>
            <p className="max-w-3xl text-muted-foreground">Pacote de código revisável para Windows 10/11 com PowerShell 5.1. Não é um instalador ou EXE assinado. O editor de laudo funciona no navegador; o coletor grava HTML e JSON do equipamento e possui validação automatizada em Windows virtual. A homologação em máquinas físicas segue necessária. Não utilize como ferramenta certificada ou em equipamento de cliente antes da validação.</p>
            <ul className="my-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Leia LEIA-ME.md e revise os scripts; execute TESTAR-OTI.cmd em ambiente de teste controlado. Respeite políticas de execução e segurança.</li>
              <li>Coleta passiva por padrão. Não execute testes ativos em equipamentos com suspeita de falha; faça backup e obtenha autorização antes de qualquer teste.</li>
              <li>O coletor não envia laudos automaticamente. Revise dados pessoais e técnicos antes de compartilhar. No editor web, o arquivo é processado localmente no navegador, sem upload.</li>
              <li>O kit não está integrado à ordem de serviço nem ao painel OTI.</li>
            </ul>
            <a href={`${ASSETS}/OTI-Diagnostico360-R2.1-portatil.zip`} download className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><ArrowDownToLine className="h-5 w-5" aria-hidden="true" /> Baixar coletor portátil R2.1 (.zip)</a>
            <p className="mt-3 break-all text-xs text-muted-foreground">SHA-256: 67941054fa907609c32a462817406f4d8dbbd2f2e28b3623e793a9f928633d46</p>
          </section>
          <section aria-labelledby="contexto" className="border-t border-border pt-8">
            <h2 id="contexto" className="mb-3 flex items-center gap-2 font-heading text-2xl font-bold"><ClipboardList className="h-6 w-6 text-primary" aria-hidden="true" /> Continue pela biblioteca técnica</h2>
            <p className="mb-5 text-sm text-muted-foreground">O diagnóstico automatizado é um ponto de partida. Consulte os guias e os serviços de acordo com o caso.</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map(item => <Link key={item.path} to={item.path} className="group rounded-xl border border-border bg-card p-4 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                <span className="flex items-center justify-between gap-2 font-semibold text-foreground">{item.title}<ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /></span>
                <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">{item.detail}</span>
              </Link>)}
            </div>
          </section>
          <section className="mt-10 text-sm text-muted-foreground" aria-label="Referências técnicas">
            <h2 className="mb-2 font-heading text-lg font-bold text-foreground">Referências técnicas</h2>
            <p>Interfaces de referência: <a className="underline" href="https://learn.microsoft.com/pt-br/windows/win32/wmisdk/wmi-tasks--computer-hardware">WMI para hardware</a> e <a className="underline" href="https://learn.microsoft.com/pt-br/windows/win32/cimwin32prov/win32-diskdrive">Win32_DiskDrive</a> (Microsoft Learn). O acesso a sensores e contadores varia por driver e equipamento.</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
