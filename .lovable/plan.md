# OTI-LOVABLE-RUNTIME-RECOVERY-R3 — Diagnóstico da prévia interna (erro 500)

## Evidência coletada (somente leitura)
- HEAD local: `ea70867c` (#634), já à frente de `e6b6d71` (produção). Árvore limpa.
- `GET /` no servidor de prévia interno: **HTTP 500**, reproduzido agora.
- Primeira exceção (dev-server.log), repetida a cada requisição:
  ```text
  TypeError: plugin transform error for src/components/cinematic/cinematic.css?no-inline
  [plugin:@tailwindcss/vite:generate:serve] Invalid declaration:
    `export default "/@oj-start/fs/dev-server/src/components/cinematic/cinematic.css"`
  at loadEntries (@tanstack/start-server-core/createStartHandler.js:27)
  ```
- Falha ocorre em `loadEntries`, antes do handler da app: por isso a Home e toda a navegação caem, e nenhum fallback de erro da app aparece.

## Causa comprovada
`src/routes/__root.tsx:14` importa `cinematic.css?url&no-inline`, enquanto `src/components/home/ContextosBento.tsx:2` importa o mesmo arquivo como CSS puro. No servidor de desenvolvimento, a variante `?url` gera um módulo JS (`export default "<url>"`) que, com a query `no-inline`, ainda passa pelo transformador CSS do Tailwind — que tenta ler JS como CSS e aborta. O build de produção resolve `?url` de outra forma, por isso produção e prévia externa funcionam. Introduzido em `dea00503` (Tech-Noir cinematic). Shift+Atualizar só ajudava enquanto havia cache antigo.

Achado secundário (não bloqueia a prévia): erro de tipos em `HeroTriagem.test.tsx:36` (`exact` em `ByRoleOptions`).

## Correção mínima proposta (quando autorizada)
1. `src/routes/__root.tsx`: trocar `cinematic.css?url&no-inline` por `cinematic.css?url` (mesmo padrão já usado por `styles.css?url` na linha 13), mantendo o `<link rel="stylesheet">` existente. Nenhuma mudança visual, de CTA, fallback ou regra comercial.
2. Alternativa, se o passo 1 não bastar: remover o import duplicado de efeito colateral em `ContextosBento.tsx`, pois o root já carrega a folha.
3. Opcional, em micro-PR separada: corrigir o tipo no teste (`exact` → `name` com regex).
4. Conferir também os dois `?url&no-inline` de `src/lib/clientInit.ts` (carregados só no cliente; manter se não aparecerem no log).

## Critérios de validação
- `GET /` e 5 rotas (/servicos, /problemas/computador-lento, /empresas, /tecnico-informatica-curitiba, /admin/seo) retornam 200 na prévia interna, sem `plugin transform error` no log após reinício limpo.
- Home renderiza com estilos cinematic idênticos (390/768/1440), sem erro de hidratação no console.
- Funil canônico abre a partir de CTA da Home e do header, PF e PJ, com `data-wa-funnel="required"`; nenhum envio real (UTMs QA).
- `npm run verify` e `npm run build` verdes; sem publicação nesta rodada.
