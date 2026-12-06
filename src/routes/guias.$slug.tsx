import { createFileRoute, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { ErrorRecovery } from "@/components/ErrorRecovery";
import Breadcrumbs from "@/components/Breadcrumbs";
import { INDEXING_ENABLED, robotsContent } from "@/lib/indexingPolicy";
import { guideIsComplete, extractGuideFaq, safeGuideUrl } from "@/lib/editorialGuide";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BRAND_NAME, absoluteUrl, siteConfig } from "@/lib/siteConfig";
import { obterPaginaEditorial } from "@/lib/paginasEditoriais.functions";
import { JsonLdSsrSink } from "@/lib/jsonLdSsr";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";

/**
 * Páginas por sintoma e solução criadas em /admin/paginas.
 * O conteúdo é carregado no servidor (SSR), com título, descrição e robots
 * próprios. Fail-closed: sem "indexável" marcado, a página fica fora das buscas.
 */
export const Route = createFileRoute("/guias/$slug")({
  loader: async ({ params }) => {
    const pagina = await obterPaginaEditorial({ data: { slug: params.slug } });
    if (!pagina) throw notFound();
    if (!guideIsComplete(pagina)) throw new Error("Conteúdo editorial indisponível");
    return { pagina };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    const { pagina } = loaderData;
    const url = absoluteUrl(`/guias/${params.slug}`);
    return {
      meta: [
        { title: pagina.titulo },
        { name: "description", content: pagina.meta_description },
        {
          name: "robots",
          content: robotsContent(!pagina.indexavel),
        },
        ...(pagina.palavras_chave?.length
          ? [{ name: "keywords", content: pagina.palavras_chave.join(", ") }]
          : []),
        { property: "og:type", content: "article" },
        { property: "og:site_name", content: BRAND_NAME },
        { property: "og:locale", content: "pt_BR" },
        { property: "og:title", content: pagina.titulo },
        { property: "og:description", content: pagina.meta_description },
        { property: "og:url", content: url },
        { property: "og:image", content: siteConfig.defaultOgImage },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: pagina.titulo },
        { name: "twitter:description", content: pagina.meta_description },
        { name: "twitter:image", content: siteConfig.defaultOgImage },
      ],
      links: INDEXING_ENABLED ? [{ rel: "canonical", href: url }] : [],
    };
  },
  notFoundComponent: () => <ErrorRecovery kind="notFound" />,
  errorComponent: () => <ErrorRecovery kind="unavailable" />,
  component: GuiaDinamico,
});

// Como as rotas editoriais nativas, emite o sink depois dos slots da página.
function GuiaDinamico() {
  return <><PaginaIntencao /><JsonLdSsrSink /></>;
}

/** Markdown sem HTML bruto; links externos abrem com proteção de origem. */
function Corpo({ texto }: { texto: string }) {
  return (
    <ReactMarkdown
      skipHtml
      disallowedElements={["img"]}
      urlTransform={safeGuideUrl}
      components={{
        h1: ({ children }) => <h2 className="text-xl font-semibold mt-8 mb-3">{children}</h2>,
        h2: ({ children }) => <h2 className="text-xl font-semibold mt-8 mb-3">{children}</h2>,
        h3: ({ children }) => <h3 className="text-lg font-semibold mt-6 mb-2">{children}</h3>,
        p: ({ children }) => <p className="my-4 leading-relaxed text-muted-foreground">{children}</p>,
        ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 my-4 text-muted-foreground">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1 my-4 text-muted-foreground">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        a: ({ href, children }) => {
          if (!href) return <span>{children}</span>;
          const externo = /^https?:\/\//i.test(href);
          return (
            <a
              href={href}
              className="text-primary underline underline-offset-4 hover:no-underline"
              rel={externo ? "noopener noreferrer" : undefined}
              target={externo ? "_blank" : undefined}
            >
              {children}
            </a>
          );
        },
        code: ({ children }) => (
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
            {children}
          </code>
        ),
        strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
      }}
    >
      {texto}
    </ReactMarkdown>
  );
}

function PaginaIntencao() {
  const { pagina } = Route.useLoaderData();
  const url = absoluteUrl(`/guias/${pagina.slug}`);
  const perguntasFrequentes = extractGuideFaq(pagina.conteudo);
  const timestamp = Date.parse(pagina.updated_at);
  const dataAtualizacao = Number.isFinite(timestamp) ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(timestamp) : null;

  useJsonLdSlot(
    SCHEMA_SLOTS.article,
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: pagina.titulo,
      description: pagina.meta_description,
      ...(dataAtualizacao ? { dateModified: pagina.updated_at } : {}),
      inLanguage: "pt-BR",
      mainEntityOfPage: { "@id": `${url}#webpage` },
      author: { "@id": absoluteUrl("/#organization") },
      publisher: { "@id": absoluteUrl("/#organization") },
    },
    SLOT_PRIORITY.page,
  );
  useJsonLdSlot(
    SCHEMA_SLOTS.webPage,
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: pagina.titulo,
      description: pagina.meta_description,
      inLanguage: "pt-BR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    SLOT_PRIORITY.page,
  );
  useJsonLdSlot(
    SCHEMA_SLOTS.breadcrumb,
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: pagina.titulo, item: url },
      ],
    },
    SLOT_PRIORITY.page,
  );
  useJsonLdSlot(
    SCHEMA_SLOTS.faq,
    perguntasFrequentes.length >= 3
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${url}#faq`,
          mainEntity: perguntasFrequentes.map(({ pergunta, resposta }) => ({
            "@type": "Question",
            name: pergunta,
            acceptedAnswer: { "@type": "Answer", text: resposta },
          })),
        }
      : null,
    SLOT_PRIORITY.page,
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <Breadcrumbs items={[{ label: pagina.titulo }]} />
      <main className="flex-1 container mx-auto px-4 py-10 max-w-3xl">
        <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
          {pagina.tipo === "sintoma" ? "Sintoma" : pagina.tipo === "cidade" ? "Cidade" : "Solução"}
        </p>
        <h1 className="text-3xl font-bold leading-tight mb-4">{pagina.titulo}</h1>
        <p className="text-sm text-muted-foreground mb-4">
          Responsabilidade editorial: {BRAND_NAME}
          {dataAtualizacao && <> · Atualizado em <time dateTime={pagina.updated_at}>{dataAtualizacao}</time></>}
        </p>
        {pagina.resumo && (
          <p className="text-base rounded-xl border border-border bg-card p-4 mb-6">
            {pagina.resumo}
          </p>
        )}
        <article>
          <Corpo texto={pagina.conteudo} />
        </article>
      </main>
      <Footer />
    </div>
  );
}
