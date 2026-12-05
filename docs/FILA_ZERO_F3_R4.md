# Fila Zero — F3 R4 — performance visual e encerramento de UX

Código: OTI-FILA-ZERO-F3-R4-20261205 · PR #656 · branch `fix/fila-zero-f3-experience`  
Base: `2bbe6f87d425338e17d60df2a83d51d068ef2418`. **HOLD/draft. Sem merge ou deploy.**

## Evidências antes do delta

- R3: relatório `docs/FILA_ZERO_F3_R3.md`; sete workflows concluídos com sucesso no HEAD de referência. 29/29 visuais, sem flaky, CLS 0,000 Blog e Serviços, SSR e hidratação preservados, 197 funcionais/a11y.
- [Lighthouse F3 R3, run 47469497206/job 145514987543](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47469497206/job/145514987543), artefato 15911293004: LCP mobile 3205/3201/3051 ms (mediana 3201), desktop 1081/948/1181 ms (mediana 1081), CLS Home zero; budget LCP mobile 3500.
- [Lighthouse F4, run 47468147330/job 145510582613](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47468147330/job/145510582613), HEAD #655 `d81e672d934aa4a6654b98a531260e4135dbd25a`, artefato 15911830509: LCP mobile 3852/3373/3848 ms (mediana 3848), única violação do gate. Não são HEADs idênticos; isso não é comparação controlada R4 antes/depois.
- Três relatórios F4: LCP = `figure.oti-home-premium__scene > picture > img`, AVIF mobile 10.183 B, descoberta/preload/fetchpriority corretos em todos. Fontes WOFF2 já antecipadas, font-display aprovado. No relatório mediano, LCP raw: TTFB 22,8 ms / espera 18,1 ms / transferência 54,4 ms / atraso de render 202,0 ms; LCP simulado 3848 ms (não somar estas parcelas ao valor simulado). Render-blocking estimado 750 ms; estilo/layout 448–641 ms entre amostras; JS não utilizado estimado 124 KiB. F1 é dona dos bundles/infra, não duplicar essa intervenção.
- Não reduzir qualidade fotográfica, ocultar conteúdo, introduzir contenção de layout especulativa ou rever geometria/skeleton R3 sem regressão. A R3 própria já tem margem de 299 ms. O novo HEAD requer medição oficial; nenhum ganho saudável atribuído ao delta sem nova evidência.

## Deltas pontuais

1. **HeroPhotoScene:** a primeira foto podia falhar e impedir para sempre a disponibilidade do carrossel. A seleção responsiva agora tenta uma única variante local da mesma fotografia (só em erro, incluindo imagem que falhou antes da hidratação), sem requisição ou estado extra no caminho saudável, além do registro de evento. O preload, SSR, dimensões dos sources, enquadramento CSS, prioridade, identidade, pausa, redução de movimento e início após pintura ficam. Não substituir falha dupla por rotação de fotos; manter alt e quadro estático, sem loop.
2. **Voltar ao topo:** `HomeBackToTop` estava desconectado do Index da #656. Restaurar montagem existente, sem redesenho, SSR fixo ou deslocamento de layout. Separar módulo do widget de avaliações para não ligar a Home ativa ao grafo social-proof; reexportar API antiga, preservar foco no logo, 44px, sobreposição e preferência de movimento. F1 já monta o controle por meio de HomeWidgets: na consolidação, trocar import e manter uma única instância.
3. **Procedimentos técnicos em placa (#584):** recuperar somente classes editoriais e conteúdo estático, remover nove instâncias de wrapper de animação (quatro fixas e cinco cards), corrigir aninhamento de links/botões com `asChild`, preservar destinos e texto, dar nome/foco teclado à região de comparação e scope às quatro colunas. Nada de precificação, política, SEO ou conversão alterado.

## Inventário histórico e conciliação

| Origem | Disposição |
|---|---|
| #642 / #578 / #512 | Home Local First atual prevalece; composição antiga, motor e campanha não reaplicados. Voltar ao topo recuperado pela implementação existente, sem importar SocialProof. |
| #624 | LP6 permanece congelada, a composição vencedora está em F1/#617. LP4, LP5, LP7 também intocadas. |
| #585 | Estilos e catálogo R1/R2 preservados; nenhum hunk R4 em Serviços. |
| #584 | Recuperação seletiva: última página com wrappers AnimatedSection entre as 24 superfícies editoriais históricas inspecionadas é ProcedimentosPlaca; demais já são estáticas ou têm composição diferente. Não substituir templates atuais por PR antiga. |
| #583 | PageHero, cidade, bairro e serviços individuais já recuperados R2; manter schemas F4. |
| #579 | Contrato motion R1/R2 preservado; nova recuperação da imagem primária sem motor adicional. |
| #568 | Budget e gates permanecem; LCP pelo trace real. |
| #522 | Modal/funil F2: não alterar. |

Issues #641, #623, #582, #580, #576, #521, #511, #561, #567: manter classificação existente em R1/R2; nenhuma fechada nesta frente.

## Testes focais e handoff definitivo para F1 (#658)

- Ampliar testes unitários existentes do HeroPhotoScene com recuperação única, espera da pintura e erro repetido; manter os testes anteriores de motion. HomeWidgets mantém reexport e testes existentes, sem mudar contrato.
- Exercitar no spec existente `e2e/a11y-rotas-publicas.spec.ts`: Chromium, 390/768/1440 px, erro real de request principal e fallback local válido, reduced motion, retorno ao topo via teclado/foco no logo, procedimentos sem interativos aninhados, comparação acessível e ausência de overflow. Nenhum clique em atendimento externo. Gates e testes originais não relaxados. Resultados devem ser lidos no novo HEAD.
- F1 HEAD inspecionado `4c41ea254998da57909cf338919593d5b6d0bf7b`: HeroPhotoScene/ProcedimentosPlaca/HomeWidgets iguais à base R3; Index diverge, já monta HomeBackToTop. Aplicar apenas import do novo módulo, não substituir Index nem duplicar instância. Não repor layout, scripts, preload ou conteúdo antigos.
- Preservar catálogo vencedor CatalogPhoto, dados/preços, busca textual, filtros categorias/equipamento, CTA contextual, SEO e contratos F2. Em Serviços, reaplicar protocolo R3 na composição vencedora: CSS no root, `data-catalog-pending` + `aria-hidden` + controles disabled antes da hidratação; conservar grid e dimensão natural quando scripting enabled e retirar controles com JS disabled, sem `hidden` que conflita com reset Tailwind. Não substituir Servicos.tsx. F4: conciliar somente os hunks de apresentação com schemas e conteúdo atuais.
- Revalidar budgets oficiais, incluindo LCP Home mobile <= 3500 e CLS <= 0,02, ao consolidar as frentes. Se o LCP F4 persistir, investigar concorrência de CSS e main thread no HEAD integrado (F1), não penalizar o preload da foto comprovadamente leve.
- Não autorizar integração na main, deploy, publicação, alteração de snapshots, política comercial, preços ou motor. Manter #656 draft até decisão do integrador.

## Checkpoint R4: resultado negativo de LCP e recuperação focal

O commit `408db4befb0e2556932602c9cdf91684028d5700` teve 1224/1224 unitários e 34/34 integração, 200 funcionais/a11y, 29/29 visuais e 12 CLS = 0, verify 36/36 e deploy:check 38/38, Quality/Security/recurring/SSR real/performance-servicos verdes. O lint consultivo atingiu timeout previsto. [Job Lighthouse 145523679412](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47472156612/job/145523679412) reprovou a assertion original mobile: Home LCP 5249/4873/3629 ms (mediana **4873**, teto 3500), desktop 1086/1204/781 (mediana 1086), Home A11y/SEO 100 e CLS 0 em todas as amostras. Artefatos 15912204196 e 15912288949. Não homologar esta performance nem relaxar gates; budget subsequente pulado por falha da assertion.

O trace confirma LCP na foto original AVIF (10183 B, preload alto, descoberta correta); no relatório mediano, raw TTFB 18,5 ms, espera 28,6 ms, download 39,8 ms, render 120,1 ms. A auditoria estima 600 ms de LCP por JS não utilizado; stylesheets iguais à R3, render-blocking global 759 ms. Build R3→R4: main 876,79→811,90 kB, novo chunk link 65,37 kB; o trace efetivamente pre-carrega esse chunk (~24,88 kB transferidos) na Home. Não comprova causalidade exclusiva, mas a nova dependência inicial para um botão que só existe após rolagem é evitável. Retirar esse import estático do caminho crítico: carregar HomeBackToTop sob demanda após scrollY > 600 usando listener existente, uma vez, sem render SSR, sem deslocamento, mantendo o fluxo de teclado/testes originais. Uma falha do chunk opcional não derruba a Home. O teste focal real anterior deve continuar passando. Nenhum ajuste no bundler, CSS inicial, foto ou thresholds; F1 preserva composição vencedora e concilia o mesmo carregamento sob demanda, sem duplicar botão. A revalidação deste delta exige novo SHA, portanto não usar medições de 408db4b como resultado final.
