# F2 — Home cinematográfica

**Ordem:** OTI-MOTION-F2-HOME-20261202 · 02/12/2026 (BRT)
**Branch:** `feat/motion-f2-home` · base da auditoria e do ensaio `f0a1225780df0a121f50f69a1bfc5013d087b4d6`
**Base reconciliada para entrega:** `e9da63d7ca1a66c7d8f225b1c0b7c762fbf63c5c` (três commits posteriores; catálogo /servicos, testes SEO, auditoria de claims e ledger, sem sobreposição aos arquivos F2).
**Estado:** delta editorial implementado; QA isolada concluída, CI/SSR integral e Lighthouse pendentes; **NO-GO para integrar/publicar isoladamente**.

## Direção de arte e delimitação

Técnica, humana, precisa. A fotografia licenciada documenta situações de trabalho, não substitui a triagem. A hierarquia reforça o núcleo de informática, com os quatro contextos complementares legíveis em sequência. Preservam-se Outfit/Figtree, verde técnico, papel neutro, fotos, créditos, copy e links existentes. Nada de vídeo, canvas, fundos animados ou nova biblioteca.

A leitura da baseline mostrou que a grade de seis colunas deixava um buraco e uma grande área vazia no card dominante; a imagem principal era tão baixa quanto as secundárias. A solução é o bento de quatro colunas no desktop (núcleo 2×2 e quatro cards 1×1), duas colunas no tablet (núcleo em largura total), uma no mobile. A foto dominante ganha profundidade e preenche seu compartimento; o título editorial recebe contraste e respiro. Na faixa fotográfica, o primeiro quadro recebe maior largura no desktop, os créditos continuam legíveis e alinhados. No mobile, os cards secundários têm proporção 2:1.

Implementação deliberadamente restrita:

- `src/components/home/FaixaFotografica.tsx`: apenas import da folha local, preservando JSX.
- `src/components/home/home-editorial-motion.css`: estilos para as duas regiões SSR com `aria-labelledby="contextos-h2"` e `aria-labelledby="faixa-fotos-h2"`. Ambas são usadas exclusivamente por `src/pages/Index.tsx`. Nenhuma regra global nova; nenhum wrapper, listener, observer, estado ou alteração de DOM.
- Este checkpoint e evidência visual em `docs/motion/evidence/`.

## Concorrência e contrato F1

| PR inspecionada | Interseção / decisão |
| --- | --- |
| [#512](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/512) | ContextosBento, HeroTriagem, Index e CSS cinematográfico de motion; não sobrescrever. |
| [#447](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/447) | Index; não editar. |
| [#537](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/537) | ContextosBento, HeroTriagem, DiagnosticoIa, HomeChatTriagem, Index e outras seções; não editar. |
| [#548](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/548) | Index e DiagnosticoIa; não editar. |
| [#556](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/556) | Motor/chat/bridge e componentes de triagem; não editar. |

Leitura de AGENTS.md, EMIL_DESIGN_ENGINEERING, ANTI_GENERIC_EXPERIENCE e inventário F0 proposto na [#568](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/568). F0 ainda NO-GO; LCP/TTFB mobile e baseline oficial pendentes de homologação. Na checagem final, branch F1 `feat/motion-f1-engine` existia, porém sem commit próprio avançado (ahead 0, behind 3); contrato F1 ainda não disponível. Não há motor novo: a F2 usa `homePhotoDrift`, `home-cinematic-frame` e o respeito a `data-reduced-motion` do sistema existente. A F1 deve manter os seletores semânticos e reconciliar a trilha antes da integração coletiva; se mudar o markup, revisar a regra local.

## Motion e degradação

- Apenas as três fotografias da faixa recebem deslocamento decorativo existente, com pequenas diferenças de faixa de entrada (0/10/20%) na scroll timeline quando suportada e ponteiro fino. Sem stagger em listas, sem animar textos, links, dimensão do layout ou CTA. Mantida a inclinação ornamental existente, não ampliada.
- Toque/coarse/sem hover: movimento desativado. Reduced motion: sem translate/scale/transform/animation. Sem suporte a timeline: apresentação estática, sem JS novo. A opacidade da foto é 1 mesmo sem hidratação, sem depender de `data-loaded` para disponibilizar a imagem.
- Conteúdo editorial SSR e ordem semântica intactos. Nenhuma alteração em H1, HeroTriagem, Chat IA, formulários, WhatsApp, preços, claims, analytics, Canonical, SEO, root, estilos globais, CI ou dependências.

## Evidência visual e QA

Capturas **reais** da renderização isolada, comparação base/delta, viewport de altura 844px, reduced motion ativo; recortes até 844px de cada região, lado a lado (não imagens criadas). O ensaio abriu os componentes reais ContextosBento, FaixaFotografica, FotoLicenciadaImg, SmartImage, MotionProvider e a seção RedeETriagem original, via renderToString + hydrateRoot com React do lockfile, bundle local Rolldown, CSS Tailwind compilado das classes reais e arquivos de fontes/fotos locais. Sem envio de formulário, acesso ao WhatsApp, API de IA ou autenticação; fetch fora do ambiente local bloqueado no ensaio de layout. **Não confundir o fixture com o aplicativo TanStack SSR completo nem com produção.**

| Viewport | Capturas (antes / depois) | Altura bento (px) | Altura faixa (px) | Overflow / imagens / a11y |
| --- | --- | ---: | ---: | --- |
| 390×844 | [Mobile](evidence/home-390.webp) | 2679 → 2857 | 1350 → 1436 | 0 / 8 de 8 / axe 0 |
| 768×844 | [Tablet](evidence/home-768.webp) | 2019 → 1923 | 584 → 575 | 0 / 8 de 8 / axe 0 |
| 1440×844 | [Desktop](evidence/home-1440.webp) | 1618 → 1421 | 658 → 752 | 0 / 8 de 8 / axe 0 |

O aumento vertical mobile é deliberado pela área da foto e legibilidade da legenda, abaixo da triagem; não há espaço em branco artificial ou nova área antes do conteúdo principal. O foco de teclado foi conferido no primeiro link do bento: outline sólido com cor de acento nos três tamanhos. Axe-core: zero violações nas duas regiões para tags WCAG 2A/AA, 2.1 A/AA; não implica conformidade integral. Todas as oito imagens têm alt e carregaram; os 19 links (href, texto e tabIndex) são idênticos antes/depois em cada largura; nenhuma exceção JS do fixture. Contrato de scroll + hover replicado do teste existente `e2e/visual-reduced-motion.spec.ts`: aprovado em 390/768/1440 com ponteiro fino, animação homePhotoDrift variando com a posição, transform hover ativo, reduced motion desativando os quatro atributos e largura/altura do frame invariáveis. Perfil iPhone 13 emulado via CDP (5 pontos de toque, coarse e hover:none) com e sem JS: 3/3 fotos decodificadas, opacidade 1 e nome/transform/translate none.

### Comparação de desempenho (local, dois componentes e dependências)

Amostra única por largura, Chromium headless, mesmo fixture e rede loopback; não representa métricas de campo, mediana Lighthouse ou LCP da Home completa. As capturas e timings abaixo antecedem somente o reforço final de opacidade estática (sem mudança visual em reduced motion); o teste de contrato e fallback foi repetido após esse reforço.

| Viewport | LCP antes → depois (ms) | CLS antes → depois | TTFB antes → depois (ms) |
| --- | ---: | ---: | ---: |
| 390 | 72 → 92 | 0 → 0 | 8,2 → 8,3 |
| 768 | 68 → 80 | 0,000010 → 0,000017 | 2,5 → 5,4 |
| 1440 | 92 → 92 | 0,000003 → 0,000558 | 2,6 → 4,6 |

CLS local abaixo de 0,02 em todos. LCP +20/+12/0 ms nessa amostra; não alegar ganho de LCP. HTML do fixture idêntico byte a byte (38.450 B incluindo shell de QA); JS minificado idêntico byte a byte (234.692 B); CSS final 93.564 → 99.355 B bruto, 15.752 → 17.070 B gzip (+1.318 B). Nenhuma nova imagem baixada ou dependência. INP real, LCP da primeira dobra, bundle completo, snapshots oficiais e Lighthouse mobile/desktop continuam pendentes.

## Gates e entrega

| Validação | Resultado nesta rodada |
| --- | --- |
| `npm run check:motion-audit` | PASS, 1.530 arquivos analisados na base reconciliada (1.526 na inicial) |
| `npm run check:motion-loading` | PASS, 55 verificações |
| `npm run check:cta-funnel` | PASS, gate estático de proteção CTA; nenhuma interação/submissão de funil real |
| ESLint motion no TSX alterado | PASS |
| `git diff --check` | PASS |
| `npm run lint:motion` integral | BLOQUEADO, processo encerrado exit 137 por recursos |
| Vite/TanStack SSR dev | BLOQUEADO, processo encerrado exit 137 na inicialização; repetição com limite de heap não disponibilizou a rota |
| Build, verify, E2E integral e Lighthouse oficial | PENDENTES, sem fingir aprovação |

Atributos comerciais, UTMs, revisão antes de WhatsApp, rastreamento e roteamento estão **preservados por ausência de alteração**, e o gate CTA estático passa; a QA fim a fim em ambiente integrado permanece necessária. O CSS é escopado por regiões, não por qualquer âncora / botão global. Campo, preço e evento comercial não recebem alteração.

**Handoff F6/QA:** consumir F1 homologada, verificar o CSS no build SSR sem regressão de primeiro viewport, executar `npm run lint:motion`, `npm run verify`, `npm run build`, `npm run deploy:check`, `npm run test:visual:reduced-motion`, `npm run lh:desktop`, `npm run lh:mobile`, `npm run perf:budgets` e teste manual contextual (390/768/1440, teclado, URL/scroll, UTMs, revisão, sem enviar mensagens). Conciliar PRs concorrentes antes do merge coletivo. Não atualizar snapshots/thresholds para mascarar teste; não publicar isoladamente. Rollback do delta: retirar a importação local + stylesheet (capturas e doc podem permanecer como histórico).

## R2 — compatibilidade com F1 e avanço da CI (02/12/2026 BRT)

Contrato publicado na [PR #579 / F1-ENGINE.md](https://github.com/hrq16000/otecnicodeinformatica_2026/blob/feat/motion-f1-engine/docs/motion/F1-ENGINE.md), HEAD `559507ff11ba9420868d5d7cee48749d7dc771c9`. F1 ainda draft e fora da main. A F2 passa a consumir a política hidratada `data-oti-motion` do provider existente, sem importar runtime ausente na main, duplicar provider ou keyframe. Com F1 ativa, o recorte das três fotografias usa o keyframe compartilhado `oti-motion-parallax` (amplitude ±4px), trilho preexistente do frame, escala fixa 1,06 e sem tilt simultâneo. Somente desktop ≥1024 com hover/pointer fine, preferência favorável e suporte à timeline. Demais condições, incluindo política estática, foco no quadro, reduced motion e toque, desabilitam animação; a foto continua visível. Com provider anterior (sem marcador F1), preserva-se exatamente o contrato legado para não regressar a PR independente. O CSS local é a única adaptação de runtime nesta rodada; nenhum arquivo pertencente à F1/F6 foi modificado.

**Ensaios isolados adicionais:** fixture compilado com o código real de MotionProvider, motion.ts e engine.css da F1 acima, somado ao CSS e JSX da F2. Chromium 390/768: animação/transform/translate/scale none, opacidade 1. 1440: `oti-motion-parallax` ativo, transform medido de -2,20 px a +1,66 px em duas fases de scroll (limite ±4 px), escala fixa 1,06. Foco e troca dinâmica para reduced motion desabilitam os quatro atributos nos três viewports, sem alterar as dimensões do quadro, sem exceção JS. Toque iPhone 13 emulado com/sem JS: três imagens opacas e decodificadas, sem motion. Fixture com provider legado: contrato de scroll/hover/reduced motion original passa a 390/768/1440. Gates estáticos motion-audit/loading/CTA permanecem aprovados. O HTML do fixture permanece idêntico (38.167 B de markup; JS da F2 isolada 234.692 B); mudança da política F1 foi validada sem editar o teste global.

**CI real do HEAD anterior `cc67eba3` da PR #578:** [run 47020116872](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47020116872). Unit + integration, build, verify + deploy:check, gates SEO e indexação: PASS. E2E Chromium focado 72 PASS/4 skip, Firefox 31 PASS, a11y empresarial 24 PASS. A11y pública: 31 PASS, 1 flaky `color-contrast` em `/como-funciona` (rota fora das duas regiões F2), rerun automático do teste passou, mas a CI corretamente falhou pelo flaky. Lighthouse ainda em execução na consulta. Security, recurring scan e Gates locais diários SSR real: PASS. Tentativa de reexecutar só e2e-functional durante o run rejeitada pelo GitHub (run em execução). O novo HEAD dispara nova CI, não se transfere aprovação do anterior. Não alterar `/como-funciona`, spec de axe, workflows, snapshots ou budgets nesta frente.

**Handoff à F6:** no candidato integrado com F1, atualizar a expectativa funcional de `e2e/visual-reduced-motion.spec.ts` para a política publicada: largura <1024 ou touch fica estática, desktop fine usa o motor comum, foco/reduced-motion desliga tudo. A versão atual do teste legado exige movimento a 390/768 quando o ponteiro é fino; essa expectativa é correta apenas sem F1. A mudança é de contrato de comportamento, não de tolerância nem de gate numérico. Validar a suíte integrada, a11y pública (inclusive investigar flake se repetir), LCP e budgets reais, e conferência de funil antes da publicação coletiva. F0 #577 e F1 #579 ainda NO-GO; branch F6 observada na main, sem delta integrado nesta consulta. **F2 apta para revisão técnica de F6, não homologada para publicação isolada.** Nenhum merge, deploy ou Lovable realizado.

## R3 — correção da faixa no candidato F6 (03/12/2026 BRT)

A F2 já foi absorvida e conciliada na PR [#586](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/586), candidato anterior `d8b318f4`. CI [47023623916](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47023623916): build/verify/deploy:check, Lighthouse e E2E funcional aprovados; job visual [143973421434](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47023623916/job/143973421434) falhou nos três tamanhos da faixa (computed `transform: matrix(1, 0, 0, 1, 0, 0)` após foco, esperado `none`).

**Causa reproduzida:** Lightning CSS 1.33.0 (lockfile) funde `transform:none;translate:none;scale:none` em `transform:translate(0,0)scale(1)`. A matriz identidade materializa um contexto de transformação mesmo sem deslocamento. A F2 corrigiu exclusivamente o reset de `home-editorial-motion.css` para valores CSS iniciais explícitos, que o minificador preserva; nenhum ajuste de testes/workflows/thresholds, sem mudança global. Foi aplicado no candidato consolidado, não mediante nova PR isolada.

**QA focal em Chromium via Playwright sobre o CSS real F6+F1 minificado com Lightning CSS 1.33.0 (targets Chrome/Edge 111, Firefox 114, Safari 16.4):** reproduzido o erro em 390/768/1440 com a regra anterior; após a correção, foco e reduced motion retornam `animation-name/transform/translate/scale: none`, opacidade 1, geometria invariável nos 3 viewports. Desktop 1440 preserva `oti-motion-parallax`, deslocamento de -2,33 a +4 px em duas fases de scroll, dentro do contrato F1. Validou-se a cascata minificada em fixture focal, não a Home SSR integral; CI do novo SHA continua obrigatória.

**Outros bloqueios da F6 no run anterior (fora do escopo F2):** axe `definition-list` em `/atendimento-domicilio` e `/oferta-suporte-curitiba`; geometria da seta editorial intermitente (diferença Y 24 px); timeout do botão Continuar desabilitado no funil em 390/768/1440, classificado flaky no conjunto visual. F6 e frentes proprietárias devem corrigir/revalidar antes do merge. A F2 não alterou funil, rotas, CI, SEO ou regras comerciais. Publicação individual segue proibida.
