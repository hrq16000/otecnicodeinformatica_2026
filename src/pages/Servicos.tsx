import { ConversationalEntry } from "@/components/ConversationalEntry";
import { portalComposerProps } from "@/components/commercial/portalComposerProps";
import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import {
  Monitor,
  Laptop,
  Cpu,
  HardDrive,
  ShieldCheck,
  Database,
  Wifi,
  Wrench,
  Building2,
  Tv,
  CircuitBoard,
  ArrowRight,
} from "lucide-react";
import { PageSEO } from "@/components/PageSEO";
import { LocalBusinessJsonLd } from "@/components/LocalBusinessJsonLd";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InterlinkingBlock } from "@/components/InterlinkingBlock";
import { WaterCoolerTecnico } from "@/components/editorial/WaterCoolerTecnico";
import Breadcrumbs from "@/components/Breadcrumbs";
import { ExperienciaBadge } from "@/components/social-proof/ExperienciaBadge";
import { GarantiaNotaFiscalPagamento } from "@/components/comercial/GarantiaNotaFiscalPagamento";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";
import { absoluteUrl } from "@/lib/siteConfig";
import { createPortalEntry, portalCta } from "@/components/commercial/portalEntryContext";
import { trackPageView, trackCTAClick } from "@/lib/analytics";
import { SERVICOS_CORE } from "@/lib/servicosCore";
import { ECOSSISTEMAS } from "@/lib/encontreSolucao";
import "@/components/contextual-navigation-motion.css";
import { createCatalogModel, matchesCatalogFaq } from "@/features/service-catalog/js/catalog-renderer.js";
import { buildCatalogFaqSchema } from "@/features/service-catalog/js/schema-ldjson.js";
import { commercialConfig } from "@/lib/config/commercial";
import { MODALIDADES, type ModalidadeAtendimento } from "@/lib/precosConfig";
import { matchesCatalogServiceSearch } from "@/features/service-catalog/service-search";
import { HOME_PHOTOGRAPHY } from "@/components/home/homePhotography";
import { foto } from "@/lib/fotosLicenciadas";
import { imagensParaServico } from "@/lib/servicoImagens";
import { IMAGES } from "@/lib/images";
import { creditFor } from "@/lib/imageCredits";
import "@/features/service-catalog/css/catalog-faq.css";
import "@/features/motion-f3/commercial-editorial.css";

// Orientação técnica reaproveitada de 1a47ef38, sem uma segunda tabela comercial.
const MODALITY_GUIDES: Record<ModalidadeAtendimento["id"], { href: string; label: string; condition: string }> = {
  "suporte-remoto": {
    href: "/atendimento-remoto",
    label: "Entender suporte remoto",
    condition: "O equipamento precisa iniciar o sistema e manter conexão estável. Não substitui testes físicos.",
  },
  "visita-2h": {
    href: "/atendimento-domicilio",
    label: "Entender visita técnica",
    condition: "A necessidade deve permitir execução no endereço. A triagem confirma o escopo e o deslocamento.",
  },
  "coleta-diagnostico": {
    href: "/coleta-e-entrega",
    label: "Entender coleta e bancada",
    condition: "Indicada quando é necessária desmontagem, ferramenta específica ou análise física em bancada.",
  },
};

const EXISTING_FAQS = [
  {
    question: "Como começa o atendimento e em quanto tempo tenho retorno?",
    answer:
      "O atendimento começa por uma triagem no WhatsApp: você descreve o equipamento e o sintoma e recebe a orientação do próximo passo, que pode ser acesso remoto, visita ou coleta. O retorno depende da disponibilidade de agenda do dia, e informamos a janela real em vez de prometer prazo fixo.",
  },
  {
    question: "Vocês informam o valor antes de executar o serviço?",
    answer:
      "Sim. Nenhum serviço é executado sem aprovação: o escopo e o valor são apresentados antes da execução. Peças e componentes são cobrados à parte da mão de obra e também dependem da sua autorização expressa.",
  },
  {
    question: "Qual serviço escolher se eu não sei qual é o problema?",
    answer:
      "Não precisa saber. Descreva o sintoma na triagem e nós indicamos o caminho. Se preferir ler antes, as páginas de sintoma explicam os cenários mais comuns de notebook que não liga e de computador lento.",
  },
  {
    question: "O serviço pode ser feito remotamente ou precisa ser presencial?",
    answer:
      "Depende da causa. Problemas de sistema, configuração, lentidão por software e suporte a home office costumam ser resolvidos por acesso remoto. Falhas de hardware, tela, energia e reparo de placa exigem atendimento presencial ou coleta para bancada.",
  },
  {
    question: "Atendem empresas e não apenas usuários domésticos?",
    answer:
      "Sim. Além dos serviços para uso doméstico, atendemos empresas com suporte técnico, manutenção preventiva, redes e Wi-Fi corporativo e rotinas de backup, de forma pontual ou recorrente.",
  },
  {
    question: "Existe garantia do serviço executado?",
    answer:
      "Sim. A garantia é registrada no orçamento aprovado, para a mão de obra do serviço executado. Peças seguem a garantia do fornecedor ou fabricante. Nota fiscal de serviço é emitida mediante solicitação.",
  },
];


// Preserve published questions, enrich overlapping topics and keep one FAQ owner.
type CatalogFaq = ReturnType<typeof createCatalogModel>["faq"][number];
const CATALOG = createCatalogModel();
const catalogFaq = (id: string) => {
  const item = CATALOG.faq.find((faq) => faq.id === id);
  if (!item) throw new Error("Pergunta ausente no catálogo");
  return item;
};
const FAQS: CatalogFaq[] = [
  ...EXISTING_FAQS.map((faq, index) => {
    const overlap = [null, null, "diagnostico", "regiao-modalidade", "empresas", "prazos-garantia"][index];
    const item = overlap ? catalogFaq(overlap) : null;
    const additional = index === 5
      ? commercialConfig.policies.prazos + " " + commercialConfig.policies.pagamentos
      : item?.answer ?? "";
    return { id: "hub-" + (index + 1), question: faq.question,
      answer: [faq.answer, additional].filter(Boolean).join(" "), keywords: item?.keywords ?? [] };
  }),
  ...["valor-atendimento", "backup-formatacao", "upgrade-lentidao", "temperatura", "wifi", "ransomware"].map(catalogFaq),
];
const CATEGORIES = [...CATALOG.categories, { id: "correlatos", label: "Eletrônicos e reparos correlatos" }];
const SERVICE_DETAILS = new Map(CATALOG.services.map((item) => [item.path, item]));
const OTHER_CATEGORIES: Record<string, string> = {
  "manutencao-de-computador": "hardware", "montagem-de-pc": "hardware", "pc-gamer": "hardware",
  "recuperacao-de-dados": "sistema-dados", "conserto-tv": "correlatos", "conserto-placa": "correlatos",
  "conserto-monitor": "correlatos", "conserto-impressora-3d": "correlatos",
};
const categoryFor = (slug: string) => SERVICE_DETAILS.get("/servicos/" + slug)?.category ?? OTHER_CATEGORIES[slug];

// Prefer verified local photography. Keep the existing registry only for
// specialties without a suitable approved local photograph.
type CatalogPhotoAsset = {
  src: string; alt: string; width: number; height: number;
  author: string; source: string; license: string; licenseUrl: string;
};
const CURATED_PHOTOS: Record<string, CatalogPhotoAsset> = {
  formatacao: HOME_PHOTOGRAPHY.sistemas,
  "manutencao-de-notebook": HOME_PHOTOGRAPHY.diagnostico,
  "montagem-de-pc": HOME_PHOTOGRAPHY.montagem,
  "upgrade-ssd-ram": HOME_PHOTOGRAPHY.upgrade,
  "recuperacao-de-dados": HOME_PHOTOGRAPHY.dados,
  "suporte-tecnico-empresarial": HOME_PHOTOGRAPHY.redes,
  "conserto-monitor": {
    src: "/blog/monitor-sem-sinal-o-que-verificar-768.webp",
    alt: "Conector HDMI de um cabo de vídeo em primeiro plano",
    width: 768, height: 403,
    author: "Kannan shanmugam, shanmugam studio, Kollam",
    source: "https://commons.wikimedia.org/wiki/File:HDMI_Cable.JPG",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
};
const LOCAL_PHOTOS: Record<string, { slug: string; width: number; height: number }> = {
  "redes-e-wifi": { slug: "roteador-wifi", width: 1024, height: 683 },
  "conserto-placa": { slug: "placa-eletronica", width: 1024, height: 413 },
};

const EQUIPMENTS: Record<string, readonly string[]> = {
  formatacao: ["computador", "notebook"],
  "manutencao-de-notebook": ["notebook"],
  "manutencao-de-computador": ["computador"],
  "montagem-de-pc": ["computador", "gamer"],
  "pc-gamer": ["computador", "gamer"],
  "upgrade-ssd-ram": ["computador", "notebook", "gamer"],
  "remocao-de-virus": ["computador", "notebook"],
  "recuperacao-de-dados": ["computador", "notebook", "armazenamento"],
  "redes-e-wifi": ["rede"],
  "suporte-tecnico-empresarial": ["empresa", "computador", "notebook", "rede"],
  "conserto-tv": ["tv-monitor"],
  "conserto-placa": ["computador", "notebook", "tv-monitor", "eletronicos"],
  "conserto-monitor": ["tv-monitor"],
  "conserto-impressora-3d": ["3d", "eletronicos"],
};
const EQUIPMENT_FILTERS = [
  ["computador", "Computador / desktop"], ["notebook", "Notebook"],
  ["gamer", "PC gamer"], ["armazenamento", "HD, SSD e dados"],
  ["rede", "Roteador e rede"], ["empresa", "Infraestrutura empresarial"],
  ["tv-monitor", "TV e monitor"], ["3d", "Impressora 3D"], ["eletronicos", "Eletrônicos"],
] as const;

function CatalogPhoto({ slug }: { slug: string }) {
  const curated = CURATED_PHOTOS[slug];
  const local = LOCAL_PHOTOS[slug];
  const licensed = local ? foto(local.slug) : undefined;
  const remoteKey = imagensParaServico(slug)?.primary;
  const src = curated?.src ?? licensed?.src ?? (remoteKey ? IMAGES[remoteKey] : undefined);
  if (!src) return null;
  const credit = curated
    ? { creditText: "Foto: " + curated.author, license: curated.license, licenseUrl: curated.licenseUrl, sourceUrl: curated.source }
    : licensed
      ? { creditText: "Foto: " + licensed.autor, license: licensed.licenca, licenseUrl: licensed.licencaUrl, sourceUrl: licensed.origem }
      : { ...creditFor(src), sourceUrl: src };
  const alt = curated?.alt ?? licensed?.alt ?? "";
  return (
    <figure className="f3-catalog-photo m-0 min-w-0 border-b border-border">
      <div className="aspect-video overflow-hidden bg-secondary">
        <img src={src} alt={alt} role={alt ? undefined : "presentation"}
          width={curated?.width ?? local?.width ?? 600} height={curated?.height ?? local?.height ?? 400}
          loading="lazy" decoding="async" fetchPriority="low"
          className="block h-full w-full object-cover" />
      </div>
      <figcaption className="px-4 py-2.5 text-xs leading-relaxed text-muted-foreground">
        Imagem ilustrativa (enquadramento adaptado) · <a href={credit.sourceUrl} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{credit.creditText}</a>
        {" · "}<a href={credit.licenseUrl} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{credit.license}</a>
      </figcaption>
    </figure>
  );
}

const CTA_BASE =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-[hsl(var(--accent))] px-7 text-base font-bold text-accent-foreground shadow-[0_14px_34px_-10px_hsl(var(--accent)/0.6)] motion-surface hover:shadow-[0_18px_40px_-12px_hsl(var(--accent)/0.55)]";

const CARDS = [
  { slug: "formatacao", icon: Monitor, blurb: "Windows lento ou corrompido? Formatação com backup e sistema pronto para o uso." },
  { slug: "manutencao-de-notebook", icon: Laptop, blurb: "Aquecimento, tela, teclado, bateria e lentidão — com diagnóstico antes de informar o valor." },
  { slug: "manutencao-de-computador", icon: Cpu, blurb: "Desktop travando ou sem vídeo? Fonte, memória, armazenamento e placa-mãe avaliados." },
  { slug: "montagem-de-pc", icon: Wrench, blurb: "Peças novas ou já compradas: compatibilidade verificada, montagem e testes antes da entrega." },
  { slug: "pc-gamer", icon: Cpu, blurb: "Queda de FPS, superaquecimento ou desligamento em jogo: medimos antes de indicar peça." },
  { slug: "upgrade-ssd-ram", icon: HardDrive, blurb: "Ganho real de desempenho com SSD e memória, respeitando a compatibilidade." },
  { slug: "remocao-de-virus", icon: ShieldCheck, blurb: "Pop-ups, lentidão e navegador sequestrado, com atenção aos seus dados." },
  { slug: "recuperacao-de-dados", icon: Database, blurb: "HD, SSD e pendrive: avaliação primeiro. Recuperação não é garantida." },
  { slug: "redes-e-wifi", icon: Wifi, blurb: "Wi-Fi caindo ou sinal fraco em casa e na empresa? Cobertura e estabilidade." },
  { slug: "suporte-tecnico-empresarial", icon: Building2, blurb: "Estações, rede, impressoras e backups, pontual ou recorrente sob consulta." },
  { slug: "conserto-tv", icon: Tv, blurb: "TV LED, LCD e Smart TV: avaliação em bancada com coleta e entrega, sem visita." },
  { slug: "conserto-placa", icon: CircuitBoard, blurb: "Placa de notebook, PC e TV reparada em nível de componente quando é viável." },
  { slug: "conserto-monitor", icon: Monitor, blurb: "Monitor sem imagem, piscando ou que não liga: fonte, backlight e placa em bancada." },
  { slug: "conserto-impressora-3d", icon: Wrench, blurb: "FDM e resina: extrusão, eixos, placa e calibração, com impressão de teste antes da devolução." },
] as const;


const TITLE = "Serviços de Informática em Curitiba | PC e Notebook";
const DESCRIPTION =
  "Conheça os serviços de formatação, manutenção de computadores e notebooks, SSD, vírus, recuperação de dados, Wi-Fi e suporte empresarial.";

function ServiceFaq({ hydrated, query, setQuery, filteredQuery, count, accordion }: {
  hydrated: boolean; query: string; setQuery: (value: string) => void; filteredQuery: string;
  count: number; accordion: "single" | "multiple";
}) {
  return (
    <div data-oti-catalog data-accordion={accordion} className="oti-catalog--integrated">
      <div className="oti-catalog__controls" data-catalog-pending={!hydrated ? "" : undefined} aria-hidden={!hydrated || undefined}>
        <label htmlFor="servicos-faq-busca">Buscar nas perguntas frequentes</label>
        <input id="servicos-faq-busca" disabled={!hydrated} type="search" autoComplete="off" maxLength={160}
          placeholder="Ex.: backup, garantia ou Wi-Fi" aria-controls="servicos-faq-lista"
          value={query} onChange={(event) => setQuery(event.target.value)} />
        <p role="status" className="oti-catalog__results">{count ? count + (count === 1 ? " pergunta encontrada." : " perguntas encontradas.") : "Nenhuma pergunta encontrada. Tente outro termo."}</p>
      </div>
      <div className="oti-catalog__questions" id="servicos-faq-lista">
        {FAQS.map((faq) => (
          <details key={faq.id} data-faq-id={faq.id} className="oti-catalog__question"
            name={accordion === "single" ? "servicos-faq" : undefined} hidden={!matchesCatalogFaq(faq, filteredQuery)}>
            <summary><span data-faq-question>{faq.question}</span></summary>
            <p data-faq-answer>{faq.answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

const Servicos = () => {
  useEffect(() => {
    trackPageView("/servicos", "Serviços");
  }, []);

  const [hydrated, setHydrated] = useState(false);
  const [category, setCategory] = useState("");
  const [equipment, setEquipment] = useState("");
  const [serviceQuery, setServiceQuery] = useState("");
  const [faqInput, setFaqInput] = useState("");
  const [faqQuery, setFaqQuery] = useState("");
  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    const timer = setTimeout(() => setFaqQuery(faqInput), 180);
    return () => clearTimeout(timer);
  }, [faqInput]);
  const matchesService = (slug: string) => {
    if (category && categoryFor(slug) !== category) return false;
    if (equipment && !EQUIPMENTS[slug]?.includes(equipment)) return false;
    const card = CARDS.find((item) => item.slug === slug);
    const detail = SERVICE_DETAILS.get("/servicos/" + slug);
    const equipmentLabels = EQUIPMENT_FILTERS.filter(([id]) => EQUIPMENTS[slug]?.includes(id)).map(([, label]) => label);
    return matchesCatalogServiceSearch(serviceQuery, [
      slug, SERVICOS_CORE[slug]?.serviceName ?? "", card?.blurb ?? "",
      detail?.name ?? "", detail?.description ?? "", ...(detail?.tags ?? []), ...equipmentLabels,
    ]);
  };
  const serviceCount = CARDS.filter((card) => matchesService(card.slug)).length;
  const faqCount = FAQS.filter((item) => matchesCatalogFaq(item, faqQuery)).length;
  const heroEntry = createPortalEntry({
    surface: "services", route: "/servicos", ctaLocation: "servicos_hub_hero",
    title: "Serviços de informática em Curitiba e região", intent: "triage",
    coverage: "Curitiba e região",
  });
  const handleCta = () => trackCTAClick("whatsapp", "servicos-hub");

  useJsonLdSlot(
    SCHEMA_SLOTS.faq,
    buildCatalogFaqSchema(FAQS, { canonicalUrl: absoluteUrl("/servicos") }),
    SLOT_PRIORITY.page,
  );



  return (
    <div className="min-h-screen bg-background">
      <PageSEO
        title={TITLE}
        description={DESCRIPTION}
        path="/servicos"
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Serviços", path: "/servicos" },
        ]}
      />
      <LocalBusinessJsonLd
        path="/servicos"
        description={DESCRIPTION}
        services={CARDS.map((c) => ({ name: c.slug.replace(/-/g, " "), url: `/servicos/${c.slug}` }))}
      />
      <Header />
      <Breadcrumbs items={[{ label: "Serviços" }]} />
      <main id="conteudo" className="f3-servicos">

      {/* Hero — identidade "centro técnico local premium" */}
      <section className="relative overflow-hidden bg-[hsl(var(--hero-bg))] text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--hero-bg))] via-[hsl(205_55%_16%)] to-[hsl(var(--hero-bg-end))]" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--accent)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--accent)) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          aria-hidden="true"
        />
        <div className="container relative z-10 mx-auto py-14 md:py-20">
          <div data-ai-entry-slot="services" className="min-w-0 max-w-3xl">
            <ExperienciaBadge tone="hero" suffix="Serviços em Curitiba" />

            <h1 className="mt-5 font-heading text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl md:text-5xl">
              Serviços de informática em Curitiba
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">
              Assistência técnica focada em computadores, notebooks, redes e empresas. O atendimento
              começa pela triagem: você descreve o problema, recebe orientação e o
              valor é aprovado antes de qualquer serviço.
            </p>
            <div className="mt-5 min-w-0 max-w-3xl text-left">
              <ConversationalEntry key={heroEntry.route} {...portalComposerProps(heroEntry)} />
            </div>
            <div className="mt-7">
              <a
                {...portalCta(heroEntry)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCta}
                className={CTA_BASE}
              >
                Iniciar triagem de atendimento
              </a>
            </div>
            <p className="mt-5 text-sm text-white/70">
              Atendimento remoto e presencial a partir de {commercialConfig.attendanceRates.normal.priceLabel} por até {commercialConfig.attendanceRates.normal.unitMinutes} minutos, no horário normal ({commercialConfig.attendanceRates.normal.windowLabel}).
            </p>
            <p className="mt-2 text-sm text-white/85">
              Remoto: cobrança de entrada somente se o problema compatível for resolvido no limite. Presencial: remunera o tempo técnico. <Link to="/precos-e-politicas" className="font-semibold underline underline-offset-2">Condições, deslocamento e horários excepcionais</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* Catálogo: famílias, equipamento e categoria, com conteúdo SSR. */}
      <section className="py-14 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-3">
            Serviços essenciais
          </h2>
          <p className="mb-8 max-w-2xl text-muted-foreground">
            Encontre o serviço adequado para seu computador, notebook, rede ou empresa. Cada página
            explica os sintomas atendidos, o processo e o que pode influenciar o valor do atendimento.
          </p>
          <p className="mb-8 max-w-2xl text-muted-foreground">
            Está fora de Curitiba e RMC? Consulte a{" "}
            <Link to="/oferta-suporte-brasil" className="font-medium text-accent hover:underline">
              oferta nacional de visita técnica
            </Link>
            , com disponibilidade de profissional e deslocamento confirmados por região.
          </p>
          <p className="mb-8 max-w-2xl text-muted-foreground">
            Procurando pelo sintoma?{" "}
            <Link to="/problemas/notebook-nao-liga" className="font-medium text-[hsl(var(--accent))] hover:underline">
              Notebook não liga: sinais, causas possíveis e diagnóstico
            </Link>{" "}
            ou{" "}
            <Link to="/problemas/computador-lento" className="font-medium text-[hsl(var(--accent))] hover:underline">
              Computador lento: causas e o que realmente resolve
            </Link>
            .
          </p>
          <p className="mb-8 max-w-2xl text-muted-foreground">
            Quer entender o problema antes de escolher o serviço? O{" "}
            <Link
              to="/guia-tecnico-informatica"
              className="font-medium text-[hsl(var(--accent))] hover:underline"
            >
              guia técnico de manutenção de PC e notebook
            </Link>{" "}
            reúne as famílias de falha, o checklist prévio e o que realmente melhora o desempenho.
            Para atendimento local, veja{" "}
            <Link
              to="/tecnico-informatica-curitiba"
              className="font-medium text-[hsl(var(--accent))] hover:underline"
            >
              técnico de informática em Curitiba
            </Link>
            .
          </p>
          <div data-oti-catalog className="oti-catalog--integrated">
            <div className="oti-catalog__controls" data-catalog-pending={!hydrated ? "" : undefined} aria-hidden={!hydrated || undefined}>
              <label htmlFor="servicos-busca">Buscar serviços</label>
              <input id="servicos-busca" disabled={!hydrated} type="search" aria-controls="servicos-lista" autoComplete="off" maxLength={160}
                value={serviceQuery} onChange={(event) => setServiceQuery(event.target.value)} />
              <label htmlFor="servicos-categoria">Filtrar por categoria</label>
              <select id="servicos-categoria" disabled={!hydrated} aria-controls="servicos-lista" value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">Todas as categorias</option>
                {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
              <label htmlFor="servicos-equipamento">Filtrar por equipamento</label>
              <select id="servicos-equipamento" disabled={!hydrated} aria-controls="servicos-lista" value={equipment} onChange={(event) => setEquipment(event.target.value)}>
                <option value="">Todos os equipamentos</option>
                {EQUIPMENT_FILTERS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
              <p role="status" className="oti-catalog__results">{serviceCount} {serviceCount === 1 ? "serviço" : "serviços"}.</p>
              {(category || equipment || serviceQuery) && <button type="button" className="min-h-11 self-start rounded-md border border-border px-4 text-sm font-semibold text-foreground focus-visible:ring-2 focus-visible:ring-accent" onClick={() => { setCategory(""); setEquipment(""); setServiceQuery(""); }}>Limpar filtros</button>}
            </div>
          </div>
          {/* Ecossistemas: informática domina; correlatos fecham em peso secundário. */}
          <div className="space-y-12" id="servicos-lista">
            {serviceCount === 0 && <p className="rounded-lg border border-border p-5 text-muted-foreground">Nenhum serviço nesta combinação. Limpe os filtros ou inicie a triagem acima.</p>}
            {ECOSSISTEMAS.map((eco) => {
              const cards = eco.slugs
                .map((slug) => CARDS.find((c) => c.slug === slug))
                .filter((c): c is (typeof CARDS)[number] => Boolean(c))
                .filter((c) => matchesService(c.slug));
              if (cards.length === 0) return null;
              return (
                <div key={eco.id} className="f3-catalog-group">
                  <div className="f3-catalog-heading">
                  <h3 className="font-heading text-xl font-bold tracking-tight text-foreground md:text-2xl">
                    {eco.titulo}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {eco.descricao}
                  </p>
                  </div>
                  <div className="f3-catalog-grid mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {cards.map(({ slug, icon: Icon, blurb }) => {
                      const data = SERVICOS_CORE[slug];
                      const detail = SERVICE_DETAILS.get("/servicos/" + slug);
                      return (
                        <article key={slug} className="f3-catalog-card flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card">
                          <CatalogPhoto slug={slug} />
                          <Link
                          to={`/servicos/${slug}`}
                          data-service-id={slug}
                          data-category={categoryFor(slug)}
                          className="context-motion-card motion-surface group flex flex-1 flex-col rounded-b-2xl p-5 md:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                        >
                          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-[hsl(var(--accent))]/10 text-[hsl(var(--accent))]">
                            <Icon className="context-motion-symbol h-6 w-6" aria-hidden="true" />
                          </div>
                          <h4 className="font-heading text-lg font-bold text-foreground group-hover:text-[hsl(var(--accent))]">
                            {data.serviceName}
                          </h4>
                          <p className="mt-2 text-sm text-muted-foreground">{blurb}</p>
                          {slug === "montagem-de-pc" ? (
                            <dl className="mt-4 space-y-2 rounded-lg bg-secondary p-3 text-sm">
                              <div><dt className="text-muted-foreground">Montagem convencional</dt><dd className="font-semibold text-foreground">A partir de {commercialConfig.assembly.conventional.priceLabel}</dd></div>
                              <div><dt className="text-muted-foreground">Montagem gamer</dt><dd className="font-semibold text-foreground">A partir de {commercialConfig.assembly.gamer.priceLabel}</dd></div>
                              <div><dt className="text-xs text-muted-foreground">Escopo</dt><dd className="text-xs text-muted-foreground">Mão de obra; peças e adicionais sob orçamento aprovado.</dd></div>
                            </dl>
                          ) : <p className="mt-4 font-semibold text-foreground">Sob orçamento</p>}
                          {detail && (
                            <div className="f3-catalog-detail mt-3 space-y-2 text-sm text-muted-foreground">
                              <p>{detail.description}</p>
                              <p><strong>Prazo:</strong> {detail.duration}</p>
                              <p><strong>Garantia:</strong> {detail.warranty}</p>
                              <p><strong>Assuntos:</strong> {detail.tags.join(" · ")}</p>

                            </div>
                          )}
                          <span className="f3-catalog-action mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--accent))]">
                            Ver serviço
                            <ArrowRight className="context-motion-arrow h-4 w-4" aria-hidden="true" />
                          </span>
                          </Link>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Orientação por modalidade: a triagem continua sendo a única entrada de atendimento. */}
      <section aria-labelledby="modalidades-servicos" className="py-14 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-5xl">
            <h2 id="modalidades-servicos" className="font-heading text-2xl font-bold text-foreground md:text-3xl">
              Suporte remoto, visita técnica ou bancada?
            </h2>
            <p className="mt-3 max-w-3xl text-muted-foreground">
              Compare as opções pelo sintoma e pelas condições do equipamento. A triagem confirma a modalidade adequada.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {MODALIDADES.map((modalidade) => {
                const guide = MODALITY_GUIDES[modalidade.id];
                return (
                  <article key={modalidade.id} className="flex min-w-0 flex-col rounded-xl border border-border bg-card p-5">
                    <h3 className="font-heading text-lg font-bold text-foreground">{modalidade.titulo}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{modalidade.indicadoQuando}</p>
                    <p className="mt-4 flex-1 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
                      <strong className="text-foreground">Condição técnica: </strong>{guide.condition}
                    </p>
                    <Link to={guide.href} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-accent underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                      {guide.label} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Como o atendimento começa */}
      <section className="f3-triagem-band py-14 md:py-16 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
              O atendimento começa pela triagem
            </h2>
            <p className="mt-4 text-muted-foreground">
              Não trabalhamos com preço fechado universal. A triagem orienta a modalidade e o valor antes da execução. {commercialConfig.pricingDisclaimer}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/como-funciona"
                className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm text-foreground transition-colors hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]"
              >
                Como funciona
              </Link>
              <Link
                to="/diagnostico-tecnico"
                className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm text-foreground transition-colors hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]"
              >
                Diagnóstico técnico
              </Link>
              <Link
                to="/precos-e-politicas"
                className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm text-foreground transition-colors hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]"
              >
                Preços e políticas
              </Link>
              <Link
                to="/faq"
                className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm text-foreground transition-colors hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]"
              >
                Dúvidas frequentes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Cluster interno: empresas e remoto */}
      <section className="py-14 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
              Atendimento para empresas e suporte remoto
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Se a demanda é de uma empresa ou pode ser resolvida sem deslocamento, comece por estas páginas —
              elas explicam escopo, limites e como a triagem funciona em cada caso.
            </p>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Link
                to="/empresa-de-ti-curitiba"
                className="f3-context-card context-motion-card motion-surface group rounded-xl border border-border bg-card p-6 hover:border-[hsl(var(--accent))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <h3 className="font-heading text-lg font-bold text-foreground group-hover:text-[hsl(var(--accent))]">
                  Empresa de TI em Curitiba
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Suporte técnico empresarial, manutenção preventiva, redes e backup — pontual ou recorrente.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--accent))]">
                  Ver atendimento PJ <ArrowRight className="context-motion-arrow h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
              <Link
                to="/atendimento-remoto"
                className="f3-context-card context-motion-card motion-surface group rounded-xl border border-border bg-card p-6 hover:border-[hsl(var(--accent))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <h3 className="font-heading text-lg font-bold text-foreground group-hover:text-[hsl(var(--accent))]">
                  Suporte técnico remoto
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  O que dá para resolver por acesso remoto, o que exige presença e como a sessão é conduzida.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[hsl(var(--accent))]">
                  Ver atendimento remoto <ArrowRight className="context-motion-arrow h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <WaterCoolerTecnico variant="servicos" />

      <GarantiaNotaFiscalPagamento />

      {/* FAQ */}
      <section className="py-14 md:py-16 bg-background" id="perguntas-frequentes">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground">
              Perguntas frequentes sobre os serviços
            </h2>
            <div className="mt-8">
              <ServiceFaq hydrated={hydrated} query={faqInput} setQuery={setFaqInput} filteredQuery={faqQuery} count={faqCount} accordion="multiple" />
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Mais dúvidas em{" "}
              <Link to="/faq" className="font-semibold text-[hsl(var(--accent))] hover:underline">
                dúvidas frequentes
              </Link>{" "}
              e em{" "}
              <Link to="/precos-e-politicas" className="font-semibold text-[hsl(var(--accent))] hover:underline">
                preços e políticas
              </Link>
              .
            </p>
          </div>
        </div>
      </section>



      {/* CTA final */}
      <section className="bg-[hsl(var(--hero-bg))] py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-heading font-bold">Vamos resolver isso hoje?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-white/80">
            Descreva o problema, revise o pedido e só então prossiga ao WhatsApp. O valor é aprovado antes de qualquer serviço.
          </p>
          <a
            {...portalCta({ ...heroEntry, ctaLocation: "servicos_hub_final" })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleCta}
            className={`${CTA_BASE} mt-7`}
          >
            Iniciar triagem de atendimento
          </a>
        </div>
      </section>

      <InterlinkingBlock />
      </main>
      <Footer />
    </div>
  );
};

export default Servicos;
