import { expect, test } from "@playwright/test";

const hubs = [
  {
    path: "/tecnico-informatica-curitiba",
    links: [
      "/servicos/conserto-pc/curitiba",
      "/servicos/conserto-notebook/curitiba",
      "/servicos/montagem-de-pc/curitiba",
      "/servicos/pc-gamer/curitiba",
      "/servicos/redes-wifi/curitiba",
      "/conserto-impressora-curitiba",
    ],
  },
  {
    path: "/tecnico-informatica-sao-jose-pinhais",
    links: [
      "/servicos/conserto-pc/sao-jose-dos-pinhais",
      "/servicos/conserto-notebook/sao-jose-dos-pinhais",
      "/servicos/montagem-de-pc/sao-jose-dos-pinhais",
      "/servicos/redes-wifi/sao-jose-dos-pinhais",
      "/servicos/suporte-tecnico-empresarial/sao-jose-dos-pinhais",
    ],
  },
];

for (const hub of hubs) {
  test(`SSR de ${hub.path} liga aos destinos comerciais locais canônicos`, async ({
    request,
  }) => {
    const response = await request.get(hub.path, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    const html = await response.text();
    const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? "";
    for (const path of hub.links) {
      expect(main, `link editorial ausente: ${path}`).toContain(
        `href="${path}"`,
      );
      const destination = await request.get(path, { maxRedirects: 0 });
      expect(destination.status(), path).toBe(200);
      const body = await destination.text();
      expect(body).toMatch(
        /<meta[^>]+name="robots"[^>]+content="index,\s*follow"/i,
      );
      expect(body).toContain(
        `href="https://otecnicodeinformatica.com.br${path}"`,
      );
    }
  });
}

const entries = [
  {
    path: "/servicos/montagem-de-pc/curitiba",
    city: "Curitiba",
    service: "montagem-de-pc",
    count: 2,
  },
  {
    path: "/servicos/conserto-notebook/sao-jose-dos-pinhais",
    city: "São José dos Pinhais",
    service: "manutencao-de-notebook",
    count: 2,
  },
  {
    path: "/servicos/redes-wifi/curitiba",
    city: "Curitiba",
    service: "redes-e-wifi",
    count: 2,
  },
  { path: "/conserto-impressora-curitiba", city: "Curitiba", count: 4 },
];

for (const entry of entries) {
  test(`SSR: ${entry.path} oferece entradas contextuais, sem depender de JS`, async ({
    request,
  }) => {
    const response = await request.get(entry.path, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    const main =
      (await response.text()).match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? "";
    const links = [
      ...main.matchAll(/<a\b[^>]*data-ai-entry-route="[^"]+"[^>]*>/gi),
    ].map((m) => m[0]);
    const contextual = links.filter((link) =>
      link.includes(`data-ai-entry-route="${entry.path}"`),
    );
    expect(contextual).toHaveLength(entry.count);
    const locations = new Set<string>();
    for (const link of contextual) {
      expect(link).toContain('data-wa-funnel="required"');
      expect(link).toContain('data-ai-entry-area-source="route_suggestion"');
      expect(link).toContain(`data-ai-entry-city="${entry.city}"`);
      expect(link).toContain('data-ai-entry-uf="PR"');
      expect(link).toContain('href="/funil-indisponivel"');
      expect(link).toContain('data-wa-editorial-ready="0"');
      if (entry.service)
        expect(link).toContain(`data-ai-entry-service="${entry.service}"`);
      const location = link.match(/data-cta-location="([^"]+)"/)?.[1] ?? "";
      expect(location).not.toBe("");
      locations.add(location);
    }
    expect(locations.size).toBe(entry.count);
  });
}

for (const entry of [entries[1], entries[3]]) {
  test(`CTA hidratado abre a triagem no contexto de ${entry.path}, sem saída externa`, async ({
    page,
    context,
    baseURL,
  }) => {
    const externalNavigations: string[] = [];
    const origin = new URL(baseURL!).origin;
    await context.route("**/*", async (route) => {
      if (new URL(route.request().url()).origin === origin)
        return route.continue();
      if (route.request().isNavigationRequest())
        externalNavigations.push(route.request().url());
      return route.abort();
    });
    await page.goto(
      `${entry.path}?utm_source=qa&utm_medium=e2e&utm_campaign=dominancia_local_r1`,
      {
        waitUntil: "domcontentloaded",
      },
    );
    await page.waitForFunction(
      () =>
        document.documentElement.dataset.hydrated === "1" &&
        (window as unknown as { __waFunnelIntentReady?: boolean })
          .__waFunnelIntentReady === true,
    );
    const cta = page
      .locator(
        `main a[data-ai-entry-route="${entry.path}"][data-wa-funnel="required"]`,
      )
      .first();
    await expect(cta).toBeVisible();
    await cta.click();
    await expect(
      page.locator('[role="dialog"][data-triage="1"]'),
    ).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(entry.path);
    expect(new URL(page.url()).searchParams.get("utm_campaign")).toBe("dominancia_local_r1");
    expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem("utm_payload_v1") ?? "{}"))).toMatchObject({ utm_source: "qa", utm_medium: "e2e", utm_campaign: "dominancia_local_r1" });
    expect(externalNavigations).toEqual([]);
    expect(context.pages()).toHaveLength(1);
  });
}
