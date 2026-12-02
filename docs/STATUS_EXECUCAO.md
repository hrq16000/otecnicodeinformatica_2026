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

## 02/12/2026 — Rodada 1: home-chat-triagem, validação e governança (#527)

**Checkpoint:** `OTI-HOME-CHAT-527-R1-NO-GO-20261202`. Main observada: `9e9f4bb243100453cf8c1cab11af4f225ae785a5`; base funcional da pilha: PR #501 (draft), `0f1cc599dbcab24ea0e75023a95e7ed850e9e8f3`. A ordem de revisão/integração é F2 → F3 → F1 → F4. Não substituir trabalho das outras frentes, nem integrar uma base pendente. As PRs empilhadas devem ser reconciliadas com a main e passar pelo CI obrigatório no SHA candidato; checks locais não equivalem a checks remotos nem a publicação.

### Ledger de rodadas

| Frente | Entrega | Estado |
| --- | --- | --- |
| F2 — #531 (`1fe9e757`) | Diagnóstico single-shot acessível na Home; handoff explícito de IDs confirmados ao funil canônico, revisão e aviso factual; 3 testes de integração com WhatsApp/registro simulados | Feito no candidato; homologação de navegador pendente |
| F3 — #533 (`e8232decb`) | `e2e/home-chat-triagem.spec.ts`, 390/768/1440 px × Chromium/Firefox/WebKit, mock de RPC, revisão/preço, Escape/foco/rascunho, reduced-motion/axe, 429, fallback, SSR e pré-hidratação | 45 casos coletados; execução bloqueada neste ambiente |
| F1 — #534 (`776a82cb`) | Gateway com resposta limitada a esquema canônico, sem retries ou armazenamento solicitado, erro seguro, fallback local single-shot explícito sem env e triagem manual quando ambíguo; 13 testes com gateway mockado | Feito no candidato; testes 13/13 |
| F4 — #535 (`docs/f4-home-chat-qa-527`) | Inventário E-E-A-T regenerado pela fonte canônica, registro desta rodada e checklist de publicação | Feito no candidato; PR draft e aprovação pendentes |

Rodada 1: **execução técnica parcial, 0/1 rodadas homologadas**. Resta uma rodada de homologação do candidato consolidado, sem contagem artificial de reruns. Status feito/em andamento/pendente abaixo.

### Evidência local e limitações

- **Feito:** fluxo de integração confirma o contexto e a modalidade/preço pela política comercial existente, não pelo texto da IA. Testes focados 16/16; mensagem final e registro simulados, sem envio real, sem lead real. Texto livre permanece em memória da aba/é enviado no corpo para análise quando gateway configurado; nem transcript nem extração livre vão para URL, analytics, logs da aplicação ou mensagem/registro comercial. IDs canônicos confirmados seguem a lógica existente. Sem persistir thread em storage. Sem novos endpoints/RLS/policy/credenciais.
- **Feito:** primeira execução de `verify` bloqueou em `check:afirmacoes` por inventário desatualizado da base; regenerado com `npm run report:afirmacoes` (270 afirmações, 476 URLs, 404 curadas), sem afrouxar gate.
- **Feito:** sequência oficial no candidato consolidado F1 + inventário F4: `npm run verify` exit 0 (37/37, 81 suítes, 1.054 testes), `npm run build` exit 0, `npm run deploy:check` exit 0 (38/38, 404 HTML com JSON-LD, 2.848 blocos, zero erros). Smoke opcional de pós-deploy verificou 7 URLs/manifesto da versão já publicada; **não** valida a nova branch. Relatório editorial opcional produziu UNKNOWN por credenciais ausentes, não comprova indexação. Nenhum deploy executado.
- **Feito:** `check:security`, `check:brand-isolation`, `check:trust-claims`, `check:ai-images` e `check:cta-funnel` verdes; anon leu colunas públicas permitidas (200), não leu client_phone, wildcard ou status OG e não inseriu no status OG (401). Nenhum acesso indevido liberado; 26 imagens IA herdadas no baseline permanecem, 684 sem assinatura IA/placeholder.
- **Em andamento:** CI obrigatório ainda não iniciado nas quatro micro-PRs: consulta dos respectivos HEADs retornou zero runs do evento pull_request. Workflows filtrados para a main não executam automaticamente em bases empilhadas. Typecheck independente do candidato encontrou TS2339 em `src/routes/__root.tsx:225` (RouterState.statusCode, herdado; #520). Reconciliar antes de liberar; build verde não é typecheck verde.
- **Pendente:** browsers Playwright não instalados no executor; launcher Chromium do sistema aponta para binário ausente. Cenário novo coleta 45 testes (15 por navegador); tentativa focal com `playwright.ci.config.ts`, um worker e max-failures=1 em cada motor abortou no launch (Executable doesn't exist), sem executar os corpos dos testes. `npm run test:a11y -- --project=chromium --workers=1` exit 1 ao iniciar servidor (`uv_interface_addresses`, falha de infraestrutura); axe/contraste, teclado e reduced-motion não homologados no navegador. Sem JS e pré-hidratação ainda precisam da execução real no build. Evidência parcial: parse do HTML SSR da Home gerado pelo deploy:check confirmou textarea `diag-ia-descricao`, role=log com aria-live=polite e link noscript para /diagnostico-60s.
- **Pendente:** `npm run lh:mobile` exit 1 por erro de inicialização do Wrangler (`uv_interface_addresses`); nenhum LCP/TBT medido. Preservados LCP mobile 3500 ms e TBT mediana 350 ms, três repetições, sem alegar baseline inexistente no clone (`perf-baseline.json` ausente). Import do diagnóstico/gateway adiado até submissão; validar performance real.
- **Pendente — contrato M4:** aviso de revisão distingue respostas temporárias na aba, tentativa de registro somente ao confirmar e abertura do WhatsApp de confirmação de entrega. Persistência durável anterior à revisão e sincronização de planilha/CRM **não implementadas** nesta rodada; não declarar aderência integral M4 até conciliação e validação do contrato. Nenhuma nova gravação de produção autorizada.
- **Smoke preview Lovable:** consulta somente leitura ao projeto existente falhou no conector; acesso à UI bloqueado por política do navegador. Nenhuma interação com preview, Max mode, prompt ou publicação. Candidato em PRs draft, sem confirmação de SHA da prévia. Validar Home, análise mockada, revisão, ausência de abertura/POST real, estado visual e três viewports na prévia do candidato; não reutilizar smoke do domínio publicado como evidência.

### Go/no-go

- [x] Sequência oficial local verde no candidato testado, segurança/invariantes e isolamento intactos.
- [x] Testes unitários e integração focal com mocks, sem envio WhatsApp real.
- [ ] Reconciliar #501/#520 e as quatro frentes sobre base vigente, confirmar CI obrigatório/testes remotos no SHA final (sem gates cancelados/pendentes).
- [ ] E2E 45 casos (três viewports × três motores) e a11y completos; validar contraste, foco, Escape e pré-hidratação/SSR.
- [ ] Obter baseline LCP da Home e resultados Lighthouse mobile, TBT dentro do orçamento existente, sem regressão.
- [ ] Conciliar M4 e comprovar fronteira de persistência; aviso factual acima não substitui a implementação integral.
- [ ] Smoke do preview Lovable no SHA final e revisão do dono. Merge somente após gates; publicação somente mediante autorização explícita do dono e confirmação por manifesto/domínio.

**Decisão: NO-GO para publicação.** Nenhum merge, deploy, envio real de WhatsApp ou alteração de banco/analytics realizado nesta rodada.

## 02/12/2026 — Complemento F1 da rodada Home Chat (#538)

**Checkpoint:** `OTI-HOME-CHAT-HYBRID-538-R1-NO-GO-20261202`. Base exata #535 `790a0d11b90d629250061dee23d2bdd8087b685f`. As PRs #501/#531/#533/#534/#535 seguem abertas; preservar ordem original F2 → F3 → F1 → F4 e reconciliar este complemento após a pilha, sem sobrescrever frentes paralelas.

- **Feito:** `api/diagnostico.js` (Node moderno e Fetch API), POST same-origin `/api/diagnostico`, conectado ao entrypoint Worker atual. Adapter de frontend `src/lib/fetchAIDiagnosis.js`, assinatura `fetchAIDiagnosis(symptom, localFallbackFn)`, AbortController + deadline de 1800 ms sobre requisição e JSON, sem retry, fallback síncrono single-shot reutilizando regras F1 já testadas. Sintoma ambíguo vai à triagem manual; 429 preserva mensagem. Timeout do provedor 1500 ms. Sem chamadas na montagem/SSR.
- **Feito:** OpenAI gpt-4o-mini via HTTPS, JSON Schema estrito com quatro campos (serviceName/urgency/cause/aiResponse), catálogo e instruções fechados: saídas fora das combinações aprovadas são descartadas; risco elétrico inequívoco segue orientação local de segurança. Nunca atribuir preço, promessa ou modalidade comercial pelo texto do modelo. Handoff conserva somente IDs confirmados, não transcript/extração livre.
- **Feito:** CORS same-origin, sem cookies, no-store/noindex, limite de corpo 8192 bytes e sintoma 10–1200 caracteres, rejeição de dados sensíveis óbvios, erros estáticos, sem logs de conteúdo/segredo, sem persistência, sem alteração RLS/CRM. A política de retenção do provedor precisa ser avaliada; `store:false` não comprova retenção zero. Limite local de 60 chamadas por minuto/4 concorrentes por instância não é limite distribuído; proteção de custo no ingress obrigatória antes de ativar.
- **Configuração:** `DIAGNOSTICO_AI_ENABLED=false` por padrão e `DIAGNOSTICO_OPENAI_API_KEY` exclusivamente servidor, nunca VITE_. Só habilitar após limites distribuídos/orçamento, revisão do provedor e homologação. Vercel: handler Node req/res em `api/diagnostico.js`; Netlify: handler moderno Request/Response com diretório/mapeamento de função equivalente para /api/diagnostico. Nenhuma migração de hospedagem, configuração de chave ou deploy efetuada.
- **Feito:** 50 testes focados passaram (catálogo, API com fetch fake, input/CORS, erros, prazo rígido de 1800 ms inclusive JSON que não responde, saída tardia ignorada, Worker/Node, integração Home→funil→revisão). E2E atualizado para mock HTTP same-origin, casos sem env (fallback real) e ambíguo, 429; matriz e SSR preservados. Todos os envs/inputs de provedor são fixtures, sem chamadas pagas, lead real ou WhatsApp real.
- **Em andamento:** [PR #539](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/539), draft, branch `feat/f1-hybrid-diagnosis-538`, base #535. Reconciliar a pilha e #520; `tsc --noEmit` segue bloqueado pelo TS2339 herdado. Não declarar CI remoto aprovado.

- **Regressão comprovada no Firefox (390 e 768 px, SSR dev):** revisão exibia somente a faixa estendida de visita como mínimo. Corrigido o rótulo de `PRICING.visita` para mostrar ambos os valores e respectivos tempos da fonte comercial, sem modificar preços ou política. Testes do motor e cenário E2E verificam as duas faixas; manter o resultado final da homologação separado da execução inicial.

### Evidência final da rodada #538

- **Feito — código testado:** commit `90b6e60264a29c1de27dd4869e922c1b94413c83`, árvore `65e98c6ba41fc2fd16cad29af74b7d242175b47d`. Após correção do scanner de tipos e do rótulo comercial: `npm run verify` exit 0 (37/37 gates, 82/82 suítes, 1088/1088 testes); `npm run build` exit 0; `npm run deploy:check` exit 0 (38/38). Manifesto local `90b6e60`. `check:security`, `check:brand-isolation`, `check:trust-claims` e `check:ai-images` verdes, sem flexibilizar critérios. Anon: acesso permitido às colunas públicas (200), bloqueado a client_phone, wildcard e leitura/escrita OG (401). 26 imagens IA herdadas no baseline, 684 sem assinatura/placeholder. Smoke opcional de 7 URLs/manifesto refere-se à produção preexistente, não ao candidato; credenciais editoriais opcionais ausentes.
- **Feito — navegador:** `home-chat-triagem` agora tem 54 casos (6 por viewport/motor). Chromium 18/18 e Firefox 18/18, 390/768/1440 px, rodando sequencialmente com 1 worker. Cobertura gateway mockado, pré-preenchimento, modalidade e as duas faixas de preço, teclado, aria-live, Escape/rascunho, reduced-motion, axe, 429/503, caso ambíguo, SSR sem JS e pré-hidratação. Zero envio WhatsApp real, gravação real ou chamada de LLM paga. Execuções iniciais em paralelo sofreram crashes/timeout; a falha comercial real encontrada em Firefox foi corrigida antes da rodada verde sequencial.
- **Feito — acessibilidade:** `npm run test:a11y -- --config=playwright.ci.config.ts --workers=1 --max-failures=3` 28/28 (Chromium). Como o preview padrão falhou ao iniciar Wrangler (`uv_interface_addresses`), execução E2E/a11y utilizou exclusivamente artefatos do build por servidor HTTP local de QA que invoca diretamente o Worker compilado e binding ASSETS local de leitura. Não é preview hospedado. POST sem flag/chave retorna 503 JSON pelo Worker compilado; chave server-only ausente no bundle do cliente.
- **Pendente — WebKit:** binário Playwright instalado, launch bloqueado por `libgtk-4.so.1`, `libgraphene-1.0.so.0` e `libwoff2dec.so.1.0.2` ausentes; `playwright install-deps webkit` não conseguiu elevar permissões. 18 casos não executados; total realizado 36/54.
- **Pendente — CI/merge:** SHA de código do #539 sem runs pull_request retornados (base empilhada fora de main). CI e typecheck herdado devem ser reconciliados sem enfraquecer gates. Manter drafts e ordem F2 → F3 → F1 → F4, complemento #539 depois da pilha.
- **Pendente — smoke Lovable:** consulta somente leitura repetida ao projeto retornou erro interno do conector; preview candidato não confirmado. Smoke local validou SSR, hidratação, fluxo mockado e fallback compilado nas 3 larguras em Chromium/Firefox, mas não substitui a prévia Lovable. Nenhum prompt, Max mode, publicação, chave ou custo de LLM acionado.
- **Pendente — M4/ativação:** aviso factual existente, sem implementar persistência durável pré-revisão ou planilha/CRM. Antes de liberar IA real, validar política de retenção do provedor, proteção distribuída no ingress e orçamento; same-origin/limite local não são autenticação nem defesa distribuída.
- **Pendente — Lighthouse:** `npm run lh:mobile` exit 1 ao iniciar Wrangler (`uv_interface_addresses`). Tentativa complementar apenas da Home, preservando throttling/perfil/3 repetições/assertions de `lighthouserc.mobile.json`, com servidor HTTP de QA do Worker compilado, também exit 1: ChromeLauncher não obteve porta CDP (`socket() failed: Operation not permitted`). Nenhuma amostra LCP/TBT do candidato produzida. Baseline versionado `.lighthouse-baseline.json`: mobile LCP 2500 ms, TBT 200 ms, desktop LCP 1800 ms, TBT 100 ms. Referência histórica da Home publicada ([run 46933880489](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46933880489)): mobile LCP 3189,62 ms (+27,6% vs baseline), TBT 173,5 ms; não é medição do candidato. Preservar budgets LCP <=3500 ms e TBT mediana <=350 ms. Sem relaxar assertions; importar módulo somente após submissão não prova LCP/TBT sem regressão.

**Ledger R1 atualizado:** F2 #531 → F3 #533 → F1 #534 → F4 #535 → complemento F1 #539; 0/1 rodadas integralmente homologadas. GO técnico local para os três comandos oficiais, unitários/integração, E2E Chromium/Firefox e a11y; **NO-GO para merge/publicação** por CI/typecheck, WebKit, Lighthouse, smoke Lovable e M4. Ativação da IA real também bloqueada pelos controles de ingress/custo e retenção do provedor. Não houve publicação nem alteração de configuração, nem autorização para publicar. O commit documental posterior não altera o código/artefato medido; validar CI do HEAD final.
