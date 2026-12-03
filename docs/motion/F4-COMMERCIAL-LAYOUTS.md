# Motion F4 — layouts comerciais

- **Operação:** `OTI-MOTION-F4-COMMERCIAL-LAYOUTS-20261202`
- **Issue:** #580 · **Branch:** `feat/motion-f4-commercial-layouts`
- **Base:** `d51aac6378194acbb218182f9c77828c08f6f0eb` (main após #575)
- **Estado:** PR #583 aberta; implementação e matriz responsiva/SSR aprovadas; gates de integração e acessibilidade abaixo. Sem publicação isolada.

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
- `lint:motion` integral local encerrado pelo executor com código 137 (sem resultado de lint; espaço local insuficiente para build paralelo); focal nos 16 TSX PASS. Integral remoto PASS, build e preview SSR PASS na QA dedicada. Nenhum orçamento ou baseline alterado.
- `e2e/commercial-layout-motion.spec.ts`: 7 rotas × 390/768/1440, canonical, estabilidade e redução de movimento; 7 casos SSR sem JavaScript/JSON-LD, 7 axe-core Chromium, seta editorial hover/reduced-motion. QA UTMs; não clicar WhatsApp nem enviar dados. Execução dedicada em Chromium/Firefox/WebKit sobre bundle compilado requerida, além dos gates oficiais.
- **CI oficial, commit de aplicação `9a600750`:** [47021711962](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47021711962). Unit, integração, build, `verify=0 deploy:check=0` (sequência/isolamento oficial da CI; testes separados), E2E funcional (inclui axe das rotas públicas/empresariais) e E2E visual reduzido aprovados. Gates SEO/indexação/links aprovados (saúde de indexação SSR strict: 0 aviso; 103 páginas/8 gates locais/0 falhas; similaridade cruzada máx. 0,069 em 206 páginas). A auditoria canônicos/âncoras registra alertas não bloqueantes em relatório; não confundir gate aprovado com ausência global de alertas. `check:security`, `check:brand-isolation`, `check:trust-claims`, `check:ai-images` PASS (26 imagens herdadas no baseline, nenhuma nova). [Security](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47021712113), [regressão de segurança](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47021711880) e [gates locais SSR](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47021712217) PASS.
- **Matriz dedicada:** [47021784520](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47021784520): Chromium 34/36 (duas violações axe), WebKit 29/29 aplicáveis (7 axe não aplicáveis). Firefox inicial bloqueado pelo launcher como root; [recuperação](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47022402963) 28/29 aplicáveis, incluindo 21 viewports e 7 SSR. O único erro complementar de Firefox era a hipótese incorreta do teste de hover: headless de Firefox reporta `hover:none`, `pointer:none`, confirmado localmente. O teste agora valida a capacidade real do navegador, incluindo ausência de transform sem ponteiro fino. [Reexecução da spec corrigida](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47022915272) PASS: Firefox 29/29 aplicáveis. Todas as 63 combinações viewport/rota/motor e 21 SSR sem JS aprovadas no código de aplicação original. QA executada em preview SSR de CI (não Lovable, sem envio WhatsApp); workflow isolado exclusivamente em branch QA, não na PR.
- **Acessibilidade:** 5/7 axe mobile sem violações graves/críticas. Bloqueios: `/atendimento-domicilio` regra `definition-list` em `EeatProofsSection`, componente compartilhado com Home que não pertence à F4; `/oferta-suporte-curitiba` regra `color-contrast` em disclaimer de preço (`text-slate-500`, correção já presente na PR #484). Não omitir, ignorar ou contornar os achados para aprovar. [Comparação inicial base exata](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47022738863) não reproduziu a primeira violação (sem espera por conteúdo alvo); [comparação controlada dos dois SHAs](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47023480596) PASS como diagnóstico: dois resultados por SHA, mesmos elementos, mesmos estilos e mesmas violações na base e na F4. Ambos os achados são anteriores à F4. Issue #587 registra o compartilhado E-E-A-T; a correção de contraste segue #484.
- **Performance:** [Lighthouse de serviços](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47021712107) PASS: 8 rotas, 24 medições, limites bloqueantes LCP ≤2.500ms, CLS ≤0,1, TBT ≤200ms, score SEO ≥0,95. Lighthouse oficial desktop PASS; mobile, regressão frente ao baseline e budgets em execução na CI #47021711962; não alegar ganho de LCP sem resultado. Sem alterações de responsabilidade da F0 nem publicação isolada.

## GO / NO-GO

- GO para PR isolada; NO-GO para merge/publicação até a11y das amostras e Lighthouse completo aprovados, e integração coordenada após F0/F1 e conciliação F2/F3/PRs da campanha. Revalidar gates oficiais, test:a11y, matriz e Lighthouse em bundle integrado. Não publicar esta PR isoladamente.
- Rollback: não integrar ou revert focal da PR, preservando os demais deltas. Nenhum recurso externo ou Lovable Max.
