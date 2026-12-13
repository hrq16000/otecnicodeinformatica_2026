import { commercialConfig } from "@/lib/config/commercial";
import { eutBridgeLinks } from "@/lib/config/eutBridgeLinks";
import { PortalEntry } from "@/components/commercial/PortalEntry";
import { createPortalEntry } from "@/components/commercial/portalEntryContext";
import { useEffect } from "react";
import { Link } from "@/lib/router-compat";
import { MapPin, Building2, Home, Truck, MonitorSmartphone, MessageCircle } from "lucide-react";
import { PageSEO } from "@/components/PageSEO";
import { LocalBusinessJsonLd } from "@/components/LocalBusinessJsonLd";
import { FastHeader } from "@/components/FastHeader";
import { Footer } from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LocalFAQSection } from "@/components/LocalFAQSection";
import { CIDADE_LIST, CURITIBA_BAIRROS, MODALIDADES_ATENDIMENTO } from "@/lib/cidadesData";
import { CIDADES_RMC_NOMES } from "@/lib/bairrosSelect";
import { BAIRROS_DIRECTORY_POR_CIDADE, bairroHref } from "@/lib/bairrosDirectory";

import { trackPageView, trackCTAClick } from "@/lib/analytics";
import { BlocosLocal4c } from "@/components/local/BlocosLocal4c";

const PATH = "/areas-atendidas";
const entry = createPortalEntry({
  surface: "hub", route: PATH, ctaLocation: "areas_hero", title: "Áreas atendidas",
  intent: "coverage", coverage: "Curitiba e Região Metropolitana",
  examples: ["Quero confirmar atendimento no meu município", "Preciso saber como funciona o deslocamento"],
});
const TITLE = "Áreas Atendidas em Curitiba e Região | Bairros e Cidades";
const DESCRIPTION =
  "Áreas atendidas em Curitiba e Região Metropolitana: confirme bairro, modalidade, agenda e cobertura própria ou por parceiro conforme o caso.";

const REGIONAIS = [
  {
    nome: "Centro e região central",
    bairros: ["Centro", "Centro Cívico", "Alto da Glória", "Alto da XV", "São Francisco", "Rebouças", "Prado Velho"],
    perfil: "Para escritório ou comércio, informe o horário de menor impacto para avaliar computadores, impressoras e rede.",
  },
  {
    nome: "Sul",
    bairros: ["Água Verde", "Portão", "Fanny", "Novo Mundo", "Capão Raso", "Pinheirinho", "Xaxim", "Sítio Cercado", "Boqueirão", "Hauer", "Uberaba"],
    perfil: "Se o notebook é usado para estudo ou home office, informe sintomas de lentidão, falha de armazenamento ou Wi-Fi.",
  },
  {
    nome: "Oeste e CIC",
    bairros: ["CIC (Cidade Industrial)", "Campo Comprido", "Santa Quitéria", "Fazendinha", "Vila Izabel", "Seminário", "Mossunguê", "Ecoville", "Bigorrilho", "Champagnat"],
    perfil: "Quando vários computadores ou pontos de rede falham, descreva quais equipamentos e setores foram afetados.",
  },
  {
    nome: "Norte",
    bairros: ["Santa Cândida", "Boa Vista", "Bacacheri", "Tingui", "Bairro Alto", "Abranches", "Pilarzinho", "Ahú", "Cabral", "Juvevê", "São Lourenço", "Barreirinha", "Tarumã"],
    perfil: "Para falhas físicas, ruídos ou aquecimento, descreva o equipamento antes de decidir entre visita e bancada.",
  },
  {
    nome: "Leste",
    bairros: ["Cristo Rei", "Jardim Botânico", "Jardim das Américas", "Cajuru", "Capão da Imbuia", "Guabirotuba", "Hugo Lange", "Jardim Social", "Vista Alegre"],
    perfil: "Se há arquivos em risco, informe se existe cópia de segurança e evite gravações adicionais na unidade suspeita.",
  },
  {
    nome: "Santa Felicidade e entorno",
    bairros: ["Santa Felicidade", "Mercês", "São Braz", "Campina do Siqueira", "Lindóia", "Parolin", "Guaíra", "Alto Boqueirão", "Tatuquara", "Umbará"],
    perfil: "A confirmação do endereço e da modalidade ajuda a planejar deslocamento ou coleta quando houver necessidade.",
  },
];

const criteriosModalidade = [
  {
    icon: Home,
    titulo: "Atendimento no endereço",
    desc:
      "Indicado quando o equipamento não pode sair do lugar, quando há vários aparelhos no mesmo local ou quando o problema é de rede, cabeamento e posicionamento de roteador.",
    to: "/atendimento-domicilio",
  },
  {
    icon: MonitorSmartphone,
    titulo: "Suporte remoto",
    desc:
      "Pode atender problemas compatíveis de sistema, configuração, lentidão por software, e-mail e programas sem deslocamento, conforme condições técnicas e agenda.",
    to: "/atendimento-remoto",
  },
  {
    icon: Truck,
    titulo: "Coleta para bancada",
    desc:
      "Pode ser indicada quando o reparo exige ferramentas de bancada, como em determinadas falhas de placa, tela ou conector. A triagem confirma retirada, avaliação e devolução.",
    to: "/coleta-e-entrega",
  },
];

const faqs = [
  {
    question: "Meu bairro não aparece na lista. Vocês atendem mesmo assim?",
    answer:
      "A lista não garante cobertura. Informe a localidade e o problema na triagem para confirmar a modalidade, a agenda e o deslocamento.",
  },
  {
    question: "Vocês têm loja física em cada bairro atendido?",
    answer:
      "A página identifica áreas de cobertura, não endereços de estabelecimentos. Conforme o problema, o atendimento pode ser no seu endereço, remoto ou mediante coleta agendada para bancada.",
  },
  {
    question: "O valor muda conforme o bairro ou a cidade?",
    answer:
      "As condições dependem da modalidade, do horário, da urgência, da complexidade e do deslocamento. Consulte os valores iniciais e as regras na página de preços e políticas; a proposta é confirmada antes de qualquer serviço.",
  },
  {
    question: "Como vocês decidem entre visita, remoto e coleta?",
    answer:
      "Pelo sintoma. Problema de sistema, configuração e lentidão por software costuma ser resolvido remotamente. Rede, Wi-Fi e vários equipamentos no mesmo local pedem visita. Reparo de placa, tela, TV e monitor exige bancada, e nesse caso o equipamento é coletado.",
  },
  {
    question: "Atendem empresas fora de Curitiba?",
    answer:
      "A operação própria atende Curitiba e Região Metropolitana conforme agenda e deslocamento. Fora dessa área, consulte suporte remoto compatível ou possível encaminhamento a parceiros nacionais; a disponibilidade e as condições são confirmadas caso a caso.",
  },
  {
    question: "Existe garantia igual em toda a área atendida?",
    answer:
      "No atendimento direto, a garantia da mão de obra segue o serviço executado e a condição registrada no orçamento aprovado. Peças seguem a garantia do fornecedor ou fabricante. Em caso de encaminhamento, confirme as condições com o profissional antes do aceite.",
  },
];

const cidadesComPagina = CIDADE_LIST.filter((c) => c.slug !== "curitiba");
const cidadesComPaginaNomes = new Set(cidadesComPagina.map((c) => c.cidade));
const cidadesSemPagina = CIDADES_RMC_NOMES.filter((c) => !cidadesComPaginaNomes.has(c));

const AreasAtendidas = () => {
  useEffect(() => {
    trackPageView(PATH, "Áreas atendidas");
  }, []);

  const abrirFunil = (location: string, message?: string) => {
    trackCTAClick("whatsapp", location);
    window.dispatchEvent(new CustomEvent("wa-funnel:open", { detail: { location, message } }));
  };

  const abrirFunilLocal = (escopo: "bairro" | "cidade", nome: string) =>
    abrirFunil(
      `areas_${escopo}_${nome.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
      `Olá! Quero consultar a cobertura anunciada para ${nome} (${escopo === "bairro" ? "Curitiba" : "região metropolitana de Curitiba"}). Confirmarei o local do atendimento na triagem; pode verificar agenda e modalidade?`,
    );


  return (
    <div className="min-h-screen bg-background">
      <PageSEO
        title={TITLE}
        description={DESCRIPTION}
        path={PATH}
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Áreas atendidas", path: PATH },
        ]}
      />
      <LocalBusinessJsonLd
        path={PATH}
        description={DESCRIPTION}
        services={[
          { name: "Manutenção de notebook", url: "/servicos/manutencao-de-notebook" },
          { name: "Manutenção de computador", url: "/servicos/manutencao-de-computador" },
          { name: "Formatação e remoção de vírus", url: "/servicos/formatacao" },
          { name: "Redes e Wi-Fi", url: "/servicos/redes-e-wifi" },
          { name: "Conserto de monitor", url: "/servicos/conserto-monitor" },
          { name: "Conserto de placa", url: "/servicos/conserto-placa" },
          { name: "Suporte de TI para empresas", url: "/empresa-de-ti-curitiba" },
        ]}
      />

      <FastHeader />
      <main className="pt-[var(--site-header-height)]">
        <Breadcrumbs items={[{ label: "Áreas atendidas" }]} />

        <section className="border-b border-border/60 bg-secondary/40">
          <div className="container mx-auto py-12 md:py-16">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-sm font-semibold text-accent">
                <MapPin className="h-4 w-4" />
                Cobertura de atendimento
              </span>
              <h1 className="mt-5 text-3xl font-heading font-bold leading-tight text-foreground md:text-5xl">
                Áreas atendidas em <span className="text-accent">Curitiba e região</span>
              </h1>
              <p className="mt-5 text-lg text-muted-foreground">
                Esta página reúne os bairros de Curitiba e as cidades da Região Metropolitana dentro da
                área consultada pela operação própria. A triagem confirma agenda, modalidade e deslocamento
                caso a caso. Fora dessa área, pode haver suporte remoto compatível ou encaminhamento a
                parceiros, sujeito à disponibilidade e às condições confirmadas antes do serviço.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                No horário normal ({commercialConfig.attendanceRates.normal.windowLabel}), o atendimento remoto ou presencial parte de {commercialConfig.attendanceRates.normal.priceLabel} por até {commercialConfig.attendanceRates.normal.unitMinutes} minutos, conforme as condições de cada modalidade. Outras faixas, urgência e deslocamento alteram a proposta; consulte as regras antes de autorizar.
              </p>
              <PortalEntry entry={entry} />
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => abrirFunil("areas_hero")}
                  data-cta-location="areas_hero"
                  data-wa-funnel="required"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-accent px-7 text-base font-bold text-accent-foreground shadow-[0_14px_34px_-10px_hsl(var(--accent)/0.6)] motion-surface hover:shadow-[0_18px_40px_-12px_hsl(var(--accent)/0.55)]"
                >
                  <MessageCircle className="h-5 w-5" />
                  Confirmar atendimento no meu endereço
                </button>
                <Link
                  to="/como-funciona"
                  className="inline-flex min-h-14 items-center justify-center rounded-lg border border-border px-6 text-base font-semibold text-foreground transition-colors hover:bg-secondary/60"
                >
                  Ver como funciona o atendimento
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 md:py-16">
          <div className="container mx-auto">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Mapa de cobertura por região de Curitiba
            </h2>
            <p className="mt-3 max-w-3xl text-muted-foreground">
              Em vez de um mapa decorativo, o quadro abaixo mostra como a agenda é organizada: por região,
              com o perfil de chamado mais comum em cada uma. É isso que define se o caso vai para visita,
              remoto ou coleta.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {REGIONAIS.map((r) => (
                <article key={r.nome} className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="text-lg font-heading font-bold text-foreground">{r.nome}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{r.perfil}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {r.bairros.map((b) => {
                      const comPagina = CURITIBA_BAIRROS.find((x) => x.label === b);
                      return (
                        <li key={b}>
                          {comPagina ? (
                            <Link
                              to={comPagina.to}
                              className="inline-flex rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-sm font-semibold text-accent"
                            >
                              {b}
                            </Link>
                          ) : (
                            <span className="inline-flex rounded-full border border-border px-3 py-1 text-sm text-muted-foreground">
                              {b}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    onClick={() => abrirFunilLocal("bairro", r.nome)}
                    data-cta-location={`areas_regiao_${r.nome}`}
                    data-wa-funnel="required"
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent/20"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Falar sobre atendimento nesta região
                  </button>
                </article>

              ))}
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Bairros destacados possuem página local própria com detalhes de operação. Os demais são
              atendidos normalmente, apenas não têm página dedicada.
            </p>

            <div className="mt-10 rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-heading font-bold text-foreground">
                Todas as páginas locais por bairro
              </h3>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                Cada página abaixo descreve como o atendimento funciona naquele bairro: acesso, logística,
                modalidade mais indicada e os chamados mais comuns. Não há loja física em nenhum deles.
              </p>
              {BAIRROS_DIRECTORY_POR_CIDADE.map((grupo) => (
                <div key={grupo.cidade} className="mt-5">
                  <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    {grupo.cidade}
                  </h4>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {grupo.itens.map((b) => (
                      <li key={b.slug}>
                        <Link
                          to={bairroHref(b.slug)}
                          className="inline-flex min-h-9 items-center rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-sm font-semibold text-accent transition-colors hover:bg-accent/20"
                        >
                          {b.nome}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>


        <section className="border-t border-border/60 bg-secondary/30 py-12 md:py-16">
          <div className="container mx-auto">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Cidades da região metropolitana
            </h2>
            <p className="mt-3 max-w-3xl text-muted-foreground">
              Fora de Curitiba, o atendimento segue a mesma regra: triagem primeiro, modalidade definida pelo
              sintoma e valor aprovado antes da execução.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {cidadesComPagina.map((c) => (
                <article key={c.slug} className="rounded-2xl border border-border bg-card p-6">
                  <Building2 className="h-5 w-5 text-accent" aria-hidden="true" />
                  <h3 className="mt-3 text-lg font-heading font-bold text-foreground">{c.cidade}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{c.subtitulo}</p>
                  <Link
                    to={`/tecnico-informatica-${c.slug}`}
                    className="mt-4 inline-flex text-sm font-semibold text-accent underline underline-offset-4"
                  >
                    Ver atendimento em {c.cidade}
                  </Link>
                  <button
                    type="button"
                    onClick={() => abrirFunilLocal("cidade", c.cidade)}
                    data-cta-location={`areas_cidade_${c.slug}`}
                    data-wa-funnel="required"
                    className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent/20"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Confirmar agenda em {c.cidade}
                  </button>
                </article>

              ))}
            </div>
            {cidadesSemPagina.length > 0 && (
              <p className="mt-6 max-w-3xl text-muted-foreground">
                Também atendemos, mediante confirmação de agenda e deslocamento:{" "}
                <strong className="text-foreground">{cidadesSemPagina.join(", ")}</strong>. Nessas cidades o
                suporte remoto depende da compatibilidade do problema e da agenda; a visita é confirmada conforme deslocamento e rota.
              </p>
            )}
            <p className="mt-4 text-sm text-muted-foreground">
              Em Curitiba, a página-mãe do atendimento é{" "}
              <Link to="/tecnico-informatica-curitiba" className="text-accent underline underline-offset-4">
                técnico de informática em Curitiba
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="border-t border-border/60 py-12 md:py-16">
          <div className="container mx-auto">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Qual modalidade se aplica ao seu caso
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {criteriosModalidade.map((m) => (
                <article key={m.titulo} className="rounded-2xl border border-border bg-card p-6">
                  <m.icon className="h-6 w-6 text-accent" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-heading font-bold text-foreground">{m.titulo}</h3>
                  <p className="mt-2 text-muted-foreground">{m.desc}</p>
                  <Link
                    to={m.to}
                    className="mt-4 inline-flex text-sm font-semibold text-accent underline underline-offset-4"
                  >
                    Detalhes da modalidade
                  </Link>
                </article>
              ))}
            </div>
            <ul className="mt-8 grid gap-3 md:grid-cols-2">
              {MODALIDADES_ATENDIMENTO.map((m) => (
                <li key={m.to} className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
                  <Link to={m.to} className="font-semibold text-foreground underline underline-offset-4">
                    {m.label}
                  </Link>
                  <span className="mt-1 block">{m.desc}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <LocalFAQSection title="Perguntas frequentes sobre a área atendida" faqs={faqs} />

        <section className="border-t border-border/60 bg-secondary/40 py-12 md:py-16">
          <div className="container mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-heading font-bold text-foreground md:text-3xl">
              Confirme a cobertura do seu endereço
            </h2>
            <p className="mt-4 text-muted-foreground">
              Diga o bairro ou a cidade e descreva o problema. A triagem informa a modalidade indicada e confirma a agenda quando disponível. Se não houver atendimento compatível confirmado, você pode{" "}
              <a href={eutBridgeLinks.tecnicos} className="font-medium text-foreground underline underline-offset-4 hover:text-accent">
                buscar prestadores independentes no Encontre um Técnico
              </a>
              , outro portal. Essa consulta não confirma disponibilidade nem agenda.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => abrirFunil("areas_final")}
                data-cta-location="areas_final"
                data-wa-funnel="required"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-accent px-7 text-base font-bold text-accent-foreground motion-surface hover:shadow-[0_18px_40px_-12px_hsl(var(--accent)/0.55)]"
              >
                <MessageCircle className="h-5 w-5" />
                Falar com o técnico
              </button>
              <Link
                to="/precos-e-politicas"
                className="inline-flex min-h-14 items-center justify-center rounded-lg border border-border px-6 text-base font-semibold text-foreground transition-colors hover:bg-secondary/60"
              >
                Ver preços e políticas
              </Link>
            </div>
            <nav aria-label="Serviços atendidos na região" className="mt-10 text-sm">
              <h3 className="font-heading text-base font-bold text-foreground">Serviços atendidos nessas áreas</h3>
              <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2">
                {[
                  { to: "/servicos", label: "Todos os serviços" },
                  { to: "/servicos/manutencao-de-notebook", label: "Manutenção de notebook" },
                  { to: "/servicos/formatacao", label: "Formatação de computador" },
                  { to: "/servicos/redes-e-wifi", label: "Redes e Wi-Fi" },
                  { to: "/servicos/conserto-monitor", label: "Conserto de monitor" },
                  { to: "/servicos/conserto-placa", label: "Conserto de placa" },
                  { to: "/empresa-de-ti-curitiba", label: "Suporte de TI para empresas" },
                ].map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="font-medium text-foreground underline underline-offset-4 hover:text-accent">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>
        <BlocosLocal4c path="/areas-atendidas" />
      </main>
      <Footer />
    </div>
  );
};

export default AreasAtendidas;