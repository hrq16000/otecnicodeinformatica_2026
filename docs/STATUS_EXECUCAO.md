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

## 02/12/2026 — Frente 4, OTI-EXEC-SIMULTANEO-F4-GOV-SEO-20261202

- **Feito:** #496 integrada em `ec9689b` (similaridade SSR sem falso verde);
  #505 integrada em `72edad1` (GSC + extração documental), #451 integrada,
  #456 substituída/encerrada. Reenvio de sitemap.xml e sitemap-main.xml aceito
  no GSC; landing detectada, ainda sem confirmação de indexação.
- **Validação local da base ec9689b:** brand-isolation exit 0 (2013 arquivos);
  report:afirmacoes exit 0 (270 afirmações/476 URLs/404 curadas); build exit 0;
  deploy:check 38/38, zero falhas. Similaridade programática 100 páginas/4950
  pares, máximo 0,427; introdução 0,120/0,400; cruzada 0,069. 404 HTMLs com
  2848 JSON-LD válidos; E-E-A-T 103 páginas; 2225 FAQs em 427 FAQPage.
- **Em andamento:** branch `feat/f4-gov-seo-saneamento` (base `72edad1`);
  sincroniza title/description do espelho da campanha ao SSR sem alterar FAQ
  derivado da política. AGENTS já continha quatro frentes e CTA universal;
  reforço da paridade e referência adaptada #460 apenas em docs. Evidência
  detalhada: [relatório F4](OTI-F4-GOV-SEO-20261202.md). Gate automático do
  novo HEAD exigido; não publicar ou fechar #460 antes de integração comprovada.
- **Pendente:** #429 requer separar os deltas de conteúdo/aplicação e CI;
  #447 preservada sob #501/F2; #497/#503 dependem de frente proprietária.
  Duas FAQs da campanha têm redação distinta no espelho, mas concordam com
  política e FAQ visível; F2 pode unificar copy. Não presumir indexação efetiva.
- **Diagnóstico adicional:** `check:seo:curated` legado reprovou em snapshots modernos (570 diagnósticos; 199 links de shell antigo, 179 IDs institucionais, outros a investigar); não integra o pipeline oficial. Não declarar esse validador aprovado. Correção específica posterior, mantendo critérios e testes de regressão.

## 02/12/2026 — Frente 4: desmembramento documental / #508

- **Feito:** #508 anterior `0523be3` integralmente verde; conciliação #506 preservou checkpoints. No novo HEAD `ff7cbc8`, review Codex, unidade, build, segurança, SSR e E2E aprovados; Lighthouse mobile reprovou em /oferta-suporte-curitiba (LCP mediano 4634 ms > 3500 ms; run 46825578122, job 143270326723). Não afirmar regressão causal nem reduzir o orçamento.
- **Em andamento:** micro-PR somente dos quatro Markdown sobre `20c04d44`, sem a alteração do espelho `scripts/curated-routes-meta.mjs`. Validação automática documental vigente; #508 permanece aberta com o script e gate completo. Relatório [F4](OTI-F4-GOV-SEO-20261202.md). #499/#507/#510/#513 já integradas independentemente.
- **Pendente:** verificar merge do delta documental antes de encerrar #460; preservar #429/#447/#511 nas frentes respectivas; #497/#503 e #508 dependem do diagnóstico de LCP pela frente responsável. Validador auxiliar #509 permanece aberto, sem falso verde. Produção observada no manifesto `b214b89`, não na main `20c04d44`. Sem Lovable Max, rerun ou mudança de aplicação/CI.
- **Produção atualizada:** reconsulta confirmou manifesto `20c04d4` e a main sincronizada, Home/campanha index/follow com H1 único e 7/6 JSON-LD sintaticamente válidos, 404 real noindex/nofollow e sem schema. Robots e sitemaps principais HTTP 200; campanha entre 70 URLs comerciais. Não equivale a merge/publicação do novo delta documental.
- **Achado semântico:** issue #516, Home/campanha usam dois tipos adicionais inadequados (ProfessionalService depreciado e ComputerRepairService ausente na hierarquia oficial). JSON-LD parseável não comprova vocabulário válido; corrigir na fonte única pela frente de runtime e preservar IDs, dados reais e gates. #476 encerrada pela frente paralela por substituição comprovada #499; #503 reconciliada em `b1fd885d`, preservar seu apêndice de status. Evidência de LCP encaminhada à #383.

## 02/12/2026 — Reconciliação F4 #514 após #503

- **Feito:** #503 integrada na main `9e9f4bb243100453cf8c1cab11af4f225ae785a5`. A reconciliação da #514 preserva ambos os apêndices anteriores e todos os blobs de runtime, CI e dependências da main.
- **Em andamento:** #514, branch `docs/f4-governanca-seo-isolada-20261202`, mantém somente quatro Markdown. Checks do HEAD anterior não estavam disponíveis; não herdar aprovação. Confirmar os checks do HEAD reconciliado e a publicação real antes de encerrar #460. #508 e #509 continuam independentes.

## 02/12/2026 — Frente 4: validação integral e etapa 2 do verificador auxiliar

- **Feito:** base oficial `9e9f4bb243100453cf8c1cab11af4f225ae785a5` publicada (manifesto `9e9f4bb`, buildTime 17:37:11 UTC), smoke 7 URLs, oito sitemaps e robots HTTP 200. Nenhum redeploy ou envio GSC redundante.
- **Gates do checkout exato #523 `09774b1`:** 75 suítes/1021 testes, isolamento de marca 2022 arquivos, claims e segurança aprovados; verify 36/37, única falha `check:afirmacoes`. Build exit 0 e deploy:check 38/38 sem falhas, incluindo 404 HTMLs/2848 JSON-LD, 103 páginas E-E-A-T, 2225 perguntas/427 FAQPage com paridade. Não equiparar sintaxe/vocabulário parcial à validação semântica integral (#516).
- **Bloqueio compartilhado #524:** inventário versionado 249 afirmações (105 comprovadas, 21 institucionais, 123 condicionais), regenerado 270 (109/21/140), zero pendentes. Relatório 476 URLs mapeadas, 404 curadas, inclui campanha; rechecagem do JSON gerado exit 0. Artefatos não comitados: `src/data/trustClaimsAudit.json` fora do bounding box F4. Encaminhado à frente proprietária sem alterar código, claims ou CI.
- **Em andamento #523:** HEAD `6017f32e3ab7fc5166f1b41168b39cfb56c59f89`, mesma base, apenas 5 arquivos de script/teste. #509, mesma amostra 199 rotas: 569 diagnósticos legado → 374 etapa 1 → 178 etapa 2, mantendo mínimo 3 links distintos e inspeção real de objetos JSON-LD. 16 testes focais, suíte completa 76/1027, marca exit 0 (5172 arquivos incluindo artefatos locais). Exceção LocalBusiness somente identidade institucional exata da Home; 81 grafos agora percorridos, 69 Service sem ID detectados e 12 com ID. Restam 85 slots, 69 Service sem ID, 17 links de breadcrumb, 3 BreadcrumbList sem ID e 4 páginas com links insuficientes. Não declarar gate auxiliar verde, não fechar #509.
- **Pendente:** checks automáticos dos HEADs reconciliados #514/#523, correção #524 compartilhada, homologação de #508 após LCP e reconciliação, fechamento justificado de #460 somente após absorção documental. #429 segue desmembramento seletivo, #447/#511 sob F2. Nenhuma modificação em runtime, CI, dependências, thresholds ou política de indexação. Não presumir publicação de um HEAD apenas por build verde.
- **Checkpoint:** `F4-PR523-6017F32-DEPLOYCHECK38-CLAIMS524-20261202`.

## 02/12/2026 — Frente 4: cobertura integral do inventário curado

- **Feito #523:** HEAD `b1df161e6493a71815a20bc862b13ad65ecbd0d6`, cinco arquivos no delta total script/teste. Substitui a lista auxiliar histórica de 199 rotas pelo manifesto oficial de 404, com falha fechada se inventário vazio, duplicado, sem Home ou HTML ausente. Preserva critérios anteriores e reconhece omissão da URL somente no último ListItem conforme documentação oficial Google (objeto com @id também aceito). Coleta dos DOMs descartados em lotes Bun resolveu limite de memória sem omitir rotas; fragmento alternativo perdeu legacy noscript no teste e não foi adotado.
- **Evidência:** 76 suítes/1030 testes, 19 focais, marca exit 0 (5172 arquivos incluindo artefatos locais), fixture CLI positiva/negativa. Auditoria 404/404, exit 1: 242 diagnósticos em 156 páginas, 178 preservados da etapa anterior e 64 novos por aumento de cobertura. Não comparar contagens sem denominador nem declarar gate auxiliar verde.
- **Handoff runtime #509:** 148 slots ausentes (67 FAQPage, 80 FAQPage+Service, 1 Service); 69 Service sem ID; 3 BreadcrumbList sem ID; 17 destinos de breadcrumb fora do inventário (5 URLs 301 e 2 URLs 200 noindex); 5 páginas sem mínimo de links contextuais. Preservar noindex, markup, CTA e fontes reais; nenhuma correção de aplicação/CI/dependência/sitemap pela F4. #516 continua pendente de vocabulário; #524 continua aberto com JSON derivado desatualizado na main.
- **Em andamento:** #514 e #523, sem registros novos de checks automáticos; não integrar sem gates. #508 ainda tem espelho de title/description divergente confirmado em snapshot da campanha, sem alterar FAQ derivado; preservar até reconciliação validada. #460 somente fechar após absorção verificável de governança. Main `9e9f4bb` ainda publicada conforme última prova. Nenhum pedido de indexação redundante.
- **Checkpoint:** `F4-PR523-B1DF161-COBERTURA404-HANDOFF509-20261202`.

## 02/12/2026 — Frente 4: reconciliação final do delta da #508

- **Feito:** #523, HEAD `c66b325bee43c0def49f42f6491e5d8f60cf1b1d`, recebeu somente as duas linhas de title/description do espelho da campanha de #508. Blob idêntico `110cdb3dc51dcb1147dce7c8a69b45952fa3e097`; árvore validada `dbdf996778e75c1b291888c059ce19eebc098343`. FAQ derivado inalterado. HTML SSR da campanha confirma title/description, canonical, index/follow, H1 único e 5 perguntas em FAQPage. Quatro documentos de #508 preservados em #514: AGENTS e curadoria idênticos, relatório e status ampliados somente por apêndices. #508 é candidata a substituição por #514 + #523, **não fechar até ambos os deltas incorporados em main**.
- **Validação local:** 76 suítes/1030 testes; marca aprovada (2022 arquivos); verify 36/37 (somente inventário de afirmações desatualizado #524); build exit 0 e deploy:check 38/38; 404 HTMLs/2848 blocos JSON-LD sem erros sintáticos; 103 páginas E-E-A-T; 2225 perguntas/427 FAQPage em paridade; robots coerente com 404 URLs indexáveis e 5 áreas privadas bloqueadas. Cross-cluster máximo 0,069 em 206 páginas. Nenhum threshold reduzido. `report:afirmacoes` + `check:afirmacoes` passam localmente após regenerar 270 ocorrências/476 URLs (404 curadas); blob `d867f7f4417c738319c563bed09a7daa8c50659a`. Artefato gerado em src/data fora do bounding box da F4: não incluído no commit. Gate auxiliar #509 não declarado verde; #516 sem correção de runtime.
- **Em andamento/bloqueado:** #514 e #523 aguardam checks automáticos dos HEADs; #524 aguarda correção do inventário gerado por frente autorizada. #460 permanece aberta até absorção documental; #429 requer extração seletiva das revisões editoriais exclusivas (CI e código de aplicação não autorizados). Main observada `9e9f4bb243100453cf8c1cab11af4f225ae785a5`; sem merge ou deploy dos novos HEADs, sem rerun, Lovable ou pedido de indexação redundante.
- **Checkpoint:** `F4-PR523-C66B325-META508-DEPLOYCHECK38-CLAIMS524-20261202`.

- **Correção adicional do relatório FAQ #509/#523:** HEAD `c53beda86e94397f3e85a94a8563c09389ee9125`. Sete falsos positivos em 76 localidades de conserto de celular causados pelo apóstrofo HTML SSR `&#x27;` (perguntas e respostas presentes no DOM). Normalização de entidades numéricas no relatório igual à do gate obrigatório, sem modificar o gate, conteúdo, schema, thresholds ou aplicação. Fixture real do CLI: antes 1 falha / 2 aprovados, depois 3/3 (hexadecimal, decimal e pergunta realmente ausente); `test:unit` 73 suítes/1021 testes; relatório 76/76 sem divergência; `check:faq-parity` 2225 perguntas/427 FAQPage aprovado sobre o build validado do HEAD anterior. Deploy:check completo 38/38 no HEAD `c66b325`; gate completo do novo HEAD não executado novamente nesta micro-rodada. Similaridade SSR confirmada antes desse delta restrito: 69 introduções/2346 pares, máximo 0,120 ≤ 0,400; programática 100 páginas/4950 pares, máximo 0,427; cruzada 206 páginas, máximo 0,069. Sem merge até check remoto e inventário #524 corrigidos. Checkpoint `F4-PR523-C53BEDA-FAQ76-CLAIMS524-20261202`.
