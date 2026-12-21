# Plano de ação — auditoria GitHub e pendências

## Estado verificado

- `origin/main`: `0e60b4e4`.
- Branch de trabalho: `fix/oti-smart-home-contextual-funnel-cta`.
- Delta do branch: CTAs contextuais da página de Smart Home, teste E2E focal e atualização de status.
- O micro-lote Smart Home ainda não foi integrado à `main` nem publicado.
- Último `verify` registrado: lint e motion aprovados; suíte geral interrompida por falhas de contratos e dependências externas.
- Último `deploy:check` registrado: 34 gates aprovados; bloqueio no gate SEO por dependência de Bun/ambiente de execução.
- Inventário editorial anterior: 196 artigos, 128 `noindex`, 129 sem aprovação editorial explícita.

## Pendências prioritárias

### P0 — liberar integração com segurança

1. Atualizar o branch a partir de `origin/main` sem sobrescrever trabalho exclusivo.
2. Executar CI oficial do GitHub para o micro-lote Smart Home.
3. Corrigir os contratos de teste divergentes: snapshots históricos, inventário de capas,
   monitor SEO semanal e metadados compartilhados de `/problemas`.
4. Reexecutar `verify`, `build` e `deploy:check` no mesmo SHA.

### P1 — reduzir dívida técnica

1. Garantir um executor único para scripts TypeScript (Bun ou Node) no CI e local.
2. Remover avisos de títulos/descriptions acima dos limites recomendados.
3. Mapear links legados apontados pelos relatórios de âncoras e corrigir apenas os que
   tenham rota canônica confirmada.
4. Consolidar imagens realmente duplicadas sem apagar variantes congeladas usadas em QA.

### P1 editorial — indexação com governança

1. Regenerar inventário após build real.
2. Manter `noindex` em rascunhos, duplicatas e conteúdos fora do foco.
3. Promover somente artigos com intenção única, fonte primária, FAQ, imagem licenciada,
   interlinks bidirecionais e registro no ledger.

## Execução iniciada

Este documento registra a auditoria atual e coloca a integração Smart Home no estado
`PENDENTE_CI`, sem alegar publicação. A próxima ação é validar o branch no GitHub e
resolver o primeiro bloqueio reproduzível antes de qualquer merge.
