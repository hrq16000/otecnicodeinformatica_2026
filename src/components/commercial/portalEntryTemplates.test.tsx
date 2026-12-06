// @vitest-environment jsdom
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import OfertaSuporteCuritiba from "@/pages/OfertaSuporteCuritiba";
import Servicos from "@/pages/Servicos";
import Empresas from "@/pages/Empresas";
import { CidadeLandingLayout } from "@/components/cidade/CidadeLandingLayout";
import { BairroLocalLayout } from "@/components/bairro/BairroLocalLayout";
import { BairroMalhaLayout } from "@/components/bairro/BairroMalhaLayout";
import { InlineTriageCTA } from "@/components/servico/InlineTriageCTA";
import { PageHero } from "@/components/PageHero";
import { ServicoLandingLayout } from "@/components/servico/ServicoLandingLayout";
import { SERVICOS_CORE } from "@/lib/servicosCore";
import { MODALIDADES } from "@/lib/precosConfig";
import { MobileServicoFunnelBar } from "@/components/servico/MobileServicoFunnelBar";
import { CIDADES } from "@/lib/cidadesData";
import { BAIRROS } from "@/lib/bairrosData";
import { BAIRROS_MALHA } from "@/lib/bairrosMalha";
import { HOME_PHOTOGRAPHY } from "@/components/home/homePhotography";
import { curitibaEntry } from "./portalEntryContext";

const route = vi.hoisted(() => ({ pathname: "/servicos", search: "" }));
vi.mock("@/components/FloatingParticles", () => ({ FloatingParticles: () => null }));
vi.mock("@/components/Header", () => ({ Header: () => null }));
vi.mock("@/components/FastHeader", () => ({ FastHeader: () => null }));
vi.mock("@/components/Footer", () => ({ Footer: () => null }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/PageSEO", () => ({ PageSEO: () => null }));
vi.mock("@/lib/jsonLdSlots", async (original) => ({
  ...await original<Record<string, unknown>>(), useJsonLdSlot: () => {},
}));
vi.mock("@/lib/router-compat", async (original) => ({
  ...await original<Record<string, unknown>>(),
  Link: ({ to, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; children?: ReactNode }) =>
    <a href={to} {...props}>{children}</a>,
  useLocation: () => ({ pathname: route.pathname, search: route.search, hash: "" }),
  useParams: () => ({}),
}));
vi.mock("@/components/editorial/WaterCoolerTecnico", () => ({ WaterCoolerTecnico: () => null }));
vi.mock("@/components/CalculadoraDeslocamento", () => ({ CalculadoraDeslocamento: () => null }));

function markup(element: ReactNode) {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(element);
  return container;
}

function check(root: HTMLElement, location: string, route: string): HTMLAnchorElement {
  const link = root.querySelector<HTMLAnchorElement>(`a[data-cta-location="${location}"]`);
  expect(link).not.toBeNull();
  expect(link?.dataset.waFunnel).toBe("required");
  expect(link?.dataset.aiEntryRoute).toBe(route);
  expect(link?.dataset.waMessage).toContain("Contexto:");
  expect(link?.dataset.waMessage).toContain(route);
  expect(link?.getAttribute("href")).toBeTruthy();
  return link!;
}

function checkComposer(root: HTMLElement, location: string, route: string, surface = "commercial") {
  const sections = root.querySelectorAll(`section[data-entry-surface="${surface}"]`);
  expect(sections).toHaveLength(1);
  const composer = sections[0];
  const textarea = composer.querySelector("textarea");
  expect(textarea).not.toBeNull();
  expect(textarea?.disabled).toBe(true); // safe, identical initial SSR/hydration state
  expect(textarea?.name).toBe("");
  const manual = composer.querySelector<HTMLButtonElement>(`button[data-cta-location="${location}"]`);
  expect(manual?.dataset.waFunnel).toBe("required");
  expect(manual?.dataset.waMessage).toContain(route);
  expect(manual?.disabled).toBe(true);
  expect(composer.querySelector('a[href="/funil-indisponivel"]')).not.toBeNull();
  expect(composer.querySelectorAll(".oti-entry__suggestions button").length).toBeGreaterThan(0);
}

describe("F3: template markup and the existing fallback CTA", () => {
  it("renders the five Curitiba actions without assigning the customer a city", () => {
    const root = markup(<OfertaSuporteCuritiba />);
    checkComposer(root, "oferta_suporte_curitiba_composer", "/oferta-suporte-curitiba", "campaign");
    const messages = ["hero", "remoto", "presencial", "cobertura", "final"].map(action => {
      const link = check(root, `oferta_suporte_curitiba_${action}`, "/oferta-suporte-curitiba");
      expect(link.dataset.aiEntryCampaignAction).toBe(action);
      expect(link.dataset.aiEntryCity).toBeUndefined();
      return link.dataset.waMessage;
    });
    expect(new Set(messages).size).toBe(5);
    expect(root.querySelectorAll("main h1")).toHaveLength(1);
  });

  it("publishes the modern campaign photo, responsive intrinsic sizes and original credit in SSR", () => {
    const root = markup(<OfertaSuporteCuritiba />);
    const picture = root.querySelector(".oti-campaign-hero aside picture")!;
    const image = picture.querySelector("img")!;
    const source = picture.querySelector("source")!;
    expect(image.getAttribute("src")).toBe(HOME_PHOTOGRAPHY.hero.src);
    expect([image.width, image.height]).toEqual([1280, 720]);
    expect(source.getAttribute("srcset")).toBe(HOME_PHOTOGRAPHY.hero.mobile);
    expect([source.getAttribute("width"), source.getAttribute("height")]).toEqual(["640", "360"]);
    expect(image.alt).toBe(HOME_PHOTOGRAPHY.hero.alt);
    expect(image.getAttribute("loading")).toBe("lazy");
    expect(image.getAttribute("fetchpriority")).toBe("low");
    const credit = root.querySelector("figure > figcaption")!;
    const links = [...credit.querySelectorAll<HTMLAnchorElement>("a")].map(a => a.getAttribute("href"));
    expect(links).toEqual([HOME_PHOTOGRAPHY.hero.source, HOME_PHOTOGRAPHY.hero.licenseUrl]);
    expect(credit.textContent).toContain(HOME_PHOTOGRAPHY.hero.author);
  });

  it("uses properly attributed local photographs for the reviewed service cards", () => {
    const root = markup(<Servicos />);
    for (const [slug, photo] of [
      ["formatacao", HOME_PHOTOGRAPHY.sistemas],
      ["manutencao-de-notebook", HOME_PHOTOGRAPHY.diagnostico],
      ["montagem-de-pc", HOME_PHOTOGRAPHY.montagem],
      ["upgrade-ssd-ram", HOME_PHOTOGRAPHY.upgrade],
      ["recuperacao-de-dados", HOME_PHOTOGRAPHY.dados],
      ["suporte-tecnico-empresarial", HOME_PHOTOGRAPHY.redes],
    ] as const) {
      const card = root.querySelector(`[data-service-id="${slug}"]`)!.closest("article")!;
      const img = card.querySelector<HTMLImageElement>("figure img")!;
      expect(img.getAttribute("src")).toBe(photo.src);
      expect([img.width, img.height]).toEqual([photo.width, photo.height]);
      expect(img.alt).toBe(photo.alt);
      expect(card.querySelector("figcaption")?.textContent).toContain(photo.author);
      expect([...card.querySelectorAll("figcaption a")].map(a => a.getAttribute("href")))
        .toEqual([photo.source, photo.licenseUrl]);
    }
    const monitor = root.querySelector('[data-service-id="conserto-monitor"]')!.closest("article")!;
    expect(monitor.querySelector("img")?.getAttribute("src")).toBe("/blog/monitor-sem-sinal-o-que-verificar-768.webp");
    expect(monitor.querySelector("figcaption")?.textContent).toContain("CC BY-SA 4.0");
  });

  it("personalizes allowed campaign URLs in SSR without reflecting arbitrary search data", () => {
    try {
      for (const [id, title] of [["gamer", "Seu PC gamer perdeu desempenho?"], ["notebook", "Seu notebook está falhando?"], ["lento", "Seu computador ficou muito lento?"], ["urgente", "Precisa de orientação técnica com urgência?"]]) {
        route.search = `?campanha=${id}&utm_source=qa`;
        const root = markup(<OfertaSuporteCuritiba />);
        expect(root.querySelector("h1")?.textContent).toContain(title);
        expect(root.querySelectorAll('section[data-entry-surface="campaign"]')).toHaveLength(1);
        expect(root.querySelector('[data-testid="campaign-quick-continue"]')?.hasAttribute("disabled")).toBe(true);
      }
      route.search = "?campanha=untrusted-personal-value";
      const root = markup(<OfertaSuporteCuritiba />);
      expect(root.querySelector("h1")?.textContent).toContain("Seu computador precisa de ajuda?");
      expect(root.innerHTML).not.toContain("untrusted-personal-value");
    } finally { route.search = ""; }
  });

  it("renders the three canonical modality indications as distinct internal links before triage", () => {
    const root = markup(<Servicos />);
    const sections = root.querySelectorAll('section[aria-labelledby="modalidades-servicos"]');
    expect(sections).toHaveLength(1);
    const section = sections[0];
    expect(section.querySelector("h2#modalidades-servicos")?.textContent).toContain("visita técnica");
    const cards = [...section.querySelectorAll("article")];
    expect(cards).toHaveLength(3);
    expect(cards.map(card => card.querySelector("h3")?.textContent)).toEqual(MODALIDADES.map(m => m.titulo));
    expect(cards.map(card => card.querySelector("a")?.getAttribute("href"))).toEqual([
      "/atendimento-remoto", "/atendimento-domicilio", "/coleta-e-entrega",
    ]);
    for (const [index, card] of cards.entries()) {
      expect(card.textContent).toContain(MODALIDADES[index].indicadoQuando);
      expect(card.textContent).toContain("Condição técnica:");
      expect(card.textContent).not.toMatch(/R\$|wa\.me/);
    }
    expect(section.querySelector("form, button, [data-wa-funnel]")).toBeNull();
    checkComposer(root, "servicos_hub_composer", "/servicos");
  });

  it("preserves service hub actions and removes the redundant business form", () => {
    const services = markup(<Servicos />);
    checkComposer(services, "servicos_hub_composer", "/servicos");
    check(services, "servicos_hub_hero", "/servicos");
    check(services, "servicos_hub_final", "/servicos");
    const business = markup(<Empresas />);
    checkComposer(business, "empresas_composer", "/empresas");
    expect(business.querySelector("#solicitar form")).toBeNull();
    for (const position of ["empresas_hero", "empresas_solicitar_atendimento"]) {
      expect(check(business, position, "/empresas").dataset.aiEntryAudience).toBe("business");
    }
    expect(business.querySelector("main h1")).not.toBeNull();
  });

  it("uses actual catalog context for city, anchor neighborhood and neighborhood service actions", () => {
    const city = Object.values(CIDADES)[0];
    const cityRoot = markup(<CidadeLandingLayout data={city} />);
    checkComposer(cityRoot, "cidade_composer", `/tecnico-informatica-${city.slug}`);
    expect(check(cityRoot, "cidade_hero", `/tecnico-informatica-${city.slug}`).dataset.aiEntryCity).toBe(city.cidade);
    check(cityRoot, "cidade_final", `/tecnico-informatica-${city.slug}`);
    const data = Object.values(BAIRROS)[0];
    const bairroRoot = markup(<BairroLocalLayout data={data} />);
    checkComposer(bairroRoot, "bairro_composer", `/bairros/${data.slug}`);
    expect(check(bairroRoot, "bairro_hero", `/bairros/${data.slug}`).dataset.aiEntryNeighborhood).toBe(data.nome);
    check(bairroRoot, "bairro_final", `/bairros/${data.slug}`);
    const malha = BAIRROS_MALHA[0];
    const malhaRoot = markup(<BairroMalhaLayout bairro={malha} />);
    checkComposer(malhaRoot, "bairro_malha_composer", malha.path);
    expect(check(malhaRoot, "bairro_malha_urgente", malha.path).dataset.aiEntryIntent).toBe("urgent");
    const serviceLinks = [...malhaRoot.querySelectorAll<HTMLAnchorElement>('a[data-cta-location^="bairro_malha_servico_"]')];
    expect(serviceLinks.length).toBeGreaterThan(0);
    for (const link of serviceLinks) {
      check(malhaRoot, link.dataset.ctaLocation!, malha.path);
      expect(link.dataset.aiEntryService).toBeTruthy();
      expect(link.dataset.aiEntryNeighborhood).toBe(malha.nome);
    }
  });

  it("preserves hero, intermediate, final and mobile actions in a real service template", () => {
    const service = SERVICOS_CORE.formatacao;
    const root = markup(<ServicoLandingLayout data={{
      ...service,
      ctaIntermediario: { titulo: "Orientação", texto: "Explique seu caso", label: "Iniciar atendimento" },
    }} />);
    checkComposer(root, `${service.trackingKey}_composer`, "/servicos/formatacao");
    for (const position of ["hero", "meio", "final", "mobile_sticky"]) {
      const link = check(root, `${service.trackingKey}_${position}`, "/servicos/formatacao");
      expect(link.dataset.aiEntryService).toBe("formatacao");
    }
  });

  it("enhances PageHero commercial routes, but not legal pages", () => {
    route.pathname = "/arrumar-pc/curitiba";
    try {
      const root = markup(<PageHero title="Arrumar PC em Curitiba" subtitle="Atendimento técnico" />);
      check(root, "page_hero", route.pathname);
      checkComposer(root, "page_composer", route.pathname);
      route.pathname = "/politica-privacidade";
      const legal = markup(<PageHero title="Política de Privacidade" subtitle="LGPD" />);
      expect(legal.querySelector("[data-ai-entry-surface]")).toBeNull();
      expect(legal.querySelector("[data-entry-surface]")).toBeNull();
    } finally {
      route.pathname = "/servicos";
    }
  });

  it("marks actual anchors in the existing inline and mobile service CTA descendants", () => {
    const entry = curitibaEntry("hero");
    const inline = markup(<InlineTriageCTA entry={entry} href="/atendimento" titulo="Atender" texto="Contexto" label="Iniciar" location={entry.ctaLocation} />);
    check(inline, entry.ctaLocation, entry.route);
    const mobile = markup(<MobileServicoFunnelBar entry={entry} href="/atendimento" servicoLabel="Suporte" etapas={["Triagem", "Diagnóstico"]} location={entry.ctaLocation} />);
    check(mobile, entry.ctaLocation, entry.route);
  });
});

describe("F3: introduction order and additional public templates", () => {
  it("preserves the city-specific introductions before the shared composer", () => {
    const keys = ["sao-jose-pinhais", "pinhais", "campo-largo", "araucaria"];
    const grams = keys.map(key => {
      route.pathname = `/tecnico-informatica-${key}`;
      const root = markup(<CidadeLandingLayout data={CIDADES[key]} />);
      const main = root.querySelector("main")!;
      const html = main.outerHTML;
      const introduction = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/gi, " ")
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 120);
      const local = root.querySelector("main h2");
      const composer = root.querySelector('section[data-entry-surface="commercial"]');
      expect(local).not.toBeNull();
      expect(composer).not.toBeNull();
      expect(local!.compareDocumentPosition(composer!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      return new Set(introduction.slice(0, -4).map((_, i) => introduction.slice(i, i+5).join(" ")));
    });
    for (let i = 0; i < grams.length; i++) for (let j = i+1; j < grams.length; j++) {
      const common = [...grams[i]].filter(g => grams[j].has(g)).length;
      expect(common / (grams[i].size + grams[j].size - common), `${keys[i]} × ${keys[j]}`).toBeLessThanOrEqual(0.4);
    }
  });

  it.each([
    ["/problemas", () => import("@/pages/problemas/ProblemasHub"), "problemas_hub_composer"],
    ["/equipamentos", () => import("@/pages/equipamentos/EquipamentosHub"), "equipamentos_hub_composer"],
    ["/solucoes", () => import("@/pages/solucoes/SolucoesHub"), "solucoes_hub_composer"],
    ["/bairros", () => import("@/pages/BairrosHub"), "bairros_hub_composer"],
    ["/problemas/tela-azul", () => import("@/pages/problemas/ClusterProblemaPage"), "cluster_problema_topo_composer"],
    ["/tecnico-informatica-curitiba", () => import("@/pages/TecnicoInformaticaCuritiba"), "tecnico_curitiba_composer"],
  ] as const)("renders exactly one SSR composer on %s", async (path, load, location) => {
    route.pathname = path;
    const { default: Page } = await load();
    const root = markup(<Page />);
    checkComposer(root, location, path);
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("#triagem-sintoma")).toBeNull();
  });
});
