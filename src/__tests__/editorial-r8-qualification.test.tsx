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
  "como-mudar-nome-rede-wifi"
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

  it("mantém a classificação de fontes independente da aprovação de nobreak", () => {
    expect(getTechnicalReviewStatus("como-fazer-manutencao-nobreak")).toBe("reviewed");
    expect(getArticleSources("como-fazer-manutencao-nobreak").length).toBe(4);
    expect(ALLOWED_SOURCE_HOSTS).toContain("www.se.com");
    expect(ALLOWED_SOURCE_HOSTS).not.toContain("github.com");
    expect(isEditorialApproved("como-fazer-manutencao-nobreak")).toBe(false);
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
