# F5 — Conteúdo editorial

**Operação:** OTI-MOTION-F5-EDITORIAL-20261202
**Branch:** `feat/motion-f5-editorial`
**Base:** `d51aac6378194acbb218182f9c77828c08f6f0eb` (main, integração #575)
**Coordenação:** issue #567, inventário #568, recuperação F0 #577, motor F1 #579.
**Estado:** implementação concluída; homologação integrada pendente; não publicar isoladamente.

## Escopo e isolamento

Inventário #568, AGENTS.md e guias EMIL/ANTI_GENERIC foram consultados antes das alterações.
As PRs concorrentes foram conciliadas por lista de arquivos. O CTA editorial compartilhado
(reservado também pelas PRs #501, #537, #493 e #540), FAQ de artigos, registros de conteúdo,
contratos comerciais, SEO e dados não foram alterados. Nenhuma mudança na Home, Serviços,
Empresas, layouts comerciais, root, estilos globais, motor de motion, CI ou dependências.

A F5 entrega uma folha CSS opt-in importada somente por superfícies editoriais.
Não há novo JavaScript de motion. As classes de apresentação melhoram hierarquia, comprimento
de linhas, respiro, quebra de textos, foco visível e contraste de alguns elementos do masthead.
No Blog, BlogPost, FAQ, ProcedimentosPlaca e ProblemasHub, wrappers de reveal foram substituídos
por contêineres estáticos; partículas, shimmer e animações decorativas contínuas desses mastheads
foram eliminados. Não há espera para leitura, scroll scene, tilt ou parallax.
Cards têm feedback de borda sem deslocamento físico, com foco em teclado e hover apenas
quando o dispositivo oferece ponteiro fino. O Atlas passa de cinco colunas comprimidas no
tablet para três, preservando a ordem da trilha.

Contrato F1 (#579): `--oti-motion-fast`, `--oti-motion-standard`,
`html[data-oti-motion="enabled"]` e `html[data-reduced-motion="true"]`.
Sem esse contrato ativo, o feedback é instantâneo (0 ms). A consulta de preferência do
sistema também impede transições quando há redução de movimento. Não se introduz um provedor
concorrente; a leitura permanece disponível mesmo sem JavaScript.

## Rotas e superfícies auditadas

| Família | Superfícies com alteração de apresentação |
| --- | --- |
| Blog | /blog, /blog/:slug |
| Guias | /guia-tecnico-informatica, /guias/:slug; AtlasTrilhas |
| Glossário | /glossario, /glossario/:termo |
| Decisões | /decisoes, /decisoes/:slug |
| Entidades | /entidades, /entidades/:slug |
| Problemas | /problemas, template ClusterProblemaPage, /problemas/computador-lento, /problemas/notebook-nao-liga |
| Soluções | /solucoes, template ClusterSolucaoPage |
| Ferramentas | /ferramentas, apresentação do template FerramentaChecklist |
| Informativas | /faq, /autoridade-tecnica, /problemas-reais-e-casos, /procedimentos-placa, /quando-nao-compensa, /seguranca-dos-dados |

Templates com uso misto comercial e fluxos transacionais foram mantidos fora da frente.
Em FerramentaChecklist, apenas título e introdução receberam classes; controles, estado e
handlers são os originais. Os demais componentes compartilhados continuam intactos.

## Evidência de preservação SEO e funcional

- Comparação AST antes/depois em **25/25 arquivos TSX**: equivalência após normalizar
  somente classes, import CSS, wrappers visuais, partículas e atributos decorativos removidos.
  Textos JSX, claims, headings, IDs, destinos de links, expressões, chamadas de negócio,
  propriedades de SEO, loaders e dados permanecem equivalentes.
- SSR isolado com React renderToStaticMarkup: 6 superfícies, antes e depois, sem código de
  hidratação. Após eliminar somente atributos class/style, as assinaturas DOM completas
  permaneceram idênticas. Metadados PageSEO e objetos dos slots JSON-LD capturados nos
  componentes também permaneceram idênticos (AtlasTrilhas não possui metadados próprios).
- Contagens verificadas no HTML inicial das fixtures:

| Superfície | Headings | Links |
| --- | ---: | ---: |
| AtlasTrilhas | 80 | 183 |
| Glossário | 27 | 29 |
| Ferramentas | 10 | 11 |
| Decisões | 13 | 26 |
| Entidades | 14 | 25 |
| Soluções | 10 | 8 |

O teste versionado verifica trilhas e links do Atlas, disponibilidade inicial do conteúdo
e compatibilidade com a política F1. A prova de canonical/JSON-LD da resposta HTTP completa
ainda depende do build integrado; nenhuma URL, claim, registro ou heading semântico foi
editado.

## Medições de laboratório (isoladas, não Core Web Vitals de produção)

Metodologia: gerar HTML com os componentes reais e seus dados nas duas versões, com
React SSR estático; stubs para Header/Footer/Breadcrumbs, analytics, router e captura
de SEO, sem integrações externas ou envio de WhatsApp. Usar o CSS global já compilado
da baseline anterior em ambas as versões, as mesmas fontes/preloads do root e acrescentar
apenas o CSS F5 à candidata. Servir em HTTP local; Chromium com viewport 390/768/1440,
preferência reduced-motion e uma navegação por superfície e viewport/versão. Capturar
PerformanceObserver LCP/CLS, overflow, erros e foco; 36 navegações no total.
Uma execução exploratória sem os preloads reais apresentou CLS de 0,182 em Entidades a
768 px; a repetição final reproduziu os mesmos preloads do root em ambos os lados.
Este ensaio mede a apresentação isolada, não o SSR completo, hidratação, TBT ou INP.
As medianas abaixo são de seis superfícies diferentes, não uma série de repetições
da mesma URL. Não as usar para liberar o gate F0.

| Viewport | LCP mediano antes | LCP mediano depois | CLS máximo antes/depois | Overflow candidata |
| --- | ---: | ---: | ---: | ---: |
| 390 px | 38 ms | 40 ms | 0 / 0 | 0/6 |
| 768 px | 36 ms | 30 ms | 0 / 0 | 0/6 |
| 1440 px | 38 ms | 28 ms | 0 / 0 | 0/6 |

- 18/18 candidatas com título visível, sem overflow ou erros JS, sem transição de
  movimento, foco visível de 2 px no link ou card que o contém.
- Atlas: 1/3/5 colunas nas três larguras.
- Axe WCAG 2.0/2.1 A/AA em três fixtures candidatas mobile (Glossário, Ferramentas e
  Decisões): zero violações relatadas; não representa uma certificação de todo o portal.
- CSS novo: 3.378 bytes, 1.186 bytes gzip isolado. Sem novos módulos de runtime JS.

## Gates e reprodução

Executar na raiz, com lockfile e ambiente oficiais:

    npm run check:motion-audit
    npm run check:motion-loading
    npm run check:editorial-governance
    npx vitest run --project unit --maxWorkers=1 --pool=threads src/components/editorial/__tests__/f5-presentation.test.tsx
    npm run lint:motion
    npm run verify
    npm run build
    npm run check:editorial-governance:dist
    npm run test:visual:reduced-motion

| Gate | Resultado local |
| --- | --- |
| git diff --check | PASS |
| check:motion-audit | PASS, 1.531 arquivos |
| check:motion-loading | PASS, 55 verificações |
| check:editorial-governance | PASS, 207 artigos, 49 revisões suplementares, 120 aprovados, 108/108 owners renderizáveis |
| Vitest F5 direcionado | PASS, 3/3 testes; configuração oficial, 1 worker |
| 8 suítes unitárias relacionadas | Interrompidas pelo executor (exit 137), inclusive tentativa serial |
| lint:motion global | Interrompido pelo executor (exit 137) |
| verify/build/SSR HTTP e Lighthouse oficiais | Pendente de execução no CI da branch e validação integrada |

Não foram relaxados thresholds, testes, segurança, regras de consentimento ou indexação.
A F6 deve validar os 3 viewports em build real, inclusive teclado, navegação, SSR/canonical,
JSON-LD, reduced motion e CWV (LCP, CLS, TBT e interações), e revisar a conciliação com a F1.
O resultado F0 (#577) continua independente e não é liberado por esta PR.

## Decisão

**GO para revisão/CI da F5; NO-GO para merge/publicação isolada.**
Rollback: reverter apenas o commit F5, sem reescrever histórico nem afetar as outras frentes.
