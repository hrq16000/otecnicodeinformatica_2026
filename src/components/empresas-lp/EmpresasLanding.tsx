import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  HardDrive,
  Headset,
  MapPin,
  Monitor,
  Printer,
  RefreshCw,
  ShieldCheck,
  Wifi,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { enviarPropostaEmpresa } from "@/lib/propostasEmpresas.functions";
import {
  CIDADES_ATENDIDAS,
  PLANOS_EMPRESA,
  PropostaEmpresaSchema,
  type PlanoEmpresaId,
} from "@/lib/propostasEmpresas";

const INCLUSO = [
  { icon: Wrench, titulo: "Manutenção preventiva", texto: "Rotina de revisão dos computadores e notebooks da empresa para reduzir paradas." },
  { icon: Wifi, titulo: "Rede e Wi-Fi", texto: "Configuração e acompanhamento da rede cabeada e sem fio do escritório." },
  { icon: Printer, titulo: "Impressoras", texto: "Instalação, compartilhamento em rede e suporte às impressoras da equipe." },
  { icon: HardDrive, titulo: "Backup", texto: "Rotina de cópia de segurança dos arquivos da empresa, com conferência periódica." },
  { icon: ShieldCheck, titulo: "Antivírus e segurança", texto: "Proteção das estações, atualizações e boas práticas de acesso." },
  { icon: Headset, titulo: "Suporte remoto", texto: "Atendimento à distância para dúvidas e problemas do dia a dia da equipe." },
  { icon: MapPin, titulo: "Visita técnica", texto: "Atendimento presencial na empresa quando o caso exige." },
] as const;

const ETAPAS = [
  { icon: ClipboardList, titulo: "Diagnóstico da estrutura", texto: "Levantamos os computadores, a rede, as impressoras e as rotinas da sua empresa." },
  { icon: FileText, titulo: "Proposta sob medida", texto: "Você recebe uma proposta com o escopo e as condições adequadas ao porte da empresa." },
  { icon: RefreshCw, titulo: "Atendimento contínuo", texto: "Com a proposta aprovada, a equipe conta com suporte remoto e presencial no dia a dia." },
] as const;

const FAQ = [
  {
    p: "Quais cidades vocês atendem?",
    r: "Este plano atende empresas em Curitiba e São José dos Pinhais, com suporte remoto e visitas presenciais.",
  },
  {
    p: "Como é o atendimento?",
    r: "O atendimento combina suporte remoto e visita técnica presencial, conforme a necessidade de cada chamado. A forma de acionamento é combinada na proposta.",
  },
  {
    p: "Precisa de contrato?",
    r: "O atendimento é formalizado em uma proposta com escopo e condições definidos junto com a sua empresa, antes do início do atendimento.",
  },
  {
    p: "Vocês atendem pessoa física?",
    r: "Não por esta página. Este plano é exclusivo para empresas.",
  },
] as const;

type Campo = "nome" | "empresa" | "email" | "telefone" | "cidade" | "computadores" | "mensagem";
type Erros = Partial<Record<Campo, string>>;
const CAMPOS: readonly Campo[] = ["nome", "empresa", "email", "telefone", "cidade", "computadores", "mensagem"];

const VAZIO = { nome: "", empresa: "", email: "", telefone: "", cidade: "", computadores: "", mensagem: "", site: "" };

function lerUtm(chave: string): string | undefined {
  if (typeof window === "undefined") return undefined;
  const valor = new URLSearchParams(window.location.search).get(chave)?.trim().slice(0, 120);
  return valor || undefined;
}

function PropostaForm({ plano, onPlano }: { plano: PlanoEmpresaId | ""; onPlano: (p: PlanoEmpresaId | "") => void }) {
  const enviar = useServerFn(enviarPropostaEmpresa);
  const [valores, setValores] = useState(VAZIO);
  const [erros, setErros] = useState<Erros>({});
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "erro">("idle");

  const set = (campo: keyof typeof VAZIO) => (valor: string) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    if (campo !== "site") setErros((e) => ({ ...e, [campo]: undefined }));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (estado === "enviando") return;
    const utmSource = lerUtm("utm_source");
    const utmMedium = lerUtm("utm_medium");
    const utmCampaign = lerUtm("utm_campaign");
    const entrada = {
      ...valores,
      ...(plano ? { plano } : {}),
      ...(utmSource ? { utmSource } : {}),
      ...(utmMedium ? { utmMedium } : {}),
      ...(utmCampaign ? { utmCampaign } : {}),
    };
    const parsed = PropostaEmpresaSchema.safeParse(entrada);
    if (!parsed.success) {
      const novo: Erros = {};
      for (const issue of parsed.error.issues) {
        const campo = issue.path[0];
        if (typeof campo === "string" && (CAMPOS as readonly string[]).includes(campo)) {
          novo[campo as Campo] ??= issue.message;
        }
      }
      setErros(novo);
      const primeiro = CAMPOS.find((c) => novo[c]);
      if (primeiro) document.getElementById(`proposta-${primeiro}`)?.focus();
      return;
    }
    setEstado("enviando");
    try {
      const resposta = await enviar({ data: entrada });
      if (!resposta.ok) {
        setEstado("erro");
        return;
      }
      setEstado("ok");
      // Conversão sem dados pessoais: apenas o tipo do pedido.
      void import("@/lib/funnelAnalytics")
        .then(({ track }) => track("generate_lead", { lead_type: "b2b_proposta", cta_location: "empresas_lp_form" }))
        .catch(() => undefined);
    } catch {
      setEstado("erro");
    }
  }

  if (estado === "ok") {
    return (
      <div role="status" tabIndex={-1} className="rounded-2xl border border-border bg-card p-8 text-center text-card-foreground shadow-lg sm:p-10">
        <CheckCircle2 className="mx-auto h-12 w-12 text-accent" aria-hidden />
        <h3 className="mt-4 font-heading text-2xl font-semibold">Pedido recebido. Obrigado!</h3>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Recebemos os dados da sua empresa. Vamos analisar a estrutura informada e retornar pelo e-mail ou telefone
          corporativo que você indicou.
        </p>
      </div>
    );
  }

  const campoTexto = (
    campo: Exclude<Campo, "cidade" | "mensagem">,
    rotulo: string,
    extra: { type?: string; autoComplete?: string; inputMode?: "numeric" | "tel" | "email"; placeholder?: string; maxLength: number },
  ) => (
    <div>
      <Label htmlFor={`proposta-${campo}`}>{rotulo}</Label>
      <Input
        id={`proposta-${campo}`}
        name={campo}
        value={valores[campo]}
        onChange={(e) => set(campo)(e.target.value)}
        aria-invalid={erros[campo] ? true : undefined}
        aria-describedby={erros[campo] ? `proposta-${campo}-erro` : undefined}
        className="mt-1.5"
        required
        {...extra}
      />
      {erros[campo] && (
        <p id={`proposta-${campo}-erro`} className="mt-1 text-sm text-destructive">
          {erros[campo]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-lg sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        {campoTexto("nome", "Nome", { autoComplete: "name", maxLength: 100 })}
        {campoTexto("empresa", "Empresa", { autoComplete: "organization", maxLength: 120 })}
        {campoTexto("email", "E-mail corporativo", { type: "email", inputMode: "email", autoComplete: "email", maxLength: 255 })}
        {campoTexto("telefone", "Telefone", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "(41) 0000-0000", maxLength: 20 })}
        <div>
          <Label htmlFor="proposta-cidade">Cidade</Label>
          <select
            id="proposta-cidade"
            name="cidade"
            value={valores.cidade}
            onChange={(e) => set("cidade")(e.target.value)}
            aria-invalid={erros.cidade ? true : undefined}
            aria-describedby={erros.cidade ? "proposta-cidade-erro" : undefined}
            required
            className="mt-1.5 flex min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
          >
            <option value="">Selecione</option>
            {CIDADES_ATENDIDAS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {erros.cidade && (
            <p id="proposta-cidade-erro" className="mt-1 text-sm text-destructive">
              {erros.cidade}
            </p>
          )}
        </div>
        {campoTexto("computadores", "Número de computadores", { type: "number", inputMode: "numeric", maxLength: 3 })}
        <div className="sm:col-span-2">
          <Label htmlFor="proposta-plano">Plano de interesse (opcional)</Label>
          <select
            id="proposta-plano"
            name="plano"
            value={plano}
            onChange={(e) => onPlano(e.target.value as PlanoEmpresaId | "")}
            className="mt-1.5 flex min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
          >
            <option value="">Ainda não sei</option>
            {PLANOS_EMPRESA.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} ({p.porte})
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="proposta-mensagem">Mensagem (opcional)</Label>
          <Textarea
            id="proposta-mensagem"
            name="mensagem"
            value={valores.mensagem}
            onChange={(e) => set("mensagem")(e.target.value)}
            maxLength={1500}
            rows={4}
            placeholder="Conte como é a estrutura de TI da empresa hoje."
            aria-invalid={erros.mensagem ? true : undefined}
            className="mt-1.5"
          />
          {erros.mensagem && <p className="mt-1 text-sm text-destructive">{erros.mensagem}</p>}
        </div>
      </div>
      {/* Armadilha para robôs: invisível e fora da ordem de tabulação. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Site
          <input tabIndex={-1} autoComplete="off" name="site" value={valores.site} onChange={(e) => set("site")(e.target.value)} />
        </label>
      </div>
      {estado === "erro" && (
        <p role="alert" className="mt-5 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          Não foi possível enviar o pedido agora. Confira a conexão e tente novamente.
        </p>
      )}
      <Button type="submit" size="lg" disabled={estado === "enviando"} className="mt-6 w-full bg-accent text-accent-foreground hover:bg-accent/90">
        {estado === "enviando" ? "Enviando…" : "Solicitar proposta para minha empresa"}
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Usamos estes dados apenas para responder ao pedido de proposta da sua empresa.
      </p>
    </form>
  );
}

export function EmpresasLanding() {
  const [plano, setPlano] = useState<PlanoEmpresaId | "">("");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#proposta" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2">
        Ir para o formulário de proposta
      </a>

      <header className="bg-primary text-primary-foreground">
        <div className="container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
          <p className="min-w-0 truncate font-heading text-lg font-semibold tracking-tight">
            OTI <span className="font-normal text-accent-on-dark">· O Técnico de Informática</span>
          </p>
          <nav aria-label="Seções desta página" className="flex items-center gap-6 text-sm">
            <a href="#incluso" className="hidden hover:text-accent-on-dark md:inline">O que está incluso</a>
            <a href="#como-funciona" className="hidden hover:text-accent-on-dark md:inline">Como funciona</a>
            <a href="#planos" className="hidden hover:text-accent-on-dark md:inline">Planos</a>
            <a href="#duvidas" className="hidden hover:text-accent-on-dark md:inline">Dúvidas</a>
            <a href="#proposta" className="shrink-0 rounded-md bg-accent px-4 py-2 font-semibold text-accent-foreground hover:bg-accent/90">
              Solicitar proposta
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-primary text-primary-foreground">
          <div className="container grid gap-10 pb-16 pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:pb-24 lg:pt-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-accent-on-dark/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-on-dark">
                Exclusivo para empresas
              </p>
              <h1 className="mt-5 font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Suporte de TI para pequenas empresas em Curitiba e São José dos Pinhais
              </h1>
              <p className="mt-5 max-w-xl text-lg text-primary-foreground/85">
                Plano mensal de suporte para os PCs, notebooks, impressoras e a rede da sua empresa, com atendimento
                remoto e presencial.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#proposta" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-6 font-semibold text-accent-foreground hover:bg-accent/90">
                  Solicitar proposta <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a href="#planos" className="inline-flex min-h-12 items-center rounded-lg border border-primary-foreground/30 px-6 font-semibold hover:bg-primary-foreground/10">
                  Ver planos por porte
                </a>
              </div>
            </div>
            <ul className="grid gap-3 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-6 text-sm sm:grid-cols-2 lg:grid-cols-1">
              {[
                { icon: Monitor, t: "PCs e notebooks da equipe" },
                { icon: Printer, t: "Impressoras do escritório" },
                { icon: Wifi, t: "Rede e Wi-Fi da empresa" },
                { icon: Headset, t: "Atendimento remoto e presencial" },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent-on-dark/15 text-accent-on-dark">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0 text-base">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="incluso" className="scroll-mt-6 py-16 lg:py-20">
          <div className="container">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">O que está incluso</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              O escopo final é ajustado à estrutura da sua empresa na proposta.
            </p>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {INCLUSO.map(({ icon: Icon, titulo, texto }) => (
                <li key={titulo} className="rounded-xl border border-border bg-card p-6 text-card-foreground">
                  <Icon className="h-6 w-6 text-accent" aria-hidden />
                  <h3 className="mt-4 font-heading text-lg font-semibold">{titulo}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-6 bg-secondary py-16 text-secondary-foreground lg:py-20">
          <div className="container">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Como funciona</h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {ETAPAS.map(({ icon: Icon, titulo, texto }, i) => (
                <li key={titulo} className="rounded-xl bg-card p-6 text-card-foreground">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary font-heading font-semibold text-primary-foreground">
                      {i + 1}
                    </span>
                    <Icon className="h-5 w-5 text-accent" aria-hidden />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-semibold">{titulo}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="planos" className="scroll-mt-6 py-16 lg:py-20">
          <div className="container">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Planos por porte da empresa</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              O escopo é definido na proposta, depois do diagnóstico da estrutura da sua empresa.
            </p>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {PLANOS_EMPRESA.map((p) => (
                <li key={p.id} className="flex flex-col rounded-2xl border border-border bg-card p-7 text-card-foreground">
                  <h3 className="font-heading text-xl font-semibold">{p.nome}</h3>
                  <p className="mt-1 text-lg text-accent">{p.porte}</p>
                  <p className="mt-4 font-heading text-2xl font-semibold text-card-foreground">{p.preco}</p>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">
                    Suporte mensal para empresas com {p.porte}.
                  </p>
                  <a
                    href="#proposta"
                    onClick={() => setPlano(p.id)}
                    aria-label={`Solicitar proposta do plano ${p.nome}`}
                    className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    Solicitar proposta
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="duvidas" className="scroll-mt-6 bg-secondary py-16 text-secondary-foreground lg:py-20">
          <div className="container max-w-3xl">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Dúvidas frequentes</h2>
            <div className="mt-8 space-y-3">
              {FAQ.map(({ p, r }) => (
                <details key={p} className="group rounded-xl bg-card p-5 text-card-foreground">
                  <summary className="cursor-pointer list-none font-heading text-base font-semibold marker:hidden">
                    {p}
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground">{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="proposta" className="scroll-mt-6 bg-primary py-16 text-primary-foreground lg:py-20">
          <div className="container grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Solicitar proposta para minha empresa
              </h2>
              <p className="mt-4 text-primary-foreground/85">
                Informe os dados da empresa e o número de computadores. A proposta é montada conforme a sua estrutura.
              </p>
            </div>
            <PropostaForm plano={plano} onPlano={setPlano} />
          </div>
        </section>
      </main>

      <footer className="border-t border-primary-foreground/10 bg-primary py-8 text-primary-foreground">
        <div className="container flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-heading font-semibold">OTI · O Técnico de Informática</p>
          <p className="text-primary-foreground/75">Suporte de TI para empresas em Curitiba e São José dos Pinhais, PR.</p>
        </div>
      </footer>
    </div>
  );
}
