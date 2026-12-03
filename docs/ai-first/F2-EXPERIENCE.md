# OTI IA FIRST — F2 / experiência conversacional
**Código:** OTI-IA-FIRST-F2-DESIGN-20261203 · issue #591 · contrato universal PR #592.
**Branch:** feat/ai-first-f2-experience. Base de integração: F1 `b5b49fbb915737e4cd5cfa99f113cf059942e090` (contrato v1), originalmente main `b70ace4521c926a6febe3da6b23a781c6315e9e0`. Não publicar de forma isolada.

## Entrega visual e fronteiras
- Home: H1, foto licenciada, texto comercial, preço, navegação de sintomas (links SSR preservados), quatro caminhos de recuperação e SEO existentes; o relato é a interação principal e não há uma segunda caixa de IA mais abaixo. As sugestões inserem texto editável, sem enviar automaticamente.
- ErrorRecovery: logo oficial configurável para fundo escuro, dimensões reservadas, circuito/efeito existente, H1/status/robots, terminal, busca e navegação HTML preservados. Composer antes dos controles de recuperação; links independentes permanecem disponíveis. A recuperação catastrófica estática em `src/lib/error-recovery.mjs` e root são fronteiras externas a esta alteração.
- Superfície visual escopada, sem novas deps, animações de entrada, bloqueio de SSR ou coleta de GPS. Estados de foco, etiquetas, status aria-live, aviso genérico de falha, controle de 44px, CSS responsivo e reduced motion. Sem telemetria de relato, sem URL com descrição e sem storage do compositor.
- Não há alteração em preços, funil, motor, chatBridge, máquina, root, CTA global, layouts comerciais, SEO ou workflows.

## API pública para F3
`import { ConversationalEntry, canonicalEntryAdapter, type EntryContext, type EntryAdapter } from "@/components/ConversationalEntry";`
- Props: `context` (surface, ctaLocation, message públicas e route apenas quando inequívoca), `suggestions` ({label,text}[]), `adapter`, `title`, `placeholder`, `fallbackHref` e `fallbackLabel`. `onManual` opcional para abertura canônica em superfície saudável sem adaptador.
- `EntryAdapter.analyze(request)` recebe relato, eventual resposta, estado opaco anterior, edições explícitas e AbortSignal; devolve summary, fields com proveniência/catálogo, question opcional e state opaco. `continue(request)` retorna requested/unavailable. Requested não é confirmação visual de modal; F3 deve comprovar efetiva abertura e foco. Nunca enviar WhatsApp diretamente.
- `canonicalEntryAdapter` consome `triagemChat({ data: { mensagens, known } })` e `entrada` v1 da F1; carrega catálogo e bridge sob demanda. O bridge recebe o dossiê estruturado, sem transcript no argumento legado. Escolhas técnicas editáveis usam opções canônicas e são marcadas confirmadas; dependências incompatíveis são descartadas para validação canônica. Localidade/derivação técnica são informativas; corrigir no relato ou na etapa oficial (não inferir nem inventar localidade).
- As escolhas, relato e estado da interface estão em memória. A F1 precisa garantir minimização no servidor **antes** do gateway, aplicação de entrada/edições e persistência autorizada; F3 precisa conectar contexto/atribuição e abertura no root de recuperação. A ponte vigente na main usa origem Home e armazenamento de sessão; não considerar a versão legada uma integração homologada. Sem versão v1, análise falha com aviso e links independentes. Não habilitar release parcial.
- Exemplo F3: contexto `{surface:"campaign", route:"/oferta-suporte-curitiba", ctaLocation:"oferta_curitiba_composer", message:"Quero orientação pela campanha Curitiba/RMC."}`, sugestões específicas da campanha, `adapter={canonicalEntryAdapter}`, fallback oficial. Não inferir que visitante mora em Curitiba. Não copiar o componente ou criar segunda sessão.

## Evidências e gates
- Vitest local isolado (deps existentes, componente real, adaptador/integradores mockados): **7/7 PASS em 2 arquivos**. SSR estático com fallback e sem nome de campo de relato; edição, estado, pergunta, não duplicação de análise, falha sem exposição de mensagem, handoff estruturado, extensão ausente e erro independente.
- TS/TSX: transpileModule sem erros sintáticos dos arquivos de runtime e testes iniciais. Isso NÃO equivale ao typecheck/build completo do repo.
- Chromium local indisponível: instalação Playwright sem binário headless; `/usr/bin/chromium` é wrapper sem `/usr/lib/chromium/chromium`. Tentativas reais de teste 390/768/1440 interrompidas pelo ambiente, não há métricas visuais, screenshots ou Lighthouse validados. CSS preparado para essas larguras; QA F3/F6 deve medir no preview integral.
- Checkout local completo do repo indisponível; CI oficial na PR deve executar verify, build, deploy:check, SSR e E2E; não alegar aprovação antes dos respectivos resultados. Executar `npm run test:unit -- --run` ou `npx vitest run src/components/ConversationalEntry`, `npm run verify`, `npm run build`, `npm run deploy:check`, Playwright 390/768/1440 e inspeção 404/5xx.
- Preservação SEO por escopo/diff: Index mantém PageSEO e JSON-LD; links de sintomas e pilares continuam SSR; ErrorRecovery não altera title, meta robots/noindex, status (root intacto) nem supressão JSON-LD. Confirmar HTML e códigos HTTP reais após integração.

**Estado:** implementação F2 entregue para revisão; NO-GO para release isolada. PR empilhada sobre contrato F1; integrar núcleo F1 e F2/F3 em release coordenada, validar entrega real sem lead/WhatsApp de teste. Rollback focal dos arquivos F2 sem reescrever histórico.

## Ordem final — continuidade da PR #593 (03/12/2026)

Este checkpoint substitui os limites e a descrição legada do adaptador registrados acima. HEAD inicial da F2: `d47bd4aa6ac016e78080c9d26282d038addd5df3`. Runtime integrado e revalidado: F1 `5714af854420f4b2ec50576d0dc4b12812a27c35` (PR #596). Sem reiniciar a branch, sem duplicar motor e sem publicar.

- Home: composer central de alto contraste navy/menta, continuidade visual da 404 com foto oficial existente, sugestões editáveis, links SSR de sintomas e entrada manual. Retirada da solicitação automática de geolocalização na seção diferida da Home. Header/logo existentes preservados. 404 usa o runtime canônico; 500 preserva recuperação local quando o runtime não está disponível. Os links HTML independentes permanecem.
- Adapter: `triagemChat({data:{mensagens,known,preset}})` usa apenas escolhas confirmadas em known e preset público resolvido da rota F3; o dossiê v1 revisado e o relato agregado em memória são repassados a `openFunilComChat({entrada}, relato, context.ctaLocation)`. O relato não integra eventos, URL, analytics ou storage. Localidade e condições continuam sob validação F1. Entrada manual sem relato abre o mesmo funil mediante evento com origem/mensagem pública contextual; não inventa diagnóstico. 500 não depende desse bridge para recuperação.
- Analytics: restaurados `hero_sintoma_chip`, `hero_triagem_busca`, `home_busca_sintoma` e navegação originais; classificação legada somente para taxonomia analítica, sem gerar diagnóstico paralelo. GA4 e atribuição first-touch/UTMs preservados, valores públicos validados, sem relato bruto ou conversão gerada artificialmente. Snapshot do contrato não alterado.
- Integração DiagnosticoIa: mudanças F1 reconciliadas com teste adicional de limpeza da memória entre casos, ausência de PII na sessão, revisão e termos reais obrigatórios, sem abertura antecipada de WhatsApp. 17 testes de integração de DiagnosticoIa/HomeChatTriagem passaram no runtime final.
- Testes focados: **14/14 unitários + 17/17 integração**, total 31 em 6 arquivos. `check:analytics-event-contract`: 8 canônicos, 59 emitidos, sem divergências. CSS adicional Hero: 722 bytes gzip (arquivo isolado, não equivale ao delta do bundle total).
- `npm run verify` interrompido duas vezes em `lint:motion` pelo ambiente (137/Killed; lint Biome concluiu antes). Na terceira execução com `--continue` e heap limitado, lint:motion passou (6,5s); suíte integral test terminou em 137. Os gates independentes continuaram. Nenhum gate oficial modificado. Servidor completo Vite SSR encerrado pelo ambiente antes da navegação; E2E real, Lighthouse, performance de produção e homologação HTTP do root ainda dependem da árvore integrada/CI.

### Evidência visual F4 — Chromium 141, componentes reais em fixture isolada

Capturas em 390, 768 e 1440 px, usando os componentes React e CSS reais; renderToString + hydrateRoot; dependências de servidor/bridge simuladas somente para o navegador isolado (sem chamada externa nem lead). Status HTTP da fixture NÃO comprova HTTP do root. Header global não compõe a fixture de Home. Métricas de escopo do composer: 9/9 teclado e foco, overflow horizontal zero, transições reduzidas a ≤ 0,01ms, nenhuma violação axe WCAG 2.x A/AA, nenhum erro de hidratação/console; logo carregado nas 6 capturas de recuperação.

| Superfície | 390 px | 768 px | 1440 px |
| --- | --- | --- | --- |
| Home | [390](evidence/f2/home-390.jpg) | [768](evidence/f2/home-768.jpg) | [1440](evidence/f2/home-1440.jpg) |
| 404 | [390](evidence/f2/404-390.jpg) | [768](evidence/f2/404-768.jpg) | [1440](evidence/f2/404-1440.jpg) |
| 500 | [390](evidence/f2/500-390.jpg) | [768](evidence/f2/500-768.jpg) | [1440](evidence/f2/500-1440.jpg) |

[Resultados brutos](evidence/f2/results.json). Os JPEGs são evidência documental, não assets de runtime. E2E novo `e2e/ai-first-f2-experience.spec.ts` verifica Home e 404 no servidor real, status, hidratação, teclado, reduced motion, contraste, ausência de overflow, captura e fallback sem JS. O teste móvel anterior foi migrado de busca removida para o composer sem suprimir verificação de funil/CLS.

**Handoff:** SHA do HEAD da PR #593; integrar junto à F1/F3/F4 e validar todos os gates reais, CTA contextual e revisão de conversão. Não publicar F2 isoladamente.
