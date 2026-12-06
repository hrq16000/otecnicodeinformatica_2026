import React from "react";
import { describe, expect, it } from "vitest";
import { atlasPonteDoArtigo } from "@/lib/atlasPontesArtigos";
import { aprofundamentoDoTema } from "@/lib/atlasAprofundamento";
import { getEditorialApproval, isEditorialApproved } from "@/lib/blogEditorialRegistry";
import { EDITORIAL_COVERS } from "@/lib/blogEditorialCovers";
import { getArticleSources, getTechnicalReviewStatus, ALLOWED_SOURCE_HOSTS } from "@/lib/blogEditorialSources";
import { EDITORIAL_HUB_SUMMARIES } from "@/lib/editorialHubSummaries";
import { findEditorialEntry } from "@/lib/editorialWavesRegistry";
import { contentNode } from "@/lib/contentIntentMap";
import { extractEmbeddedFaq } from "@/lib/articleEmbeddedFaq";

const qualified = [
  "como-deixar-computador-mais-rapido",
  "quando-trocar-computador-ou-reparar",
  "como-imprimir-pdf-windows",
  "como-trocar-papel-de-parede-tela-bloqueio-windows",
  "windows-11-atualizacao-kb5074105-novidades",
  "diagnostico-tecnico-por-que-e-pago",
  "office-365-guia-completo-empresas",
  "como-rodar-ia-localmente-no-pc",
  "automatizar-tarefas-com-ia-n8n-make",
  "como-treinar-ia-customizada-fine-tuning",
  "como-fazer-backup-celular-android",
  "wifi-lento-como-melhorar",
  "como-configurar-rede-wifi-empresarial",
  "como-crimpar-cabo-de-rede-rj45",
  "como-montar-rack-de-rede",
  "como-configurar-vlan-rede-corporativa",
  "como-usar-rede-wifi-para-visitas",
  "como-mudar-nome-rede-wifi",
  "como-criar-prompts-eficazes-chatgpt",
  "ia-para-pequenas-empresas-como-comecar",
  "diferenca-llm-machine-learning-deep-learning",
  "office-365-vs-office-tradicional",
  "configurar-email-outlook-office-365",
  "como-transferir-dados-celular-novo",
  "como-recuperar-conta-google-bloqueada",
  "como-usar-google-fotos-iniciantes",
  "sinais-computador-com-virus",
  "seguranca-digital-empresas-guia-2024",
  "como-detectar-invasao-rede",
  "melhores-antivirus-2026-comparativo",
  "como-fazer-pentest-basico-rede",
  "como-recuperar-dados-hd-defeituoso",
  "como-fazer-backup-completo-windows-11",
  "como-fazer-manutencao-nobreak",
  "melhores-ferramentas-ia-gratuitas-2026",
  "melhores-ias-para-programacao-2026",
  "linux-vs-windows-diferencas-qual-escolher",
  "distribuicoes-linux-qual-melhor-para-voce",
  "linux-para-pc-antigo-leve-rapido",
  "como-criar-conta-usuario-windows-criancas"
] as const;

describe("R8 F4 — registro editorial individual e paridade", () => {
  it.each(qualified)("%s tem owner, evidência, capa e ponte de ida e volta", (slug) => {
    expect(isEditorialApproved(slug)).toBe(true);
    const approval = getEditorialApproval(slug);
    expect(approval?.authorType).toBe("organization");
    expect(approval?.imageOrigin).toBe("licensed");
    expect(approval?.imageAttribution).toMatch(/https:\/\/commons\.wikimedia\.org\//);
    expect(EDITORIAL_COVERS[slug]?.src).toMatch(/^\/blog\/.+\.jpg$/);
    expect(getTechnicalReviewStatus(slug)).toBe("reviewed");
    expect(getArticleSources(slug).length).toBeGreaterThan(0);
    expect(findEditorialEntry(`/blog/${slug}`)?.ownerId).toBe(contentNode(`/blog/${slug}`)?.topic);
    expect(EDITORIAL_HUB_SUMMARIES[slug]?.excerpt).toBeTruthy();
    const ponte = atlasPonteDoArtigo(slug);
    expect(ponte?.tema.artigos).toContain(slug);
    expect(aprofundamentoDoTema(ponte!.temaId)?.proximosPassos.some(
      (p) => p.to === `/blog/${slug}`,
    )).toBe(true);
  });

  it("preserva a classificação de fontes e as retenções justificadas", () => {
    expect(getTechnicalReviewStatus("como-fazer-manutencao-nobreak")).toBe("reviewed");
    expect(getArticleSources("como-fazer-manutencao-nobreak").length).toBe(4);
    expect(ALLOWED_SOURCE_HOSTS).toContain("www.se.com");
    expect(ALLOWED_SOURCE_HOSTS).not.toContain("github.com");
    expect(isEditorialApproved("como-fazer-manutencao-nobreak")).toBe(true);
    expect(ALLOWED_SOURCE_HOSTS).not.toContain("forum.cursor.com");
    expect(ALLOWED_SOURCE_HOSTS).toContain("www.eset.com");
    expect(ALLOWED_SOURCE_HOSTS).toContain("grok.com");
    expect(getArticleSources("melhores-ias-para-programacao-2026").some((s) => s.url === "https://grok.com/news/cursor-is-now-grok-build")).toBe(true);
  });

  it.each([
    { slug: "como-economizar-bateria-celular", owner: "mobile-bateria-consumo-diagnostico", sources: 2, attribution: "Foto: Eleonora Vokueva (Pexels), Licença Pexels — https://www.pexels.com/photo/smartphone-charging-with-portable-power-bank-37475677/", cover: "/blog/como-economizar-bateria-celular.jpg", alt: "Celular com indicador de carga de 11% conectado a uma bateria portátil por cabo laranja sobre mesa de madeira" },
    { slug: "como-instalar-aplicativos-celular-com-seguranca", owner: "mobile-aplicativos-procedencia-permissoes", sources: 6, attribution: "Foto: Andrey Matveev (Pexels), Licença Pexels — https://www.pexels.com/photo/hand-holding-smartphone-with-app-store-interface-40898194/", cover: "/blog/como-instalar-aplicativos-celular-com-seguranca.jpg", alt: "Mão segurando celular com tela de uma loja de aplicativos e fundo amarelo" },
  ])("R9: $slug tem qualificação licenciada, owner e paridade", ({ slug, owner, sources, attribution, cover, alt }) => {
    expect(isEditorialApproved(slug)).toBe(true);
    const approval = getEditorialApproval(slug);
    expect(approval?.authorType).toBe("organization");
    expect(approval?.imageOrigin).toBe("licensed");
    expect(approval?.imageLicense).toBe("Licença Pexels");
    expect(approval?.imageAttribution).toBe(attribution);
    expect(EDITORIAL_COVERS[slug]).toMatchObject({ src: cover, alt, width: 1200, height: 630 });
    expect(getTechnicalReviewStatus(slug)).toBe("reviewed");
    expect(getArticleSources(slug)).toHaveLength(sources);
    expect(findEditorialEntry(`/blog/${slug}`)?.ownerId).toBe(owner);
    expect(contentNode(`/blog/${slug}`)?.topic).toBe(owner);
    expect(EDITORIAL_HUB_SUMMARIES[slug]?.excerpt).toBeTruthy();
    const ponte = atlasPonteDoArtigo(slug);
    expect(ponte?.tema.artigos).toContain(slug);
    expect(aprofundamentoDoTema(ponte!.temaId)?.proximosPassos.some(
      (p) => p.to === `/blog/${slug}`,
    )).toBe(true);
  });

  it("FAQPage não absorve o crédito editorial posterior à resposta visível", () => {
    const content = <>
      <h2>Perguntas frequentes</h2>
      <h3>Como testar?</h3>
      <p>Use dados de teste.</p>
      <p>Crédito da fotografia de referência: <a href="https://commons.wikimedia.org/">Autor</a>.</p>
      <h2>Referências oficiais</h2>
      <p>Fonte.</p>
    </>;
    expect(extractEmbeddedFaq(content)).toEqual([{ q: "Como testar?", a: "Use dados de teste." }]);
  });
});
