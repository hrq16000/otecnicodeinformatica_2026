# Motion F4 — layouts comerciais

**Operação:** `OTI-MOTION-F4-COMMERCIAL-LAYOUTS-20261202`  
**Issue:** #580 · **Branch:** `feat/motion-f4-commercial-layouts`  
**Base:** `d51aac6378194acbb218182f9c77828c08f6f0eb` (main após #575)  
**Estado:** implementado; validação remota e revisão de integração pendentes. Sem publicação isolada.

## Direção e alcance

Central de diagnóstico técnica, sóbria e humana: enquadramento de bancada estático (linhas técnicas discretas em desktop), leitura em primeiro plano, painel local com régua de acento, marcadores de capítulo e moldura de fotografias reais já licenciadas. Sem trocar imagens, textos, títulos ou URLs. No mobile, a arte lateral nem é pintada. A foto LCP, os títulos, preços, inputs e CTAs não recebem novas animações.

| Família | Aplicação | Amostra |
| --- | --- | --- |
| `ServicoLandingLayout` | hero estático e marcadores editoriais | `/servicos/manutencao-de-notebook` |
| `CidadeLandingLayout` | hero, painel de perfil local e setas editoriais | `/tecnico-informatica-araucaria` |
| `BairroLocalLayout` | hero, painel de triagem, links; moldura em `BairroFotos` | `/bairros/batel` |
| `BairroMalhaLayout` | hero e capítulos, seta editorial sem deslocar link | `/bairros/campina-do-siqueira` |
| `PageHero` | opt-in comercial em 9 módulos consumidores (10 usos), sem partículas/breathe; moldura estática | `/arrumar-pc/belem`, `/atendimento-domicilio` |
| Campanha | marcador apenas no título do FAQ (abaixo da dobra) | `/oferta-suporte-curitiba` |

6 famílias, 7 rotas de amostra. Inventário de consumidores diretos na base: serviço 1 template compartilhado, cidade 5, bairro local 31, malha 12; PageHero 12 arquivos, sendo 9 comerciais e 3 institucionais preservados. Não inferimos quantidade de URLs a partir de arquivos.

## Motion e escopo reservado

- Único movimento novo: seta decorativa de link editorial existente, 2px em x/160ms, easing `--motion-ease-standard`; usa `--motion-duration-fast`. Só hover com ponteiro fino, nunca touch/teclado/reduced-motion; link e hit target imóveis, foco e navegação nativos. CSS sem JS, listeners, `will-change`, lib ou loop; nada se revela ocultando conteúdo. F1 `559507ff` ainda não integrada: contrato de tokens e `data-reduced-motion` compatível com motor vigente na main; nenhuma cópia do motor. Reconferir na PR de integração conjunta.
- `PageHero` comercial remove efeitos preexistentes de partículas e blur animado; usos institucionais ficam como estavam. `picture`, `srcset`, largura, altura, decoding, loading e alt não mudam. Sem mudança de lógica ou atributos CTA/analytics.
- PRs #512, #484, #489 consultadas. Campanha: nenhum delta de hero, modal, CTAs, conteúdo, preços, imagem LCP ou otimizações F0; somente classe do título FAQ e import CSS, fora dos hunks editoriais conhecidos. #557 intacta. Não toca Home, hubs /servicos e /empresas, blog, root, motor, workflows, dependências ou thresholds.
- SSR, canonical, robots/index policy, JSON-LD, sitemap, breadcrumbs, interlinking, conteúdo regional e regras comerciais mantidos por diff. Não cria dados, rotas ou claims. `PageHero` mantém integralmente a contratação existente; eventual evolução do contrato de CTA é da frente responsável, não desta.

## QA / evidências

- Local: `check:motion-audit` e `check:motion-loading` PASS (55 verificações do loading); TypeScript `transpileModule` das 17 unidades TS/TSX e Lightning CSS PASS; `git diff --check` PASS. CSS 2.589 bytes, 1.128 bytes gzip isolado (não equivale ao delta de bundle).
- `lint:motion` integral local encerrado pelo executor com código 137, sem resultado de lint; disco insuficiente para build paralelo. Não o considerar aprovado. Gates oficiais completos, builds e Lighthouse na CI remota; não relaxar budgets nem atualizar baselines para aprovar.
- `e2e/commercial-layout-motion.spec.ts`: 7 rotas × 390/768/1440, canonical, estabilidade e redução de movimento; 7 casos SSR sem JavaScript/JSON-LD, 7 axe-core Chromium, seta editorial hover/reduced-motion. QA UTMs; não clicar WhatsApp nem enviar dados. Execução dedicada em Chromium/Firefox/WebKit sobre bundle compilado requerida, além dos gates oficiais.
- Performance: baseline Lighthouse e budgets oficiais; não alterar a responsabilidade da F0 nem alegar melhora de LCP sem medição real. Capturar evidências reais de CI antes de integração conjunta. Sem smoke/publicação da produção F4 isolada.

## GO / NO-GO

- GO somente para PR isolada e validação. Merge coordenado após F0/F1 e conciliação das frentes F2/F3/PRs de campanha; `npm run verify` → `npm run build` → `npm run deploy:check`, test:a11y, matriz e Lighthouse verdes. Não publicar esta PR isoladamente.
- Rollback: não integrar ou revert focal da PR, preservando os demais deltas. Nenhum recurso externo ou Lovable Max.
