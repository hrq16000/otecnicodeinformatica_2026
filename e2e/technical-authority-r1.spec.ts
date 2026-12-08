import { expect, test } from "@playwright/test";
import { SITE_URL } from "./site-env";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:8080";
const protocols = [
  "hardware-desempenho",
  "redes-wifi",
  "dados-backup-recuperacao",
];
const paths = [
  "/problemas/computador-lento",
  "/decisoes/trocar-componente-ou-reparar",
  "/servicos/manutencao-de-notebook",
  "/problemas/wifi-instavel",
  "/ferramentas/roteiro-wifi-instavel",
  "/servicos/redes-e-wifi",
  "/decisoes/backup-antes-da-manutencao",
  "/ferramentas/verificador-de-backup",
  "/servicos/recuperacao-de-dados",
  "/solucoes/backup",
  "/seguranca-dos-dados",
  "/tecnico-informatica-curitiba",
  "/tecnico-informatica-sao-jose-pinhais",
  "/atendimento-remoto",
  "/precos-e-politicas",
  "/problemas-reais-e-casos",
];
const visible = (html: string) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");

function checkCanonical(html: string, path: string, noindex: boolean) {
  const canon = [
    ...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi),
  ];
  expect(canon).toHaveLength(1);
  expect(canon[0][0]).toContain(`href="${SITE_URL}${path}"`);
  const robots = [
    ...html.matchAll(/<meta\b[^>]*\bname=["']robots["'][^>]*>/gi),
  ];
  expect(robots).toHaveLength(1);
  expect(robots[0][0]).toMatch(
    noindex ? /noindex/ : /content="index,\s*follow/,
  );
}

test("autoridade: três protocolos visíveis no HTML SSR e destinos realmente existentes", async ({
  request,
}) => {
  const response = await request.get(`${BASE}/autoridade-tecnica`, {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
  const html = await response.text();
  checkCanonical(html, "/autoridade-tecnica", false);
  const body = visible(html);
  expect(body).toContain("não relatos de clientes");
  for (const p of protocols) expect(body).toContain(`id="protocolo-${p}"`);
  for (const title of [
    "Hipóteses a diferenciar",
    "Investigação e ferramentas",
    "Riscos e quando parar",
    "Critérios de conclusão",
    "Segurança dos dados",
    "Escopo e orçamento",
    "O que informar para avaliar o orçamento",
    "Quando autorizar ou pedir nova avaliação",
    "Evidências que você pode conferir na conclusão",
  ]) {
    expect(
      (body.match(new RegExp(`<dt[^>]*>${title}</dt>`, "g")) ?? []).length,
    ).toBe(3);
  }
  for (const path of paths) expect(body).toContain(`href="${path}"`);
  // Validate the existing return trail in main content, not navigation/footer:
  // problem → service → educational scenarios → exact authority protocol.
  const returnTrail: Record<string, string> = {
    "/problemas/computador-lento": "/servicos/manutencao-de-notebook",
    "/problemas/wifi-instavel": "/servicos/redes-e-wifi",
    "/solucoes/backup": "/servicos/recuperacao-de-dados",
    "/servicos/manutencao-de-notebook": "/problemas-reais-e-casos",
    "/servicos/redes-e-wifi": "/problemas-reais-e-casos",
    "/servicos/recuperacao-de-dados": "/problemas-reais-e-casos",
  };
  for (const path of paths) {
    const destination = await request.get(`${BASE}${path}`, {
      maxRedirects: 0,
    });
    expect(destination.status(), path).toBe(200);
    if (returnTrail[path]) {
      const main = visible(await destination.text()).match(
        /<main\b[^>]*>[\s\S]*?<\/main>/i,
      )?.[0];
      expect(main, path).toContain(`href="${returnTrail[path]}"`);
    }
  }
});

test("cenários: noindex preservado, transparência e reciprocidade SSR, sem relatos nem imagem de atendimento", async ({
  request,
}) => {
  const response = await request.get(`${BASE}/problemas-reais-e-casos`, {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
  const html = await response.text();
  checkCanonical(html, "/problemas-reais-e-casos", true);
  const body = visible(html);
  expect(body).toContain("Não são casos reais documentados");
  expect(body).not.toMatch(
    /Custo total:|Cliente comprou|photo-1518770660439|Prejuízo total:/,
  );
  for (const protocol of protocols)
    expect(body).toContain(`href="/autoridade-tecnica#protocolo-${protocol}"`);
});

test("depoimentos: nenhuma prova de cliente construída no SSR sem dados", async ({
  request,
}) => {
  const response = await request.get(`${BASE}/depoimentos`, {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
  const html = await response.text();
  const body = visible(html);
  expect(body).toContain("Nada é gerado automaticamente");
  expect(body).not.toMatch(/id="depoimento-[^"]+"/);
  expect(html).not.toMatch(/"@type"\s*:\s*"(?:Review|AggregateRating)"/);
});
