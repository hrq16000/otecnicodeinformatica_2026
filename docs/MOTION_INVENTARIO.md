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
