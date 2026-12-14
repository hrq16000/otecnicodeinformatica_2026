# OTI-FILA-ZERO-20261213-R1

Base 64508c7. Integração em branch isolada. Homologação e publicação dependem dos resultados do commit combinado.

- Comercial e território. #738 inclui #716, #718 e #741, o adaptador de OS já composto, os seis arquivos de #731 e a correção de sessão de #735. Preservados o contexto PROJECTT, os testes de mídia, a revisão comercial e a avaliação humana para casos compostos. A localidade não garante disponibilidade.
- Triagem. Relatos críticos após “observei” ou “testei” preservam aviso e contexto. #724 conserva a jornada local com atribuição e revisão de sete etapas. Os 12 cenários locais passaram em Chromium com dados sintéticos e interceptação do WhatsApp.
- Conteúdo. #737 inclui ferramentas e geometria de fontes. Notebook não liga mantém três entradas contextuais e próximos passos informativos.
- Monitoramento. #706 atualiza SSR e impressão digital do schema. Os testes 3R e 3U consultam rotas atuais. 3R–3U passaram localmente. O monitor externo da #518 permanece separado.
- Sem migrações ou novas credenciais. Build local concluído. Docker indisponível no ambiente local para teste isolado de permissões. Conferir resultados do runner, inclusive SSR, acessibilidade e orçamento de desempenho, antes de integrar. Para reversão, reverter o merge em PR própria sem reescrever histórico.


## R1.1 — 13/12/2026 — SSR de impressoras, CTAs e diagnóstico LCP

**PR:** #754 · **branch:** `integration/fila-zero-20261213-r1` · **base MAIN:** `64508c7d4e951f3c0f6f43544c0207c541db0461` · **HEAD anterior:** `cafcc33f0dc11e139144f95ece8e4c66422a3dcf`.

### F1 — SSR de impressoras

- Transportado o delta estrutural da #729 para a composição R1: a rota agora renderiza diretamente `Page` e `JsonLdSsrSink`, removendo o wrapper legado dessa URL.
- Criado `e2e/impressora-cold-ssr-r11.spec.ts`: cold SSR sem JavaScript em 390/768/1440; H1/conteúdo, description, robots, canonical absoluto, FAQPage único e fallback dos quatro CTAs.

### F2 — CTAs

- Removidos os dois handlers com `window.open(wa.me)` e o tracking manual acoplado a eles.
- Os quatro CTAs usam `createPortalEntry` + `portalCta`, contrato F3 vigente: quatro `ctaLocation` independentes, serviço/rota de impressora e área sugerida Curitiba/PR explicitamente marcada como sugestão a confirmar.
- O href WhatsApp permanece somente como fallback SSR/sem JavaScript. Com JavaScript, o contrato global captura a intenção e abre a triagem; o teste verifica modal, origem preservada e zero requisições externas antes da revisão.

### F3 — LCP Home: diagnóstico e limite

- Medições candidatas (3 amostras por dispositivo): desktop 1047/1249/1236 ms; mobile 3482/3487/3487 ms. CLS 0,007 desktop / 0,005 mobile; TTFB baixo.
- O elemento LCP é a fotografia principal de `HeroPhotoScene`; no HTML ela é eager, discoverable e `fetchpriority=high`. O insight de breakdown observado reporta TTFB 122 ms, load delay 14 ms, load duration 28 ms e render delay 138 ms. O LCP simulado do relatório diverge do breakdown observado: FCP mobile ~1521 ms e LCP simulado ~3487 ms.
- Os arquivos da Home, do root e de `WhatsAppFunnelOnDemand` têm os mesmos blobs em `main` e candidata. A triagem pesada é carregada por `lazy(() => import(...))`; as novas dependências da #754 não entram no bundle inicial da Home. Não há causa candidata demonstrada para alterar imagem, CSS, fonte, hidratação ou JS inicial.
- A comparação Lighthouse de `main` no mesmo job foi pulada pelo escopo de rotas; a tentativa de rerun manteve o job skipped. A captura de trace bruto também foi pulada porque a PR altera código compartilhado e o preparador selecionou full matrix (`diagnostic=false`). Os relatórios LHCI preservam o insight derivado do trace, mas não há artefato bruto de trace nesta execução.
- **Decisão:** não alterar `perf-baseline.json`, thresholds, workflows, assertions ou imagens. F3 permanece bloqueio residual de investigação de performance fora do escopo cirúrgico R1 até comparação controlada de MAIN/candidata e trace reproduzível. Não integrar enquanto o gate de LCP permanecer vermelho.

### Homologação do SHA

- Os testes e workflows do novo SHA ainda precisam executar. Nenhuma aprovação anterior é transferida. Sem merge, publicação, alteração de banco, migrations, credenciais ou Lovable.

- O teste novo `e2e/impressora-cold-ssr-r11.spec.ts` foi incluído nas listas funcionais existentes de Chromium e Firefox; nenhuma condição, threshold, assertion de performance ou gate foi relaxado.


## R1.2 — 14/12/2026 — correção dos testes de impressoras

**PR:** #754 · **branch:** `integration/fila-zero-20261213-r1` · **SHA de código:** `4bf6fc2fd5ed0b73bfb365bf0128cd6de5d4ae1b` · **SHA de testes:** `6190bd063505d25ea6cc8b40cd105b91665d33fa`.

### Falha A — FAQ SSR e consentimento

- A FAQ usa HTML nativo `<details>/<summary>` e o FAQPage permanece único/coerente. A causa observada foi o banner global de consentimento: painel fixo, não modal, com `z-index` alto, interceptando o ponto de ponteiro quando o `summary` ficava próximo à borda inferior após a rolagem mínima do Playwright.
- O teste agora centraliza cada `summary`, valida o alvo real com `document.elementFromPoint` e confirma que o banner não intercepta o ponto antes do clique normal (sem `force`). Também verifica abertura/fechamento por Enter e a resposta visível sem JavaScript.
- Não foi escondido nem removido o consentimento; não houve alteração no contrato LGPD ou na implementação da FAQ.

### Falha B — fechamento e origem das respostas

- A rota `/conserto-impressora-curitiba` fornece `equipment: outro` e `fields.equip-nome: impressora` com proveniência `route`. O antigo `hasAnswers` tratava a mera presença de equipamento/ramo como resposta do visitante e disparava `window.confirm` indevidamente.
- Sem listener de diálogo, Playwright descarta a confirmação nativa; `handleOpenChange` recebe `false` e mantém o diálogo aberto. Isso explica as falhas de `toBeHidden` nos três tamanhos e projetos.
- `hasVisitorProvidedAnswers` agora exclui somente valores marcados como `route`; respostas do chat, campos digitados/selecionados, observações, termos aceitos e confirmações comerciais continuam protegidos. Valores restaurados sem proveniência permanecem conservadoramente protegidos.
- A bateria E2E cobre: Escape sem confirmação para preset puro; seleção residencial efetiva; primeiro Escape fecha sugestões de localidade e devolve foco; próximo Escape mostra confirmação; dismiss mantém a triagem; accept fecha.

### Arquivos alterados em R1.2

- `src/components/WhatsAppFunnel.tsx`
- `e2e/impressora-cold-ssr-r11.spec.ts`
- `docs/OTI-FILA-ZERO-20261213-R1.md`
- `docs/STATUS_EXECUCAO.md`

### Homologação

- SHA de código: `4bf6fc2fd5ed0b73bfb365bf0128cd6de5d4ae1b`; SHA de testes: `6190bd063505d25ea6cc8b40cd105b91665d33fa`. A atualização documental é o commit seguinte na mesma branch.
- CI funcional, E2E integral, Lighthouse, SSR gates e Weekly Gates integral (incluindo mutação) precisam concluir no HEAD final. Resultados de SHAs anteriores não são transferidos.
- Sem merge na MAIN, sem publicação, sem alterações de banco/migrations, credenciais, Supabase dedicado ou Lovable. A autorização de integração permanece com o orquestrador.