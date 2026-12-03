# OTI — Motion cinematográfico global: inventário F0

**Checkpoint:** OTI-MOTION-F0-NO-GO-4bcaa77 · 02/12/2026 (BRT)
**Issue:** #567 · **Branch:** `docs/motion-f0-inventario-20261202`
**Base auditada:** `4bcaa77bf1755e3065fd0918e123dc786c8ce73f` (merge #557).
**Estado:** inventário estático feito; baseline específica 390/1440 bloqueada; F0 não homologada. Fases 1–6 pendentes. Nenhum runtime, CI, lockfile, snapshot, baseline oficial ou configuração modificado. Nenhum deploy.

## 1. Leitura e fronteira

Lidos no SHA acima: AGENTS.md integral, docs/skills/EMIL_DESIGN_ENGINEERING.md, docs/skills/ANTI_GENERIC_EXPERIENCE.md, docs/STATUS_EXECUCAO.md, eslint.motion.config.js, scripts/check-motion-audit.mjs, scripts/check-motion-loading.mjs e e2e/visual-reduced-motion.spec.ts. Consultados também src/styles.css, src/lib/motion.ts, root TanStack e módulos de motion, route map, configurações Lighthouse e pipeline. Aplicam-se regras de identidade original, escopo isolado, SSR/SEO/CTA, reduced-motion e gates bloqueantes.

35 PRs abertas na consulta de entrada:
- Motion concorrente: #522 (`src/styles.css`, `e2e/visual-reduced-motion.spec.ts`), #512 (`HeroTriagem`, `ContextosBento`, `src/pages/Index.tsx`, `OfertaSuporteCuritiba.tsx`, `src/components/motion/editorial-cinema.css`). Reconciliação explícita obrigatória, nunca sobrescrever.
- Root/SSR/infra/OS: #520 (`src/routes/__root.tsx`), #517 (OS admin), #539/#534 (diagnóstico/API); não interferir.
- Produto/chat/funil: #447/#484/#489/#493/#501/#531/#537/#540/#541/#544/#547/#548/#553/#556; incluem Home, header/footer, PageHero, CTASection, funil, landing Curitiba e Empresas. Testes #552/#554; #533 (E2E/CI). Não animar nem alterar controles.
- CI/SEO/governança: #429/#460/#497/#508/#514/#523/#535/#564. Não alterar workflows/scripts reservados, ledger/SEO nem conteúdo.
- Módulos independentes: #560 (PWA), #562 (tokens/a11y), #565 (leads), #566 (catálogo). Não importar ou substituir automaticamente.
- `docs/STATUS_EXECUCAO.md` também reservado por #484/#489/#508/#514/#535/#539/#540/#544/#547/#548/#554. Este checkpoint exclusivo registra o delta; conciliar no ledger oficial na F6, sem sobrescrever os apêndices ativos.
- #557 já está na main: ErrorRecovery, error-recovery.mjs e testes 404/500. A recuperação cinematográfica existente usa SVG, profundidade CSS e terminal local (help/status/ping/restart/home); não criar um segundo terminal ou CTA direto. Status HTTP e SEO do erro permanecem intocados.

## 2. Inventário do motion atual

Contagem textual de fontes ts/tsx/css/mjs em src (inclui comentários e declarações sem consumidor; NÃO é contagem de efeitos efetivos).

| Indicador | Ocorrências | Arquivos |
| --- | ---: | ---: |
| @keyframes | 87 | 4 |
| @keyframes só styles.css | 81 | 1 |
| prefers-reduced-motion | 41 | 21 |
| transition: all | 1 | 1 (styles.css:1486) |
| transition-all | 215 | 78 |
| IntersectionObserver | 39 | 17 |
| animation-timeline | 5 | 2 |
| view-transition | 0 | 0 |
| requestAnimationFrame | 11 | 10 |

Stack: Tailwind 4 + tw-animate-css importado em styles.css; React/TanStack. Nenhum framework Three/Lenis/GSAP/Framer de motion listado nas dependências do projeto.

| Superfície/primitivo | Implementação existente | Risco/decisão |
| --- | --- | --- |
| RootShell / RootComponent | __root.tsx: MotionProvider, RouteProgress, ScrollToTop, RouteTransition, Suspense/Outlet, JSON-LD collector, overlays separados | Estender provider original somente após conciliar #520; não envolver tudo em canvas, transform ou wrapper duplicado. Não mexer no sink SSR nem no scroll nativo. |
| Tokens | CSS --motion-duration-* 100/160/220/300 ms, --motion-ease-standard/enter/exit/spring; espelho src/lib/motion.ts e stagger limitado | Acrescentar somente distância/escala necessárias, sem sistema paralelo. |
| FadeIn / AnimatedList | .motion-enter + staggerDelay; lista mantém li quando as=ul; entrada ainda animada mesmo acima do limite | CSS inicia em opacity:0 (backwards); evitar conteúdo SSR invisível; acima do limite sem stagger e sem efeito redundante. |
| AnimatedSection | IO por instância, .anim-ready/.anim-visible, deslocamento/fade | Adiciona ocultação antes de construir IO; se IO indisponível ou nunca intersectar, risco de conteúdo escondido pós-hidratação. Consolidar fallback visível, sem adicionar hidden state. |
| Collapse, Presence, AsyncContent, LoadingButton, Progress | Primitivas transacionais existentes; .motion-collapse usa grid-template-rows e opacity; .motion-surface usa cor/borda/sombra | Preservar comportamento funcional, sem alteração em formulários/funil/admin. Para novos efeitos ornamentais apenas transform/opacity. |
| Header / FastHeader / Footer / MegaMenu | Header delega a FastHeader fixo + spacer; MegaMenu usa contextual-navigation-motion.css; Footer lazy na Home | Não mover texto/links, não mudar contendo bloco do header ou hit targets. |
| PageHero / HeroTriagem / ContextosBento | PageHero compartilhado; HeroTriagem e ContextosBento na Home; /servicos tem hero e grid próprios, /empresas usa cenários AnimatedSection | F2/F3 apenas superfícies editoriais, nunca envolver o input de triagem/CTA/solicitação. Não duplicar hero. |
| FaixaFotografica, SmartImage, FotoLicenciadaImg | 3 frames reais; homePhotoDrift CSS view timeline; tilt hover/fine; img-fade e carregamento por estado | Scroll drift atual não tem restrição desktop/coarse; teste vigente espera timeline também a 390. Conciliar #522 e adequar requisito mobile sem mascarar snapshot. SmartImage e proporções preservadas. |
| SkeletonSection / LazyOnVisible / RouteProgress | loading gate, seções e footer abaixo da dobra na Home; placeholder estável e progress real | Não trocar por preloader BIOS, não bloquear SSR/LCP. |
| MouseGlow / useParallax / useRevealOnScroll / scrollAnimations | MouseGlow em CoverageMapSection; hooks utilitários; useParallax exige scroll listener e getBoundingClientRect | Não ativar em massa. Preferir CSS e descartar parallax em mobile. Não interpretar utilitário sem consumidor como efeito ativo. |
| Card ui / listas / grids | Card amplamente usado em admin, cards comerciais frequentemente markup próprio | Não aplicar tilt global em Card ou links; somente decorativo e opt-in em superfície não transacional. |
| ErrorRecovery | 404/500 integrado #557; CSS compartilhado via error-recovery.mjs e SVG, scroll timeline, ponteiro fino | Preservar SSR e fallback independente. Não usar glitch reativo global, terminal duplicado ou nova saída WhatsApp. |

## 3. Direção autoral e arquitetura futura (proposta, não código aprovado)

Personalidade: precisão técnica, bancada real, diagnóstico confiável. Manter paleta/identidade/tipografia existentes, usar profundidade por composição e fotografia licenciada já existente; sem cópia de Apple/ROG/Linear/Awwwards. Um a três momentos por página, sem film grain persistente, cenário global, cursor customizado, magnetismo que mova a área clicável ou loader bloqueante.

| Primitivo (reutilizar/estender, F1) | Contrato |
| --- | --- |
| MotionProvider e data-motion | Política de intensidade por rota exata/tipo, opt-in nas superfícies editoriais; excluir admin, OS, formulários, checkout, funil/modal e controles. Default estático, SSR e cliente inicial iguais. Sem segundo provider. |
| Reveal | Render sem wrapper semântico extra quando possível; opacity nunca zero para conteúdo SSR; entrada por CSS/IO somente após verificação de suporte e preferência. 160–220 ms, distância 4–8 px. Sem IO: estático. |
| StaggerGroup | Curto, 30–40 ms entre poucos itens, máx. seis; em listas grandes/uso frequente remover. Nenhuma espera no H1, CTA, navegação ou resultado. |
| ScrollScene | CSS @supports animation-timeline: view(); movimento opcional só no elemento visual não-LCP e quadro fixo. Fallback estático (ou IO único one-shot). Sem scroll listener pesado. |
| Parallax / TiltCard | Só desktop ≥1024, hover e pointer fine, motion permitido; 2–3° e pequeno deslocamento em camada decorativa. Reset natural no mouse-out; teclado e touch estáticos; foco/links intactos. |
| Microtransições e rotas | 100–160 ms feedback, 180–220 ms entrada; view transitions apenas progressive enhancement, suportada e opt-in; nunca esconder shell, atrasar navegação, remount ou alterar foco/hit target. |

Todos: somente transform/opacity, nenhuma transition:all nova, preferir tokens; media reduced-motion desliga efeitos (CSS e JS), 390/pointer coarse só reveal curto, conteúdo disponível mesmo sem JS, nada nascer invisível; CLS 0 atribuível à fase; preservação do HTML semântico, headings, links, JSON-LD/canonical/URL/sitemap/copy/preços/claims. Não alterar mecanismos existentes de loading/UX transacional fora do escopo. Sem dependências novas: Lenis (scroll-jacking), canvas/WebGL persistente, Three/Fiber/Drei, GSAP e Framer exigiriam consentimento/medição e conflitam com as restrições vigentes. Não executar npm install. Uma eventual experiência WebGL somente proposta para um hero desktop ≥1024, idle import fora LCP, após aprovação específica e medição — não default.

## 4. Baseline e gates

### Baseline de entrada — evidência disponível, não homologação 390/1440

- O alvo é viewport CSS 390×844 mobile e 1440×900 desktop (mais 768 QA); capturar 3 amostras por rota/perfil e mediana sob condições iguais, incluindo Home, /servicos, /empresas, campanha Curitiba, hubs/comerciais, informativa/programática e erro. Guardar LHR JSON, versões Chromium/Lighthouse, SHA/servidor, configuração, LCP, CLS, TBT e interação real (INP quando observado, não inferir de TBT). QA sem rede/lead real nas rotas transacionais. Medir gzip dos chunks de motion reais contra base, teto adicional cumulativo 15 KB. Não usar baseline update.
- Não obtida medição local exata: verify interrompido no teste obrigatório antes de build/preview. `lh:mobile` oficial configura 412×915, não 390; desktop preset não explicita 1440. Não renomear medições como viewport diferente.
- [PR #557 CI 47010752062](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47010752062): HEAD `57ab814d2c86555b80f0acc0c7426a0c8187433b` tem **mesma árvore Git** (`62cc0de638f27b9c09ade61a70ebc6ac517a82d9`) da main auditada. Unit, build, E2E funcional, E2E e Lighthouse SUCCESS. Relatórios [lighthouse-summary](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47010752062/artifacts/15676056741) e [LHR completos](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47010752062/artifacts/15676146376) preservados. 78 relatórios = 26 combinações ×3; budgets OK, mas LCP mobile Curitiba isolado 4682 ms (mediana 2901 ms). Não é coleta dedicada 390/1440.
- **Gate regressão estruturalmente inconclusivo:** perf:regression em #557 avisou `perf-baseline.json ausente — gate de regressão pulado.` Arquivo não existe na main. Os .lighthouse-baseline.json/.lighthouse-local-baseline.json existentes são outras referências, não substituem a comparação exigida por perf:regression. Não executar perf:baseline --update/alterar thresholds. Resolver a origem/versionamento do baseline real com F3, sem encobrir falhas.
- [Lighthouse-prod 47014061767](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014061767), [artefato](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014061767/artifacts/15674693569): run push da main, mas auditoria URL pública Home, não comprova SHA publicado nem viewport exato. Valores do log:

| Perfil público | LCP ms | TBT ms | CLS | Performance | INP |
| --- | ---: | ---: | ---: | ---: | --- |
| Mobile padrão | 3483.402 | 2036 | 0 | 0.59 | Não informado |
| Desktop preset | 696.96362 | 0 | 0 | 0.99 | Não informado |

Workflow teve conclusão SUCCESS, porém warning real mobile LCP +39,3% vs 2500ms, TBT 200→2036ms. Isso impede atestar GO sem investigação; não atribuir à PR #557 sem SHA publicado e comparação controlada.
- Push main: [CI 47014061821](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014061821) em andamento na consulta; unit SUCCESS, Lighthouse SKIPPED, build/E2E em curso. Security [47014061808](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014061808) e recurring [47014062000](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014062000) SUCCESS. Nenhum rerun disparado.

### Execução local no worktree exclusivo, dependências existentes (lockfile idêntico)

| Gate | Status F0 local | Evidência |
| --- | --- | --- |
| lint:motion | PASS | exit 0 |
| check:motion-audit | PASS | 1524 arquivos; exit 0 |
| check:motion-loading | PASS | 55 verificações; exit 0 |
| verify | FAIL | 3/37 etapas, lint Biome e motion verdes; 80/81 suites, 1101/1104 testes, exit 1. 3 integrações security-definer-privileges.integration.test.ts exigem RPC/autenticação; endpoint sintético loopback deliberadamente sem serviço, fetch failed / bad port. Não demonstra falha do produto, mas gate não passou. |
| build / deploy:check | NÃO EXECUTADOS | sequência interrompida por verify |
| test:visual:reduced-motion / test:a11y | NÃO EXECUTADOS | sem SSR validado |
| lh:mobile / lh:desktop | NÃO EXECUTADOS | sem build validado; evidência CI acima não substitui baseline exata |
| perf:budgets / perf:regression | NÃO EXECUTADOS | CI anterior budgets PASS, regressão pulada por baseline ausente |

Sem credenciais de produção, chamadas a Supabase/IA/analytics/WhatsApp ou dados reais. Teste sintético fail-closed, não houve alteração de thresholds ou snapshots. `git diff --check` no documento e escopo exclusivo.

## 5. Plano por microfase e checkpoint

| Fase | Escopo após gates | Estado |
| --- | --- | --- |
| F0 | leitura, mapa, diagnóstico de baseline | inventário feito, baseline 390/1440 bloqueada; NO-GO |
| F1 | tokens/primitivos/lint, sem aplicação em páginas | pendente; resolver #522/CSS e gate F3 antes; não tocar CI |
| F2 | Home: FaixaFotografica, ritmo de seções, composição, conteúdo editorial; preservar HeroTriagem/chat/CTA | pendente; #512/#447/#537/#548/#556 precisam conciliação |
| F3 | /servicos e /empresas: visual em grids/cenários, sem efeito nos formulários | pendente; #501/#493 e #566 |
| F4 | layouts compartilhados, hubs e comerciais médios (incl. Curitiba) | pendente; não duplicar #512 / #484 / #489 |
| F5 | informativas, blog/glossário/Atlas/ferramentas e rotas locais programáticas: apenas reveal mínimo, sem scroll scene | pendente; ferramentas/formulários protegidos |
| F6 | relatório comparativo 390/1440 e QA 768, SHAs/PRs e atualização conciliada de STATUS_EXECUCAO | pendente |

**Próxima ação bloqueante:** disponibilizar QA SSR isolado autorizado com integração de segurança reproduzível; conciliar F3 para baseline de regressão e diagnosticar mobile público. Rodar uma única coleta oficial + perfil 390/1440 com gates intactos; validar min/max rotas reais e INP; somente então F1. Cada fase branch/PR próprio, revisar diffs das PRs abertas antes, gates em ordem, se qualquer falhar não avançar e reverter apenas delta da fase. Nenhuma publicação. Este documento permanece como evidência de bloqueio (não mudança de runtime) em draft. 6 fases de implementação/fechamento restantes além da homologação F0.

## 6. Mapa estático de consumo por rota

Fonte: `src/legacyRouteElements.tsx` (chaves declaradas → módulo de página), tags JSX diretas e layouts conhecidos. Não é cobertura dinâmica nem renderização em todos os parâmetros. O root é compartilhado, porém **não** autoriza aplicação visual global indiscriminada. Componentes sem chamada JSX literal podem ser reexportados, instanciados por aliases ou dinâmicos; verificar na fase específica. Rotas que não usam os layouts listados são registradas por módulo/padrão, não alvo de edição em massa. As rotas TanStack diretas são listadas separadamente.

Chaves JSX estáticas reconhecidas: **478**; arquivos mapeados pelo wrapper: 438. Não confundir chaves/aliases com URLs indexáveis.

### Header — 108 chaves diretas

`/servicos`, `/atendimento-domicilio`, `/atendimento-remoto`, `/oferta-suporte-curitiba`, `/arrumar-pc`, `/arrumar-pc/online`, `/empresa-de-ti-curitiba`, `/precos-e-politicas`, `/valores`, `/tecnico-informatica-fazenda-rio-grande`, `/tecnico-informatica-almirante-tamandare`, `/tecnico-informatica-piraquara`, `/tecnico-informatica-campo-magro`, `/tecnico-informatica-quatro-barras`, `/contato`, `/blog`, `/blog/:slug`, `/faq`, `/como-funciona`, `/diagnostico-tecnico`, `/equipamentos-atendidos`, `/seguranca-dos-dados`, `/politica-de-pecas-do-cliente`, `/avaliar`, `/excluir-meus-dados`, `/problemas-reais-e-casos`, `/coleta-e-entrega`, `/coleta-formulario`, `/quando-nao-compensa`, `/seja-parceiro`, `/profissionais`, `/profissionais/cadastro`, `/parceiro`, `/profissional/:slug`, `/profissionais/:estado`, `/profissionais/:estado/:cidade`, `/atendimento`, `/empresas`, `/valorizacao-do-trabalho-tecnico`, `/cftv`, `/servicos/montagem-pc`, `/servicos/computador-lento`, `/servicos/computador-nao-liga`, `/servicos/manutencao-tv`, `/servicos/conserto-celular`, `/procedimentos-placa`, `/procedimentos/:slug`, `/marcas`, `/marcas/:slug`, `/problemas`, `/problemas/notebook-nao-liga`, `/problemas/computador-lento`, `/problemas/wifi-instavel`, `/problemas/tela-azul`, `/problemas/arquivos-apagados`, `/problemas/computador-desliga-sozinho`, `/problemas/notebook-nao-carrega`, `/problemas/hd-fazendo-barulho`, `/problemas/computador-nao-da-imagem`, `/problemas/cheiro-de-queimado`, `/problemas/notebook-molhado`, `/problemas/windows-nao-inicia`, `/problemas/computador-esquentando`, `/problemas/impressora-nao-imprime`, `/problemas/teclado-notebook-nao-funciona`, `/equipamentos`, `/equipamentos/:slug`, `/solucoes`, `/solucoes/:slug`, `/guia-tecnico-informatica`, `/autoridade-tecnica`, `/glossario`, `/glossario/:termo`, `/ferramentas`, `/ferramentas/:slug`, `/decisoes`, `/decisoes/:slug`, `/entidades`, `/entidades/:slug`, `/problemas/:slug`, `/assistencia-tecnica-curitiba`, `/politica-de-privacidade`, `/politica-de-cookies-e-anuncios`, `/status-de-anuncios`, `/funil-indisponivel`, `/status-da-ordem-de-servico`, `/status-os`, `/depoimentos`, `/como-avaliar`, `/admin/login`, `/admin/funnel`, `/admin/reviews`, `/admin/paginas`, `/admin/dashboard`, `/admin/auditoria-os`, `/admin/conversas`, `/pedido`, `/admin/operacao`, `/conserto-impressora-curitiba`, `/assistencia-eletrodomesticos-inteligentes-curitiba`, `/conserto-tv-curitiba`, `/conserto-tv/:local`, `/conserto-som-curitiba`, `/conserto-som/:local`, `/conserto-videogame-curitiba`, `/conserto-videogame/:local`, `/conserto-celular-curitiba`, `/conserto-celular/:local`

### FastHeader — 9 chaves diretas

`/`, `/tecnico-informatica-curitiba`, `/sobre`, `/gestor-responsavel`, `/obrigado`, `/areas-atendidas`, `/bairros`, `/anuncie`, `/creditos-de-imagens`

### Footer — 117 chaves diretas

`/`, `/servicos`, `/atendimento-domicilio`, `/atendimento-remoto`, `/oferta-suporte-curitiba`, `/arrumar-pc`, `/arrumar-pc/online`, `/empresa-de-ti-curitiba`, `/precos-e-politicas`, `/valores`, `/tecnico-informatica-curitiba`, `/tecnico-informatica-fazenda-rio-grande`, `/tecnico-informatica-almirante-tamandare`, `/tecnico-informatica-piraquara`, `/tecnico-informatica-campo-magro`, `/tecnico-informatica-quatro-barras`, `/sobre`, `/gestor-responsavel`, `/contato`, `/obrigado`, `/blog`, `/blog/:slug`, `/faq`, `/como-funciona`, `/diagnostico-tecnico`, `/equipamentos-atendidos`, `/areas-atendidas`, `/seguranca-dos-dados`, `/politica-de-pecas-do-cliente`, `/avaliar`, `/excluir-meus-dados`, `/problemas-reais-e-casos`, `/coleta-e-entrega`, `/coleta-formulario`, `/quando-nao-compensa`, `/seja-parceiro`, `/profissionais`, `/profissionais/cadastro`, `/parceiro`, `/profissional/:slug`, `/profissionais/:estado`, `/profissionais/:estado/:cidade`, `/atendimento`, `/empresas`, `/valorizacao-do-trabalho-tecnico`, `/bairros`, `/cftv`, `/servicos/montagem-pc`, `/servicos/computador-lento`, `/servicos/computador-nao-liga`, `/servicos/manutencao-tv`, `/servicos/conserto-celular`, `/procedimentos-placa`, `/procedimentos/:slug`, `/marcas`, `/marcas/:slug`, `/problemas`, `/problemas/notebook-nao-liga`, `/problemas/computador-lento`, `/problemas/wifi-instavel`, `/problemas/tela-azul`, `/problemas/arquivos-apagados`, `/problemas/computador-desliga-sozinho`, `/problemas/notebook-nao-carrega`, `/problemas/hd-fazendo-barulho`, `/problemas/computador-nao-da-imagem`, `/problemas/cheiro-de-queimado`, `/problemas/notebook-molhado`, `/problemas/windows-nao-inicia`, `/problemas/computador-esquentando`, `/problemas/impressora-nao-imprime`, `/problemas/teclado-notebook-nao-funciona`, `/equipamentos`, `/equipamentos/:slug`, `/solucoes`, `/solucoes/:slug`, `/guia-tecnico-informatica`, `/autoridade-tecnica`, `/glossario`, `/glossario/:termo`, `/ferramentas`, `/ferramentas/:slug`, `/decisoes`, `/decisoes/:slug`, `/entidades`, `/entidades/:slug`, `/problemas/:slug`, `/assistencia-tecnica-curitiba`, `/politica-de-privacidade`, `/politica-de-cookies-e-anuncios`, `/status-de-anuncios`, `/anuncie`, `/funil-indisponivel`, `/status-da-ordem-de-servico`, `/status-os`, `/depoimentos`, `/como-avaliar`, `/admin/login`, `/admin/funnel`, `/admin/reviews`, `/admin/paginas`, `/admin/dashboard`, `/admin/auditoria-os`, `/admin/conversas`, `/pedido`, `/admin/operacao`, `/conserto-impressora-curitiba`, `/assistencia-eletrodomesticos-inteligentes-curitiba`, `/conserto-tv-curitiba`, `/conserto-tv/:local`, `/conserto-som-curitiba`, `/conserto-som/:local`, `/conserto-videogame-curitiba`, `/conserto-videogame/:local`, `/conserto-celular-curitiba`, `/conserto-celular/:local`, `/creditos-de-imagens`

### PageHero — 19 chaves diretas

`/atendimento-domicilio`, `/arrumar-pc`, `/arrumar-pc/online`, `/tecnico-informatica-fazenda-rio-grande`, `/tecnico-informatica-almirante-tamandare`, `/tecnico-informatica-piraquara`, `/tecnico-informatica-campo-magro`, `/tecnico-informatica-quatro-barras`, `/politica-de-privacidade`, `/politica-de-cookies-e-anuncios`, `/status-de-anuncios`, `/conserto-tv-curitiba`, `/conserto-tv/:local`, `/conserto-som-curitiba`, `/conserto-som/:local`, `/conserto-videogame-curitiba`, `/conserto-videogame/:local`, `/conserto-celular-curitiba`, `/conserto-celular/:local`

### AnimatedSection — 14 chaves diretas

`/empresa-de-ti-curitiba`, `/contato`, `/blog`, `/blog/:slug`, `/faq`, `/seja-parceiro`, `/empresas`, `/servicos/conserto-celular`, `/procedimentos-placa`, `/procedimentos/:slug`, `/marcas`, `/marcas/:slug`, `/problemas`, `/problemas/:slug`

### Card — 34 chaves diretas

`/admin/vitals`, `/admin/gates-locais`, `/admin/inventario-bairros`, `/admin/bairros`, `/admin/indexacao`, `/admin/editorial-ondas`, `/admin/ondas`, `/admin/publicacoes-pendentes`, `/admin/autoridade-seo`, `/admin/autoridade-atlas`, `/admin/capas-pendentes`, `/admin/biblioteca`, `/admin/afirmacoes`, `/admin/depoimentos`, `/admin/parceiros`, `/admin/paginas`, `/admin/seo`, `/admin/ui-performance`, `/admin/casos`, `/admin/auditoria-os`, `/admin/conversas`, `/pedido`, `/admin/operacao`, `/admin/provas-monitor`, `/admin/provas-verticais`, `/admin/conversao`, `/admin/link-builder`, `/admin/experimento-wa`, `/admin/publicacao`, `/admin/fotos`, `/admin/editor-local`, `/admin/performance-local`, `/admin/auditoria-acessos`, `/admin/qa-trafego`

### CTASection — 21 chaves diretas

`/atendimento-domicilio`, `/atendimento-remoto`, `/arrumar-pc`, `/arrumar-pc/online`, `/precos-e-politicas`, `/valores`, `/tecnico-informatica-fazenda-rio-grande`, `/tecnico-informatica-almirante-tamandare`, `/tecnico-informatica-piraquara`, `/tecnico-informatica-campo-magro`, `/tecnico-informatica-quatro-barras`, `/blog/:slug`, `/faq`, `/conserto-tv-curitiba`, `/conserto-tv/:local`, `/conserto-som-curitiba`, `/conserto-som/:local`, `/conserto-videogame-curitiba`, `/conserto-videogame/:local`, `/conserto-celular-curitiba`, `/conserto-celular/:local`

### ServicoLandingLayout — 17 chaves diretas

`/servicos/formatacao`, `/servicos/manutencao-de-notebook`, `/servicos/manutencao-de-computador`, `/servicos/upgrade-ssd-ram`, `/servicos/remocao-de-virus`, `/servicos/recuperacao-de-dados`, `/servicos/redes-e-wifi`, `/servicos/suporte-tecnico-empresarial`, `/servicos/manutencao-preventiva-empresas`, `/servicos/backup-para-empresas`, `/servicos/suporte-home-office`, `/servicos/montagem-de-pc`, `/servicos/pc-gamer`, `/servicos/conserto-tv`, `/servicos/conserto-placa`, `/servicos/conserto-monitor`, `/servicos/conserto-impressora-3d`

### CidadeLandingLayout — 5 chaves diretas

`/tecnico-informatica-sao-jose-pinhais`, `/tecnico-informatica-araucaria`, `/tecnico-informatica-campo-largo`, `/tecnico-informatica-pinhais`, `/tecnico-informatica-colombo`

### BairroLocalLayout — 31 chaves diretas

`/bairros/centro`, `/bairros/batel`, `/bairros/portao`, `/bairros/cic`, `/bairros/santa-felicidade`, `/bairros/afonso-pena`, `/bairros/cruzeiro`, `/bairros/costeira`, `/bairros/aviacao`, `/bairros/parque-da-fonte`, `/bairros/guatupe`, `/bairros/agua-verde`, `/bairros/bigorrilho`, `/bairros/merces`, `/bairros/boa-vista`, `/bairros/juveve`, `/bairros/cabral`, `/bairros/cajuru`, `/bairros/pinheirinho`, `/bairros/xaxim`, `/bairros/reboucas`, `/bairros/hauer`, `/bairros/sitio-cercado`, `/bairros/novo-mundo`, `/bairros/quississana-sjp`, `/bairros/ouro-fino-sjp`, `/bairros/boqueirao`, `/bairros/bacacheri`, `/bairros/cidade-jardim-sjp`, `/bairros/pedro-moro-sjp`, `/bairros/rio-pequeno-sjp`

### BairroMalhaLayout — 12 chaves diretas

`/bairros/centro-civico`, `/bairros/alto-da-xv`, `/bairros/prado-velho`, `/bairros/campina-do-siqueira`, `/bairros/bairro-alto`, `/bairros/atuba`, `/bairros/guabirotuba`, `/bairros/fanny`, `/bairros/lindoia`, `/bairros/santa-quiteria`, `/bairros/vista-alegre`, `/bairros/butiatuvinha`

### HeroTriagem — 1 chaves diretas

`/`

### ContextosBento — 1 chaves diretas

`/`

### FaixaFotografica — 1 chaves diretas

`/`

Header/Footer também são herdados pelos layouts Serviço/Cidade/Bairro acima; Card não recebe motion geral. HeroSection, HomeDeferredSections, AnimatedList não têm consumidores JSX literais no mapeamento; verificar usos indiretos antes de qualquer adoção.

### Candidatos sem layout de conteúdo listado (não editar em massa)

**Outras páginas/aliases sem layout direto identificado (64):** `/servicos`, `/atendimento-remoto`, `/oferta-suporte-curitiba`, `/arrumar-pc/servico/:servico/:cidade`, `/arrumar-pc/:cidade`, `/precos-e-politicas`, `/valores`, `/sobre`, `/gestor-responsavel`, `/obrigado`, `/como-funciona`, `/diagnostico-tecnico`, `/diagnostico-60s`, `/equipamentos-atendidos`, `/areas-atendidas`, `/seguranca-dos-dados`, `/politica-de-pecas-do-cliente`, `/avaliar`, `/excluir-meus-dados`, `/coleta-e-entrega`, `/coleta-formulario`, `/quando-nao-compensa`, `/profissionais`, `/profissionais/cadastro`, `/parceiro`, `/profissional/:slug`, `/profissionais/:estado`, `/profissionais/:estado/:cidade`, `/atendimento`, `/valorizacao-do-trabalho-tecnico`, `/bairros`, `/ads/tecnico-informatica-curitiba`, `/cftv`, `/cftv/curitiba`, `/cftv/sao-jose-dos-pinhais`, `/cftv/litoral`, `/cftv/guaratuba`, `/cftv/araucaria`, `/cftv/campo-largo`, `/cftv/pinhais`, `/equipamentos`, `/equipamentos/:slug`, `/solucoes`, `/solucoes/:slug`, `/guia-tecnico-informatica`, `/autoridade-tecnica`, `/decisoes`, `/decisoes/:slug`, `/entidades`, `/entidades/:slug`, `/termos-e-condicoes`, `/anuncie`, `/funil-indisponivel`, `/debug/telemetria`, `/ordem-de-servico`, `/status-da-ordem-de-servico`, `/status-os`, `/depoimentos`, `/como-avaliar`, `/pedido`, `/conserto-impressora-curitiba`, `/assistencia-eletrodomesticos-inteligentes-curitiba`, `/status`, `/creditos-de-imagens`

**Local sem layout direto identificado (188):** `/tecnico-informatica-curitiba`, `/bairros/campo-comprido`, `/bairros/sao-jose-dos-pinhais`, `/bairros/aristocrata`, `/bairros/braga`, `/bairros/sao-cristovao`, `/bairros/sao-domingos`, `/bairros/sao-marcos`, `/bairros/sao-francisco`, `/bairros/del-rey`, `/bairros/barro-preto`, `/bairros/centro-araucaria`, `/bairros/capela-velha`, `/bairros/thomaz-coelho`, `/bairros/cachoeira-araucaria`, `/bairros/jardim-boa-vista-araucaria`, `/bairros/sao-miguel-araucaria`, `/bairros/california-araucaria`, `/bairros/vila-nova-araucaria`, `/bairros/industrial-araucaria`, `/bairros/jardim-iguacu-araucaria`, `/bairros/planta-sao-tiago-araucaria`, `/bairros/jardim-shangrila-araucaria`, `/bairros/jardim-laranjeiras-cl`, `/bairros/sao-marcos-campo-largo`, `/bairros/sao-jose-campo-largo`, `/bairros/jardim-esperanca-cl`, `/bairros/colonia-malhada-cl`, `/bairros/lamenha-grande-cl`, `/bairros/vila-candida-cl`, `/bairros/jardim-novo-horizonte-cl`, `/bairros/timbotuva-cl`, `/bairros/jardim-planalto-ii-cl`, `/bairros/jardim-pedro-demeterco`, `/bairros/jardim-karla-pinhais`, `/bairros/jardim-wissinger-pinhais`, `/bairros/vila-amelia-pinhais`, `/bairros/jardim-esplanada-pinhais`, `/bairros/jardim-dona-rosa-pinhais`, `/bairros/parque-nascentes-pinhais`, `/bairros/jardim-tropical-pinhais`, `/bairros/centro-campo-largo`, `/bairros/ferraria`, `/bairros/jardim-guilhermina`, `/bairros/centro-pinhais`, `/bairros/weissopolis`, `/bairros/pineville`, `/bairros/centro-colombo`, `/bairros/maracana-colombo`, `/bairros/guaraituba-colombo`, `/bairros/centro-fazenda-rio-grande`, `/bairros/eucaliptos-frg`, `/bairros/nacoes-frg`, `/bairros/centro-almirante-tamandare`, `/bairros/jardim-monte-santo`, `/bairros/cachoeira-at`, `/bairros/cristo-rei`, `/bairros/uberaba`, `/bairros/alto-da-gloria`, `/bairros/vila-izabel`, `/bairros/seminario`, `/bairros/hugo-lange`, `/bairros/jardim-social`, `/bairros/jardim-das-americas`, `/bairros/taruma`, `/bairros/capao-da-imbuia`, `/bairros/alto-boqueirao`, `/bairros/fazendinha`, `/bairros/jardim-botanico`, `/bairros/academia-sjp`, `/bairros/colonia-murici-sjp`, `/bairros/boneca-do-iguacu-sjp`, `/bairros/agricola-sjp`, `/bairros/campo-largo-roseira-sjp`, `/bairros/italia-sjp`, `/bairros/independencia-sjp`, `/bairros/osvaldo-cruz-colombo`, `/bairros/sao-dimas-colombo`, `/bairros/campina-grande-colombo`, `/bairros/taxiqueira-colombo`, `/bairros/embu-colombo`, `/bairros/jardim-uniao-piraquara`, `/bairros/jardim-santo-antonio-piraquara`, `/bairros/jardim-sao-paulo-piraquara`, `/bairros/irai-piraquara`, `/bairros/boa-vista-at`, `/bairros/campo-tenente-at`, `/bairros/jardim-paranagua-at`, `/bairros/jardim-sao-jorge-at`, `/bairros/parque-industrial-frg`, `/bairros/jardim-condor-frg`, `/bairros/jardim-ipe-frg`, `/bairros/jardim-das-pedras-frg`, `/bairros/joquei-clube-cm`, `/bairros/antonio-olivero-cm`, `/bairros/espigao-alegre-cm`, `/bairros/jardim-florestal-qb`, `/bairros/jardim-japao-qb`, `/bairros/graciosa-qb`, `/bairros/tingui`, `/bairros/chapada`, `/bairros/costeira-araucaria`, `/bairros/iguacu-araucaria`, `/bairros/campina-da-barra`, `/bairros/porto-das-laranjeiras`, `/bairros/tindiquera`, `/bairros/barigui-araucaria`, `/bairros/fazenda-velha-araucaria`, `/bairros/estacao-araucaria`, `/bairros/boqueirao-araucaria`, `/bairros/sabia`, `/bairros/passauna`, `/bairros/guajuvira`, `/bairros/alto-maracana`, `/bairros/atuba-colombo`, `/bairros/campo-pequeno`, `/bairros/fatima-colombo`, `/bairros/gabirobal`, `/bairros/jardim-osasco`, `/bairros/monza-colombo`, `/bairros/palmital-colombo`, `/bairros/roca-grande`, `/bairros/sao-gabriel-colombo`, `/bairros/santa-terezinha-colombo`, `/bairros/emiliano-perneta`, `/bairros/maria-antonieta`, `/bairros/vargem-grande`, `/bairros/estancia-pinhais`, `/bairros/alto-taruma`, `/bairros/graciosa`, `/bairros/jardim-amelia`, `/bairros/palmital-pinhais`, `/bairros/atuba-pinhais`, `/bairros/sete-vilas`, `/bairros/vila-taruma`, `/bairros/vale-das-aguas`, `/bairros/jardim-claudia`, `/bairros/jardim-america-campo-largo`, `/bairros/botiatuva`, `/bairros/rondinha`, `/bairros/sao-silvestre`, `/bairros/tres-corregos`, `/bairros/itaqui`, `/bairros/ouro-fino`, `/bairros/bateias`, `/bairros/palmital-campo-largo`, `/bairros/santa-cruz-campo-largo`, `/bairros/correia-de-freitas`, `/bairros/jardim-planalto-campo-largo`, `/bairros/vila-solene`, `/bairros/iguacu-frg`, `/bairros/gralha-azul`, `/bairros/santa-terezinha-frg`, `/bairros/jardim-estados`, `/bairros/pioneiros-frg`, `/bairros/sao-lourenco-frg`, `/bairros/hortencia-frg`, `/bairros/tangua-at`, `/bairros/sao-venancio`, `/bairros/jardim-graziela`, `/bairros/jardim-roma`, `/bairros/colonia-antonio-prado`, `/bairros/tranqueira-at`, `/bairros/jardim-paraiso-at`, `/bairros/centro-piraquara`, `/bairros/jardim-primavera-piraquara`, `/bairros/planta-deodoro-piraquara`, `/bairros/vila-macedo-piraquara`, `/bairros/guarituba-piraquara`, `/bairros/prado-velho-piraquara`, `/bairros/sao-cristao-piraquara`, `/bairros/jardim-bela-vista-piraquara`, `/bairros/caiua-piraquara`, `/bairros/centro-campo-magro`, `/bairros/sede-campo-magro`, `/bairros/jardim-boa-vista-cm`, `/bairros/sao-sebastiao-cm`, `/bairros/rio-verde-cm`, `/bairros/botiatuva-cm`, `/bairros/centro-quatro-barras`, `/bairros/jardim-menino-deus-qb`, `/bairros/vila-sao-jose-qb`, `/bairros/borda-do-campo-qb`, `/bairros/sao-lourenco-qb`, `/bairros/vila-maria-qb`, `/bairros/ipe-sjp`, `/bairros/borda-do-campo-sjp`, `/assistencia-tecnica-curitiba`

**Editorial/hub sem layout direto identificado (20):** `/problemas-reais-e-casos`, `/problemas/notebook-nao-liga`, `/problemas/computador-lento`, `/problemas/wifi-instavel`, `/problemas/tela-azul`, `/problemas/arquivos-apagados`, `/problemas/computador-desliga-sozinho`, `/problemas/notebook-nao-carrega`, `/problemas/hd-fazendo-barulho`, `/problemas/computador-nao-da-imagem`, `/problemas/cheiro-de-queimado`, `/problemas/notebook-molhado`, `/problemas/windows-nao-inicia`, `/problemas/computador-esquentando`, `/problemas/impressora-nao-imprime`, `/problemas/teclado-notebook-nao-funciona`, `/glossario`, `/glossario/:termo`, `/ferramentas`, `/ferramentas/:slug`

**Serviço sem layout direto identificado (69):** `/servicos/montagem-pc`, `/servicos/computador-lento`, `/servicos/computador-nao-liga`, `/servicos/manutencao-tv`, `/servicos/formatacao-computador/centro`, `/servicos/conserto-pc-notebook/batel`, `/servicos/remocao-virus/portao`, `/servicos/upgrade-ssd-memoria/santa-felicidade`, `/servicos/formatacao-computador/sao-jose-dos-pinhais`, `/servicos/conserto-pc-notebook/cic`, `/servicos/redes-wifi/araucaria`, `/servicos/remocao-virus/centro`, `/servicos/upgrade-ssd-memoria/batel`, `/servicos/formatacao-computador/portao`, `/servicos/redes-wifi/cic`, `/servicos/redes-wifi/batel`, `/servicos/redes-wifi/centro`, `/servicos/redes-wifi/agua-verde`, `/servicos/redes-wifi/portao`, `/servicos/manutencao-tv/batel`, `/servicos/manutencao-tv/centro`, `/servicos/manutencao-tv/agua-verde`, `/servicos/manutencao-tv/cic`, `/servicos/manutencao-tv/portao`, `/servicos/redes-wifi/bigorrilho`, `/servicos/redes-wifi/cabral`, `/servicos/redes-wifi/boa-vista`, `/servicos/redes-wifi/cristo-rei`, `/servicos/redes-wifi/cajuru`, `/servicos/redes-wifi/boqueirao`, `/servicos/manutencao-tv/bigorrilho`, `/servicos/manutencao-tv/cabral`, `/servicos/manutencao-tv/santa-felicidade`, `/servicos/manutencao-tv/boa-vista`, `/servicos/manutencao-tv/cristo-rei`, `/servicos/manutencao-tv/cajuru`, `/servicos/manutencao-tv/boqueirao`, `/servicos/redes-wifi/jardim-das-americas`, `/servicos/manutencao-tv/jardim-das-americas`, `/servicos/redes-wifi/ecoville`, `/servicos/manutencao-tv/ecoville`, `/servicos/redes-wifi/alto-da-xv`, `/servicos/manutencao-tv/alto-da-xv`, `/servicos/redes-wifi/reboucas`, `/servicos/manutencao-tv/reboucas`, `/servicos/backup-recuperacao/centro`, `/servicos/conserto-pc-notebook/portao`, `/servicos/redes-wifi/santa-felicidade`, `/servicos/formatacao-computador/campo-comprido`, `/servicos/remocao-virus/batel`, `/servicos/montagem-pc/cic`, `/servicos/remocao-virus/sao-jose-dos-pinhais`, `/servicos/conserto-pc-notebook/sao-jose-dos-pinhais`, `/servicos/upgrade-ssd-memoria/sao-jose-dos-pinhais`, `/servicos/redes-wifi/sao-jose-dos-pinhais`, `/servicos/formatacao-computador/araucaria`, `/servicos/remocao-virus/araucaria`, `/servicos/conserto-pc-notebook/araucaria`, `/servicos/upgrade-ssd-memoria/araucaria`, `/servicos/formatacao-computador/campo-largo`, `/servicos/remocao-virus/campo-largo`, `/servicos/conserto-pc-notebook/campo-largo`, `/servicos/redes-wifi/campo-largo`, `/servicos/formatacao-computador/pinhais`, `/servicos/remocao-virus/pinhais`, `/servicos/conserto-pc-notebook/pinhais`, `/servicos/upgrade-ssd-memoria/pinhais`, `/servicos/redes-wifi/pinhais`, `/servicos/:servico/:cidade`

**Admin — excluído (38):** `/admin/login`, `/admin/funnel`, `/admin/reviews`, `/admin/vitals`, `/admin/auditoria-local`, `/admin/gates-locais`, `/admin/inventario-bairros`, `/admin/bairros`, `/admin/indexacao`, `/admin/editorial-ondas`, `/admin/ondas`, `/admin/publicacoes-pendentes`, `/admin/autoridade-seo`, `/admin/autoridade-atlas`, `/admin/capas-pendentes`, `/admin/biblioteca`, `/admin/afirmacoes`, `/admin/depoimentos`, `/admin/parceiros`, `/admin/paginas`, `/admin/seo`, `/admin/ui-performance`, `/admin/dashboard`, `/admin/casos`, `/admin/auditoria-os`, `/admin/conversas`, `/admin/operacao`, `/admin/provas-monitor`, `/admin/provas-verticais`, `/admin/conversao`, `/admin/link-builder`, `/admin/experimento-wa`, `/admin/publicacao`, `/admin/fotos`, `/admin/editor-local`, `/admin/performance-local`, `/admin/auditoria-acessos`, `/admin/qa-trafego`

### Rotas TanStack sem chamada legacyRouteElements direta

- `src/routes/admin_.ordens.tsx`
- `src/routes/bairros_.borda-campo-sjp.tsx`
- `src/routes/bairros_.jardim-claudia-ii-pinhais.tsx`
- `src/routes/bairros_.thomaz-coelho-ii.tsx`
- `src/routes/bairros_.vila-maria-antonieta-pinhais.tsx`
- `src/routes/guias.$slug.tsx`
- `src/routes/landing.conserto-computador-sao-jose-dos-pinhais.tsx`
- `src/routes/transparencia.tsx`

Estas rotas exigem conferência manual antes de qualquer opt-in de motion. Não incluir automaticamente formulários, matrizes de SEO ou rotas administrativas.

## 7. Retomada F0 — baseline dedicada recuperada (02/12/2026 BRT)

**Checkpoint de retomada:** OTI-MOTION-F0-BASELINE-NO-GO-7b1a9cd. **Base da medição:** `7b1a9cd12e69f7bb8dd8a55d72316c6a984464e9` (merge #553, único delta desde a base inicial: `src/lib/triagemChat.functions.ts`). A documentação anterior permanece como histórico; as evidências abaixo atualizam o estado. A PR #568 continua em draft; não integrar runtime nem iniciar F1.

### 7.1 Coleta controlada da baseline 390/1440

- Checkout de medição separado, detached, na main atual; `npm run build` oficial exit 0 com as dependências já disponíveis (lockfile idêntico). Os arquivos gerados pelo pre/postbuild permaneceram exclusivamente no checkout descartável, sem entrar no diff.
- Worker SSR compilado local via Wrangler 4.169.0 já em cache, HTTP 200 na Home. O executor inicialmente falhou em `uv_interface_addresses` e o Chromium do sistema não conseguiu abrir seu processo. Recuperação **somente no ambiente de medição**: fallback da enumeração de interfaces para loopback e Chromium headless shell pré-instalado; nenhum arquivo de projeto, política, licença ou dependência alterado.
- Lighthouse 13.6.0, HeadlessChrome 141.0.7390.37; Mobile 390×844 DPR 1,75, RTT 150 ms, throughput 1638,4 Kbps, CPU 4×; Desktop 1440×900 DPR 1 e preset desktop. Mesmo SSR/build, navegações QA com UTM, rede externa bloqueada, backend sintético sem serviço real. Sem WhatsApp, envio, gateway IA ou PII. Execuções sequenciais, três amostras por rota/perfil. As rotas medidas são as quatro superfícies comerciais prioritárias; demais classes usam somente a referência CI histórica abaixo até coleta dedicada nas fases pertinentes.
- A métrica de CLS é o máximo observado (não esconder variação pela mediana); LCP/TBT/performance são medianas. Nenhum INP disponível em Lighthouse navigation; não confundir TBT com INP. Relatórios resultantes sem runtimeError, HTTP audit aprovado. Coleta adicional de interação INP continua pendente, respeitando a parada por LCP da campanha. QA dedicado não equivale ao gate completo dos perfis oficiais 412/1350.
- Bundle inicial da baseline: `dist/client/assets/index-D9P16ef9.js` 1.191,20 kB, gzip 313,64 kB segundo Vite; CSS `styles-dlLZ4J6f.css` 254,94 kB, gzip 37,96 kB. Referência do build, não tamanho de motion isolado. Delta permitido continua ≤15 KB gzip de JS de motion cumulativo, sem tolerância criada nesta rodada.

| Rota | Viewport | LCP amostras (ms) | LCP mediana (ms) | CLS máximo | TBT mediana (ms) | Perf mediana | A11y mínimo | SEO mínimo |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 390 | 1216, 1216, 1211 | 1216 | 0 | 27 | 100 | 100 | 100 |
| `/` | 1440 | 1179, 1174, 1215 | 1179 | 0,0018 | 0 | 98 | 100 | 100 |
| `/servicos` | 390 | 1218, 1216, 1213 | 1216 | 0 | 40 | 100 | 100 | 92 |
| `/servicos` | 1440 | 298, 298, 297 | 298 | 0 | 0 | 100 | 100 | 100 |
| `/empresas` | 390 | 1220, 1215, 1215 | 1215 | 0 | 3 | 100 | 100 | 69 |
| `/empresas` | 1440 | 292, 297, 294 | 294 | 0,01203 | 0 | 100 | 100 | 69 |
| `/oferta-suporte-curitiba` | 390 | 4591, 4669, 4670 | 4669 | 0 | 0 | 83 | 96 | 92 |
| `/oferta-suporte-curitiba` | 1440 | 1117, 1117, 1120 | 1117 | 0 | 0 | 98 | 96 | 100 |

**NO-GO objetivo:** Curitiba mobile, 4.591/4.669/4.670 ms, mediana **4.669 ms > 3.500 ms** (teto oficial de LCP mobile, aplicado aqui apenas como comparação diagnóstica). Todas as três amostras acima; TBT e CLS zero. LCP identifica o `img` de fundo eager/fetchpriority high de `/fotos/bancada-tecnica-mobile.webp` (transferência ~42.114 bytes); o recurso já é descoberto cedo; insight de entrega estima ~26.097 bytes evitáveis para essa imagem. Investigar dimensões/seleção responsiva e dimensão visual do hero, decoder/pipeline de imagens e render delay, sem supor causa única nem alterar copy, CTA ou foto nesta fase. A configuração simulada de Lighthouse e os timings observados de rede não são diretamente somáveis. Desktop da campanha ~1.117 ms. Também houve CLS >0 pré-existente em uma amostra da Home (0,0018) e Empresas (0,01203) desktop, abaixo dos gates existentes mas distinto do objetivo CLS=0; não atribuir ao motion novo (não há motion novo). Empresas é noindex deliberado: SEO score 69 não deve ser corrigido alterando política de indexação.

Amostras individuais persistidas abaixo (relatórios JSON locais completos foram coletados em ambiente temporário; não versionar MB de screenshots/traces). SHA256 permite identificar cada arquivo original, sem alegar que está hospedado em Actions.

| LHR | LCP ms | CLS | TBT ms | Perf/A11y/SEO | SHA256 do LHR JSON |
| --- | ---: | ---: | ---: | --- | --- |
| `home-mobile-1.json` | 1216 | 0 | 4 | 100/100/100 | `b9f32d5621bf30b33eedd8555f669078d225c055d3513837f5237abdbb18083d` |
| `home-mobile-2.json` | 1216 | 0 | 110 | 99/100/100 | `2cac79f8fa42d6a5164d0ad77f35ba04f70a21f5397c592158817a361d2058f9` |
| `home-mobile-3.json` | 1211 | 0 | 27 | 100/100/100 | `d471783be3aa40a94d8f2ab529ff91d8727640ccabeaa78881edaaa83fcd9983` |
| `home-desktop-1.json` | 1179 | 0 | 0 | 98/100/100 | `484cfecb65d4dffac9406a986164116c7b03658a2c2c25b64ebea231a2b0747a` |
| `home-desktop-2.json` | 1174 | 0 | 0 | 98/100/100 | `a9930dc5b88a356a4f1f0c9d95fe4398301de8aaf1c0e92042109c8e0b430634` |
| `home-desktop-3.json` | 1215 | 0,0018 | 0 | 97/100/100 | `e62cffdf08d9c91393a4a3e17accef4e7102a1b4c5f0a8aab93ffcc47978cef2` |
| `servicos-mobile-1.json` | 1218 | 0 | 34 | 100/100/92 | `0a8fbca7c060ff43cf9200e1a54387f7d30ac15ce78fd08c60c9d8f6ac680176` |
| `servicos-mobile-2.json` | 1216 | 0 | 88 | 100/100/100 | `19520aa3999ea0054632ce287dcd6288795686410d4baaad8654d488b783247b` |
| `servicos-mobile-3.json` | 1213 | 0 | 40 | 100/100/100 | `c4128cd502db41180c969f6d97ab8f09a6874ebdc61518d9b70bfe001e2b3e69` |
| `servicos-desktop-1.json` | 298 | 0 | 0 | 100/100/100 | `68be37812abee066a40af18320ae8ba063d1461739d9c0fbf5cae90bd561d66b` |
| `servicos-desktop-2.json` | 298 | 0 | 0 | 100/100/100 | `650188fded4f8b447635c7b245371b6f737535f58fe11ba991bf78cd9024faf2` |
| `servicos-desktop-3.json` | 297 | 0 | 0 | 100/100/100 | `8337b6a0b6a31cf5c47a16a925f0ceb6646fe8dbf3178b4c4b5482bfa59a942c` |
| `empresas-mobile-1.json` | 1220 | 0 | 3 | 100/100/92 | `1cc550ff3e4017d681c075d2e67a33049ad4640d952a7e443085d67baafe8615` |
| `empresas-mobile-2.json` | 1215 | 0 | 2 | 100/100/69 | `c4d7a1936abf43d35263bff2be7476a6b0e1adcbf9384c610ae9d905ad142128` |
| `empresas-mobile-3.json` | 1215 | 0 | 4 | 100/100/69 | `ab4c99017148c45b779e1898efe6f2c4427dde7d68df6bc63d63f64db9b4492a` |
| `empresas-desktop-1.json` | 292 | 0 | 0 | 100/100/69 | `8b7635fd97f07603e59d04434b6e80142f9637d83df43a44e4c26932c3a43925` |
| `empresas-desktop-2.json` | 297 | 0,012031 | 0 | 100/100/69 | `0e74acee413d838a09b8a8a9b709fadc063922199ed1fb49190c8cf6e0e09111` |
| `empresas-desktop-3.json` | 294 | 0 | 0 | 100/100/69 | `028aaac4080e2265b88caff407b580b8f47ce28e84274e420a186f918a3d0ae0` |
| `curitiba-mobile-1.json` | 4591 | 0 | 0 | 84/96/92 | `81007ac83ba630cd6d938ddf3bcdf51dc3d42dfe7198651dc63033a41c196cd4` |
| `curitiba-mobile-2.json` | 4669 | 0 | 0 | 83/96/100 | `19a2811399eee74f0118e4a33f74dc5f0ee68148acbceae5dda57b3afddc1fe5` |
| `curitiba-mobile-3.json` | 4670 | 0 | 0 | 83/96/100 | `651b754b8743ea261b9905db16599733a4aa02a934d49adc3f62a570d518b542` |
| `curitiba-desktop-1.json` | 1117 | 0 | 0 | 98/96/100 | `0170616250bef175d362641f940eaa29105be6ec9335985791c540920b262ceb` |
| `curitiba-desktop-2.json` | 1117 | 0 | 0 | 98/96/100 | `76a20ea106c4b5e5afb19e44683e41c500a81eb2db362fba6df83295344bacad` |
| `curitiba-desktop-3.json` | 1120 | 0 | 0 | 98/96/100 | `403118fc29ee339e29378dfe6bf81696c1d94eb71d5e83abb932a6b84a6a80bb` |

### 7.2 Referência histórica oficial para conciliação F3

Recuperado o artefato reduzido [lighthouse-summary #557](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47010752062/artifacts/15676056741), 78 linhas de medições reais, 26 combinações com 3 amostras. Base anterior da main com árvore idêntica a 4bcaa77; não equiparar a nova coleta 390/1440 nem criar baseline oficial a partir de dados de execução incompatíveis. A tabela usa a mesma agregação LCP mediano/CLS máximo que o script perf:regression, a partir dos valores arredondados do resumo. É referência documental para a F3 decidir a primeira baseline homologada com relatórios completos e fonte de verdade adequada. Não executar --update, não aprovar regressões nem modificar `perf-baseline.json` ou o script.

| Rota (CI #557) | Desktop LCP mediano | Desktop CLS max | Desktop TBT mediano | Mobile LCP mediano | Mobile CLS max | Mobile TBT mediano |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 683 | 0,0 | 0 | 2771 | 0,0 | 9 |
| `/assistencia-tecnica-curitiba` | 303 | 0,0 | 0 | 1225 | 0,0 | 35 |
| `/bairros/agua-verde` | 991 | 0,0 | 0 | 1228 | 0,0 | 7 |
| `/bairros/batel` | 676 | 0,0 | 0 | 2901 | 0,0 | 16 |
| `/empresas` | 303 | 0,0 | 0 | 1232 | 0,0 | 15 |
| `/oferta-suporte-curitiba` | 1194 | 0,018 | 0 | 2901 | 0,0 | 10 |
| `/problemas` | 303 | 0,0 | 0 | 1226 | 0,0 | 5 |
| `/problemas/tela-azul` | 304 | 0,0 | 0 | 1224 | 0,0 | 7 |
| `/servicos/backup-para-empresas` | 305 | 0,0 | 0 | 1225 | 0,002 | 30 |
| `/servicos/manutencao-preventiva-empresas` | 307 | 0,0 | 0 | 1226 | 0,0 | 31 |
| `/servicos/redes-e-wifi` | 305 | 0,0 | 0 | 1225 | 0,002 | 31 |
| `/tecnico-informatica-sao-jose-pinhais` | 304 | 0,0 | 0 | 1226 | 0,0 | 17 |
| `/termos-e-condicoes` | 305 | 0,0 | 0 | 1224 | 0,0 | 17 |

### 7.3 Diagnóstico do Lighthouse público (sem alterar produção)

[Run 47014950490](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014950490) e [artefato íntegro](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014950490/artifacts/15675669614) consultados. Lighthouse 12.8.2, mobile 412×823/desktop 1350; não provam versão deployada nem correspondem à coleta local. Dois relatórios públicos consecutivos:

| Run | LCP mobile | TBT mobile | CLS | Perf mobile | TTFB da fase LCP mobile | Render delay da fase LCP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 47014061767 | 3483 ms | 2036 ms | 0 | 59 | 1674 ms (48%) | 1810 ms |
| 47014950490 | 3800 ms | 1411 ms | 0 | 55 | 3132 ms (82%) | 668 ms |

Desktop último: LCP 746 ms, TBT 0, CLS 0, perf 99. Warning oficial do segundo mobile: LCP +52% vs baseline 2500 ms e TBT 200→1410,5 ms. Na última amostra o LCP foi texto introdutório da Home, não imagem (selector `p.mt-3` no hero). `document-latency-insight` aponta resposta lenta de 2963 ms, sem redirect e com compressão. Main thread 5,7 s: avaliação JS 1341 ms, style/layout 1324 ms, outros 2192 ms. Bundle `index-C67OyN3w.js` transferido 310.737 bytes, total CPU 1013 ms (script eval 864 ms), unused JS estimado 147.064 bytes. Script same-origin de eventos `/__l5e/events.1851fa895e86309c.js` ~224 ms CPU. Terceiros classificados como tais no relatório: 0 ms de blocking; não culpá-los sem prova. A baseline local Home é muito mais rápida; versões de navegador, rede e perfis diferem, portanto isso não mede ganho de implementação nem identifica um único gargalo. Prioridade de investigação F1/F3: TTFB/SSR e cache do documento no host, hidratação/entry JS e long tasks, e LCP da campanha 390 antes de adicionar qualquer efeito. Não remover segurança/consentimento ou alterar comportamento de tracking; publicar não foi autorizado. Consulta pública ao build-version não retornou conteúdo; SHA em produção não confirmado.

### 7.4 Gates e concorrência reconferidos

- [CI push main 47014950748](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014950748): SUCCESS — unit, build, verify, deploy:check, E2E funcional Chromium/Firefox, axe empresarial/público e teste visual reduzido; job Lighthouse **SKIPPED**, não afirmar que passou. Security [47014950617](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014950617) e recurring [47014950726](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014950726) SUCCESS.
- [CI da PR documental #568 47015057344](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47015057344): unit e verify SUCCESS, Lighthouse/E2E pulados por docs-only. Isso recupera evidência de verify do projeto no CI, não apaga a falha local na rodada anterior.
- Gates estáticos novamente no checkout 7b1a9cd: lint:motion, check:motion-audit (1524 arquivos), check:motion-loading (55) PASS; build local PASS. Gate oficial perf:regression continua sem referência; perf:budgets exato local não executado como matriz oficial, mas LCP Curitiba 390 ultrapassa teto nas três medições. INP não observado. Nenhum workflow manual.
- #522 permanece aberta/conflitante; escopo CSS e testes contém microfeedback do funil `[data-triage="1"]` e /atendimento; incompatível com a exclusão explícita de motion novo na área transacional desta operação. Não importar seu delta em bruto. #512 permanece draft, escopo Home/Curitiba e mudança de form submit (HeroTriagem); só avaliar trechos editoriais após conciliação. #520 segue aberta, pertence à raiz/SSR. #553 integrada; não modificar seu arquivo. Todos preservados.
- Estado após retomada: **baseline exata de laboratório das quatro superfícies prioritárias salva; F0 NO-GO por LCP campanha, regressão pública, CLS não zero em amostras e falta de referência/INP homologados.** F1–F6 não iniciadas. Sem runtime, snapshots, workflows, perf:baseline --update, instalação, deploy ou Lovable. Próxima rodada deve tratar performance pré-existente de maneira isolada com F3/F1 e revalidar a baseline antes de F1 cinematográfica. Uma única PR documental, atualização incremental em commit sem reescrever histórico da retomada.
