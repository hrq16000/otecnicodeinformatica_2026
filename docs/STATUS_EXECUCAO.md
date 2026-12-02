# O Técnico de Informática — status de execução

**Atualizado:** 02/12/2026  
**Repositório:** `hrq16000/otecnicodeinformatica_2026`  
**Branch oficial:** `main`  
**HEAD consultado:** `f7e1139936f9d1e0bb93073893a265176daccd0f`

## Feito / integrado
- **PR #463 — padrão anti-site genérico:** MERGED em `067e4cc55ff5fc5d527a4391bbe6a94c994d0cc6`. Alterações documentais em `AGENTS.md` e `docs/skills/ANTI_GENERIC_EXPERIENCE.md`; Security, CI e gates locais SUCCESS. As referências TasteSkill, Transitions.dev e React Bits estão documentadas. Isso não equivale a implementação visual no runtime.
- **PRs #476 e #478:** preservadas; nenhuma foi integrada.
- `docs/EVOLUCAO_VIVA_360.md` já estabelece Home-first e R1–R5. O arquivo `docs/STATUS_EXECUCAO.md` passa a ser o checkpoint operacional cumulativo.

## Em andamento / PRs abertas
- **#476 — persistência da versão da OS:** HEAD `e8b0e173b4756db55d395f79c07bfd0f98f2a21e`; 1 commit exclusivo, 4 atrás da main após o merge #463. Security, Security recurring, gates locais SSR e performance SUCCESS; workflow `ci` CANCELLED (run [46356860029](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46356860029)). Não integrar enquanto o check exigido permanecer cancelado.
- **#478 — hidratação da rota pública da OS:** HEAD `3d726c4add4fe94d83ca3512b09b3c79362580a9`; 1 commit exclusivo, 4 atrás da main. Security, Security recurring, gates locais SSR e performance-servicos SUCCESS; workflow `ci` FAILURE (run [46360667856](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46360667856)), com reprovação do job Lighthouse (budgets FCP/LCP/CLS/TTFB/TBT/INP/A11y) e falha dos shards E2E observacionais. Não confundir o job Lighthouse interno de `ci` com `performance-servicos`, que passou.
- **#447 — Home: buscas reais e triagem contextual:** HEAD `896381c644658cbf1edcee598cb9c3b3f02774a5`; 1 commit exclusivo, 91 atrás da main; CI FAILURE; não fazer merge bruto. Recuperar apenas o delta ainda útil após comparar com o conteúdo atual.
- **#456 — fluxo editorial de recursos open-source:** HEAD `d5dc033d7e87ac8686f15bb74d24577db4c54e8f`; 2 commits exclusivos, 48 atrás; Security e CI FAILURE. Não integrar sem diagnóstico e conciliação.
- #460, #429 e #451 permanecem Draft; não ativar runtime nem repetir documentação já incorporada.

## Próxima evolução visual — R1 Home
- A Home já possui `FastHeroSection`, `ProblemSignals`, `LazyOnVisible`, `HomeDeferredSections`, tokens de animação e 56 keyframes.
- Antes de acrescentar novas bibliotecas ou keyframes, inventariar o uso real, reduzir blur/efeitos redundantes e aproveitar o sistema CSS/IntersectionObserver existente.
- A próxima micro-rodada deve adicionar motion contextual e comprovável em componentes da Home, mantendo H1/CTA imediatos, fallback sem JS/IO, reduced-motion, SSR, LCP e identidade própria.
- A documentação #463 já foi integrada, mas o uso visual de TasteSkill/Transitions/React Bits ainda deve ser demonstrado no produto; documentação isolada não conclui a diretriz.

## Publicação e homologação
- Nenhum deployment/Production foi confirmado nesta rodada para #463, #476, #478 ou #447.
- Não declarar publicado por causa de merge ou CI. Antes de publicar, confirmar host autorizado, SHA exato, deployment READY, smoke do domínio e rollback.
- Não instalar dependências/CLIs/binários automaticamente e não usar Vercel/Neon sem autorização específica.

**Estado:** #463 integrada (documentação); #476 cancelada no CI; #478 falha nos shards E2E; #447 e #456 divergidas/reprovadas; R1 Home de runtime ainda pendente. Próxima micro-rodada: recuperar CI de #476/#478 ou reconciliar seus deltas, sem perder a evolução paralela.


## Campanha permanente de suporte remoto e visita — R1
- **Código:** `OTI-CAMPANHA-SUPORTE-RMC-R1-20261201`
- **Base:** `a2837ea7deb22bc080de08299f9e438cb27b0198`
- **Branch:** `feat/oti-campanha-suporte-rmc-r1-politica-20261201`
- **Escopo R1:** consolidar a fonte comercial e propagar a política para preços, termos, Home, suporte remoto, triagem, ordem de serviço, banner e conteúdo gerado.
- **Política aprovada:**
  - Suporte remoto: R$ 99,99, cobrado somente se o problema compatível for resolvido em até 20 minutos do início da sessão autorizada; sem resolução, encerra sem cobrança; continuidade exige nova proposta e autorização.
  - Visita presencial: R$ 199,99 por até 2 horas de atendimento no endereço; não é promessa de solução universal; tempo adicional ou mudança de escopo exige nova proposta e autorização.
  - Deslocamento: até 15 km conforme modalidade; excedente de R$ 2,00/km, informado e aprovado antes do agendamento.
  - Peças, componentes, licenças e materiais não inclusos.
  - Coleta e entrega: mínimo pré-aprovado de R$ 299,99 preservado; diagnóstico e política de cancelamento mantidos.
- **Cobertura:** Curitiba e cidades metropolitanas já promovidas (São José dos Pinhais, Pinhais, Colombo, Araucária e Campo Largo); demais municípios da RMC mediante consulta de agenda e deslocamento. Sem alegar filial local.
- **R2 implementada na PR #479:** landing comercial `/oferta-suporte-curitiba`, CTA e atribuição WhatsApp, cobertura Curitiba/RMC, FAQ, metadados e interlinks; aguarda CI final e homologação.
- **Política comercial consolidada:** remoto R$ 99,99 somente se resolvido em até 20 minutos; presencial a partir de R$ 99,99 por até 20 minutos e opção estendida de até 2 horas por R$ 199,99; deslocamento excedente e adicionais aprovados previamente.
- **R3 pendente:** CI integral do HEAD final, QA responsivo/acessibilidade, smoke público, merge, publicação confirmada no Lovable e homologação. Nenhum disparo real antes da página publicada e aprovada.
- **Estado desta branch:** implementação R1 preparada; ainda sem CI concluído, merge, deployment ou publicação.

### Campanha R1 — microrrodada de reconciliação (01/12/2026)
- **PR única:** #479, draft. Base inicial a2837ea; HEAD anterior afeb995. Alterações estritamente comerciais e testes, sem mudanças de rotas, banco, credenciais ou DNS.
- **Feito:** correções residuais em UI/FAQ/termos, triagem/OS, conteúdo local e fontes de prerender; gate de política atualizado, sem desativação; testes de OS e expectativa de visita empresarial atualizados.
- **Validação:** 51/51 testes focados, gates comerciais aprovados, auditoria SEO 0 erros / 74 avisos, Biome e motion aprovados. Typecheck inicial aprovado. Verify integral interrompido quando tentou acesso externo não verificado; build bloqueado por Bun ausente. Nenhum envio real de WhatsApp.
- **Pendente/bloqueado:** CI integral e confirmação de build, deploy:check e QA visual antes da homologação. R2 e R3 não iniciadas. 0/3 macro-rodadas homologadas; R1 implementada em revisão.
- **Rollback:** manter main intocada; caso necessário, reverter apenas o commit de reconciliação desta PR.
- **Checkpoint:** OTI-CAMPANHA-SUPORTE-RMC-R1-PR479-RECONCILIACAO-20261201.
### R1 — correção dos gates de execução (01/12/2026)
- **Commits:** `88050eca` atualizou o inventário E-E-A-T após o copy; `3dc2ffe0` centralizou a política em `config/commercial-policy.mjs` e removeu imports Node diretos de módulos TypeScript; `d4cb5266` atualizou `cross-spawn` de 7.0.6 para 7.1.2 nos dois lockfiles.
- **Causa raiz confirmada:** build SSR falhava com `ERR_UNKNOWN_FILE_EXTENSION .ts` porque scripts Node importavam `src/lib/config/commercial.ts` diretamente. O adaptador TS e helper Node agora leem o mesmo JSON canônico.
- **Inventário de afirmações:** regenerado para 249 ocorrências (105 comprovadas, 21 institucionais, 123 condicionais, 0 removidas, 0 pendentes), substituindo registros das 42 fontes TS/TSX alteradas.
- **Segurança:** a auditoria identificou CVE crítico em `cross-spawn` 7.0.6; a versão 7.1.2 foi aplicada com integridade de tarball confirmada. CI precisa validar a instalação congelada e auditoria sem high/critical.
- **Estado:** PR #479 continua draft, sem conflitos, HEAD `d4cb5266842c0ec4e0714129049e473759b3ffba`. CI pós-correção pendente. Não fazer merge nem publicar antes dos gates completos, QA e aprovação.

### R1 — reconciliação final da fonte compartilhada (01/12/2026)
- Fonte única ajustada para `config/commercial-policy.mjs`, importável pelo Node e pelo frontend sem loader de JSON/TypeScript. A tipagem do frontend está em `config/commercial-policy.d.mts`.
- O build de produção passou no CI do commit `70021ee`; os testes unitários passaram e o Security audit ficou verde.
- O verify avançou até `check:trust-claims` e encontrou duas ocorrências de copy negativo sobre mensalidade/plano inexistente. A redação foi removida para não acionar falsos positivos nem sugerir oferta recorrente.
- O CI gerou o inventário real: 270 afirmações e 476 URLs (403 curadas). O artefato será incorporado à branch após a correção do copy e nova geração.
- R1 continua pendente de verify completo, gates SSR/SEO, E2E, Lighthouse e QA visual; nenhum merge, deploy ou disparo foi feito.


## 02/12/2026 — PR #482: funil contextual, LCP mobile e redução de CI
- **Base confirmada:** PR #479 foi integrada à main em 02/12/2026 no commit 91bc37e8; a política comercial canônica já está na base deste trabalho.
- **Frente:** PR #482, branch feat/oti-landing-visual-restore-r1-20261201. HEAD de entrada desta microrrodada: 1e8ddf5b.
- **Falha Lighthouse diagnosticada:** rota /oferta-suporte-curitiba no mobile marcou LCP de 4.530 ms, 4.525 ms e 5.801 ms, acima do limite bloqueante de 3.500 ms. FCP ficou em aproximadamente 1.075–1.080 ms, TTFB em 11–12 ms, TBT em 36–73 ms e CLS em 0. O gargalo está no recurso de maior conteúdo da primeira dobra, não em resposta SSR ou bloqueio de JavaScript.
- **Evidência de mídia:** a foto desktop bancada-tecnica.jpg tem 275.154 bytes; a variante mobile bancada-tecnica-mobile.webp já existente tem 40.658 bytes. A página passa a selecionar a variante WebP no mobile e mantém a foto desktop como fallback, sem alterar a direção visual.
- **Funil da página:** os cinco CTAs da landing permanecem ligados ao interceptador canônico. O preset passa a declarar explicitamente a origem e a intenção da oferta Curitiba/RMC. O E2E novo cobre 390/768/1440 px, exige modal, origem/preset, URL preservada e zero navegação externa ao WhatsApp antes da revisão.
- **Regra de produto:** AGENTS.md e docs/CONTRATO_CTA_FUNIL_POR_PAGINA.md reforçam que CTA comercial abre o funil contextual da própria página; WhatsApp é etapa final após triagem e revisão. O motor pode ser compartilhado, o contexto não pode ser genérico.
- **Redução de espera:** Lighthouse de PR passa a selecionar a rota alterada quando a mudança é isolada e mapeada, mantendo 3 repetições e as assertions oficiais. Mudanças compartilhadas ou não mapeadas continuam rodando a matriz completa. A matriz E2E observacional de 12 shards fica para push/main, depois do gate E2E bloqueante da PR. O Lighthouse de serviços só dispara para arquivos/rotas que ele realmente mede.
- **Estado:** implementação e documentação preparadas nesta PR; CI, merge, publicação e smoke oficial ainda pendentes. Não declarar go-live até confirmação do deployment e do domínio.


## 02/12/2026 — Conciliação pós-PR #482 e saneamento CI
- **PR #482 integrada:** commit de merge f24df67cee00b737935fdb7e64ba86a6f0257da5. A landing /oferta-suporte-curitiba, a imagem mobile WebP, o contexto do CTA e o E2E contextual estão na main.
- **Publicação:** ainda não confirmada. O conector Lovable falhou internamente em get_project e deploy_project; o runbook exige Publish/Update no projeto existente e smoke no domínio oficial. Não declarar go-live sem esse passo.
- **PR #481:** consolidada como frente principal de estabilização do CI, preservando concurrency cancel-in-progress, testes separados, rerun seletivo e budgets por mediana. O teste contextual da landing foi incorporado à suíte.
- **Relatórios antigos:** 145 arquivos rastreados em .lighthouseci somavam 173.805.881 bytes (aprox. 174 MB). Remover do Git, ignorar .lighthouseci*/ e limpar antes da coleta. Evidências permanecem nos artifacts do Actions.
- **Lighthouse PR:** manter as assertions oficiais e 3 execuções, mas coletar apenas a rota alterada; alterações compartilhadas/não mapeadas continuam com matriz completa. PRs só de docs/CI usam Home como smoke. Checkout raso/partial clone evita baixar blobs históricos não necessários.
- **Estado:** PR #481 atualizada com a base f24df67 e estas conciliações; aguardar gates antes de merge. Publicação Lovable e smoke da rota oficial permanecem pendentes.


## 02/12/2026 — campanha Curitiba/RMC: homologação do funil e contenção de pop-ups
- **Main:** `f7e1139936f9d1e0bb93073893a265176daccd0f`; PR #479 integrada em `91bc37e8`; PR #482 integrada em `f24df67c`; PR #481 integrada em `f7e11399`.
- **Landing:** `/oferta-suporte-curitiba` responde no domínio oficial. Os cinco CTAs próprios, header desktop/mobile e CTA primário do rodapé passam a receber contexto de campanha e abrir o funil; o href `wa.me` permanece apenas como fallback SSR/sem JavaScript nos anchors próprios e é interceptado após hidratação.
- **Defeito em produção:** o componente global `SocialProofProvider` exibe na landing um pop-up com diagnóstico grátis, desconto, cronômetro e promessa de resposta em cinco minutos, além de avisos aleatórios de atividade/escassez. Essas afirmações não têm fonte de campanha/agenda validada.
- **Correção em andamento:** suprimir o provider exclusivamente na landing Curitiba/RMC; preservar as outras páginas; reforçar E2E para os cinco CTAs e ausência das mensagens genéricas.
- **CI main observado:** run `46798940234`; unit, build e E2E bloqueante SUCCESS; Lighthouse SKIPPED conforme workflow; shards observacionais ainda ativos, com falhas já registradas em alguns navegadores. Reconsultar antes do merge.
- **Publicação:** o site oficial responde, mas a versão pública observada ainda mostra o pop-up. O projeto Lovable conectado indica build falho/prévia desatualizada em pushes recentes; a consulta de deployment Vercel não encontrou projeto ligado ao repositório. O SHA atualmente servido em produção não foi confirmado.
- **Gate:** não liberar disparo até PR de correção integrada, build/deploy Lovable recuperado, SHA de produção confirmado e smoke real do funil. Nenhuma mensagem real foi enviada.


## 02/12/2026 — PR #484: refinamento UX da oferta Curitiba/RMC
- Copy do Hero explicita R$ 99,99, resolução em até 20 minutos desde o início da sessão autorizada e ausência de cobrança sem resolução; política comercial canônica preservada.
- Corrigido contraste do aviso comercial; axe-core passa a incluir a rota da oferta.
- E2E ampliado para clicar nos cinco CTAs da landing em 390/768/1440 px, validar contexto/preset/origem, impedir navegação direta ao WhatsApp e detectar overflow horizontal.
- Aguardar os workflows disparados pelo novo HEAD da PR #484. Não declarar merge, deploy ou go-live antes dos gates e smoke de produção.
