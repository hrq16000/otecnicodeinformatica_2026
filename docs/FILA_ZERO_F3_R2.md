# Fila Zero — F3 R2 — evolução visual global

**Código:** OTI-FILA-ZERO-F3-R2-20261204 · **PR:** #656 (HOLD)
**Base da rodada:** `465c4302c0c4bc9ebcf7a197d83e69d7c8b27459`

## Diagnóstico e deltas recuperados

A R1 teve seis de sete workflows aprovados. A falha real do CI foi no spec de acessibilidade das rotas públicas: o seletor `button[aria-controls="site-menu"]` encontrava zero elementos com o menu fechado. Ver [run 47459042281](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47459042281). O menu agora tem alvo DOM estável e oculto, sem renderizar links/CTA quando fechado; a associação, expansão, foco, Escape e observação de overlays continuam funcionando. O teste original foi mantido e reforçado, não flexibilizado.

| Origem | Decisão R2 |
| --- | --- |
| #585 | R1 já recuperou Serviços/Empresas. Conciliar catálogo da candidata, sem substituir conteúdo. |
| #584 | Recuperados artigos, FAQ, Atlas/guia, hub e clusters de soluções/problemas: títulos equilibrados, leitura de largura limitada, cartões estáveis e foco. Hub Problemas conserva masthead da R1. |
| #583 | Recuperados templates individuais de serviço, cidade, bairro editorial e bairro malha e moldura de fotos. Apenas classes visuais e CSS opt-in; não copiar schemas, preços ou textos antigos. |
| #579 | O contrato de motion da R1 e preferência reduzida ficam; não introduzir motor concorrente. |
| #578 | Home aprovada fica intocada; experimentos de outra composição não reaplicados. |
| #568 | Preservar budgets/medidas e reservar imagens; não sobrepor correções de performance. |
| #522 | Funil e modais são F2: somente contrato de overlay/navegação preservado; nenhuma restauração de UI antiga. |
| #512 | Campanha ativa não é substituída pela versão anterior; deltas de conteúdo/comercial conciliar F1/F4. |

## Superfícies alteradas

- Cidades, bairros, serviços individuais: opt-in do acabamento comercial estático, capítulos, painel informativo, setas decorativas com movimento máximo de 2px em hover fino (160ms, ease-out), sem movimento reduzido, sem atrasar texto ou CTA.
- Galerias de bairro: apenas moldura estática; sources, dimensões, licença, legendas e loading permanecem.
- BlogPost, FAQ, Contato: removidos loops/partículas, shimmer/reveal quando presentes e wrapper animado do primeiro viewport; conservar conteúdo SSR e destinos.
- Soluções, problemas e guia: estilos de leitura e cartões existentes, não um novo layout universal; hub Problemas mantém headline e espaçamento R1, remove stagger de lista.
- Atendimento remoto: cartões de modalidades/condições com leitura e quebra de texto, sem alterar valores.
- PageHero: wrapping/tamanho mínimo do CTA, ícones decorativos ocultos de AT e transição de sombra em vez de transition-all. Breadcrumbs: aria-current, foco visível, quebra de rótulos longos e separadores decorativos. Nenhum schema alterado.
- FastHeader: restaura o alvo estável do menu; não altera logo, itens, mensagens, URLs, scroll ou motor de atendimento.
- Documentação visual de referência: AGENTS.md, docs/FROZEN-HOME.md, docs/FILA_ZERO_F3_R1.md e docs/skills/EMIL_DESIGN_ENGINEERING.md. Direção: identidade técnica já existente, conteúdo prioritário estático, contraste/ritmo e motion apenas funcional.

## Conciliação de frentes — checkpoint dos HEADs inspecionados

F1 #658 (`1597aa37952dd68280b3a0e4c4a146801ac6e1cd`) e F5 #657 (`bff390169e194bc0c78cc90e294b742e199c0728`) mantêm o catálogo canônico com fotos `CatalogPhoto`, categorias, filtros e preços; F5 agrega busca por texto e limpeza de filtros. As classes F3 da R1 ainda não estão presentes nessas versões. Não substituir `Servicos.tsx` inteiro nem copiar a R1 por cima da candidata #617.

Aplicar **somente** este delta de apresentação à versão catalogal vencedora (F5 + F1), preservando todas as props e conteúdos:

1. Importar `@/features/motion-f3/commercial-editorial.css`; adicionar `f3-servicos` ao main `id="conteudo"`.
2. No `div key={eco.id}`: `f3-catalog-group`. Envolver apenas h3 `eco.titulo` + p `eco.descricao` em `div.f3-catalog-heading`; adicionar `f3-catalog-grid` à grade de cards.
3. No **article externo** `key={slug}` (não no link interno da candidata), adicionar `f3-catalog-card`. Preservar `CatalogPhoto`, data-service-id/category, link, os dl de preços, busca, seleção, descrições, acessibilidade e flex já presentes.
4. Adicionar `f3-catalog-detail` ao bloco `detail` e `f3-catalog-action` ao span "Ver serviço". Adicionar `f3-triagem-band` e `f3-context-card` apenas nos respectivos elementos já existentes na candidata, sem mudar destinos ou CTAs.
5. Conservar SSR, SEO e validar `e2e/hub-servicos-ux.spec.ts`, filtros, busca, vazio, detalhes e Lighthouse 390/768/1440. Repetir após integração com #617; não trocar a Home.

F4 #655: `CidadeLandingLayout.tsx` e `BairroMalhaLayout.tsx` recebem apenas correções de `@type` JSON-LD naquela frente; os hunks aqui são de imports CSS/JSX visual, separados dos schemas. Preservar os dois. `OfertaSuporteCuritiba.tsx` e Footer ficam com F4/F1; não sobrescrever seus textos/links. FAQ em #658 muda copy e condições comerciais no array de FAQs; R2 somente import e masthead. Conservar ambos. Sobre e ErrorRecovery pertencem à candidata F1, sem delta R2. F2 #659 possui motor/IA/analytics; não tocar.

## Validação e matriz de pendências

- R1: 1.222 unit + 34 integração; verify 36/36, deploy:check 38/38, 408 HTMLs e 2.874 blocos JSON-LD válidos, Quality/Security/SSR/performance/Lighthouse aprovados. CI funcional falhou no alvo de aria-controls (acima).
- R2: `e2e/a11y-rotas-publicas.spec.ts` reforça alvo persistente/oculto, foco e ausência de links no menu fechado. Adiciona contato/remoto/soluções/FAQ em 390, 768, 1440, H1, HTML SSR, reduced motion, breadcrumb atual e overflow. Mantém casos região/serviço, axe e teclado originais. Matriz adicional `e2e/fila-zero-f3-experience.spec.ts` cobre Home, Serviços, Empresas, Blog, guia e as demais novas superfícies.
- Execução exclusivamente GitHub: evidência é o resultado no HEAD e seus workflows, não execução local nem screenshots inventados. Aguardar checks oficiais antes de autorizar integração. Sem simular métricas, envio de lead ou WhatsApp.
- LP4/LP5/LP7: zero mudanças de snapshots/rotas/assets. LP6 está na candidata #617, não duplicar; F1 repete teste congelado incluindo LP6. Nenhum seletor novo é aplicado automaticamente a LP.
- Sem novos assets, dependências, workflows, preços, schemas, URLs, canonicals, conteúdo comercial, máquina de triagem, IA, política ou mudanças na composição Home.
- Pendências: validar candidata após junção (catálogo, FAQ e schemas regionais simultâneos); campanha Curitiba / Sobre / Footer / 404 são caminhos F4/F1, validar visual após integração; LP6 e demais LPs na candidata; screenshots/diferença visual e CLS/LCP/TBT nas larguras alvo com gates oficiais; validar modais/teclado mobile real junto à F2. Não declarar GO apenas pela revisão estática.
- Handoff F1: esta PR permanece draft HOLD, integrar apenas depois do gate e após resolução explícita do catálogo. Não autoriza merge, deploy ou publicação.

## Arquivos do delta R2

- `src/components/bairro/BairroFotos.tsx`
- `src/components/bairro/BairroLocalLayout.tsx`
- `src/components/bairro/BairroMalhaLayout.tsx`
- `src/components/cidade/CidadeLandingLayout.tsx`
- `src/components/servico/ServicoLandingLayout.tsx`
- `src/pages/FAQ.tsx`
- `src/pages/BlogPost.tsx`
- `src/pages/solucoes/SolucoesHub.tsx`
- `src/pages/solucoes/ClusterSolucaoPage.tsx`
- `src/pages/GuiaTecnicoInformatica.tsx`
- `src/pages/problemas/ClusterProblemaPage.tsx`
- `src/pages/problemas/ProblemasHub.tsx`
- `src/components/commercial/commercial-layouts.css`
- `src/components/editorial/f5-editorial.css`
- `src/components/FastHeader.tsx`
- `src/components/Breadcrumbs.tsx`
- `src/pages/Contato.tsx`
- `src/pages/AtendimentoRemoto.tsx`
- `src/components/PageHero.tsx`
- `e2e/a11y-rotas-publicas.spec.ts`
- `e2e/fila-zero-f3-experience.spec.ts`
- `docs/FILA_ZERO_F3_R2.md`
