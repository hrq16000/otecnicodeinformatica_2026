import NotebookGuide, { NotebookCover } from "./NotebookGuide";
import { lazy, Suspense, type ReactNode } from "react";
import { ServicoLandingLayout } from "@/components/servico/ServicoLandingLayout";
import { VISUAL_3S_SERVICO_SLUGS } from "@/lib/visualEmpresarial3s";
import { visual3T } from "@/lib/visualEmpresarial3t";
import { blocos3T, cta3T } from "@/lib/blocos3t";
import { blocos3U, cta3U } from "@/lib/blocos3u";
import { Blocos3U } from "@/components/servico/Blocos3U";
import { blocos4A, cta4A } from "@/lib/blocos4a";
import { Blocos4A } from "@/components/servico/Blocos4A";
import { ClarezaVariacao } from "@/components/servico/ClarezaVariacao";
import { Blocos3T } from "@/components/servico/Blocos3T";
import { FichaComercialServico } from "@/components/servico/FichaComercialServico";
import { AtlasPonteServico } from "@/components/informatica/AtlasPonteServico";
import { BibliotecaPonte } from "@/components/informatica/BibliotecaPonte";

import { SERVICOS_CORE } from "@/lib/servicosCore";
import { SERVICOS_LOCAL } from "@/lib/servicosLocal";
import { visualDoServico } from "@/lib/servicoVisual3q";
import { visualEmpresarial } from "@/lib/servicoVisual3r";
import { siteConfig, SITE_BASE_URL } from "@/lib/siteConfig";
import DesktopGuide from "./DesktopGuide";
import { commercialConfig } from "@/lib/config/commercial";

// SSR keeps the real, complete markup of the selected service. On the client,
// only load the optional branch used by the current slug — unrelated wizard,
// media and support UI must not compete with the B2B routes' hydration.
const [montagemSsr, monitorSsr, workstationSsr, modalidadesSsr, suporteSsr] = import.meta.env.SSR
  ? await Promise.all([
      import("@/components/servico/MontagemWizard"),
      import("@/components/servico/ProvasVisuaisMonitor"),
      import("@/components/servico/WorkstationSection"),
      import("@/components/servico/SuporteModalidadesSection"),
      import("@/components/servico/SuporteEmpresarialBlocos"),
    ])
  : [null, null, null, null, null];

const MontagemWizard = montagemSsr?.MontagemWizard
  ?? lazy(() => import("@/components/servico/MontagemWizard").then(module => ({ default: module.MontagemWizard })));
const ProvasVisuaisMonitor = monitorSsr?.ProvasVisuaisMonitor
  ?? lazy(() => import("@/components/servico/ProvasVisuaisMonitor").then(module => ({ default: module.ProvasVisuaisMonitor })));
const WorkstationSection = workstationSsr?.WorkstationSection
  ?? lazy(() => import("@/components/servico/WorkstationSection").then(module => ({ default: module.WorkstationSection })));
const SuporteModalidadesSection = modalidadesSsr?.SuporteModalidadesSection
  ?? lazy(() => import("@/components/servico/SuporteModalidadesSection").then(module => ({ default: module.SuporteModalidadesSection })));
const SuporteEmpresarialBlocos = suporteSsr?.SuporteEmpresarialBlocos
  ?? lazy(() => import("@/components/servico/SuporteEmpresarialBlocos").then(module => ({ default: module.SuporteEmpresarialBlocos })));



/**
 * Página de serviço essencial (data-driven). Recebe o slug canônico e
 * renderiza a partir de SERVICOS_CORE com a identidade nova. A camada
 * SERVICOS_LOCAL adiciona conteúdo local, FAQ de intenção local e
 * links internos contextuais para reforço de SEO local em Curitiba.
 */
const ServicoCore = ({
  slug,
  serviceEntry,
}: {
  slug: keyof typeof SERVICOS_CORE;
  serviceEntry?: ReactNode;
}) => {
  const base = SERVICOS_CORE[slug];
  if (!base) return null;

  const local = SERVICOS_LOCAL[slug];
  const data = local
    ? {
        ...base,
        faqs: [...base.faqs, ...local.faqsLocais],
        blocoLocal: local.blocoLocal,
        linksLocais: local.linksLocais,
      }
    : base;

  // Blocos de política/checklist + wizard de solicitação (Rodada 3L / wizard).
  const extra =
    slug === "suporte-tecnico-empresarial" ? (
      <>
        <Suspense fallback={null}>
          <SuporteEmpresarialBlocos />
          <SuporteModalidadesSection />
        </Suspense>
      </>
    ) : slug === "montagem-de-pc" ? (
      <>
        <section aria-labelledby="montagem-valores" className="border-y border-border bg-secondary/40 py-10">
          <div className="container mx-auto max-w-5xl">
            <h2 id="montagem-valores" className="text-2xl font-heading font-bold">Valores iniciais de montagem</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-5">
                <dt className="font-semibold">Montagem convencional simples</dt>
                <dd className="mt-2 text-2xl font-bold text-foreground">A partir de {commercialConfig.assembly.conventional.priceLabel}</dd>
              </div>
              <div className="rounded-xl border border-border bg-card p-5">
                <dt className="font-semibold">Montagem gamer</dt>
                <dd className="mt-2 text-2xl font-bold text-foreground">A partir de {commercialConfig.assembly.gamer.priceLabel}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm text-muted-foreground">Valores de referência de mão de obra, não de um computador completo. Peças, deslocamento e adicionais dependem do escopo e do orçamento aprovado. {commercialConfig.pricingDisclaimer}</p>
          </div>
        </section>
        <Suspense fallback={null}>
          <WorkstationSection />
          <MontagemWizard />
        </Suspense>
      </>
    ) : slug === "conserto-monitor" ? (
      <Suspense fallback={null}>
        <ProvasVisuaisMonitor />
      </Suspense>
    ) : undefined;

  // Rodada 3P — piloto visual de serviço (manutenção de notebook).
  const piloto =
    slug === "manutencao-de-notebook"
      ? {
          clarezaHero: <NotebookGuide />,
          heroArtwork: <NotebookCover />,
          socialImage: {
            contentUrl: `${SITE_BASE_URL}/fotos/cinematic-notebook/manutencao-social.jpg`,
            width: 1200,
            height: 630,
            caption:
              "Manutenção e conserto de notebook: fotografia editorial de inspeção técnica com diagnóstico antes do reparo.",
          },
          heroArtworkSummary:
            "Tela, bateria, aquecimento ou desempenho. Entenda a causa antes de decidir o reparo. Atendimento em Curitiba e região.",
          resumo: [
            { label: "Atendimento", value: "Domicílio, coleta e entrega ou remoto" },
            { label: "Região", value: "Curitiba e Região Metropolitana" },
            { label: "Diagnóstico", value: `A partir de ${siteConfig.minPriceLabel}` },
            { label: "Aprovação", value: "Valor informado antes de qualquer reparo" },
          ],
          toc: [
            { id: "incluso", label: "O que está incluso" },
            { id: "quando-chamar", label: "Quando chamar o técnico" },
            { id: "como-funciona", label: "Como funciona o atendimento" },
            { id: "fatores-valor", label: "O que influencia o valor" },
            { id: "faq", label: "Perguntas frequentes" },
          ],
        }
      : {};

  // Rodada 3Q — propagação controlada do padrão visual para as seis
  // páginas comerciais do escopo. Cada slug tem resumo, sumário, caixas
  // e CTA intermediário próprios (nenhum conteúdo editorial alterado).
  const visual = visualDoServico(slug as string);
  const visual3q = visual
    ? {
        resumo: visual.resumo,
        toc: visual.toc,
        confianca: true,
        caixas: visual.caixas,
        caixasTitulo: visual.caixasTitulo,
        caixasPosicao: visual.caixasPosicao,
        ctaIntermediario: visual.ctaIntermediario,
      }
    : {};

  // Rodada 3R — propagação de apresentação (resumo + sumário + faixa de
  // confiança) para as páginas de serviço empresariais. Só se aplica
  // quando o slug não pertence ao escopo fechado da 3Q.
  const empresarial = visual ? undefined : visualEmpresarial(slug as string);
  const visual3r = empresarial
    ? { resumo: empresarial.resumo, toc: empresarial.toc, confianca: true }
    : {};

  // Rodada 3S — variante visual empresarial (escopo fechado, só apresentação).
  const variante3s = VISUAL_3S_SERVICO_SLUGS.includes(slug as never)
    ? ({ variante: "empresarial" } as const)
    : {};

  // Rodada 3T — propagação do padrão empresarial com hero e contexto próprios
  // (preventiva e backup). Redes/Wi-Fi permanece de público misto.
  const cfg3t = visual3T(slug as string);
  const variante3t = cfg3t
    ? ({
        variante: "empresarial",
        heroEmpresarial: cfg3t.hero,
        contextoEmpresarial: cfg3t.contexto,
      } as const)
    : {};

  // Rodada 3T — blocos editoriais próprios das três páginas do escopo,
  // sumário estendido com as âncoras reais e CTA intermediário próprio.
  const cfgBlocos = blocos3T(slug as string);
  const baseToc = visual?.toc ?? empresarial?.toc ?? (piloto as { toc?: { id: string; label: string }[] }).toc;
  const blocos3t = cfgBlocos
    ? {
        toc: [...(baseToc ?? []).slice(0, -1), ...cfgBlocos.tocExtra, { id: "faq", label: "Perguntas frequentes" }],
        confianca: true,
        ctaIntermediario: cta3T(slug as string),
      }
    : {};

  // Rodada 3U — blocos próprios da montagem de PC (escopo, fluxo, contextos,
  // compatibilidade, peças do cliente, BIOS, testes e garantias distintas).
  const path3u = `/servicos/${slug}`;
  const cfg3u = blocos3U(path3u);
  const blocos3u = cfg3u
    ? {
        resumo: cfg3u.resumo,
        toc: [...cfg3u.tocExtra, { id: "faq", label: "Perguntas frequentes" }],
        confianca: true,
        ctaIntermediario: cta3U(path3u),
      }
    : {};

  // Rodada 4A — TV/Smart TV e reparo de placas: eyebrow técnico, indicadores
  // do hero (máximo quatro), sumário próprio e CTA intermediário da vertical.
  const cfg4a = blocos4A(path3u);
  const blocos4a = cfg4a
    ? {
        eyebrow: cfg4a.eyebrow,
        resumo: cfg4a.resumo,
        toc: [...cfg4a.tocExtra, { id: "faq", label: "Perguntas frequentes" }],
        confianca: true,
        ctaIntermediario: cta4A(path3u),
        clarezaHero: <ClarezaVariacao path={path3u} />,
      }
    : {};

  // Rodada 4C — ficha comercial padronizada (mesmos campos obrigatórios em
  // todas as páginas de serviço). Aditiva: entra depois dos blocos da rodada.
  // Fase 2 do Atlas — ponte serviço → trilha do tema (fail-closed: só slugs
  // com ponte curada em atlasPonteServicos.ts renderizam o bloco).
  const ficha = (
    <>
      {["manutencao-de-computador", "manutencao-de-notebook"].includes(String(slug)) && (
        <a className="container mx-auto block py-6 font-bold underline" href={"/servicos/limpeza-interna-" + String(slug).split("-").pop()}>Ver limpeza interna com troca de pasta térmica no seu endereço</a>
      )}
      <FichaComercialServico slug={slug as string} nome={base.serviceName} />
      <AtlasPonteServico slug={slug as string} />
      <BibliotecaPonte chave={slug as string} />
    </>
  );

  const extraFinal = cfgBlocos ? (
    <>
      {extra}
      <Blocos3T slug={slug as string} />
      {ficha}
    </>
  ) : cfg3u ? (
    <>
      <Blocos3U path={path3u} />
      {extra}
      {ficha}
    </>
  ) : cfg4a ? (
    <>
      <Blocos4A path={path3u} />
      {extra}
      {ficha}
    </>
  ) : (
    <>
      {extra}
      {ficha}
    </>
  );


  return (
    <ServicoLandingLayout
      data={{
        ...data,
        ...piloto,
        ...visual3q,
        ...visual3r,
        ...variante3s,
        ...variante3t,
        ...blocos3t,
        ...blocos3u,
        ...blocos4a,
        ...(slug === "manutencao-de-computador"
          ? {
              clarezaHero: <DesktopGuide />,
              socialImage: {
                contentUrl: `${SITE_BASE_URL}/fotos/cinematic-computador/manutencao-social.jpg`,
                width: 1200,
                height: 630,
                caption: "Manutenção de computador em Curitiba: fotografia editorial de inspeção técnica antes de decidir o reparo.",
              },
            }
          : {}),
        extra: serviceEntry ? (
          <>
            {serviceEntry}
            {extraFinal}
          </>
        ) : (
          extraFinal
        ),
      }}
    />
  );

};



export default ServicoCore;
