import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CURATED_ROUTES } from "../curated-routes-meta.mjs";
import {
  SITE,
  breadcrumbFor,
  linksFor,
  jsonLdFor,
} from "../curated-static-body.mjs";
import { TODAS_PAGINAS_LOCAIS } from "../lib/servico-curitiba.mjs";
import { CURATED_PATHS } from "../lib/curated-urls.mjs";
import {
  resolveLocal,
  SERVICO_CIDADE_INDEXAVEIS,
} from "../lib/local-index-policy.mjs";

const read = (path) => readFileSync(path, "utf8");
const manifest = JSON.parse(
  read("docs/seo/OTI-DOMINANCIA-LOCAL-R4-F2-INDEXACAO.json"),
);
const origin = "https://otecnicodeinformatica.com.br";

describe("R4 — manifesto e metadados comerciais", () => {
  it("lista somente destinos curados, com canonical self e sitemap existente", () => {
    const paths = manifest.entries.map((entry) => entry.path);
    expect(paths).toHaveLength(75);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toEqual(expect.arrayContaining(SERVICO_CIDADE_INDEXAVEIS));
    expect(manifest.status).toContain("do not submit");
    for (const entry of manifest.entries) {
      const decision = resolveLocal(entry.path);
      expect(CURATED_PATHS, entry.path).toContain(entry.path);
      expect(decision.canonical, entry.path).toBe(entry.path);
      expect(decision.indexability, entry.path).toBe("index");
      expect(decision.sitemap, entry.path).toBe(true);
      expect(entry.canonical).toBe(origin + entry.path);
      expect(entry.httpExpected).toBe(200);
      expect(entry.indexability).toBe("index");
      expect(read("public/" + entry.sitemap)).toContain(
        "<loc>" + entry.canonical + "</loc>",
      );
    }
    expect(paths).not.toContain("/oferta-suporte-brasil");
    expect(manifest.dependentNationalCampaign.status).toContain("wait");
  });

  it("espelha os metadados dos três hubs e explicita a intenção de SJP", () => {
    const hubs = [
      [
        "/tecnico-informatica-curitiba",
        "src/pages/TecnicoInformaticaCuritiba.tsx",
      ],
      ["/tecnico-informatica-sao-jose-pinhais", "src/lib/cidadesData.ts"],
      ["/atendimento-domicilio", "src/pages/AtendimentoDomicilio.tsx"],
    ];
    for (const [path, source] of hubs) {
      const matches = CURATED_ROUTES.filter((route) => route.path === path);
      expect(matches).toHaveLength(1);
      expect(read(source)).toContain(JSON.stringify(matches[0].title));
      expect(read(source)).toContain(JSON.stringify(matches[0].description));
    }
    const sjp = CURATED_ROUTES.find(
      (route) => route.path === "/tecnico-informatica-sao-jose-pinhais",
    );
    expect(sjp.title).toContain(
      "Técnico de Informática em São José dos Pinhais",
    );
  });

  it("diferencia montagem gamer de diagnóstico e não exige visita para todo Wi-Fi", () => {
    const curitiba = JSON.parse(
      read("src/lib/servicoCuritibaBlocos.json"),
    ).paginas;
    const sjp = JSON.parse(read("src/lib/servicoSjpBlocos.json")).paginas;
    for (const city of [curitiba, sjp]) {
      expect(city["montagem-de-pc"].title).toContain("Montagem de PC Gamer");
      expect(city["pc-gamer"].title).not.toContain("Montagem");
      expect(city["montagem-de-pc"].path).not.toBe(city["pc-gamer"].path);
    }
    const wifi = curitiba["redes-wifi"];
    expect(wifi.description).toContain("ajustes remotos ou medição no imóvel");
    expect(wifi.faq[0].resposta).toContain("podem ser avaliadas remotamente");
    expect(JSON.stringify(wifi)).not.toContain(
      "todo chamado de Wi-Fi começa com visita",
    );
    const notebook = curitiba["conserto-notebook"];
    expect(notebook.description).toContain("suporte remoto");
  });
});

describe("R6 — intenção local, malha curada e paridade estática", () => {
  const cities = [
    JSON.parse(read("src/lib/servicoCuritibaBlocos.json")).paginas,
    JSON.parse(read("src/lib/servicoSjpBlocos.json")).paginas,
  ];
  it("separa chamado empresarial e continuidade recorrente nos dois municípios", () => {
    for (const city of cities) {
      const incident = city["suporte-tecnico-empresarial"];
      const recurring = city["suporte-empresas"];
      expect(incident.title).toContain("Chamados");
      expect(recurring.title).toContain("Recorrente");
      expect(recurring.h1).toContain("recorrente");
      expect(incident.interlinks).toContain(recurring.path);
      expect(recurring.interlinks).toContain(incident.path);
      expect(recurring.interlinks).toContain(
        city["manutencao-preventiva-empresas"].path,
      );
      expect(breadcrumbFor(recurring.path).map((item) => item.path)).toEqual([
        "/",
        "/servicos",
        "/servicos/suporte-tecnico-empresarial",
        recurring.path,
      ]);
    }
  });

  it("reflete conteúdo, schema, breadcrumb, links e sitemap das páginas ajustadas", () => {
    for (const city of cities) {
      for (const slug of [
        "conserto-notebook",
        "conserto-pc",
        "redes-wifi",
        "montagem-de-pc",
        "pc-gamer",
        "suporte-empresas",
        "suporte-tecnico-empresarial",
      ]) {
        const page = city[slug];
        const route = CURATED_ROUTES.find((item) => item.path === page.path);
        expect(route, page.path).toBeDefined();
        expect(route.title).toBe(page.title);
        expect(route.description).toBe(page.description);
        expect(route.h1).toBe(page.h1);
        expect(route.faq).toEqual(
          page.faq.map((entry) => ({
            question: entry.pergunta,
            answer: entry.resposta,
          })),
        );
        expect(resolveLocal(page.path).canonical).toBe(page.path);
        expect(CURATED_PATHS).toContain(page.path);
        expect(breadcrumbFor(page.path).map((item) => item.path)).toContain(
          page.parent,
        );
        expect(linksFor(page.path)).toEqual(
          page.interlinks.filter((href) =>
            CURATED_ROUTES.some((item) => item.path === href),
          ),
        );
        const service = jsonLdFor(route).find(
          (schema) => schema["@type"] === "Service",
        );
        expect(service.url).toBe(SITE + page.path);
        expect(service.name).toBe(page.h1);
        expect(service.description).toBe(page.description);
        expect(service.areaServed).toEqual([
          {
            "@type": "City",
            name: page.cidadeNome ?? "Curitiba",
            addressRegion: "PR",
            addressCountry: "BR",
          },
        ]);
      }
    }
    const legacy = read("src/pages/servico-bairro/RedesWifiSaoJosePinhais.tsx");
    for (const key of [
      "metaTitle: seo.title",
      "metaDescription: seo.description",
      "h1: seo.h1",
      "faq: seo.faq",
      "blocos: seo.blocos",
      "interlinks: seo.interlinks.map",
    ]) {
      expect(legacy).toContain(key);
    }
    const area = CURATED_ROUTES.find(
      (route) => route.path === "/areas-atendidas",
    );
    expect(read("src/pages/AreasAtendidas.tsx")).toContain(
      JSON.stringify(area.description),
    );
  });

  it("mantém toda a malha local alcançável no HTML estático pelos hubs", () => {
    const queue = ["/areas-atendidas", "/tecnico-informatica-curitiba"];
    const visited = new Set(queue);
    for (let i = 0; i < queue.length; i++) {
      for (const path of linksFor(queue[i])) {
        if (!visited.has(path)) {
          visited.add(path);
          queue.push(path);
        }
      }
    }
    for (const page of TODAS_PAGINAS_LOCAIS) {
      expect(visited.has(page.path), page.path).toBe(true);
      expect(linksFor(page.path).length).toBeGreaterThanOrEqual(3);
    }
    expect(TODAS_PAGINAS_LOCAIS).toHaveLength(69);
  });

  it("não direciona PC gamer a destino de sintoma fora do sitemap", () => {
    expect(cities[0]["pc-gamer"].interlinks).not.toContain(
      "/problemas/computador-reiniciando",
    );
    expect(cities[0]["pc-gamer"].interlinks).toContain(
      "/problemas/computador-desliga-sozinho",
    );
    expect(CURATED_PATHS).toContain("/problemas/computador-desliga-sozinho");
  });
});
