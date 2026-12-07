# O Técnico de Informática

Portal técnico de informática. Domínio canônico:
**https://otecnicodeinformatica.com.br**

- Marca oficial: **O Técnico de Informática**
- Branch principal: **main**
- Contrato operacional do repositório: [`AGENTS.md`](./AGENTS.md)
- Runbook de publicação: [`docs/runbook-deploy.md`](./docs/runbook-deploy.md)
- Governança das quatro frentes e diagnóstico SEO: [`docs/OTI-F4-GOV-SEO-20261202.md`](./docs/OTI-F4-GOV-SEO-20261202.md)
- Protocolo para PRs antigas: [`docs/GITHUB_QUEUE_SAFETY.md`](./docs/GITHUB_QUEUE_SAFETY.md)
- Curadoria opcional de ferramentas editoriais: [`docs/integrations/open-source-editorial-workflow-2026-11-18.md`](./docs/integrations/open-source-editorial-workflow-2026-11-18.md)

## Como o código chega ao ar

1. O código é mantido no **GitHub** (`main` é a referência).
2. O Lovable **pode refletir** alterações do repositório no ambiente de preview.
3. A **publicação pública precisa ser confirmada no ambiente de deploy**
   (Publish → Update, mais o workflow de borda quando houver mudança de rota).
4. **Build verde não é deploy público.** Um build/gates em verde só indica que a
   rodada está apta a ser publicada.
5. **Indexação pelo Google não pode ser garantida.** Submissão de sitemap e
   IndexNow são pedidos de rastreamento, não promessa de indexação.

Não existe deploy automático a partir de push: nenhum merge em `main` publica o
site sozinho.

## Desenvolvimento local

```sh
npm i
npm run dev
```

Requisitos: Node.js e npm ([instalar com nvm](https://github.com/nvm-sh/nvm#installing-and-updating)).
Variáveis de ambiente: copie `.env.example` para `.env`. Sem env configurada o
recurso correspondente fica **desligado** (fail-closed), nunca com fallback.

## Validação obrigatória antes de publicar

Três comandos oficiais, nesta ordem (eles orquestram todos os gates):

```sh
npm run verify        # lint, testes, rotas, links, órfãs, marca, E-E-A-T, segurança
npm run build         # prebuild + vite build (SSR) + postbuild
npm run deploy:check  # robots, GEO, schema.org, JSON-LD, imagens, indexação
npm run test:a11y     # quando houver ambiente de browser
```

Listar/filtrar passos: `npm run verify:list`, `npm run verify -- --only <script>`,
`npm run deploy:check -- --with-optional`. Detalhes em
[`docs/comandos-oficiais.md`](./docs/comandos-oficiais.md). Os scripts
individuais (`check:*`, `report:*`) seguem disponíveis para diagnóstico.

Preços, garantias e promessas têm fonte canônica em `config/commercial-policy.mjs`, consumida pelo frontend via `src/lib/config/commercial.ts` e pelos scripts Node via `scripts/lib/commercial-policy.mjs`
(resumidos em [`AGENTS.md`](./AGENTS.md#8-preços-garantia-e-promessas-fonte-única)).
As afirmações de confiança são inventariadas por `npm run report:afirmacoes` e
acompanhadas em `/admin/afirmacoes`.

Qualquer falha bloqueia a publicação. Regras de conteúdo, indexação, autoria e
proibições estão em [`AGENTS.md`](./AGENTS.md).

## Stack

Vite · TypeScript · React · TanStack Start/Router · shadcn-ui · Tailwind CSS ·
backend gerenciado (Postgres + auth + storage).

## Domínio

Configuração de domínio no ambiente de deploy (Project → Settings → Domains).
Domínios de outras marcas do ecossistema não podem aparecer em código ou
conteúdo — gate `npm run check:brand-isolation`.


## Security regression gates

The portal backend is managed by Lovable Cloud. Required CI gates validate the
versioned code and an isolated, disposable PostgreSQL/REST environment; they
do not access the managed backend or require an external test user, token or
database credentials. See [SECURITY.md](SECURITY.md) for the evidence and
limitations.

```sh
# Static regression checks plus the isolated, executable security proof
npm run check:security

# Individual layers (no hosted backend access)
npm run check:security-regressions
npm run check:security:isolated
node --test scripts/lib/security-public-data.test.mjs
```

The isolated proof checks effective anonymous and authenticated privileges,
private review/OG/OS data, server-only administrative functions, synthetic JWT
identities, positive controls and deliberately failing mutation controls. A
missing prerequisite or unexpected result fails the proof. The Security and
Security recurring workflows retain Gitleaks, Semgrep, dependency auditing,
RLS checks and the isolated security tests according to their existing scopes.

The historical public-origin diagnostic commands
`check:public-data-exposure` and `check:security-findings` share the same
fail-closed implementation. They are not substitutes for the mandatory isolated
proof: they require valid, project-bound public configuration and explicit
authorization for the target environment. Missing configuration, redirects,
network errors and unexpected statuses fail rather than being counted as
successful security checks. Do not run them against the managed portal during
repository-only maintenance.

A green CI run proves the versioned isolated contracts, not the effective
configuration or deployment of the managed backend. External homologation,
including the proposed atomic OS operations and persistent session revocation,
requires a separately authorized environment and is not implied by CI.
