# Plano de ação — auditoria GitHub (21/12/2026)

## Fonte e estado

- Repositório: `hrq16000/otecnicodeinformatica_2026`; fonte de código: `main` publicado.
- Base confirmada: `0e60b4e4e489d03c1ec1c5232db2226c9f1be849`.
- Auditoria ao vivo encontrou **11 PRs abertas** e **8 issues abertas**. O inventário muda; reconferir antes de cada integração.
- PR #759 trata os quatro CTAs diretos da rota Smart Home. No HEAD `36fffc52434d4d3f33240bf75017352319810587`, CI, Quality CI, Security, Security recorrente, Lighthouse e SSR diário passaram. Merge e publicação continuam separados até confirmação do deploy.

## Sequência de ação

### P0 — fechar a correção já iniciada

1. Confirmar que os seis gates continuam verdes no HEAD exato do #759.
2. Integrar o #759 pela regra de merge do repositório.
3. Acompanhar o workflow de publicação da `main`; conferir SHA servido, HTTP e comportamento SSR da rota Smart Home. Não inferir publicação pelo merge.

### P1 — reconciliar PRs técnicas

Revisar cada candidata contra a `main` atual e suas dependências antes de integrar. A fila aberta inclui #757 (retenção de artefatos), #758 (adaptador de catálogo), #736 (paridade SSR), #719 (imagens), #740 (conhecimento contextual), #721 (SEO/local), #729 (SSR de impressoras), #713/#711 (campanha nacional) e #715 (adaptador de orçamento/OS). Preservar escopo e não mesclar candidatas dependentes sem provar ancestralidade e gates no SHA final.

### P1 — correções de portal e confiança

1. Continuar inventário dos CTAs comerciais com bypass direto ao WhatsApp, priorizando rotas ativas e cobrindo SSR, hidratação, teclado e viewports.
2. Auditar afirmações de volume, credenciamento, cobertura e taxa de sucesso contra evidência autorizada; remover ou qualificar apenas o que não puder ser provado.
3. Rever saúde de páginas locais, indexação, links legados e Core Web Vitals com dados de produção atribuídos ao SHA servido.

### Bloqueios que dependem de evidência externa

- #483: logs e SHA do build/publicação gerenciada.
- #399: decisões comerciais, fiscais e jurídicas antes de ativar contratação, taxas ou rodízio.
- #421: inventário administrativo autorizado e avaliação de finalidade/consentimento antes de qualquer importação.
- #32: prova do registro publicado e do SSR no ambiente gerenciado.
- #409/#728/#518: métricas atuais de busca, cobertura e monitoramento para encerrar os critérios descritos nas próprias issues.

Manter essas issues abertas enquanto faltar o pré-requisito. Não substituir evidência de produção por build local ou fixtures.

## Execução desta rodada

- Implementação Smart Home, teste E2E e checkpoint operacional estão no PR #759.
- `npm run check:cta-funnel` e `git diff --check` passaram localmente.
- O E2E não iniciou localmente porque o Chromium exigido pelo Playwright não está instalado. O CI do GitHub é a evidência de validação de navegador desta candidata.
- Nenhum merge, deploy ou publicação é declarado neste documento; registrar os SHAs e resultados quando cada etapa for concluída.

## Atualização — auditoria de indexação

O gate de governança executado nesta rodada confirmou **170 slugs únicos
aprovados e renderizáveis**, em paridade com a onda editorial e com o sitemap
curado. O número antigo de 129 `noindex` pertence ao inventário amplo de
rascunhos; não representa 129 páginas prontas para publicação.

Duplicatas, conteúdos fora do foco e rascunhos permanecem bloqueados até
receberem intenção única, fonte primária, imagem licenciada, interlinks e
aprovação editorial. A próxima promoção deve ser feita por lote e validada
pelos mesmos gates.
