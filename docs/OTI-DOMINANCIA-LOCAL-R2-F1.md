# OTI-DOMINANCIA-LOCAL — R2-F1 — grafo e desbloqueio

Data 08/12/2026. #409 permanece aberta. Main `9df563132b1130b4521981d9db17bdbcab8d0a66` 4/4 workflows de push aprovados (47900972835, 47902712811, 47902712825, 47902712765; último Lighthouse-prod é observacional, não prova SHA servido). Nenhuma PR competitiva integrada nesse checkpoint. Todos os onze HEADs partem da main indicada; #718 é ancestral de #715 e #716. Não alterar contratos, preços, LPs, baselines, regras ou dados privados.

## Reconciliação materializada (sem mover refs)

- #721 / #724 têm merge-base `9df563132b1130b4521981d9db17bdbcab8d0a66`, 1 commit exclusivo por lado. Merge de três vias via git merge-file exit 0; hash-object dos três inputs coincide com GitHub; diffs em ambos os sentidos preservam 11 interlinks (6 Curitiba/5 SJP), dados `servicosLocais`, CTA serviço/impressora, opt-in priorityEntry (demais cidades sem mudança de hero), LocalPriorityJourney, LocalPriorityConditions e LocalPriorityCta. Os dois specs focais mantidos byte a byte. Não há escolha de lado inteiro.
- [Commit candidato local](https://github.com/hrq16000/otecnicodeinformatica_2026/commit/2a6a684c7522e9f01726b5d452cc3548783537ef) com pais `1cee345a2db0294e6988b379f93649129b27f4a5` e `d013492b528e48e241c8ed5ff60473939c19d996`, árvore `c3480e07a1b52943a024fdbf7f99cbeb93d2e7ac`; 38 caminhos da união conferidos via API: somente 2 blobs reconciliados; todos outros idênticos às origens. Não é PR, não movemos ref das frentes nem acionamos CI para HEAD sabidamente bloqueado. Revalidar contra novos HEADs e, após handoffs, utilizar #724 como candidata local única se #721 ainda não estiver integrada; caso #721 tenha sido integrada, reconciliar #724 sobre main e preservar ancestralidade. Só fechar #721 após inclusão comprovada.
- `src/components/cidade/CidadeLandingLayout.tsx`: base d65eb90ea2aa2149a4d281a96fa2143f7bdc50f4, #721 8773aa49de9fab4bb5dc6ed9a2da559be4cf48db, #724 a7908fa7e171a4f63e518c7c98e45eddd899d066 → `73ac5ec0c07ce3bf6098c0cff9667b863414ac43`.
- `src/pages/TecnicoInformaticaCuritiba.tsx`: base beb8d4376b20a7c0bb75fce4b2bc66de06a18c29, #721 75cd3bce2f172318d23888436347c9fa7cd951cc, #724 6492c0bfcd4d37192f3b7631cedb502ab8415970 → `4f0b387ecb405708672b8979226bd15df0912568`.
- `scripts/curated-static-body.mjs` #720/#713: merge-base main (4 vs 21 commits); base 034638c1b60ecf1857e1fda2982cc75e1c87dbfe, #720 5cff692c8d03714927caf517982b28105467f7fa, #713 21b9270fe89b5045c31bc08c656aadeb3e02fe57 → `94ef9786c0f024812fcf970bf266a4cd51393132`. Merge de três vias limpo, node --check OK, diff sentido #713→merge 16 inserções/3 remoções apenas social; #720→merge 21 inserções/1 remoção nacional. Módulo importado de campanha e inbounds, socialProfiles, sameAs Instagram/Facebook e WhatsApp contactPoint permanecem. Blob carregado no GitHub; não aplicar sozinho sem dois conjuntos de configs presentes. O gerador ainda tem fallback WA nas três rotas F3; é pendência semântica a resolver juntamente com #724, mantendo paridade SSR e não alterando demais rotas/LPs. Não dizer que o merge focal sozinho homologou SSR.

## Grafo e caminhos de avanço

- Ancestralidade real: #718 → #715 (ahead 2/behind 0), #718 → #716 (ahead 4/behind 0); sete blobs idênticos. #719 diverge do motor (3/2). Não há ciclo de commits; bloqueios de contrato são dependências direcionais. #718 não depende de #724 ou dos consumidores. #719 não necessita código do motor, mas toca teste de movimento do nacional e camada BairroFotos/Layout; manter ownership comercial. #718 e #719 são candidatos tecnicamente independentes por escopo e aprovados isoladamente na base atual; não autoriza F1 competitiva a fazer merge comercial, nem substitui condicionante principal do ciclo nacional. Decisão e sequência com integradores existentes.
- #713 ↔ #716 seis arquivos (funil, integração, WhatsApp E2E, analytics, funnelAnalytics, triageMachine); #719 ↔ #713 reduced-motion. Nunca juntar ciclo nacional/comercial dentro de #720, nem importar fotos de #719 como paliativo Água Verde. #713 e #716 FCP na mesma rota (não provar causa por coincidência).
- #720 depende do delta F5 específico Água Verde, NÃO do merge completo #723 ou comercial. #723 candidato Home pode ser integrado separadamente após gates e compatibilidade, não esperar #720 para diagnóstico. Home repete LCP em #717/#721/#722/#723: agrupar investigação F5 e donos, sem quatro correções concorrentes. Adotar uma correção causal aprovada, revalidar novos SHA/árvore.
- #721 independe da implementação F3, porém F2 + F3 exigem a conciliação preparada. Ordem ideal #720 quando verde; #723 ou #721/#722 quando independentes e aprovados, sem obrigação artificial de manter ordem numérica. #724 só após contrato de modalidade/classificação e fallback SSR aprovados, anti-doorway e testes focais bem-sucedidos. #722 é independente de código da #724; não bloquear conteúdo por dependência imaginária, mas seu próprio CLS/LCP é bloqueante.
- Integrar por um merge de cada vez; ler main/HEAD/rules/checks imediatamente antes e usar expected-head SHA; se main avançou, reconciliar e homologar composição, sem force. Conferir 4/4 push aplicáveis e ancestry; só fechar origens efetivamente incluídas. #706 e demais integrações continuam com donos, sem interferência.

## Matriz de desbloqueio (snapshot)

### #713 — `76053e14a3492ae51dd9b05edb526759be1fdad1` (5/7)

- Falha: FCP /problemas/tela-azul 2766 > 2200 ms ([job 147213831738](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987946973/job/147213831738)).
- Causa/evidência: Métrica excedida no budget; causa técnica ainda não provada. #716 repete a rota.
- Responsável: Integrador nacional/F5 nacional.
- Delta exigido: Correção focal do elemento/caminho crítico comprovada pelo proprietário; não importar outros PRs.
- Dependências: #720 compartilha gerador estático; #716 seis arquivos e #719 spec.
- Gate: ci LH e score gate dependente; reconciliação após mudança da main.
- Integração: aberta, não integrada. Runs: [Security 47987946962](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987946962) success; [Gates locais diários (SSR real) 47987947056](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987947056) success; [performance-servicos 47987947074](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987947074) success; [Quality CI 47987946904](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987946904) success; [Security recurring scan 47987946896](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987946896) success; [ci 47987946973](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987946973) failure; [Lighthouse CI - score gate 47987946977](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987946977) failure.

### #715 — `ba49220f31d4a2474464025cf7f34a0ef4729084` (5/6)

- Falha: Firefox rodapé: CTA local não pronto, 0 modal em vez de 1 ([job 147246059413](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47997688454/job/147246059413)).
- Causa/evidência: Falha funcional na ponte editorial em Firefox; diagnóstico do proprietário.
- Responsável: Comercial F5.
- Delta exigido: Reaproveitar correção compatível da ponte no ciclo comercial, sem diminuir asserção.
- Dependências: #718 ancestral; #713 altera spec/ponte nacional
- Gate: CI e2e-functional e agregador e2e dependente.
- Integração: aberta, não integrada. Runs: [Quality CI 47997688418](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47997688418) success; [Security recurring scan 47997688434](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47997688434) success; [Security 47997688521](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47997688521) success; [Gates locais diários (SSR real) 47997688483](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47997688483) success; [ci 47997688454](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47997688454) failure; [Lighthouse CI - score gate 47997688392](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47997688392) success.

### #716 — `134eaf963328c151c8aa4294945174c30c5a1255` (5/7)

- Falha: FCP /problemas/tela-azul 2769 > 2200 ms ([job 147261718027](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002457062/job/147261718027)).
- Causa/evidência: Métrica excedida; mesma rota #713, causa comum não demonstrada. F3 relata modalidade pulada.
- Responsável: Comercial F2 + responsável performance compartilhada.
- Delta exigido: Trace focal; regressão domínio/modalidade e classificação de Wi-Fi/montagem/visita.
- Dependências: #718 ancestral, seis arquivos #713; aceite funcional #724
- Gate: ci LH + score dependente; teste focal modalidade nas seis jornadas.
- Integração: aberta, não integrada. Runs: [Quality CI 48002457014](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002457014) success; [Security recurring scan 48002456855](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002456855) success; [Security 48002456976](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002456976) success; [Lighthouse CI - score gate 48002456954](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002456954) failure; [ci 48002457062](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002457062) failure; [Gates locais diários (SSR real) 48002456845](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002456845) success; [performance-servicos 48002456988](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002456988) success.

### #717 — `48baa07da9e24f067ee4f41527f4b7615bc148f0` (5/7)

- Falha: Home desktop LCP 1049 > 1035 ms (683) ([job 147268204442](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201039/job/147268204442)).
- Causa/evidência: Regressão Home no gate relativo; mesma superfície #721/722/723 sem causa comum ainda.
- Responsável: Comercial F4.
- Delta exigido: Correção comprovada por F5 e catálogo, não copiar otimização sem demonstrar impacto.
- Dependências: Catálogo e intenção PJ da F2 (#721)
- Gate: ci LH e score dependente; catálogo e SEO.
- Integração: aberta, não integrada. Runs: [Security 48004201174](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201174) success; [Gates locais diários (SSR real) 48004201167](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201167) success; [performance-servicos 48004201027](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201027) success; [ci 48004201039](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201039) failure; [Lighthouse CI - score gate 48004201032](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201032) failure; [Security recurring scan 48004201181](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201181) success; [Quality CI 48004201021](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201021) success.

### #718 — `8f32b74ae6b26f5ed451a5df613675c85baf2e84` (6/6)

- Falha: Nenhuma falha 6/6.
- Causa/evidência: Motor aderente à base comum; sete blobs presentes em #715/#716 (ancestrais comprovados).
- Responsável: Integrador comercial.
- Delta exigido: Nenhum; congelar. Avanço independente tecnicamente possível por escopo, decisão do dono; não publicar ciclo comercial sobre nacional não homologado.
- Dependências: Consumidores #715/716; não exigir #724 de volta.
- Gate: 6/6 válido no HEAD e base atual; revisar se main avançar.
- Integração: aberta, não integrada. Runs: [Quality CI 47996872923](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996872923) success; [Security recurring scan 47996873089](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996873089) success; [Security 47996872973](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996872973) success; [Gates locais diários (SSR real) 47996872991](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996872991) success; [ci 47996872987](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996872987) success; [Lighthouse CI - score gate 47996872926](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996872926) success.

### #719 — `62ed8c9c1125b7b064ebd791f2ac84a436755806` (8/8, Draft)

- Falha: Nenhuma falha 8/8; Draft.
- Causa/evidência: Branch independente, conflito potencial do spec #713; altera BairroFotos/layout/galeria inclusive aplicação em bairros.
- Responsável: Integrador comercial/F3 fotos.
- Delta exigido: Sem correção na versão aprovada; reconciliar spec nacional; nunca promover como correção de Água Verde sem trace.
- Dependências: #713 spec reduzido movimento; revalidar performance dos bairros após integração.
- Gate: 8/8 no HEAD; retirar Draft pelo dono e revalidar base.
- Integração: aberta, não integrada. Runs: [Gates locais diários (SSR real) 47996382031](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996382031) success; [performance-servicos 47996382032](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996382032) success; [OTI360 Commercial R2 — visual evidence 47996382275](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996382275) success; [Security recurring scan 47996382260](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996382260) success; [Security 47996382026](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996382026) success; [Quality CI 47996382078](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996382078) success; [ci 47996382066](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996382066) success; [Lighthouse CI - score gate 47996382013](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47996382013) success.

### #720 — `ed947da9b007cd5e56cacdfaa082cbce2954bcee` (5/7)

- Falha: Água Verde mobile LCP 3207 > 1662 ms (1228) ([job 147282100918](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48008559714/job/147282100918)).
- Causa/evidência: Budget absoluto passou 78 relatórios; limite relativo falhou. Artefato 16145254958 existe. Causa efetiva do LCP não demonstrada; score gate 147280660911 recusa CI canônico failure.
- Responsável: Dominância F5 diagnostica; F1 integra.
- Delta exigido: Apenas delta focal F5 reproduzido base/candidato e identificado por SHA; incluir checkpoint documental R2 junto, não reiniciar sem delta.
- Dependências: #713 gerador estático conciliado, sem trazer campanha para #720; #724 paridade estática posterior.
- Gate: 7/7 no novo SHA, CI pós merge; mesmos 1662/1228.
- Integração: aberta, não integrada. Runs: [Security recurring scan 48008559619](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48008559619) success; [ci 48008559714](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48008559714) failure; [Gates locais diários (SSR real) 48008559708](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48008559708) success; [Quality CI 48008559567](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48008559567) success; [Lighthouse CI - score gate 48008559569](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48008559569) failure; [Security 48008559518](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48008559518) success; [performance-servicos 48008559541](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48008559541) success.

### #721 — `d013492b528e48e241c8ed5ff60473939c19d996` (4/6, Draft)

- Falha: Home desktop LCP 1130 > 1035 ms (683) ([job 147283921539](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009226542/job/147283921539)).
- Causa/evidência: Home fora do diff F2; medição falha, atribuição causal não estabelecida.
- Responsável: Dominância F2 + F5.
- Delta exigido: Prova focal de performance; preservar 11 interlinks, CTAs serviço×cidade e impressora.
- Dependências: #724 2 arquivos já conciliados; #717 semântica PJ; F2 não precisa da implementação F3.
- Gate: 6/6 ou workflows aplicáveis; E2E 16/16 focal e SSR.
- Integração: aberta, não integrada. Runs: [ci 48009226542](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009226542) failure; [Lighthouse CI - score gate 48009226575](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009226575) failure; [Gates locais diários (SSR real) 48009226552](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009226552) success; [Quality CI 48009226534](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009226534) success; [Security recurring scan 48009226553](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009226553) success; [Security 48009226627](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009226627) success.

### #722 — `781f330955748b377e32ff3a0f7388ae34f4c2b0` (4/6)

- Falha: Home desktop LCP 1096 > 1035 ms (683); CLS reduced-motion 768px 0.04327874948269343 > 0 ([job 147284005070](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233639/job/147284005070)).
- Causa/evidência: Duas falhas primárias independentes: LH e e2e visual job 147288357447, elemento oti-campaign-radar. Não atribuir ao conteúdo antes de trace.
- Responsável: Dominância F4 + F5 (radar).
- Delta exigido: Correção causal do radar pelo proprietário e avaliação Home; conservar remoção de claims sem prova e protocolos.
- Dependências: Sem arquivos compartilhados; sem dependência de #724 por código.
- Gate: CI inclusive visual zero CLS e score; SSR/trust claims.
- Integração: aberta, não integrada. Runs: [ci 48009233639](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233639) failure; [Lighthouse CI - score gate 48009233689](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233689) failure; [Gates locais diários (SSR real) 48009233601](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233601) success; [Quality CI 48009233608](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233608) success; [Security recurring scan 48009233611](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233611) success; [Security 48009233605](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233605) success.

### #723 — `d47c32010984ee034ea3741e309f7c880fe79240` (4/6, Draft)

- Falha: Home desktop LCP 1211 > 1035 ms (683) ([job 147285871028](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009764963/job/147285871028)).
- Causa/evidência: Delta responsivo 480/768w reduz transferência em DPR1; evidência de ganho local não resolve limite desktop nem Água Verde.
- Responsável: Dominância F5.
- Delta exigido: Diagnóstico LCP elemento/fases/TTFB/base-CI; delta focal Água Verde separado do candidato Home e testes intactos.
- Dependências: #720 recebe somente delta Água Verde comprovado; #721/722/717 compartilham sintoma Home, sem dependência circular.
- Gate: 6/6 ou aplicáveis, budget relativo e absoluto, E2E seleção de imagem.
- Integração: aberta, não integrada. Runs: [Gates locais diários (SSR real) 48009765943](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009765943) success; [Lighthouse CI - score gate 48009764959](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009764959) failure; [ci 48009764963](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009764963) failure; [Quality CI 48009765089](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009765089) success; [Security recurring scan 48009764977](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009764977) success; [Security 48009765012](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009765012) success.

### #724 — `1cee345a2db0294e6988b379f93649129b27f4a5` (5/6, Draft)

- Falha: Antidoorway Curitiba × SJP introduções Jaccard 0.445 > 0.4 ([job 147286555137](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48010329706/job/147286555137)).
- Causa/evidência: Gate local prova similaridade; handoff adicional relata modalidade pulada nos seis relatos, SSR estático CTA WA direto (mistura de UX e fallback), sem completar aceite.
- Responsável: Dominância F3 + F2 valida SEO; F1 SSR.
- Delta exigido: Introduções próprias por cidade e mesma política, F3 corrige foco textual; validar e2e/local-priority-journey.spec.ts e reintroduzir fallback neutro somente nas três páginas quando candidata F3 integrada.
- Dependências: #721 interlinks; #716/#718 contrato e #713 bridge; #720/#713 staticBodyFor; nenhum consumidor deve bloquear o próprio motor.
- Gate: SSR antidoorway ≤0.4, 6/6, regressão focal 6/6 modalidade/revisão + fallback.
- Integração: aberta, não integrada. Runs: [Lighthouse CI - score gate 48010329854](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48010329854) success; [ci 48010329753](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48010329753) success; [Security 48010329812](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48010329812) success; [Gates locais diários (SSR real) 48010329706](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48010329706) failure; [Quality CI 48010329743](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48010329743) success; [Security recurring scan 48010329761](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48010329761) success.


## Matriz de propriedade revisada

183 caminhos distintos nos 11 PRs consultados; todos os exclusivos pertencem ao PR que os altera. Compartilhados (blobs iguais = não duplicar; diferentes = conciliar semanticamente):

- `docs/OTI-EVOLUCAO-360-COMERCIAL-R2-F1.md`: #715 `5dff97dac32f0949283ba4845f72e00ebdd50ad8`; #716 `5dff97dac32f0949283ba4845f72e00ebdd50ad8`; #718 `5dff97dac32f0949283ba4845f72e00ebdd50ad8` (idênticos).
- `e2e/visual-reduced-motion.spec.ts`: #713 `51890336b27dfbcb38c9284b689e46d2e02c333e`; #719 `426b48b05899ed59175152cff249b19520124258` (diferentes).
- `e2e/whatsapp-funnel.spec.ts`: #713 `f5c066d74d6d33879d199fc4936781c302a700e7`; #716 `2ba7449864e9bc678b78625a6437e2911bf9bab1` (diferentes).
- `scripts/curated-static-body.mjs`: #713 `21b9270fe89b5045c31bc08c656aadeb3e02fe57`; #720 `5cff692c8d03714927caf517982b28105467f7fa` (diferentes).
- `src/components/cidade/CidadeLandingLayout.tsx`: #721 `8773aa49de9fab4bb5dc6ed9a2da559be4cf48db`; #724 `a7908fa7e171a4f63e518c7c98e45eddd899d066` (diferentes).
- `src/components/WhatsAppFunnel.integration.test.tsx`: #713 `a454fee0c0370edec1218b67d1a51e3723531d60`; #716 `cd8d8870555ff1bf7b29e59262c6d8aebca85be3` (diferentes).
- `src/components/WhatsAppFunnel.tsx`: #713 `398eed1f25ab4e2bdca306254ae37fe78e5f6ed8`; #716 `a85810450dd4fe0e87ced7a603da5301fdcb328e` (diferentes).
- `src/lib/analytics.ts`: #713 `65369a5b14636989137b746dc60713f7d0072e2e`; #716 `792961a79ed01dac1ac37856c8e4ba9139eb371b` (diferentes).
- `src/lib/commercialQuoteContract.ts`: #715 `a93bf14999a080b25e15c2712120ccaacc790a81`; #716 `a93bf14999a080b25e15c2712120ccaacc790a81`; #718 `a93bf14999a080b25e15c2712120ccaacc790a81` (idênticos).
- `src/lib/commercialQuotePresentation.ts`: #715 `fd96339b8c3a7fa3c00a6f93f9036dc0a02c2989`; #716 `fd96339b8c3a7fa3c00a6f93f9036dc0a02c2989`; #718 `fd96339b8c3a7fa3c00a6f93f9036dc0a02c2989` (idênticos).
- `src/lib/funnel/triageMachine.ts`: #713 `95199a86c5ca6a6c7b77bb93f5262281f654fa19`; #716 `5b433e2826ab84ff8b36d6ce2aece226559904ba` (diferentes).
- `src/lib/funnelAnalytics.ts`: #713 `a23fa707d5ef8502d25d723ab588f551ece78cd8`; #716 `33486086c632709ec72e760b3f205388d3b7c8e6` (diferentes).
- `src/lib/technicalBudget.test.ts`: #715 `5e0637bbb11066ca054ba68936661e4d50959870`; #716 `5e0637bbb11066ca054ba68936661e4d50959870`; #718 `5e0637bbb11066ca054ba68936661e4d50959870` (idênticos).
- `src/lib/technicalBudget.ts`: #715 `6ab406ef4be805f532c2717d57feb33afefc14a9`; #716 `6ab406ef4be805f532c2717d57feb33afefc14a9`; #718 `6ab406ef4be805f532c2717d57feb33afefc14a9` (idênticos).
- `src/lib/technicalBudgetTriage.test.ts`: #715 `897afc304e97b10a07cc21b2a92855470baca35c`; #716 `897afc304e97b10a07cc21b2a92855470baca35c`; #718 `897afc304e97b10a07cc21b2a92855470baca35c` (idênticos).
- `src/lib/technicalBudgetTriage.ts`: #715 `b1e641158f40ea0634377131697fa0eb0cbdc8d6`; #716 `b1e641158f40ea0634377131697fa0eb0cbdc8d6`; #718 `b1e641158f40ea0634377131697fa0eb0cbdc8d6` (idênticos).
- `src/pages/TecnicoInformaticaCuritiba.tsx`: #721 `75cd3bce2f172318d23888436347c9fa7cd951cc`; #724 `6492c0bfcd4d37192f3b7631cedb502ab8415970` (diferentes).

### Deltas exclusivos (paths)

- #713 — 34 exclusivos:
  - `config/national-support-campaign.d.mts`
  - `config/national-support-campaign.mjs`
  - `config/national-support-social.d.mts`
  - `config/national-support-social.mjs`
  - `docs/STATUS_EXECUCAO.md`
  - `e2e/national-campaign-seo.spec.ts`
  - `e2e/seo-sitemap-robots.spec.ts`
  - `lighthouserc.json`
  - `lighthouserc.mobile.json`
  - `public/social/og-oferta-suporte-brasil.6e383bb22447.jpg`
  - `scripts/__tests__/national-support-campaign.test.mjs`
  - `scripts/lib/curated-social-image.mjs`
  - `scripts/prepare-lighthouse-pr.mjs`
  - `scripts/prerender-cities.mjs`
  - `src/components/PageSEO.tsx`
  - `src/components/commercial/BrasilCampaignPhotography.tsx`
  - `src/components/commercial/NationalSupportJourney.test.tsx`
  - `src/components/commercial/NationalSupportJourney.tsx`
  - `src/components/funnel/TriageField.tsx`
  - `src/components/seo/NationalCampaignRelatedLinks.tsx`
  - `src/components/seo/NationalCampaignSEO.test.tsx`
  - `src/lib/analyticsContract.ts`
  - `src/lib/funnel/nationalSupport.test.ts`
  - `src/lib/funnel/nationalSupport.ts`
  - `src/lib/funnel/nationalSupportHandoff.ts`
  - `src/lib/funnel/triageConfig.ts`
  - `src/lib/nationalCampaignTelemetry.test.ts`
  - `src/lib/nationalCampaignTelemetry.ts`
  - `src/pages/AtendimentoRemoto.tsx`
  - `src/pages/OfertaSuporteBrasil.tsx`
  - `src/pages/Servicos.tsx`
  - `src/pages/problemas/ComputadorLento.tsx`
  - `src/pages/problemas/NotebookNaoLiga.tsx`
  - `src/routes/__root.tsx`
- #715 — 10 exclusivos:
  - `src/components/admin/CommercialOrderReviewPanel.integration.test.tsx`
  - `src/components/admin/CommercialOrderReviewPanel.tsx`
  - `src/components/admin/CreateOrderFromLead.tsx`
  - `src/components/admin/OrdensServicoPanel.tsx`
  - `src/components/admin/SeoJourneyPanel.tsx`
  - `src/lib/os/commercialOrderAdapter.test.ts`
  - `src/lib/os/commercialOrderAdapter.ts`
  - `src/lib/os/orderOperations.ts`
  - `src/lib/seoJourney.functions.ts`
  - `src/pages/admin/AdminFunnel.tsx`
- #716 — 17 exclusivos:
  - `e2e/catalogo-cabeamento.spec.ts`
  - `e2e/fixtures/technical-quote.ts`
  - `e2e/home-chat-triagem.spec.ts`
  - `e2e/technical-quote-summary.spec.ts`
  - `e2e/triagem-deeplink-mensagem.spec.ts`
  - `e2e/utils/triagem.ts`
  - `src/components/commercial/TechnicalQuoteSummary.test.tsx`
  - `src/components/commercial/TechnicalQuoteSummary.tsx`
  - `src/components/commercial/funnelModalityPresentation.test.ts`
  - `src/components/commercial/funnelModalityPresentation.ts`
  - `src/components/commercial/technicalQuotePresentation.ts`
  - `src/components/funnel/ColetaGateCard.tsx`
  - `src/components/home/DiagnosticoIa.integration.test.tsx`
  - `src/components/home/HomeConversationHandoff.integration.test.tsx`
  - `src/components/servico/ClarezaVariacao.test.tsx`
  - `src/components/servico/ClarezaVariacao.tsx`
  - `src/lib/analytics.leadDedup.test.ts`
- #717 — 11 exclusivos:
  - `docs/OTI_EVOLUCAO_360_COMERCIAL_R2_F4.md`
  - `e2e/fixtures/servicos-descoberta-r2.ts`
  - `e2e/servicos-descoberta-local.spec.ts`
  - `e2e/servicos-descoberta-r2.spec.ts`
  - `src/components/servico/ServicoLandingLayout.tsx`
  - `src/lib/__tests__/servicosDiscoveryR2.test.ts`
  - `src/lib/__tests__/servicosLocal.discovery.test.ts`
  - `src/lib/clusterProblemas.ts`
  - `src/lib/guiasDecisao.ts`
  - `src/lib/servicosCore.ts`
  - `src/lib/servicosLocal.ts`
- #718 — 0 exclusivos:

- #719 — 25 exclusivos:
  - `.github/workflows/oti360-batel-visual-proof.yml`
  - `docs/OTI_EVOLUCAO_360_R1_F3_BATEL.md`
  - `docs/OTI_EVOLUCAO_360_R2_F3_COMERCIAL.md`
  - `public/fotos/batel/diagnostico-480.avif`
  - `public/fotos/batel/diagnostico-480.webp`
  - `public/fotos/batel/diagnostico-768.avif`
  - `public/fotos/comercial-2026/backup-480.avif`
  - `public/fotos/comercial-2026/backup-768.avif`
  - `public/fotos/comercial-2026/bancada-notebook-480.avif`
  - `public/fotos/comercial-2026/bancada-notebook-480.webp`
  - `public/fotos/comercial-2026/bancada-notebook-768.avif`
  - `public/fotos/comercial-2026/computadores-480.avif`
  - `public/fotos/comercial-2026/computadores-768.avif`
  - `public/fotos/comercial-2026/redes-480.avif`
  - `public/fotos/comercial-2026/redes-768.avif`
  - `public/fotos/comercial-2026/upgrades-480.avif`
  - `public/fotos/comercial-2026/upgrades-768.avif`
  - `scripts/oti360-batel-capture.mjs`
  - `scripts/oti360-commercial-capture.mjs`
  - `src/components/bairro/BairroFotos.tsx`
  - `src/components/bairro/BairroLocalLayout.tsx`
  - `src/lib/curadoriaFotograficaBairros.test.ts`
  - `src/lib/curadoriaFotograficaBairros.ts`
  - `src/lib/galeriaBairro.ts`
  - `src/pages/bairros/Batel.tsx`
- #720 — 14 exclusivos:
  - `config/social-profiles.d.mts`
  - `config/social-profiles.mjs`
  - `docs/OTI-BENCHMARK-COMPETITIVO-20261208.md`
  - `docs/OTI-DOMINANCIA-LOCAL-R1-F1.md`
  - `docs/gbp-pacote-canonico.md`
  - `docs/relatorios/oti-dominancia-local-scorecard-v1.json`
  - `e2e/social-profiles.spec.ts`
  - `scripts/__tests__/social-profiles.test.mjs`
  - `src/components/Footer.social.test.tsx`
  - `src/components/Footer.tsx`
  - `src/lib/localBusinessJsonLd.ts`
  - `src/lib/organizationJsonLd.ts`
  - `src/lib/siteConfig.ts`
  - `src/lib/socialProfiles.test.ts`
- #721 — 5 exclusivos:
  - `docs/OTI-DOMINANCIA-LOCAL-R1-F2.md`
  - `e2e/local-commercial-entry-r1.spec.ts`
  - `src/lib/cidadesData.ts`
  - `src/pages/ConsertoImpressoraCuritiba.tsx`
  - `src/pages/servico-bairro/ServicoCidadePage.tsx`
- #722 — 17 exclusivos:
  - `docs/OTI-DOMINANCIA-LOCAL-R1-F4-20261208.md`
  - `docs/coleta-casos-tecnicos-reais.md`
  - `e2e/technical-authority-r1.spec.ts`
  - `src/components/casos/TechnicalDecisionProtocols.tsx`
  - `src/components/social-proof/ScarcityIndicator.tsx`
  - `src/data/trustClaimsAudit.json`
  - `src/lib/__tests__/technicalAuthorityR1.test.ts`
  - `src/lib/autoridadeTecnica.ts`
  - `src/lib/eeatProofs.ts`
  - `src/lib/technicalCaseAudit.ts`
  - `src/lib/technicalCases.ts`
  - `src/lib/technicalDecisionProtocols.ts`
  - `src/pages/AutoridadeTecnica.tsx`
  - `src/pages/ComoFunciona.tsx`
  - `src/pages/Depoimentos.tsx`
  - `src/pages/ProblemasReaisCasos.tsx`
  - `src/pages/ProcedimentosPlaca.tsx`
- #723 — 2 exclusivos:
  - `e2e/como-funciona-mobile.spec.ts`
  - `src/components/home/HomeServicesShowcase.tsx`
- #724 — 31 exclusivos:
  - `docs/ai-first/evidence/local-r1-f3/README.md`
  - `docs/ai-first/evidence/local-r1-f3/after/atendimento-domicilio-1440.jpg`
  - `docs/ai-first/evidence/local-r1-f3/after/atendimento-domicilio-390.jpg`
  - `docs/ai-first/evidence/local-r1-f3/after/atendimento-domicilio-768.jpg`
  - `docs/ai-first/evidence/local-r1-f3/after/geometry.json`
  - `docs/ai-first/evidence/local-r1-f3/after/tecnico-informatica-curitiba-1440.jpg`
  - `docs/ai-first/evidence/local-r1-f3/after/tecnico-informatica-curitiba-390.jpg`
  - `docs/ai-first/evidence/local-r1-f3/after/tecnico-informatica-curitiba-768.jpg`
  - `docs/ai-first/evidence/local-r1-f3/after/tecnico-informatica-sao-jose-pinhais-1440.jpg`
  - `docs/ai-first/evidence/local-r1-f3/after/tecnico-informatica-sao-jose-pinhais-390.jpg`
  - `docs/ai-first/evidence/local-r1-f3/after/tecnico-informatica-sao-jose-pinhais-768.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/atendimento-domicilio-1440.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/atendimento-domicilio-390.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/atendimento-domicilio-768.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/geometry.json`
  - `docs/ai-first/evidence/local-r1-f3/before/tecnico-informatica-curitiba-1440.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/tecnico-informatica-curitiba-390.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/tecnico-informatica-curitiba-768.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/tecnico-informatica-sao-jose-pinhais-1440.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/tecnico-informatica-sao-jose-pinhais-390.jpg`
  - `docs/ai-first/evidence/local-r1-f3/before/tecnico-informatica-sao-jose-pinhais-768.jpg`
  - `docs/ai-first/evidence/local-r1-f3/journeys/impressora.jpg`
  - `docs/ai-first/evidence/local-r1-f3/journeys/lento.jpg`
  - `docs/ai-first/evidence/local-r1-f3/journeys/montagem.jpg`
  - `docs/ai-first/evidence/local-r1-f3/journeys/notebook.jpg`
  - `docs/ai-first/evidence/local-r1-f3/journeys/visita.jpg`
  - `docs/ai-first/evidence/local-r1-f3/journeys/wifi.jpg`
  - `e2e/local-priority-journey.spec.ts`
  - `src/components/local/LocalPriorityJourney.tsx`
  - `src/pages/AtendimentoDomicilio.tsx`
  - `src/pages/TecnicoInformaticaSaoJosePinhais.tsx`

## Scorecard e aceite real

Todos os cinco deltas estão implementados, nenhum integralmente homologado/integrado. Publicação não comprovada (#483), nenhum resultado comercial novo e fonte de GSC indisponível (#518). Scorecard v1 atualizado com checkpoint de estados, sem modificar baseline, amostras ou denominadores. Comparar duas janelas de 28 dias somente com dados válidos. O checkpoint foi preparado como commit documental separado e deve ser incorporado junto ao próximo delta comprovado na #720, sem provocar uma execução redundante no código conhecido falho. Os links do #409 registram a versão de checkpoint.
