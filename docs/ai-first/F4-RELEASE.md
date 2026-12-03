# OTI IA First — F4 integração e release

**Código:** OTI-IA-FIRST-F4-RELEASE-20261203
**Data:** 03/12/2026 (BRT)
**Branch:** `feat/ai-first-f4-release`
**Estado:** candidato parcial F4; **NO-GO para merge/publicação** até conciliação das frentes e gates integrais do SHA final.

## Base auditada e recebimento

| Origem | SHA exato / situação | Decisão |
| --- | --- | --- |
| MAIN | `b70ace4521c926a6febe3da6b23a781c6315e9e0` | Referência inicial; não alterar diretamente. |
| #592 — norma universal | `ca0bb7954520e22ceda2503b66d75a2eb50e7f53` | 4 workflows consultados SUCCESS; pai direto da MAIN auditada, delta documental de 3 arquivos revisado. Usado como pai exato desta branch; não efetuar merge separado nesta rodada. |
| #586 — Motion F6 | `d2c4e887d45b056afb6f5ab41ed9a56884f503ec` | Build, E2E funcional/axe e 4 workflows secundários verdes; [CI 47036221227](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47036221227) FAILURE: Lighthouse regressão vs baseline e E2E reduced-motion. Não absorver candidato reprovado. Root tem correção do seletor de matches reaplicada focalmente (sem tocar motion). |
| F1 — motor | Contrato v1 `b5b49fbb915737e4cd5cfa99f113cf059942e090` | Branch existe; contrato inicial não é handoff de runtime aprovado. Aguardar PR/HEAD final. |
| F2 — experiência | #593, `d47bd4aa6ac016e78080c9d26282d038addd5df3` | Draft empilhado no contrato F1. 7 testes isolados relatados; CI e QA visual pendentes. Solicitação focal registrada na PR (GPS automático da Home e conflito com overlay legado). |
| F3 — portal | Sem handoff final localizado na consulta inicial. | Aguardar PR/HEAD, conciliar contrato F1/F2 e F6 antes de absorver. |

## Escopo implementado pela F4

- `src/routes/__root.tsx`: separar a recuperação saudável (inclusive 404 e slugs legados) da falha real do runtime; manter ponte e float na recuperação; suprimir buscas/overlays auxiliares, e excluir superfícies privadas/transacionais. Não alterar regras HTTP, redirects, SEO, JSON-LD ou motion. Primeiro clique pré-hidratação é preservado; rota de atendimento em HTML não exige JavaScript.
- `src/components/WhatsAppFloat.tsx`: um CTA canônico com mensagem estática contextual da rota pública conhecida, campanha/empresa/404 diferenciadas, sem caminhos arbitrários de 404, query/hash ou PII; mantém `data-cta-location="float"` para compatibilidade do tracking, `data-wa-funnel="required"` e `data-wa-message`. Link HTML /contato somente como caminho sem JS/recuperação, após hidratação emite intenção para o mesmo modal. Sem pulsação adicional ou nova dependência.
- `src/components/WhatsAppFunnelOnDemand.tsx`: mantém import lazy, fila da primeira intenção e única instância; bloqueia novas intenções quando modal ou busca está aberta, Ctrl/Cmd+K durante triagem, oculta float e preserva foco de origem. Boundary local /contato para chunk/árvore indisponível; impede o reload global apenas para erro de import do chunk WhatsAppFunnel durante intenção pendente. Não simula sucesso ou redireciona automaticamente ao WhatsApp.
- `src/components/GeoAutoDetect.tsx`: elimina timer GPS e consulta IP iniciados no shell. Mantém API de componente compatível; seleção manual/CEP do motor existente permanece. A ação voluntária no motor será homologada com F1/F2.
- `e2e/ai-first-f4-integration.spec.ts`: sete casos com UTMs QA, bloqueio de tráfego externo, 404/noindex/JSON-LD, 390/768/1440, diálogo único, teclado/foco, campanha e busca concorrente, GPS, sem JS e falha real de chunk.

Nenhum arquivo reservado de F1/F2/F3, preço, política, conteúdo, banco, workflow, threshold ou snapshot foi alterado diretamente. Artefatos regenerados pelo build/gates permanecem fora do commit.

## Evidência local — micro-rodadas F4 (não release integrada)

| Gate | Evidência |
| --- | --- |
| `npm run verify` | 37/37, 0 falhas, 83 suítes / 1.117 testes. Repetido após correção de fallback e base exata #592. |
| `npm run build` | PASS no delta F4, SSR + client + postbuild. |
| `npm run deploy:check` | 38/38, 0 falhas no primeiro candidato F4; repetir no SHA integrado. |
| `check:brand-isolation` | PASS dentro de verify. |
| E2E focal | 7/7 Chromium, preview Wrangler 4.169.0 com build SSR real. 404 HTTP correto em 390/768/1440, noindex/nofollow, sem canonical/JSON-LD, float único, modal/foco/Escape, sem envio, SSR sem JS e falha de chunk sem reload. |
| Acessibilidade | Teclado/foco focal PASS. Suíte oficial `test:a11y`: 54/56; /como-funciona color-contrast em Chromium e mobile (4/3 nós). Diagnóstico isolado 390/1440 identificou cards Montagem de PC e Suporte técnico empresarial de `src/pages/ComoFunciona.tsx`, 2,33–4,28:1 vs 4,5:1, não o float. Pedido focal na #586; HOLD. |
| Performance | Lighthouse/budgets ainda não homologados no candidato F4 integrado; #586 reprovada na regressão relativa apesar dos budgets absolutos verdes. |
| PF/PJ, localidade/endereço, revisão, falha IA | Gate de integração final permanece pendente de F1/F2/F3. Falha real do chunk da triagem aprovada; não equivale a indisponibilidade do gateway de IA. |
| HTTP 5xx e edge | Fallback HTML existente preservado; falha de chunk não prova 5xx real. Validar status 5xx e edge no candidato integrado. |

Primeira regressão E2E: 2/7 PASS, falha real de chunk provocava reload global, Escape era exercitado antes do foco instalado, busca antes de montar o input; 2 navegações tiveram crash de Chromium em execução concorrente. Corrigida a causa de reload exclusivamente no bridge, sincronização dos testes com estado interativo real (nenhum timeout/threshold relaxado); segunda execução isolada 7/7. O preview Vite genérico não serve o index.mjs Nitro Cloudflare; usado comando de preview oficial Wrangler com correção local de interfaces loopback da sandbox. Nenhuma mudança de config/CI.

## Bloqueios focais e próximos passos

1. F2: `HomeDeferredSections.tsx` ainda monta `GeolocationTrigger.tsx`, que solicita GPS quando entra no viewport. Pedido de correção na #592 e #593. Também validar overlay legado ExitIntentPopup durante triagem/espera; não modificar fora da F4. A ausência de GPS observada em /servicos não homologa a Home inteira.
2. F1: comprovar adaptador de localização voluntária, revisão explícita, origem imutável e reaproveitamento dos campos; fallback sem IA e erros 429/402/ausência de chave. F2 e F3 consumir contrato versionado.
3. F3: entregar PR/HEAD e contexto das superfícies comerciais; reconciliar as intenções da campanha, não presumir cidade física. Nenhum segundo motor/modal.
4. F6 visual: não integrar #586 enquanto regressão Lighthouse e visual estiverem abertas. Contraste de /como-funciona também exige evidência estável na release; solicitação focal registrada na #586. Reconciliar por commits exatos, respeitar proprietários de arquivos e pedir correção em caso de conflito.
5. Conferir MAIN e HEADs mais recentes; somente após PRs revisadas e gates, integrar em release única, executar `verify → build → deploy:check`, brand isolation, axe, Lighthouse/budgets, matriz PF/PJ/localidade/endereço/revisão/IA, HTTP 404/5xx, SSR/JSON-LD, QA 390/768/1440. Não ajustar assertions nem esconder falhas.

## Publicação/rollback

**Não publicada.** Nenhuma ação Lovable/Cloudflare ou merge na MAIN nesta micro-rodada. Seguir [runbook](../runbook-deploy.md): PR aprovada (SHA esperado) → MAIN → Lovable sincronizado ao mesmo SHA, Publish/Update sem agente ou Max → Cloudflare edge → smoke/versão efetiva. Só declarar `OTI-IA-FIRST-PUBLISHED-[SHA]` após confirmação explícita da versão pública. Para regressão, revert focal via PR e restauração da versão anteriormente homologada pelo runbook; sem force push, perda de dados, deploy paralelo ou redução de gate.

## R2 — reforço da regressão de integração (PR #594)

- PR [#594](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/594) draft criada no primeiro commit `ba16ef34632b1524edfd9a6535c3a3b857a75110`; árvore conferida `5b1fe0e303141b43eed2cfce05e31a69782ec573`.
- R2 exclusivo de testes/documentação: 3 casos adicionais (pré-hidratação 404 real e bifurcação manual PF/PJ) e uma expectativa de integração antiga em `e2e/whatsapp-funnel.spec.ts`: o float contextual Home passa a **exigir** `has_preset=true` e mensagem pública da Home, mantendo todas as assertions de deduplicação, UTMs e privacidade. Não afrouxa timeout, budget ou requisito comercial.
- Evidência cumulativa local: 7/7 na execução F4 inicial corrigida; novo teste pré-hidratação e PF PASS no run ampliado, PJ PASS em execução focal separada. O run ampliado foi interrompido após crashes/fechamentos de página Chromium e falhas de navegação/assertion com cerca de 1,1 GiB de memória disponível. Não declarar 10/10 em uma execução. A regressão histórica GA4 selecionada falhou antes da assertion nova (modal não visível em 5 s); investigar em CI, sem classificar como verde. Nenhuma mudança em runtime após o primeiro commit.
- Consulta das branches: F1 ainda contrato inicial, F2 #593 ainda `d47bd4aa`, F3 já publicou `2b2e43e3682f64702701ef965eeb39f12f06ff40`, filho direto de F2 `d47bd4aa`; inspeção do ledger F3 confirma composição contextual, 18/18 Vitest reportados em árvore temporária e dependência ainda aberta de motor F1/handoff F2. Não integrar isoladamente. MAIN e #586 HEAD inalterados. Gates remotos da primeira F4 iniciados, Security e Security recurring verdes; novo HEAD exige todos os checks novamente. HOLD.

- Recebimento F3: o adapter atual da F2 ainda não encaminha contexto estruturado da rota ao motor e o bridge legado mantém origem Home no handoff pós-análise. A F3 sinaliza conflitos Motion nos templates PageHero e OfertaSuporteCuritiba e expectativa legada de formulário em Empresas. Resolver com os proprietários, após F1/F2 efetivos; não homologar rota comercial, origem ou revisão canônica com esta árvore empilhada parcial.

## R3 — recepção de todas as frentes e ensaio de conciliação

- F1 [#596](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/596) draft, HEAD `c194cce609f03c996f0cc7f119297920b6131e3a`: runtime recebido, 156/156 testes focais reportados e build aprovado pelo proprietário; verify reprovado/interrompido e deploy:check bloqueado no gate 11/38 (`UNKNOWN_SSR_UNAVAILABLE`).
- F2 [#593](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/593) `d47bd4aa6ac016e78080c9d26282d038addd5df3`; F3 [#595](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/595) `2b2e43e3682f64702701ef965eeb39f12f06ff40`, descendente exata de F2. F4 `3b188a377cba3e6418f652d57404dfa0ea9749b9`, inclui contrato #592.
- Ensaio local via git merge-tree (base MAIN exata): F1 + F3 empilhada em F2 + F4; árvore `844059a2cfdb7a71a3f026d5deb9f60d30546c26`, commit temporário 0a4ff0e, **sem conflito textual**. Nenhuma alteração manual/resolução de arquivos reservados e nenhum push dessa árvore. #586 continua excluída pelos gates.
- Vitest focal na árvore combinada, um worker: **166/169**, 17/18 arquivos aprovados; três falhas reais de `src/components/home/DiagnosticoIa.integration.test.tsx` por expectativas antigas de relato/diagnóstico em sessionStorage versus privacidade memory-only da F1. Não restaurar PII para aprovar testes. Correção focal solicitada à F2 (#593), mantendo continuidade, revisão, termos e ausência de PII; registrado também nas #595/#596. Sem aprovação do verify integrado.
- Revisão funcional pendente da F2: adaptar handoff ao contrato F1 (origem CTA, preset e área sugerida, análise local mesmo com gateway indisponível), retirar GPS automático em Home e garantir ausência de modal/overlay concorrente. F3 deve reconciliar Motion com o proprietário, quando #586 for verde.
- Gate integral da árvore combinada (`VITEST_MAX_WORKERS=1 npm run verify`, sem redução de critérios): Biome e motion PASS; Vitest **1.161/1.164**, 87/88 suítes, as mesmas 3 falhas da Home; pipeline 3/37, fail-closed. `npm run build` PASS cliente + SSR/Nitro; `npm run check:brand-isolation` PASS (5.227 arquivos).
- `npm run deploy:check` da árvore combinada: 10/38 gates PASS, 486 snapshots HTML SSR; schema.org 1.317 nós em 404 páginas indexáveis, JSON-LD determinístico em 5 rotas × 12 runs. Gate 11 `validate:jsonld` FAIL (`UNKNOWN_SSR_UNAVAILABLE`, sem dist-jsonld); restantes não executados. Não confundir com determinismo JSON-LD verde. Nenhum gate/threshold adulterado.
- CI remota: F1 run 47041597950 falhou em integração Vitest (build/E2E/Lighthouse bloqueados); F3 run 47041316382 falhou em seis pares antidoorway de cidades (ex. São José dos Pinhais/Pinhais 0,421 e Campo Largo/Araucária 0,536; limite 0,4). Correção focal enviada ao proprietário #595, sem alterar algoritmo/threshold. F2 CI ainda em curso; F4 CI 47041759638 em curso, Security e Security recurring PASS no HEAD 3b188a3.
- **NO-GO:** preservada MAIN b70ace45; nenhum merge release, Lovable/Cloudflare ou publicação. Handoff parcial apenas, não emitir o handoff PUBLISHED.

## R4 — fechamento focal de acessibilidade, CLS e governança (03/12)

- HEADs reconsultados: #596 F1 `c194cce609f03c996f0cc7f119297920b6131e3a`, #593 F2 `d47bd4aa6ac016e78080c9d26282d038addd5df3`, #595 F3 `2b2e43e3682f64702701ef965eeb39f12f06ff40`, #592 documentação `ca0bb7954520e22ceda2503b66d75a2eb50e7f53` (já ancestral F4; CI verde), #586 Motion `d2c4e887d45b056afb6f5ab41ed9a56884f503ec`. MAIN `b70ace4521c926a6febe3da6b23a781c6315e9e0`, F4 base `d52b0e46c290a722d88f258f2070d6ed614517b8`. Não são handoffs definitivos aprovados.
- CI F4 anterior run 47042361445: unit/build PASS, axe falha em /como-funciona e mediana LCP mobile campanha 4657ms > 3500ms; demais workflows verdes. F2/F3 CI funcional antiga exige role=search/Diagnosticar meu problema da Home anterior; adaptar ao composer real após confirmação F2, sem retirar prova de hidratação, funil, foco e CLS. F3 ainda antidoorway 6 pares; F1 integração legada falha.
- Contraste: cards do catálogo de serviços em `ComoFunciona.tsx` não recebem mais stagger com opacity/translação e delay; título mantém cor, underline no hover/foco, contorno visível; não alterar texto, links ou preço. Cor hero `text-accent-on-dark` portada do hunk #586. Causa observada no axe: cartão de montagem e empresarial medidos de 2,33 a 4,28:1 durante opacidade animada; adicionar E2E focal de opacidade, ausência de animação, foco e contraste no estado normal/hover. Sem alterar critérios WCAG.
- Conciliação Motion seletiva (não merge integral): `ConsentBanner.tsx` exato do HEAD #586 fixa geometria SSR antes do preflight; transportar teste de seis larguras 320–1440 para a spec visual oficial (sem modificar workflow). `src/routes/index.tsx` e `src/legacyRouteElements.tsx` exatos do HEAD #586 isolam Home na fronteira de rota, preservam o sink SSR e registro legado. São candidatos focais baseados nos checks unit/build/e2e-functional e gates SSR verdes da #586, **não** afirmar melhoria LCP no SHA F4 antes da medição. Não portar snapshots/baseline/engine global nem layouts concorrentes da #586 reprovada: Home LCP desktop 1226 >1035, mobile 3451 >3437 ms; 3 E2E /atendimento desabilitado na etapa 1 (validar hidratação e valor antes de clicar, não mudar validação). F4 visual atualiza apenas seletor do mask do mesmo float (âncora SSR substituiu button), mesmos snapshots/limites.
- Pedido focal #595 para incorporar variantes verificáveis da foto existente da campanha (`portrait.webp` 27.918 B, desktop 95.578 B), preservar os cinco CTAs, composer, texto e SEO; não impor decoding sync sem medição. #593 solicitada API/labels finais. Nenhum arquivo reservado F1/F2/F3 alterado diretamente.
- `npm run report:afirmacoes` PASS (270 afirmações, 476 URLs, 404 curadas), `check:afirmacoes` PASS, inventário idêntico; `lint:biome` PASS (warning preexistente de tamanho), `check:brand-isolation` PASS. Build R4 interrompido com exit 137 no transform Vite e dev SSR encerrado pelo executor durante optimizer (1,3–1,7 GiB disponíveis). Nenhuma validação browser nova declarada aprovada; CI remota exigida. Snapshot/threshold intactos.
- AGENTS.md e contrato universal ampliados com governança de conciliação, matriz de QA/privacidade, republicação independente por marca e rollback. F4 continua draft/NO-GO até o candidato definitivo e integrado, gates completos e runbook. Nenhum merge/publicação/Max, nem saneamento prematuro de PR.

## R5 — unicidade após o idle e handoff F1

- Achado de integração: `IdleEnhancements` montava outro `WhatsAppChatbot` após 6s de idle; widget ficava visível 3s depois. Removida somente a montagem global redundante (componente histórico preservado no repositório), mantendo o evento legado `openChatbot` convergindo pela ponte estável para origem hero e preset público do float. Provider de promoções/exit intent não monta enquanto triagem está pendente/aberta; toasts e diagnóstico GA4 permanecem. Nenhuma alteração de oferta, preço, fluxo ou motor.
- Regressão na suíte oficial WhatsApp: gatilho legado abre uma única triagem, espera armar os timers antigos, simula saída no desktop, exige ausência de outro widget/exit intent; Escape retorna à única CTA. Seletores de diálogo legados agora identificam `data-triage="1"` (não banner LGPD); GA4/programático aguarda hidratação antes do clique/evento sem alterar timeout/assertions. Playwright list 54 testes nas três specs — descoberta, **não** execução. Biome, marca, report/check afirmações PASS; memória ainda restringe o navegador e build locais.
- F4 R4 enviado no SHA `78fb06ec9a5d80cb869567f0d0ccfbeb0beae022`, CI run 47046804708. F1 #596 novo handoff `5714af854420f4b2ec50576d0dc4b12812a27c35`, relata 133/133 focados e três legados DiagnosticoIa verdes por contrato memory-only; CI integral pendente, typecheck/build/verify interrompidos no executor. F2/F3 mantêm `d47bd4aa`/`2b2e43e` no momento da consulta. Integrar uma vez após handoffs definitivos e gates.
