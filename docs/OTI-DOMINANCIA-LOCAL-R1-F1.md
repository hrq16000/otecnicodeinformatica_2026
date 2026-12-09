# OTI-DOMINANCIA-LOCAL — R1-F1

Checkpoint de 08/12/2026. Mandato #409. Base GitHub: `9df563132b1130b4521981d9db17bdbcab8d0a66`. A versão efetivamente servida é desconhecida (#483). Não equivaler integração, publicação, indexação, ranking e venda. O benchmark qualitativo em `docs/OTI-BENCHMARK-COMPETITIVO-20261208.md` é fonte de hipóteses, não de posições. Vantagem competitiva: **não demonstrada**; manter #409 aberta.

## Entregáveis e protocolo

- Scorecard v1: [registro JSON](relatorios/oti-dominancia-local-scorecard-v1.json), 32 células planejadas (8 consultas por município, Curitiba e São José dos Pinhais, 2 dispositivos), quatro marcas em cada célula. Nenhuma amostra observada nessa execução GitHub-only. Os candidatos de URL existem na árvore; F2 confirma canonical, HTTP, SSR, intenção e cobertura, inclusive impressora em SJP (sem candidato confirmado). Não criar URL equivalente.
- Janela-base solicitada: 08/11–05/12/2026 (28 dias inclusivos; corte conservador pela defasagem GSC). Precedente candidato 11/10–07/11. Datas são janelas de análise e não coleta. Metadados de amostra incompletos e valores ausentes permanecem null; zero somente com fonte e denominador verificados. Preservar snapshots por data/SHA, sem substituir evidências passadas nem recalibrar limites.
- Para top 3/top 10: dividir presença por número de amostras orgânicas completas e comuns às quatro marcas. Registrar rank observado e ausência comprovada separadamente. Amostrar de forma consistente (localidade/ponto, dispositivo, horário, profundidade, idioma, mecanismo, anonimização); resultados publicitários e pack local não entram no ranking orgânico. Maps é uma série separada com presença/rank e universo próprio.
- Para GSC: obter impressões, cliques e CTR da propriedade OTI agrupados por consulta/página/dispositivo/data, com cobertura e limites. Não inferir município físico pela consulta ou rota. Não imputar GSC aos concorrentes; comparar suas posições apenas a partir da mesma SERP.
- Para funil: medir coortes agregadas por landing/canal/dispositivo/dia e localidade somente quando confirmada. Não associar diretamente consulta orgânica GSC à identidade de uma jornada. Registre jornadas distintas e consentidas, inícios reais, entrada/progressão/abandono por etapa, revisão, intenção de contato, lead persistido qualificado e OS/conversão confirmada. Deduplicar aliases, excluir QA, não captar PII. Abandono explícito sem progresso posterior dividido por jornadas elegíveis que entraram na etapa; observações censuradas não são abandonos. Suprimir células pequenas (k=5). CTR e demais taxas só com denominador comprovado.
- Uma vantagem sustentável requer duas janelas comparáveis de 28 dias, com SHA publicado identificado e medições suficientes da OTI e dos três competidores. Demonstrar frequência top 3/top 10 superior por consulta/município, melhora orgânica própria (impressões, CTR, cliques) e avanço comercial comprovado (início, abandono, intenção, leads/conversões) sem regressão de experiência/qualidade. Maps e campo (LCP/INP/CLS p75 quando disponíveis) avaliados separadamente; não alegar comparar leads privados dos concorrentes. Se algum critério indisponível, operação continua aberta; CI verde não é vitória.

## Evidência disponível / indisponível

- #483: merge não comprova produção. SHA servido sem evidência verificável nesta frente; não consultar Lovable ou ambiente externo.
- #518: execução semanal [47934930881](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47934930881), iniciada 07/12 19:31 BRT, job [147032939044](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47934930881/job/147032939044). Build SSR, snapshots, guard prioritário, Atlas, pós-deploy, smoke e redirects concluídos; monitor GSC, verificação HTTP e rank-tracking falharam; GSC_UNAVAILABLE/GSC_INCOMPLETE, status health-check 404/manifesto UNKNOWN. Artefato seo-weekly-reports (16111728670) listado, não equivale a exportação completa de 28 dias.
- `docs/relatorios/aquisicao-baseline.md` (14/08/2026, 30 dias) traz 41 eventos internos/20 sessões naquela rodada; não extrapolar para dezembro ou vendas. Não há extração atual de jornadas, leads/OS, GSC/Bing ou SERPs comparativas no material GitHub examinado. Sem executar programas que consultem fontes privadas.
- #720: HEAD de código `bb8018d763fcaebf2b98ab402a336a23253e3481`, Quality CI aprovado no [48007188470](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48007188470). Prettier anterior corrigido. Contrato oficial: Instagram `https://www.instagram.com/otecnicoinformatica` e Facebook `https://www.facebook.com/OtecnicoDaInformatica/`; WhatsApp permanece contato, não sameAs. Testes de configuração, JSON-LD, rodapé e SSR sem JS já presentes. Este checkpoint acrescenta somente documentação; os gates são do novo SHA integral, não dos ancestrais.

## Lacunas nos mecanismos existentes e encaminhamento

- `scripts/report-rank-tracking.mjs` — F2 e proprietário #518: compara 7 dias com 7 anteriores, query/page, média OTI, limite 1000 linhas. Não mede amostras top 3/top 10 concorrentes, Maps, data/dispositivo/município, cobertura da amostra. Não converter posição média ou consulta ausente em frequência de ranking. Propor exportação dimensional paginada no mecanismo existente e evidência de SERP/Maps comparável; manter comportamento fail-closed.
- `scripts/report-acquisition-performance.mjs` — Comercial F2/F5: janela padrão 30d sem término explícito, cap 50 mil sem completude, agrega canal pago; etapa triagem conflui abertura/início/conclusão, lead conflui submit WhatsApp e persistência, fallback de sessão pelo timestamp. Necessária janela fixa [início,fim), cobertura, dedupe de jornada pseudônima, segregação orgânico, revisão/etapa/abandono/contato e persistência comprovada. Fonte indisponível deve ser null, não 0. Dominância F3 fornece cenários de jornada/reprodução ao proprietário, não altera funil alheio.
- `scripts/report-content-performance.mjs` — Comercial F5 + F4: cap 10 mil, janela 30d; contagem de descoberta ausente cai em zero, sinais WhatsApp/assistidos marcam conversão. Separar desconhecido de zero, contato de lead/OS e coortes orgânicas atribuíveis; F4 usa relatório como evidência editorial somente com completude.
- `docs/analytics-event-contract.md` — Comercial F2/F5: eventos canônicos page_view, cta_click, triage_start, triage_step, triage_complete, triage_abandon, whatsapp_open/wa_click, lead_submitted e os_created. O abandono por pagehide pode ser censurado por retorno; distinguir etapa de revisão e confirmar persistência/OS, não alias generate_lead nem clique. Validar dimensionamento de device/cidade e origem sem PII; município derivado de rota é intenção, não confirmação. Sem sistema de telemetria paralelo ou alteração de contratos em PR de terceiros.

## Responsabilidades e sequência

- F1: #720 e checkpoint desta operação; matriz, dependências, gates, integração sequencial e evidência competitiva.
- F2: descoberta/indexabilidade, mapa consulta-URL, verificações locais, NAP e GBP somente como pacote técnico; #518 proprietário do weekly; não editar schema/rodapé nem F3/catalogo.
- F3: Técnico Curitiba/São José dos Pinhais e AtendimentoDomicilio.tsx; entradas locais e E2E focais, não Home/global/funil/motor/campanhas. Comercial #716/#718 recebe defeitos comprovados.
- F4: AutoridadeTecnica, ProblemasReaisCasos, Depoimentos, technicalCases/technicalCaseProofBlocks/eeatProofs e prova local fora de arquivos reservados; catálogo #717 e fotos #719 não pertencem a esta frente.
- F5: performance comprovada e higiene de publicação em áreas não disputadas; FCP de #713 e LCP de #717/#719 ficam com seus donos; respeitar budgets e preservar experiência.
- #706 é Fila Zero; não interferir. #713 agrega #709–712; dono nacional integra ou reconcilia sozinho. #715–719 integram pelo dono comercial (motor #718 já presente com blobs idênticos em #715/#716). Sem merges concorrentes ou PRs duplicadas.
- Recebimento F2–F5 desta operação: nenhuma PR específica de handoff encontrada na lista de abertas no checkpoint. Não declarar entregas realizadas. F1 deverá registrar PR, HEAD, escopo, evidência e testes focais, verificar caminhos nesta matriz e revalidar main e gates antes de qualquer merge. Não deslocar propriedade dos PRs nacionais/comerciais. Sequência condicional: #720 com gates completos + reconciliação com main atual; F2 se independente; F3 após validar contrato nacional/comercial e F2; F4 após conciliar catálogo e entradas; F5 após congelar candidata integrada, ou antecipar apenas delta isolado comprovado. Pós-merge CI por SHA; saúde do publicado à parte (#483).
- Não disparar reruns para falha sem diagnóstico nem alterar gates. Somente reparar regressões atribuíveis ao escopo. Se base mudar, reconciliar, registrar ancestry e homologar nova candidata. Nenhuma alteração em LP congeladas/preço/política/funil/admin/banco/credenciais.

### P0 (até três)

1. **Identidade da publicação (#483, proprietário da publicação / F5)** — impacto alto sobre toda atribuição, evidência: SHA servido desconhecido; dependência externa/alto risco de falso positivo; esforço de comprovação médio. Aceite: evidência rastreável de release/SHA/rotas HTTP fornecida no GitHub; não publicar por esta rodada.
2. **Disponibilidade de descoberta (#518, F2/F5 + proprietário weekly)** — impacto alto, evidência do run 47934930881; esforço médio, dependência #483 e fontes autorizadas, risco alto de falso zero. Aceite: protocolo HTTP verificável e amostra GSC/Bing/SERP/Maps com cobertura e datas; duas janelas comparáveis, nenhum zero imputado. Sem solicitar/ler credenciais.
3. **Integridade da atribuição comercial (Comercial F2/F5; Dominância F3/F4)** — impacto alto, lacunas de semântica e denominador reproduzidas no código, esforço médio/alto, depende dos PRs #715/#716/#718 e do dono de relatórios, risco alto de contar clique como venda. Aceite: coortes agregadas, abandono por etapa e lead/OS confirmados, provas de persistência e exclusão de QA/aliases, janela fixa. Encaminhar, não editar áreas reservadas.

## PRs, SHAs e gates observados antes deste checkpoint

- #713 — Integração Brasil F1 — `76053e14a3492ae51dd9b05edb526759be1fdad1` — 42 arquivos — 5/7 runs com sucesso. ci failure ([47987946973](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987946973)); Lighthouse CI - score gate failure ([47987946977](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47987946977))
- #715 — Comercial F5 — `ba49220f31d4a2474464025cf7f34a0ef4729084` — 17 arquivos — 5/6 runs com sucesso. ci failure ([47997688454](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47997688454))
- #716 — Comercial F2 — `134eaf963328c151c8aa4294945174c30c5a1255` — 30 arquivos — 5/7 runs com sucesso. Lighthouse CI - score gate failure ([48002456954](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002456954)); ci failure ([48002457062](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48002457062))
- #717 — Comercial F4 — `48baa07da9e24f067ee4f41527f4b7615bc148f0` — 11 arquivos — 5/7 runs com sucesso. ci failure ([48004201039](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201039)); Lighthouse CI - score gate failure ([48004201032](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201032))
- #718 — Comercial F1 (motor congelado) — `8f32b74ae6b26f5ed451a5df613675c85baf2e84` — 7 arquivos — 6/6 runs com sucesso. Todos os runs observados aprovados.
- #719 — Comercial F3 (fotos) — `62ed8c9c1125b7b064ebd791f2ac84a436755806` — 26 arquivos — 8/8 runs com sucesso (Draft). Todos os runs observados aprovados.
- #720 — Dominância F1 — `bb8018d763fcaebf2b98ab402a336a23253e3481` — 13 arquivos — 3/7 runs com sucesso. Lighthouse CI - score gate in_progress ([48007188052](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48007188052)); performance-servicos in_progress ([48007188008](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48007188008)); ci in_progress ([48007188033](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48007188033)); Gates locais diários (SSR real) in_progress ([48007188022](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48007188022))
- #706 — Fila Zero / R29-F3 — `dc7bc1d9a75afa84204499e2685366fea7dd37a7` — 3 arquivos — 0/7 runs com sucesso. Lighthouse CI - score gate startup_failure ([47900383277](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47900383277)); Quality CI startup_failure ([47900381261](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47900381261)); ci startup_failure ([47900374195](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47900374195)); ci startup_failure ([47900285244](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47900285244)); Security recurring scan startup_failure ([47900282330](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47900282330)); Gates locais diários (SSR real) queued ([47900231638](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47900231638)); weekly-gates startup_failure ([47900178777](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47900178777))
- #712 — Brasil F4 — `4e6efdecec69e8cc5c6c560c31743be4ba8d33cf` — 20 arquivos — 5/7 runs com sucesso. ci failure ([47973682819](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47973682819)); Lighthouse CI - score gate failure ([47973682872](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47973682872))
- #711 — Brasil F3 — `bb0d84dbb772538e57670dc7e117df66a405fb01` — 10 arquivos — 4/6 runs com sucesso. Lighthouse CI - score gate failure ([47904659699](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47904659699)); ci failure ([47904659696](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47904659696))
- #710 — Brasil F2 — `6c7a7644fa6de0cc5013df2bdaf775414b60f3d0` — 3 arquivos — 6/6 runs com sucesso. Todos os runs observados aprovados.
- #709 — Brasil F5 — `a22300761d204adb90e1c128eea3c85c16d365f2` — 9 arquivos — 4/6 runs com sucesso. ci failure ([47984298959](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47984298959)); Lighthouse CI - score gate failure ([47984298893](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47984298893))

Main: run ci de push [47900972835](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47900972835) aprovado; não confundir com workflow periódico ou versão servida.

## Sobreposições verificadas

- #720 ↔ #713/#712: somente `scripts/curated-static-body.mjs`. Blobs base `034638c1b60ecf1857e1fda2982cc75e1c87dbfe`, nacional `21b9270fe89b5045c31bc08c656aadeb3e02fe57`, social `5cff692c8d03714927caf517982b28105467f7fa`. Prova focal de merge de três vias sem conflitos textuais, resultado `94ef9786c0f024812fcf970bf266a4cd51393132`, node --check aprovado; mantém imports e usos social/nacional. Não é commit de integração nem gate do nacional. Revalidar com HEAD efetivo depois de cada merge; dono #713 decide atualização de sua própria candidata.
- #713 ↔ #716: `src/components/WhatsAppFunnel.tsx`, `src/components/WhatsAppFunnel.integration.test.tsx`, `e2e/whatsapp-funnel.spec.ts`, `src/lib/analytics.ts`, `src/lib/funnelAnalytics.ts`, `src/lib/funnel/triageMachine.ts`. Preservar jornada nacional, confirmação voluntária da localização, finalidade comercial, modalidade, revisão, UTMs, consentimento, WhatsApp oficial; responsabilidade dos dois integradores existentes.
- #713 ↔ #719: `e2e/visual-reduced-motion.spec.ts`, preservar os dois conjuntos de cenários. #718 ↔ #715/#716: sete blobs idênticos, não reaplicar. #709–712 são fontes da #713, coincidências não significam conflito independente. As sobreposições com blobs diferentes exigem conciliação, não implicam conflito textual automaticamente.

### Matriz completa de arquivos (snapshot anterior ao commit deste checkpoint)

127 caminhos distintos. Cada entrada mostra PR, prefixo de blob e status do diff. Os nomes de PR acima definem proprietários. Os dois arquivos deste checkpoint pertencem exclusivamente à F1/#720. Mudança de HEAD invalida a matriz apenas para a frente alterada; recomparar sobreposições, não repetir auditoria completa.

- `.github/workflows/oti360-batel-visual-proof.yml` — #719 `1519b25a8771` (added).
- `.github/workflows/weekly-gates.yml` — #706 `cd735a1233c7` (modified).
- `config/national-support-campaign.d.mts` — #713 `df2cfd511848` (modified); #712 `df2cfd511848` (modified) — mesmo blob, não duplicar
- `config/national-support-campaign.mjs` — #713 `a9a966cae559` (modified); #712 `a9a966cae559` (modified) — mesmo blob, não duplicar
- `config/national-support-social.d.mts` — #713 `e9f563c23b6a` (added); #712 `e9f563c23b6a` (added) — mesmo blob, não duplicar
- `config/national-support-social.mjs` — #713 `57deeb0f892d` (added); #712 `57deeb0f892d` (added) — mesmo blob, não duplicar
- `config/social-profiles.d.mts` — #720 `ebf0f0995d12` (added).
- `config/social-profiles.mjs` — #720 `e56a662e71a5` (added).
- `docs/gbp-pacote-canonico.md` — #720 `0e5d157ad97b` (modified).
- `docs/OTI_EVOLUCAO_360_COMERCIAL_R2_F4.md` — #717 `75e93e17b7b5` (added).
- `docs/OTI_EVOLUCAO_360_R1_F3_BATEL.md` — #719 `9f1cc5f0a9f5` (added).
- `docs/OTI_EVOLUCAO_360_R2_F3_COMERCIAL.md` — #719 `c955beb0d7ee` (added).
- `docs/OTI-BENCHMARK-COMPETITIVO-20261208.md` — #720 `1da913b4492c` (added).
- `docs/OTI-EVOLUCAO-360-COMERCIAL-R2-F1.md` — #715 `5dff97dac32f` (added); #716 `5dff97dac32f` (added); #718 `5dff97dac32f` (added) — mesmo blob, não duplicar
- `docs/STATUS_EXECUCAO.md` — #713 `cfe00cea3f69` (modified); #712 `cfe00cea3f69` (modified) — mesmo blob, não duplicar
- `e2e/catalogo-cabeamento.spec.ts` — #716 `1844ae4ea9e0` (modified).
- `e2e/fixtures/servicos-descoberta-r2.ts` — #717 `e324ff6c93cb` (added).
- `e2e/fixtures/technical-quote.ts` — #716 `9cd71798e2fd` (added).
- `e2e/home-chat-triagem.spec.ts` — #716 `d9988caec2bf` (modified).
- `e2e/national-campaign-seo.spec.ts` — #713 `26a2fdf04fce` (added); #712 `26a2fdf04fce` (added) — mesmo blob, não duplicar
- `e2e/seo-sitemap-robots.spec.ts` — #713 `a98766154322` (modified); #712 `a98766154322` (modified) — mesmo blob, não duplicar
- `e2e/servicos-descoberta-local.spec.ts` — #717 `e9901e1fe1b2` (added).
- `e2e/servicos-descoberta-r2.spec.ts` — #717 `abf96cc5fc0b` (added).
- `e2e/social-profiles.spec.ts` — #720 `6ec96d8e2064` (added).
- `e2e/technical-quote-summary.spec.ts` — #716 `92cbf71f83dd` (added).
- `e2e/triagem-deeplink-mensagem.spec.ts` — #716 `1f8594a4b043` (modified).
- `e2e/utils/triagem.ts` — #716 `41b9d172ea77` (modified).
- `e2e/visual-reduced-motion.spec.ts` — #713 `51890336b27d` (modified); #719 `426b48b05899` (modified); #710 `51890336b27d` (modified) — blobs distintos, conciliar pelo dono
- `e2e/whatsapp-funnel.spec.ts` — #713 `f5c066d74d6d` (modified); #716 `2ba7449864e9` (modified); #709 `f5c066d74d6d` (modified) — blobs distintos, conciliar pelo dono
- `lighthouserc.json` — #713 `f20dbe6e2492` (modified); #709 `f20dbe6e2492` (modified) — mesmo blob, não duplicar
- `lighthouserc.mobile.json` — #713 `521026a551f2` (modified); #709 `521026a551f2` (modified) — mesmo blob, não duplicar
- `public/fotos/batel/diagnostico-480.avif` — #719 `a078faeacd13` (added).
- `public/fotos/batel/diagnostico-480.webp` — #719 `e190f4f87dd5` (added).
- `public/fotos/batel/diagnostico-768.avif` — #719 `af9d6901812d` (added).
- `public/fotos/comercial-2026/backup-480.avif` — #719 `22f0263214e0` (added).
- `public/fotos/comercial-2026/backup-768.avif` — #719 `8551822f4ed7` (added).
- `public/fotos/comercial-2026/bancada-notebook-480.avif` — #719 `a5324812a437` (added).
- `public/fotos/comercial-2026/bancada-notebook-480.webp` — #719 `c8eca94fe64d` (added).
- `public/fotos/comercial-2026/bancada-notebook-768.avif` — #719 `a103250bfeba` (added).
- `public/fotos/comercial-2026/computadores-480.avif` — #719 `9c141a8184f1` (added).
- `public/fotos/comercial-2026/computadores-768.avif` — #719 `e1d73c2f62a4` (added).
- `public/fotos/comercial-2026/redes-480.avif` — #719 `f42a2109bb89` (added).
- `public/fotos/comercial-2026/redes-768.avif` — #719 `6853177fad4e` (added).
- `public/fotos/comercial-2026/upgrades-480.avif` — #719 `bdbc25e7477d` (added).
- `public/fotos/comercial-2026/upgrades-768.avif` — #719 `cb0a589776a2` (added).
- `public/social/og-oferta-suporte-brasil.6e383bb22447.jpg` — #713 `4b808ea19766` (added); #712 `4b808ea19766` (added) — mesmo blob, não duplicar
- `scripts/__tests__/national-support-campaign.test.mjs` — #713 `12d97ecaadbb` (modified); #712 `12d97ecaadbb` (modified) — mesmo blob, não duplicar
- `scripts/__tests__/schema-fingerprint.test.mjs` — #706 `ce50fb4b4a08` (added).
- `scripts/__tests__/social-profiles.test.mjs` — #720 `2b90d6c1a011` (added).
- `scripts/curated-static-body.mjs` — #713 `21b9270fe89b` (modified); #720 `5cff692c8d03` (modified); #712 `21b9270fe89b` (modified) — blobs distintos, conciliar pelo dono
- `scripts/lib/curated-social-image.mjs` — #713 `25a651e51da7` (added); #712 `25a651e51da7` (added) — mesmo blob, não duplicar
- `scripts/lib/schema-fingerprint.mjs` — #706 `66eff700ef39` (modified).
- `scripts/oti360-batel-capture.mjs` — #719 `44587bdbeca8` (added).
- `scripts/oti360-commercial-capture.mjs` — #719 `8c96ee62808e` (added).
- `scripts/prepare-lighthouse-pr.mjs` — #713 `86cf76b38c4c` (modified); #709 `86cf76b38c4c` (modified) — mesmo blob, não duplicar
- `scripts/prerender-cities.mjs` — #713 `6e51f5bc15c1` (modified); #712 `6e51f5bc15c1` (modified) — mesmo blob, não duplicar
- `src/components/admin/CommercialOrderReviewPanel.integration.test.tsx` — #715 `ca23a8f068ed` (added).
- `src/components/admin/CommercialOrderReviewPanel.tsx` — #715 `a9b2dc82ff7a` (added).
- `src/components/admin/CreateOrderFromLead.tsx` — #715 `8e877c3a207e` (modified).
- `src/components/admin/OrdensServicoPanel.tsx` — #715 `da9912a016fd` (modified).
- `src/components/admin/SeoJourneyPanel.tsx` — #715 `03770def2145` (modified).
- `src/components/bairro/BairroFotos.tsx` — #719 `f7de0394afeb` (modified).
- `src/components/bairro/BairroLocalLayout.tsx` — #719 `23bed4a0acd5` (modified).
- `src/components/commercial/BrasilCampaignPhotography.tsx` — #713 `93ccb4874f95` (added); #710 `93ccb4874f95` (added) — mesmo blob, não duplicar
- `src/components/commercial/funnelModalityPresentation.test.ts` — #716 `8b5d1c258b20` (added).
- `src/components/commercial/funnelModalityPresentation.ts` — #716 `8e36ac4159a4` (added).
- `src/components/commercial/NationalSupportJourney.test.tsx` — #713 `1a63a388e577` (added); #711 `1a63a388e577` (added) — mesmo blob, não duplicar
- `src/components/commercial/NationalSupportJourney.tsx` — #713 `3dcd850067be` (added); #711 `3dcd850067be` (added) — mesmo blob, não duplicar
- `src/components/commercial/technicalQuotePresentation.ts` — #716 `a9d99fcbb151` (added).
- `src/components/commercial/TechnicalQuoteSummary.test.tsx` — #716 `0b0218922726` (added).
- `src/components/commercial/TechnicalQuoteSummary.tsx` — #716 `8759e5ffcdc7` (added).
- `src/components/Footer.social.test.tsx` — #720 `76ae2f0de7fa` (added).
- `src/components/Footer.tsx` — #720 `15b0e064e4a9` (modified).
- `src/components/funnel/ColetaGateCard.tsx` — #716 `27a8fc6dcaab` (modified).
- `src/components/funnel/TriageField.tsx` — #713 `8e42fbac95c1` (modified); #711 `8e42fbac95c1` (modified) — mesmo blob, não duplicar
- `src/components/home/DiagnosticoIa.integration.test.tsx` — #716 `28a9cd0376a1` (modified).
- `src/components/home/HomeConversationHandoff.integration.test.tsx` — #716 `8d3f21dea3f8` (modified).
- `src/components/PageSEO.tsx` — #713 `07f9a1c9869e` (modified); #712 `07f9a1c9869e` (modified) — mesmo blob, não duplicar
- `src/components/seo/NationalCampaignRelatedLinks.tsx` — #713 `0d72b5f19c05` (added); #712 `0d72b5f19c05` (added) — mesmo blob, não duplicar
- `src/components/seo/NationalCampaignSEO.test.tsx` — #713 `85a23d5e19d0` (added); #712 `85a23d5e19d0` (added) — mesmo blob, não duplicar
- `src/components/servico/ClarezaVariacao.test.tsx` — #716 `f00cf4b6cf7b` (added).
- `src/components/servico/ClarezaVariacao.tsx` — #716 `d0993fafa9b7` (modified).
- `src/components/servico/ServicoLandingLayout.tsx` — #717 `bb4f03641a2b` (modified).
- `src/components/WhatsAppFunnel.integration.test.tsx` — #713 `a454fee0c037` (modified); #716 `cd8d8870555f` (modified); #711 `a454fee0c037` (modified) — blobs distintos, conciliar pelo dono
- `src/components/WhatsAppFunnel.tsx` — #713 `398eed1f25ab` (modified); #716 `a85810450dd4` (modified); #711 `398eed1f25ab` (modified) — blobs distintos, conciliar pelo dono
- `src/lib/__tests__/servicosDiscoveryR2.test.ts` — #717 `07102e8fc280` (added).
- `src/lib/__tests__/servicosLocal.discovery.test.ts` — #717 `223435b62777` (added).
- `src/lib/analytics.leadDedup.test.ts` — #716 `ebdbdfa4bef6` (modified).
- `src/lib/analytics.ts` — #713 `65369a5b1463` (modified); #716 `792961a79ed0` (modified); #709 `65369a5b1463` (modified) — blobs distintos, conciliar pelo dono
- `src/lib/analyticsContract.ts` — #713 `ac952b52e1d7` (modified); #709 `ac952b52e1d7` (modified) — mesmo blob, não duplicar
- `src/lib/clusterProblemas.ts` — #717 `563b78989f6d` (modified).
- `src/lib/commercialQuoteContract.ts` — #715 `a93bf14999a0` (added); #716 `a93bf14999a0` (added); #718 `a93bf14999a0` (added) — mesmo blob, não duplicar
- `src/lib/commercialQuotePresentation.ts` — #715 `fd96339b8c3a` (added); #716 `fd96339b8c3a` (added); #718 `fd96339b8c3a` (added) — mesmo blob, não duplicar
- `src/lib/curadoriaFotograficaBairros.test.ts` — #719 `5c40d7f9b13e` (added).
- `src/lib/curadoriaFotograficaBairros.ts` — #719 `13d2bb75177c` (added).
- `src/lib/funnel/nationalSupport.test.ts` — #713 `2fb7f19192d8` (added); #711 `2fb7f19192d8` (added) — mesmo blob, não duplicar
- `src/lib/funnel/nationalSupport.ts` — #713 `fd707bf42aa3` (added); #711 `fd707bf42aa3` (added) — mesmo blob, não duplicar
- `src/lib/funnel/nationalSupportHandoff.ts` — #713 `db8c60b67567` (added); #711 `db8c60b67567` (added) — mesmo blob, não duplicar
- `src/lib/funnel/triageConfig.ts` — #713 `288d128318ca` (modified); #711 `288d128318ca` (modified) — mesmo blob, não duplicar
- `src/lib/funnel/triageMachine.ts` — #713 `95199a86c5ca` (modified); #716 `5b433e2826ab` (modified); #711 `95199a86c5ca` (modified) — blobs distintos, conciliar pelo dono
- `src/lib/funnelAnalytics.ts` — #713 `a23fa707d5ef` (modified); #716 `33486086c632` (modified); #709 `a23fa707d5ef` (modified) — blobs distintos, conciliar pelo dono
- `src/lib/galeriaBairro.ts` — #719 `a69e32736959` (modified).
- `src/lib/guiasDecisao.ts` — #717 `e2cd903bfe25` (modified).
- `src/lib/localBusinessJsonLd.ts` — #720 `fc0a6eda6ec8` (modified).
- `src/lib/nationalCampaignTelemetry.test.ts` — #713 `cef4ba8a060a` (added); #709 `cef4ba8a060a` (added) — mesmo blob, não duplicar
- `src/lib/nationalCampaignTelemetry.ts` — #713 `6a9bd179ec24` (added); #709 `6a9bd179ec24` (added) — mesmo blob, não duplicar
- `src/lib/organizationJsonLd.ts` — #720 `80d4b5cb44ea` (modified).
- `src/lib/os/commercialOrderAdapter.test.ts` — #715 `a236d5ad2f9a` (added).
- `src/lib/os/commercialOrderAdapter.ts` — #715 `dd13659b0ce3` (added).
- `src/lib/os/orderOperations.ts` — #715 `37859c9a76e3` (modified).
- `src/lib/seoJourney.functions.ts` — #715 `cda8a9e582a3` (modified).
- `src/lib/servicosCore.ts` — #717 `9ba772742eb5` (modified).
- `src/lib/servicosLocal.ts` — #717 `7a8ad8ac9813` (modified).
- `src/lib/siteConfig.ts` — #720 `fd6aa04fa536` (modified).
- `src/lib/socialProfiles.test.ts` — #720 `b05fda92e100` (added).
- `src/lib/technicalBudget.test.ts` — #715 `5e0637bbb110` (added); #716 `5e0637bbb110` (added); #718 `5e0637bbb110` (added) — mesmo blob, não duplicar
- `src/lib/technicalBudget.ts` — #715 `6ab406ef4be8` (added); #716 `6ab406ef4be8` (added); #718 `6ab406ef4be8` (added) — mesmo blob, não duplicar
- `src/lib/technicalBudgetTriage.test.ts` — #715 `897afc304e97` (added); #716 `897afc304e97` (added); #718 `897afc304e97` (added) — mesmo blob, não duplicar
- `src/lib/technicalBudgetTriage.ts` — #715 `b1e641158f40` (added); #716 `b1e641158f40` (added); #718 `b1e641158f40` (added) — mesmo blob, não duplicar
- `src/pages/admin/AdminFunnel.tsx` — #715 `1e3f68119e7e` (modified).
- `src/pages/AtendimentoRemoto.tsx` — #713 `3df06d6a50b1` (modified); #712 `3df06d6a50b1` (modified) — mesmo blob, não duplicar
- `src/pages/bairros/Batel.tsx` — #719 `933b60889ccd` (modified).
- `src/pages/OfertaSuporteBrasil.tsx` — #713 `8bcd47c55383` (modified); #710 `003277d9080b` (modified) — blobs distintos, conciliar pelo dono
- `src/pages/problemas/ComputadorLento.tsx` — #713 `254b43fb9403` (modified); #712 `254b43fb9403` (modified) — mesmo blob, não duplicar
- `src/pages/problemas/NotebookNaoLiga.tsx` — #713 `1bf7ca5bb029` (modified); #712 `1bf7ca5bb029` (modified) — mesmo blob, não duplicar
- `src/pages/Servicos.tsx` — #713 `56e7a39b1785` (modified); #712 `56e7a39b1785` (modified) — mesmo blob, não duplicar
- `src/routes/__root.tsx` — #713 `46f68fb36de2` (modified); #712 `46f68fb36de2` (modified) — mesmo blob, não duplicar

