import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const script = fileURLToPath(
  new URL("../notify-seo-alerts.mjs", import.meta.url),
);
const monitor = fileURLToPath(
  new URL("../monitor-web-vitals.mjs", import.meta.url),
);

function run(reports, args = []) {
  const cwd = mkdtempSync(join(tmpdir(), "oti-weekly-fixture-"));
  try {
    mkdirSync(join(cwd, "reports"));
    for (const [file, value] of Object.entries(reports)) {
      writeFileSync(
        join(cwd, "reports", file + ".json"),
        JSON.stringify(value),
      );
    }
    // Nenhum segredo, webhook ou destinatário é herdado da máquina de teste.
    const result = spawnSync(process.execPath, [script, ...args], {
      cwd,
      env: { VITE_SITE_DOMAIN: "fixture.example" },
      encoding: "utf8",
      timeout: 5000,
    });
    expect(result.status).toBe(0);
    return result.stdout;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

const healthy = {
  "web-vitals": {
    alerts: [],
    results: [{ field: { LCP: 1200, INP: 70, CLS: 0 } }],
  },
  "rank-tracking": {
    status: "OBSERVED",
    missingTargets: [],
    rows: [{ query: "fixture", url: "/a", position: 5, positionWow: 0 }],
  },
  "gsc-indexing": {
    gscStatus: "OBSERVED",
    results: [{ path: "/a", indexed: true }],
  },
};

describe("contratos reais do monitoramento SEO semanal", () => {
  it("não declara saúde quando nenhum artefato está disponível", () => {
    const output = run({});
    expect(output).toContain("UNKNOWN/PARTIAL");
    expect(output).not.toContain("✅");
    expect(output).not.toContain("nada a notificar");
  });

  it("preserva regressões observadas mesmo em relatório parcial", () => {
    const output = run({
      ...healthy,
      "gsc-indexing": {
        gscStatus: "PARTIAL",
        results: [
          { path: "/lost", indexed: false },
          { path: "/unknown", indexed: null },
        ],
      },
      "rank-tracking": {
        status: "OBSERVED",
        missingTargets: ["fixture2"],
        rows: [{ query: "fixture", url: "/a", position: 10, positionWow: -4 }],
      },
    });
    expect(output).toContain("/lost não indexada");
    expect(output).not.toContain("/unknown não indexada");
    expect(output).toContain("(/a) caiu 4");
    expect(output).toContain("UNKNOWN/PARTIAL");
  });

  it("distingue dados completos de GSC ausente e métrica vital não observada", () => {
    expect(run(healthy, ["--always"])).toContain("✅");
    const partial = run(
      {
        ...healthy,
        "web-vitals": {
          alerts: [],
          results: [{ field: { LCP: 1000, INP: null, CLS: 0 } }],
        },
        "gsc-indexing": { gscStatus: "UNKNOWN", results: [{ indexed: null }] },
      },
      ["--always"],
    );
    expect(partial).toContain("Core Web Vitals (métricas ausentes");
    expect(partial).toContain("Indexação (inspeções GSC ausentes");
    expect(partial).not.toContain("✅");
  });

  it("preserva score ausente como null, sem acessar PageSpeed", () => {
    const cwd = mkdtempSync(join(tmpdir(), "oti-vitals-fixture-"));
    try {
      const stub = join(cwd, "fetch-fixture.mjs");
      writeFileSync(
        stub,
        "globalThis.fetch = async () => new Response(JSON.stringify({ lighthouseResult: {} }), { status: 200 });",
      );
      const result = spawnSync(process.execPath, ["--import", stub, monitor], {
        cwd,
        env: { VITE_SITE_DOMAIN: "fixture.example" },
        encoding: "utf8",
        timeout: 5000,
      });
      expect(result.status).toBe(0);
      const report = JSON.parse(
        readFileSync(join(cwd, "reports/web-vitals.json"), "utf8"),
      );
      expect(report.results.length).toBeGreaterThan(0);
      expect(report.unknown).toBe(report.results.length);
      expect(report.results.every((row) => row.lab.score === null)).toBe(true);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });

  it("materializa HTML SSR antes dos gates estáticos e anexa os artefatos que os produtores gravam", () => {
    const workflow = readFileSync(
      new URL("../../.github/workflows/seo-weekly.yml", import.meta.url),
      "utf8",
    );
    const snapshot = workflow.indexOf(
      "with-ssr-server.mjs --preview npm run snapshot:dist",
    );
    expect(snapshot).toBeGreaterThan(0);
    expect(snapshot).toBeLessThan(
      workflow.indexOf("npm run check:priority-urls:dist"),
    );
    expect(snapshot).toBeLessThan(
      workflow.indexOf("npm run report:post-deploy"),
    );
    expect(workflow).toContain(
      "with-ssr-server.mjs --preview npm run report:weekly-seo",
    );
    for (const ext of ["md", "json", "csv"]) {
      expect(workflow).toContain("docs/relatorios/semanal-*." + ext);
    }
    for (const report of ["weekly-3c.md", "weekly-3c.json", "soft-404.json"]) {
      expect(workflow).toContain("reports/" + report);
    }
    expect(workflow).not.toContain("reports/weekly-seo.json");
  });
});

describe("relatório de rich results conforme intenção da rota", () => {
  const base = "https://fixture.example";
  const org = {
    "@type": "Organization",
    "@id": base + "/#organization",
    name: "Fixture",
    telephone: "+000000000",
    url: base + "/",
  };
  const routes = [
    "/",
    "/tecnico-informatica-curitiba",
    "/atendimento-domicilio",
    "/empresa-de-ti-curitiba",
    "/precos-e-politicas",
  ];
  const reportScript = fileURLToPath(
    new URL("../report-post-deploy.mjs", import.meta.url),
  );

  function runPostDeploy(change = () => {}) {
    const cwd = mkdtempSync(join(tmpdir(), "oti-rich-results-fixture-"));
    try {
      for (const path of routes) {
        const dir = join(cwd, "dist", path);
        mkdirSync(dir, { recursive: true });
        const local = {
          "@type": ["LocalBusiness"],
          "@id": base + path + "#localbusiness",
          name: org.name,
          telephone: org.telephone,
          parentOrganization: { "@id": org["@id"] },
        };
        const faq = {
          "@type": "FAQPage",
          mainEntity: [
            { name: "Pergunta?", acceptedAnswer: { text: "Resposta" } },
          ],
        };
        const catalog = {
          "@type": "ItemList",
          "@id": base + "/#services-list",
          numberOfItems: 1,
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Serviço fixture",
              url: base + "/servicos/fixture",
            },
          ],
        };
        const service = {
          "@type": "Service",
          provider: {
            "@id":
              path === "/empresa-de-ti-curitiba" ? local["@id"] : org["@id"],
          },
        };
        const nodes = [org, local, faq, path === "/" ? catalog : service];
        change(path, nodes);
        writeFileSync(
          join(dir, "index.html"),
          `<html><script type="application/ld+json">${JSON.stringify(nodes)}</script></html>`,
        );
      }
      return spawnSync(process.execPath, [reportScript], {
        cwd,
        env: { VITE_SITE_DOMAIN: "fixture.example" },
        encoding: "utf8",
        timeout: 5000,
      });
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  }

  it("aceita catálogo na Home e provider local ligado à Organization na rota empresarial", () => {
    expect(runPostDeploy().status).toBe(0);
  });

  it("continua exigindo catálogo, Service e vínculo de provedor real", () => {
    for (const change of [
      (path, nodes) => {
        if (path === "/") nodes.pop();
      },
      (path, nodes) => {
        if (path === "/precos-e-politicas") nodes.pop();
      },
      (path, nodes) => {
        if (path === "/empresa-de-ti-curitiba")
          nodes[1].parentOrganization = { "@id": base + "/#outra" };
      },
      (path, nodes) => {
        if (path === "/empresa-de-ti-curitiba")
          nodes[1].telephone = "+999999999";
      },
      (path, nodes) => {
        if (path === "/empresa-de-ti-curitiba") delete nodes[3].provider;
      },
    ])
      expect(runPostDeploy(change).status).toBe(1);
  });
});

describe("confirmação NAP semanal sem inferência da env", () => {
  it("mantém confirmação explícita e bloqueia HTML ausente", async () => {
    const { OWNER_APPROVED_WHATSAPP_NUMBER } =
      await import("../../config/contact-policy.mjs");
    const cwd = mkdtempSync(join(tmpdir(), "oti-nap-fixture-"));
    try {
      const nap = fileURLToPath(
        new URL("../check-nap-whatsapp.mjs", import.meta.url),
      );
      const env = {
        VITE_SITE_DOMAIN: "fixture.example",
        VITE_WHATSAPP_NUMBER: OWNER_APPROVED_WHATSAPP_NUMBER,
      };
      const runNap = (args, overrides = {}) =>
        spawnSync(process.execPath, [nap, ...args], {
          cwd,
          env: { ...env, ...overrides },
          encoding: "utf8",
          timeout: 5000,
        });
      expect(runNap([]).status).toBe(1);
      expect(
        runNap(["--confirm-owner-policy", "--require-all-pages", "--pages=/"])
          .status,
      ).toBe(1);
      mkdirSync(join(cwd, "dist"));
      writeFileSync(join(cwd, "dist/index.html"), "<html></html>");
      expect(
        runNap(["--confirm-owner-policy", "--require-all-pages", "--pages=/"])
          .status,
      ).toBe(1);
      const jsonld = {
        "@type": "Organization",
        name: "Técnico fixture",
        telephone: OWNER_APPROVED_WHATSAPP_NUMBER,
      };
      writeFileSync(
        join(cwd, "dist/index.html"),
        `<html><script type="application/ld+json">${JSON.stringify(jsonld)}</script><a href="https://wa.me/${OWNER_APPROVED_WHATSAPP_NUMBER}">Contato</a></html>`,
      );
      expect(
        runNap(["--confirm-owner-policy", "--require-all-pages", "--pages=/"])
          .status,
      ).toBe(0);
      expect(
        runNap(["--confirm-owner-policy", "--require-all-pages", "--pages=/"], {
          VITE_WHATSAPP_NUMBER: "unknown",
        }).status,
      ).toBe(1);
      expect(
        runNap(["--confirm-owner-policy", "--confirm=fixture", "--pages=/"])
          .status,
      ).toBe(1);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
});
