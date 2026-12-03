# O Técnico de Informática — status de execução

**Atualizado:** 30/11/2026  
**Repositório:** `hrq16000/otecnicodeinformatica_2026`  
**Branch oficial:** `main`  
**HEAD consultado:** `067e4cc55ff5fc5d527a4391bbe6a94c994d0cc6`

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

## 02/12/2026 — Frente 4: governança, SEO e similaridade local

- **Checkpoint:** OTI-GIT-F4-GOV-SEO-HOMOLOG-20261202. Base consultada e confirmada por Git: `b245980b92866ab8c8e716ee7667f9d2f80e6ec2` (merge #478).
- **Produção observada:** `/build-version.json` informa `b245980` (build 2026-12-02T05:01:09.901Z); landing Curitiba acessível, canonical próprio, robots index/follow e seis blocos JSON-LD no DOM. CTA hero abre triagem na origem. Header/footer ainda não têm data-wa-funnel/message contextuais; homologação integral depende das frentes #493/#484/#489. QA nos três viewports ainda não comprovada.
- **Integradas, conforme registro das PRs:** #442 `502d94bb`, #443 `e84c4642`, #481 `f7e11399`, #478 `b245980b`, #486 `cbb276ae`, #488 `48853c0d` (os dois últimos têm CI próprio verde; reconferir ancestralidade e deltas no SHA consolidado).
- **Inventário de entrada:** nove PRs abertas, não 14. Destino técnico abaixo, sem encerramento/merge prematuro. Nenhum trabalho exclusivo descartado.

| PR | Classificação | Evidência e destino |
| --- | --- | --- |
| #451 | Necessita correção | 1 documento, 145 commits atrás; CI 44092731452 falhou no orçamento Lighthouse e shards. Recuperar apenas protocolo, conciliar só com regras atuais e validar. |
| #456 | Necessita correção | Documentação/AGENTS, 145 atrás; CI 44205963971 e Security 44205963972 falharam (audit high/critical). Rebase/reconciliação sem reintroduzir dependências antigas. |
| #460 | Necessita correção | Draft; 3 arquivos, 144 atrás; CI 44971917127 falhou em saúde de indexação, servidor E2E e Lighthouse. Preservar apenas referências úteis específicas desta marca. |
| #447 | Necessita correção | 87 linhas na Home, 188 atrás; CI 43980616878 falhou em regressão visual e budgets. Conferir consulta histórica, links e CTA contextual frente à Home atual, sem recriar blocos duplicados. |
| #429 | Necessita correção | Draft, 18 arquivos, 278 atrás; mistura conteúdo, testes e workflow. Sem runs no HEAD 48e7b174. Separar revisão dos guias e conciliar CI/inventário/FAQ antes de homologar. |
| #476 | Necessita correção | Código administrativo de OS ainda exclusivo; CI 46356860029 cancelado, embora unit/build/E2E principal/Lighthouse verdes. Reconciliar sobre base atual sem mexer no banco. |
| #484 | Necessita correção | CI 46811252363 cancelado; sobreposição #489/#493. Preservar gate a11y e deltas exclusivos após conciliação. |
| #489 | Necessita correção | Divergida e sem runs no HEAD 03974123. Dependências do funil #493 e oferta #484; preservar SEO/E-E-A-T e privacidade. |
| #493 | Necessita correção | CI 46813451641: unit/build passaram, E2E falhou e Lighthouse cancelou. Corrigir sem alterar snapshots/limites. |

- **Causa comprovada no clone da main:** TanStack/Nitro não garante HTML estático por rota no dist; scripts programático e cruzado, executados contra diretório vazio, retornaram código 0 e zero páginas/pares. O workflow diário tampouco iniciava um servidor SSR ou explicitava indexação; regressão local sem --strict apenas informava a falha.
- **Correção isolada:** branch `fix/oti-f4-local-similarity-ssr-20261202`. Usa harness SSR existente em uma instância, exige cobertura mínima do inventário/manifesto, bloqueia ausência de HTML/conteúdo e noindex indevido, preserva todos os limiares (programático 0,70/0,80/0,90; cruzado 0,50/0,62; Jaccard 5-gramas) e torna a regressão diária estrita. Não modifica copy, canonicals, schema, sitemap, preços, banco ou gates Lighthouse. Testes isolados 5/5 (fixtures HTML e servidor HTTP local; ainda não são QA do portal real).
- **Feito:** triagem do backlog e reprodução do falso verde; patch e testes focados. **Em andamento:** CI automático da micro-PR e validação do conteúdo SSR real; **pendente:** reconciliação individual das PRs, causa dos demais monitores por logs agendados, healthcheck de produção e QA 390/768/1440. Não alterar thresholds, snapshots nem disparar reruns manuais. Nenhum Max Mode ou envio real de WhatsApp.


## Frente 4 — recuperação de navegação de erros e saneamento (02/12/2026)
- **Feito/integrado:** #451 protocolo `f21e6031`; #500 governança `6179163d`, confirma absorção de #456 (encerrada sem merge); #498 F3 CI docs-only `5c3d92e7`; #496 similaridade local/landmarks `ec9689bc06df166ecbec19cee4d463eb403e065f` (unit, build, E2E, Lighthouse, Security e gates locais completos verdes — CI 46815935501). Sem alterar thresholds. Não deduzir publicação de merge.
- **Em andamento:** #506, base `ec9689bc06df166ecbec19cee4d463eb403e065f`, branch `fix/oti-f4-error-recovery-20261202`: 404 e 500 de recuperação, navegação nativa, SSR noindex/nofollow, sem schema, sem popups ou CTA flutuante no erro; preservar consentimento. Contrato e evidência em [ERROR_RECOVERY_CONTRACT.md](ERROR_RECOVERY_CONTRACT.md); testes do HTML independente 6/6 viewports, sem JS, destinos simulados. CI completo e QA do aplicativo pendentes; revalidar a base antes de merge.
- **Bloqueado:** #503/497 por Lighthouse mobile em /oferta-suporte-curitiba: 4593/4573 ms > 3500 ms. Unit/build/Security e gates locais verdes; não inferir regressão causada por PR documental/script-only nem forçar aprovação. #501 F2 e #499/#502 F1 preservadas para suas validações; #504 F3 CI e #505 documentação paralela sem sobrescrever. #429/#460 necessitam reconciliação editorial/skills seletiva; #447/#484/#489/#493 e #476 dependem de substituições reais verificadas, não fechar por idade.
- **Produção:** navegador em /build-version.json observou `6179163` (buildTime 2026-12-02T05:36:54.074Z); /rota-inexistente-001 ainda UI antiga, dois schemas institucionais no DOM e pop-up/assistente competindo. A nova recuperação NÃO publicada. Verificar SHA, HTTP, metadados e QA efetivo após CI e publicação normal. Nenhum Lovable Max, rerun manual ou envio de WhatsApp.
- **Checkpoint:** `OTI-F4-ERROR-RECOVERY-PR506-CI-PENDING-20261202`; não emitir fechamento master OK/0 rodadas.


## Frente 4 — monitor HTTP real e reconciliação final (02/12/2026, 13h BRT)
- **Feito/integrado por frentes paralelas:** #499 merge `b214b89daaa4bdb3adddeb62e40b3a70bf35b76f`, CI [46827182672](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46827182672) verde; #510 `710bc6fb909897d69605c648ba3db576b97b0ab3`; #513 `20c04d447dab944d7aab6cbe8b2887392547554e`, main observada. #506 merge `f0fedcefd6b6f2643bdf6cab422d4028970c2586` publicado e comprovado em rodada anterior ([evidências](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/506#issuecomment-7337297305)); não repetir publicação.
- **Encerrada por substituição:** #476, dois blobs funcionais iguais à #499 na main, três testes originais íntegros mais teste de remontagem. Comentário [7352118018](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/476#issuecomment-7352118018). Branch/histórico preservados. Backlog 12 → 11 nesta rodada (15 ao fim da anterior).
- **Em andamento:** #503, branch `fix/oti-f4-seo-daily-soft404-20261202`, base `20c04d447dab944d7aab6cbe8b2887392547554e`, reconciliação por merge de dois pais `f8b08ed22e38941ad8e1a803e206d1922abe4a80`. Diff verificada de árvore integral: os três arquivos do monitor são os blobs originais, nenhuma sobreposição com a main. Este apêndice de checkpoint é o único delta documental adicional. Monitor antigo não encontrava `dist/route-manifest.json` (SSR/Nitro) e reportava falso sucesso; correção usa inventário/aliases canônicos para HTTP remoto e propaga o resultado obrigatório, mantendo os critérios e coleta diagnóstica. CI anterior teve LCP 4593 ms > 3500 ms, demais gates verdes; novo CI automático obrigatório. Rollback focal da PR, sem reexecução manual. A #508 toca este registro em branch separada: preservar ambos os apêndices quando reconciliar, sem substituir histórico.
- **Produção verificada:** [manifesto público](https://otecnicodeinformatica.com.br/build-version.json) retornou `20c04d4`, buildTime 2026-12-02T16:32:05.313Z, mesma main observada; 404 nova renderizada: H1 e links /, /problemas, /diagnostico-60s, /servicos, /contato; noindex,nofollow, 0 canonical/JSON-LD, WhatsApp flutuante transitório antes da hidratação e ausente depois. Campanha Curitiba com canonical absoluto auto-referente, index,follow, 1 H1, 6 blocos/entradas JSON-LD parseáveis (Organization, WebSite, FAQPage, BreadcrumbList, WebPage, LocalBusiness/ProfessionalService/ComputerRepairService), 5 CTAs próprios contextuais marcados; não homologar todo funil ou viewports por esta leitura. Lighthouse-prod [46926065772](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46926065772) e Security [46926065694](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46926065694) verdes; CI push [46926065672](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46926065672) em curso.
- **Similaridade:** #496 integrada, último relatório homologado 100 locais indexáveis, 4950 pares, máximo 0,427; 69 introduções/2346 pares máximo 0,120 vs 0,400, cruzado 0,069/206 páginas. Nenhum limiar reduzido. #497 editorial monitor 10C e #508 governança ainda bloqueados por LCP 4573/4634 ms >3500 ms em Curitiba; validar em base atual um por vez. Não importar delta obsoleto de CI, nem confundir diagnóstico com execução agendada aprovada.
- **Matriz remanescente (11):** #503 necessita correção/validação de HEAD reconciliado; #497 necessita correção/validação de monitor editorial; #508 necessita correção/validação (Lighthouse vermelho); #460 necessita correção, candidata a substituição parcial por #505/#508 só após prova integral; #429 necessita correção seletiva dos cinco artigos, sem hunks CI legados; #447/#484/#489/#493/#501/#512 necessitam reconciliação F2 e checks próprios, sem fechamento prematuro (#484 tem CI histórico verde mas depende de reconciliação; #512 empilhada em #501). Preservar PRs ativas. A matriz não autoriza integrar com checks pendentes/cancelados.
- **Checkpoint:** `OTI-F4-PR503-RECONCILIADA-BACKLOG11-20261202`. Não emitir código master OK/0 rodadas antes do fechamento íntegro.


## Rodada Home — contrato visual do Técnico Virtual IA (03/12/2026 UTC)
- **Feito / integrado:** PR #542, merge `384affb3d31fe139b33b19b32c0bbeb7ed5c13ba`; CI [46949110051](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46949110051) SUCCESS (unit, build/verify/deploy:check, Lighthouse desktop/mobile, E2E funcional e visual), Security e SSR verdes. #537 sobreposta e com CI vermelho; não integrar o delta bruto. Publicação do merge ainda não confirmada.
- **Em andamento:** issue #545, branch `feat/home-chat-contrato-visual-20261203` a partir desse merge. Refino focal do chat existente: título/status, saudação, cinco atalhos solicitados (mantidos dois complementares), scroll interno com reduced-motion, evento ai:user-message, alias ai:diagnostico-concluido sem relato livre, card com referência comercial canônica por modalidade e CTA btn-continuar-funil. Mesmo funil e bridge; nenhuma nova chamada de IA ou mudança de preço. Testes de integração atualizados, incluindo evento externo não confiável e ausência de WhatsApp antes da revisão. SSR/single-shot preservados como fallback. 
- **Pendente:** CI oficial deste novo HEAD, conferência de preview/SHA, QA da Home com UTMs de QA (390/768/1440) sem envio real, publicação/homologação no host autorizado. Nenhuma alegação de testes executados para o novo delta antes da evidência remota; checkout local autenticado não disponível. Sem Lovable Max ou créditos de agente. Rollback = não integrar o delta ou revert focal após merge.
- **Checkpoint:** `OTI-HOME-CHAT-UI-R2-CONTRATO-20261203`.

## 02/12/2026 — Evolução Viva 360°: recuperação cinematográfica (issue #551)
- **Base:** main `384affb3d31fe139b33b19b32c0bbeb7ed5c13ba` (PR #542 integrada). Conciliação: frentes Home/chat, motion R4 e recuperação do roteador permanecem independentes. Nenhuma mudança em root, política comercial, funil, CI, manifests ou dependências.
- **Implementado, em branch própria:** `feat/404-diagnostico-cinematografico-551`, `src/components/ErrorRecovery.tsx` (palco, SVG, console local, busca e narrativa) e `src/lib/error-recovery.mjs` / `.d.mts` (CSS compartilhado, caminhos validados, geração HTML independente), com regressões em `scripts/__tests__/error-recovery.test.mjs` e `e2e/error-recovery-cinematic.spec.ts`.
- **Direção autoral:** diagnóstico do endereço em petróleo/menta/âmbar, Outfit/Figtree existentes, circuito SVG e relevo 3D do código, grid em perspectiva e parallax limitado a ponteiro fino. Primeiro viewport funcional desde SSR; animações finitas de 260–1580 ms transform/opacidade; hover 150 ms; narrativa com scroll timeline apenas quando suportada. Console local sem rede/registro (ping explicitamente não testa conexão); reconectar circuito é simulação opcional; reinício recarrega a URL. Sem scroll forçado, áudio, vídeo, imagens novas ou bibliotecas adicionais.
- **Contato:** mantém somente caminhos HTML existentes para o canal oficial `/contato` / diagnóstico. Não gera URL de WhatsApp, não dispara mensagem nem atribui serviço, urgência ou localidade. Pesquisa por palavras/sintomas é local; resolve apenas rotas verificadas, sem texto na URL. Fallback edge e SSR catastrófico mantém navegação sem JavaScript, sem canonical/schema e com noindex/nofollow; status HTTP continua responsabilidade da infraestrutura existente. A variante 500 mantém retry e caminhos para recuperação, sem console/narrativa.
- **Evidências locais (harness isolado, não o build completo):** TypeScript estrito do componente e módulo com stubs mínimos de marca/slot JSON-LD; render 404/500 e busca sob Node; Chromium e Firefox 320/390/768/1440 com reduced-motion, sem overflow, hidratação e comandos; Chromium axe WCAG 2.0/2.1 AA sem violações detectadas; HTML 404/500 com JS desligado; Chromium local 390/1440 CLS 0, LCP ~80/92 ms (sem rede real/estilos globais). Delta de bundle esbuild gzip isolado ~7,7 kB de 63.270 para 70.994 bytes, não o bundle da produção. WebKit indisponível no executor local. Não são evidências de homologação produção.
- **Próxima validação / implantação:** sem instalação nova; `npm run verify` → `npm run build` → `npm run deploy:check` → `npm run test:a11y`; `npm run check:soft404`, `npm run smoke:edge-404`, `npm run check:http-route-semantics`, `npm run check:motion-audit`, `npm run check:motion-loading`, `npm run lint:motion`, `npm run perf:budgets`; Playwright `npx playwright test e2e/error-recovery-cinematic.spec.ts` e `npm run test:visual:reduced-motion`. Confirmar HTTP 404/500, ausência de canonical/schema, teclado e navegação pela página de contato, LCP/CLS da implantação, cross-browser e preview. Não atualizar snapshots/baseline nem relaxar gates apenas para aprovar.
- **Personalização:** trocar duração/easing e cores em `recoveryCss` utilizando tokens globais (fallbacks mantidos para edge); alterar SVG somente no componente e o desenho equivalente no HTML autônomo; ampliar sintomas/links apenas com rota comprovada. Nenhum asset extra exigido. Rollback: revert da PR após integração, sem reescrita de histórico.
- **Estado:** implementado e validado isoladamente; CI/build do repositório, merge, publicação e homologação real ainda pendentes. Micro-rodada 1/1 de implementação concluída; homologação e publicação dependentes de gates.

- **PR:** #557; branch reconciliada preservando main `e71e559a`, frente Home e chat IA.

## Catálogo semântico — rodada 2 (02/12/2026 BRT)
- **Feito:** issue #558 / PR #566, branch `feature/services-catalog-faq`, entrada `7bb86ddf`. CI anterior: Security e Security recurring scan verdes, unit verde; build Nitro falhou em `virtual:nitro:raw:.../assets/css/catalog-faq.css`. Correção: os quatro módulos passam a `src/features/service-catalog/`, fora do diretório reservado de ativos do Nitro; integração React com `/servicos`, 14 rotas preservadas, seis serviços enriquecidos, filtro e FAQ progressivos; 12 perguntas distintas (seis originais preservadas e conteúdo do catálogo conciliado). Único slot FAQPage, LocalBusiness e ItemList canônicos; sem novas URLs, novas dependências, preços inventados ou envio WhatsApp.
- **Validado localmente:** base `4bcaa77b` + delta desta rodada, `npm run verify` 37/37 (82 arquivos, 1107 testes), `npm run build` exit 0, `npm run deploy:check` 38/38 exit 0, 2848 blocos JSON-LD válidos, paridade 2231 perguntas em 427 FAQPage(s). Playwright via adaptador HTTP local do bundle Worker compilado (não equivale a preview Lovable): Chromium e Firefox 4/4 cada (390/768/1440 + sem JS); axe-core em `/servicos` 1/1. UTMs de QA, nenhuma abertura/envio WhatsApp. Wrangler local bloqueado por `uv_interface_addresses`, WebKit por libs de sistema; primeira tentativa em dev SSR não certificou hidratação. `tsc --noEmit` aponta erro preexistente em `src/routes/__root.tsx` no acesso a `RouterState.statusCode`, fora desta frente. Inventário gerado de claims atualizado (270, 0 pendentes), sem alteração manual das regras.
- **Em andamento:** reconciliado com main `7b1a9cd1` (PR #553, único delta `src/lib/triagemChat.functions.ts`, sem sobreposição); preservar histórico e executar gates automáticos no novo HEAD. Testes do catálogo incluídos na suíte SEO bloqueante Chromium/Firefox existente, sem modificar workflows. Nenhuma publicação, Lovable Max ou alteração na política de negócio.
- **Pendente/NO-GO:** CI do novo commit, WebKit, Lighthouse com budgets vigentes e smoke no preview Lovable. Merge/publicação apenas após evidência e confirmação do dono; rollback focal desta PR se necessário. `OTI-CATALOG-PR566-R2-SSR-CI-PENDING-20261202`.

## Entrada conversacional universal de IA — 03/12/2026 (issue #591)
- **Feito:** inspeção direta 404 e campanha; 404 aprovada como referência visual, marca atualmente com ícone genérico e CTA/funil suprimidos em recuperação pela root; campanha tem cinco gatilhos contextuais, sem campo de relato no main. Main auditada `b70ace4521c926a6febe3da6b23a781c6315e9e0`. Nova direção registrada em [CONTRATO_ENTRADA_CONVERSACIONAL_IA.md](CONTRATO_ENTRADA_CONVERSACIONAL_IA.md) e AGENTS.md, em branch `docs/universal-ai-entry-20261203` (R1 documental, pendente de validação/merge).
- **Em andamento (externo a esta rodada):** release visual #586, branch própria; #537/#548/#556 (chat/ponte) e #484/#489 (campanha). Não superseder/mesclar automaticamente; conciliar com os contratos e HEADs efetivos.
- **Pendente:** R2 núcleo/precedência/localidade + QA; R3 piloto 404/Home; R4 campanha + templates; R5 homologação/replicação. Gate oficial: verify/build/deploy:check, SSR, 390/768/1440, a11y, performance e CTA; sem PII, chamada real de IA/WhatsApp, ou localização precisa automática em QA. Nenhum runtime/CI/preço/SEO alterado nem publicação em produção nesta rodada. Checkpoint OTI-IA-ENTRY-UNIVERSAL-20261203.

## 03/12/2026 — IA First F4 / integração e release
- **Código:** OTI-IA-FIRST-F4-RELEASE-20261203 · branch `feat/ai-first-f4-release`.
- **Base consultada:** MAIN `b70ace4521c926a6febe3da6b23a781c6315e9e0`; pai exato da F4 #592 `ca0bb7954520e22ceda2503b66d75a2eb50e7f53` (4 workflows verdes, documentação).
- **Implementado, candidato parcial:** CTA flutuante contextual inclusive na 404 saudável; ponte lazy estável; proteção triagem/busca/foco; fallback HTML/chunk; retirada da coleta automática no shell. Alterações restritas aos quatro arquivos de runtime reservados, E2E integração e documentação. Sem alteração de política, preços, workflows ou orçamento de performance.
- **Validado localmente:** verify 37/37 (83 suítes/1.117 testes); build SSR PASS; deploy:check 38/38 no primeiro candidato; 7/7 E2E focal Chromium em preview Wrangler após correção do reload global, incluindo 390/768/1440 e recuperação sem JS; axe 54/56 (color-contrast em /como-funciona, não no float, correção focal solicitada #586). Não equivale à homologação integrada.
- **Em andamento:** F1 contrato `b5b49fbb915737e4cd5cfa99f113cf059942e090`; F2 #593 draft, `d47bd4aa6ac016e78080c9d26282d038addd5df3`; aguardar handoff F1/F3 e CI/QA F2. Solicitação focal à F2 para GPS por IntersectionObserver/overlay legado. Reconciliar SHAs exatos.
- **Bloqueado:** #586 `d2c4e887d45b056afb6f5ab41ed9a56884f503ec` ainda tem CI reprovada (baseline Lighthouse e visual reduced-motion), sem absorção. Gates completos da release integrada, PF/PJ, endereço, revisão, falha de IA, 5xx, performance e smoke ainda pendentes.
- **Publicação:** NO-GO. Nenhum merge MAIN, Lovable, Cloudflare ou deploy paralelo. Próximo passo: receber as frentes revisadas, concluir os gates sem alterações de thresholds, seguir runbook. Detalhes em [F4-RELEASE.md](ai-first/F4-RELEASE.md).
- **R2 / PR #594** (draft): primeiro commit `ba16ef34632b1524edfd9a6535c3a3b857a75110`; reforço E2E de pré-hidratação e PF/PJ com casos focais aprovados, adequação da assertion de preset contextual Home sem afrouxar privacidade/deduplicação. Reexecução ampliada interrompida por falhas/crashes de navegador em ambiente com pouca memória; regressão GA4 histórica falhou na visibilidade do modal antes da nova assertion. CI final e conciliação permanecem pendentes. Não declarar release aprovada.
- **Recebimento F3:** `2b2e43e3682f64702701ef965eeb39f12f06ff40`, empilhada em F2 `d47bd4aa`; composição contextual entregue, motor F1 e handoff estruturado F2 pendentes. Conflitos Motion e regressão Empresas requerem conciliação com os proprietários. HOLD.
- **R3:** F1 #596 `c194cce609f03c996f0cc7f119297920b6131e3a` recebida; F3 #595 `2b2e43e`, F2 #593 `d47bd4aa`, F4 #594 `3b188a3`. Árvore local conciliada `844059a2cfdb7a71a3f026d5deb9f60d30546c26` sem conflitos textuais, sem push integrado. Vitest integrado 166/169 (17/18 arquivos); três falhas de DiagnosticoIa legado/storage, correção focal solicitada #593; F1 reporta verify e deploy:check não homologados. #586 continua excluída pelos gates. HOLD.
- **R3 gates exatos:** verify integrado 3/37, 1.161/1.164 Vitest (87/88 suites); build PASS; brand isolation PASS; deploy:check 10 PASS, falha 11/38 `validate:jsonld` (SSR indisponível; JSON-LD determinístico PASS). F1 CI unit red; F3 CI antidoorway 6 pares red, pedido focal #595. Sem alteração de threshold, MAIN/publicação intactas.
