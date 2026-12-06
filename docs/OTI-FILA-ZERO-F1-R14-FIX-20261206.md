# OTI-FILA-ZERO-F1-R14 — liquidação de fix/ (checkpoint pré-exclusão)

Base: `20a5f9d3a315eb7e3a93744aa3726688b4882091` (#687). Inventário R12, supplement e post-consolidation reutilizados. 94 refs fix/ reais; 49 ancestrais previamente candidatas, 16 substituídas, 22 exclusivas, 2 referências operacionais, 4 R12 anteriormente ativas e 1 ativa #688. HEAD atual da F5 R12 confirmado `79a0866d7959b3c02701f8ad1111d25c91ec9f6c`.

## Evidência de elegibilidade (não equivale a exclusão)

91 comparações individuais com a main: 53 ancestrais; `fix/oti-r12-visual-premium` preservada porque `.github/workflows/oti-r12-visual-proof.yml` referencia nominalmente a branch. 52 ancestrais elegíveis; 4 PRs divergentes com HEAD histórico exato e merge SHA ancestral, elegíveis por prova de substituição. 26 workflows da main examinados; rulesets retornaram []; nenhuma branch fix protegida no inventário REST atual. PRs abertas #688 e #533 não dependem das 56 candidatas; workflow queued 46929096967 em fix/f1-router-error-state-20261202, fora das candidatas. A lista abaixo não autoriza excluir HEAD alterado; reconfirmar individualmente antes de cada remoção. Excluir ref não equivale a remover commits ancestrais.

| Branch | HEAD | Prova | PRs históricas |
|---|---|---|---|
| `fix/ctr-metadata-consistency-20261004` | `a35ae440dd199bf994073202ebd5b2cd460957f3` | HEAD ancestral | #362 |
| `fix/e2e-ssr-crossbrowser-contract-20261202` | `3b07ed0b9ad6b0411c25349e9d55df82859251ae` | PR merged com o HEAD exato; merge ancestral (`cbb276aebdf117f5526cfc63b2e19483bd95eb13`) | #486 |
| `fix/editorial-ledger-ignored-reports-20261117` | `5e70a65d8f705a2fb4bdeb7da39b4a54b3d8f567` | HEAD ancestral | #455 |
| `fix/error-recovery-runtime-20261203` | `d0e6abf2e438e28846bd275a85826752eaf05793` | HEAD ancestral | #603 |
| `fix/f1-os-geo-ssr-hydration-20261202` | `15eb03af83b84972c4b30aa6771d6d32b8344833` | HEAD ancestral | #502 |
| `fix/f3-playwright-container-20261202` | `d3e5d1128ba8dbc15d30324fb733ca716bc94253` | HEAD ancestral | #504 |
| `fix/f4-schema-localbusiness-516` | `a615b9913f8cc23b5fbd84f4a621e4bdc314adb1` | HEAD ancestral | #589 |
| `fix/fila-zero-f2-conversion` | `56e0ab08d6e2f46986b7d67ac5692befc8b73f80` | HEAD ancestral | #659 |
| `fix/fila-zero-f3-experience` | `94cda5e46653ef7b902dc8525819507e974b8886` | HEAD ancestral | #656 |
| `fix/fila-zero-f4-seo-editorial` | `4a825307b94f5be2cab11ce98a0cb7300e37f8be` | HEAD ancestral | #655 |
| `fix/fila-zero-f5-operational` | `12a5eab26d108b22c23f262590e5870fc654892e` | HEAD ancestral | #657 |
| `fix/fila-zero-r10-frozen-lp-seo` | `1722fc87fcb7e2f563dbb2a384d18325ddb34899` | HEAD ancestral | #676 |
| `fix/fila-zero-r10-security-governance` | `2ffb3e0799a43cc7e17cf2846a66b1a7877418e6` | HEAD ancestral | #675 |
| `fix/fila-zero-r11-build-lockfiles` | `d28853a01eed28b621c92e424f396f05a2a47fa4` | HEAD ancestral | #677 |
| `fix/fila-zero-r11-contact-release` | `005f1628e40662dfcfcedc34175f39487cc53e7e` | HEAD ancestral | #679 |
| `fix/fila-zero-r11-lovable-cloud` | `357ae3c9472b61f391761dbdd9fb9f43a99e72e4` | HEAD ancestral | #678 |
| `fix/fila-zero-r11-security-ci` | `50f41358590da815d7f0f9a79d9a8ebf6cdcafcd` | HEAD ancestral | #680 |
| `fix/fila-zero-r6-editorial-seo` | `81f65316e1957c6374e276541c6d8c755d342548` | HEAD ancestral | #660 |
| `fix/fila-zero-r6-editorial-windows-hardware` | `16d85f93813a093cd1732f1414814e22b243e17d` | HEAD ancestral | #663 |
| `fix/fila-zero-r6-historical-recovery` | `ac19f2210453a025c77da16c4b35d2acb0bd0baf` | HEAD ancestral | #661 |
| `fix/fila-zero-r6-operational-residual` | `6e4f7d51a07d1769cd8010c299eba0df13616bf5` | HEAD ancestral | #662 |
| `fix/fila-zero-r7-editorial-ia-mobile` | `41afa0ace0a6c19952146449d31374e92da6f8ae` | HEAD ancestral | #667 |
| `fix/fila-zero-r7-editorial-seo` | `4a6ef265a470ed047906e4f4eebe3a9e64b2ff33` | HEAD ancestral | #665 |
| `fix/fila-zero-r7-editorial-windows-hardware` | `31f219587a4276cfee422ec6797aca6203124615` | HEAD ancestral | #664 |
| `fix/fila-zero-r8-editorial-ia-mobile` | `3082d7dc302ebe4ee54d702dcef51a95f32b17ec` | HEAD ancestral | #674, #670 |
| `fix/fila-zero-r8-editorial-redes-seguranca` | `e6416051eb905cc7b859369e2f42423b7cb9d3dd` | HEAD ancestral | #673, #671 |
| `fix/fila-zero-r8-editorial-windows-linux` | `2e25f90c0790c14178eaf31a9d04181ad2e8d374` | HEAD ancestral | #669 |
| `fix/fila-zero-r8-governanca-editorial` | `2da20aacf6391aa6d665cd52e47d07e0872367f1` | HEAD ancestral | #672 |
| `fix/home-clean-conversation-20261204` | `102b9472b5e6e44f110e4033269c63fe38a8011b` | HEAD ancestral | #644 |
| `fix/home-hero-mockup-20261204` | `d0ec7e28da99a190805d5d991da2085afac3bbe6` | HEAD ancestral | #643 |
| `fix/home-photo-seam-20261204` | `1a7f479769d3e94e479ee4c96797588a9c44a2de` | HEAD ancestral | #645 |
| `fix/home-responsive-menu-20261204` | `7ea0d74347589f308af076fb8c004e4ffd00e717` | HEAD ancestral | #646 |
| `fix/home-stability-widget-20261204` | `dfabe201b0de60be6a6f73756e5668e3ec65b106` | HEAD ancestral | #647 |
| `fix/lcp-idle-enhancements-20261116` | `8cd4dce0b91bddddf176bf11af01a160f6bb88d9` | HEAD ancestral | #443 |
| `fix/lighthouse-summary-formfactor-20261118` | `6c66507f1e0bc5e26d122f0c34bc8ab38db36593` | HEAD ancestral | #459 |
| `fix/localidade-busca-manual-r20-20261128` | `31e50fbd8b016ca85b2c5cddc79a86f56b2bb12d` | HEAD ancestral | #471 |
| `fix/lovable-node-ts-runner-20261202` | `0446c08f1fc0aac223960bc1797304bdede58020` | HEAD ancestral | #488 |
| `fix/os-route-hydration-buffer-20261130` | `28a8c0bed3259ef94427deaca5076d7100af74e7` | HEAD ancestral | #478 |
| `fix/oti-editorial-hub-21-summaries-20261122` | `d12ce161a7fe41375d907863b97a78cc5febf4e3` | HEAD ancestral | #461 |
| `fix/oti-f4-error-recovery-20261202` | `001541d7b2176b8d1921bb479367e7163cb02162` | HEAD ancestral | #506 |
| `fix/oti-f4-local-similarity-ssr-20261202` | `ba171b9c58da2f00f55d47b8424e0743607451c1` | HEAD ancestral | #496 |
| `fix/oti-f4-seo-daily-soft404-20261202` | `b1fd885d7e506aa609715cc65a3a964a9fbc8c53` | HEAD ancestral | #503 |
| `fix/oti-r12-editorial-inteligente` | `47a0a8ac6f7586855000a7504d0f9766fbc869f6` | HEAD ancestral | — |
| `fix/oti-r12-experiencia-conversao` | `2cb89c13d9c7b3ece63bea667b1d0ce55fd67b2c` | HEAD ancestral | — |
| `fix/oti-r12-security-operational` | `79a0866d7959b3c02701f8ad1111d25c91ec9f6c` | HEAD ancestral | — |
| `fix/oti-triagem-chat-contract-550` | `12379afadf2ced5cb193be222c5c33bcc36bb1b0` | HEAD ancestral | #553 |
| `fix/p0-preview-css-20261203` | `c22fda8a86f1c38316c5b3f39939a71a2e2fe74a` | HEAD ancestral | #637 |
| `fix/pinned-wrangler-preview-20261127` | `78fe62a5773059834ffadf57ccad6604e91065c2` | HEAD ancestral | #465 |
| `fix/responsive-width-20261127` | `cc0929734967962477e4e967544aaac01a75c769` | HEAD ancestral | #468 |
| `fix/retomada-indexabilidade-gitleaks-20261113` | `be3a989ec69c117f12a5c1b5b0c66ea6cf7e98e2` | HEAD ancestral | #435, #428 |
| `fix/security-dependency-audit-20261201` | `3ac560cd558979ac4181bf5d4acbe88849656dfa` | HEAD ancestral | #481 |
| `fix/security-dompurify-3-5-1-20261203` | `a0f02bd31c11e2faed3a9ae26596c5a26d6e09e0` | HEAD ancestral | #638 |
| `fix/social-proof-module-compat-20261203` | `4f230ab5a390c6fcc88b7786c2394fc7258707e2` | PR merged com o HEAD exato; merge ancestral (`ea70867c5c935a23bb04e52174c06598e552e42c`) | #634 |
| `fix/social-proof-render-20261203` | `4692cc06e7882921c5855a9ad3d9604fa6ba418a` | PR merged com o HEAD exato; merge ancestral (`efce556131100f5044590c1b82e9ab2fe5bcd199`) | #631 |
| `fix/triagem-avanco-idempotente-r20-20261129` | `d8807d48fca966a14f4f917074d0315fca4ca877` | HEAD ancestral | #473 |
| `fix/triagem-editorial-contexto-r21-20261129` | `18ed5efd9abb40c7b9e892a8155b22079b6d7ca3` | PR merged com o HEAD exato; merge ancestral (`d8e456fea0de473f38094a7f871d5f4ece1195b6`) | #474 |

## 22 branches de trabalho exclusivo — exame focal

- `fix/admin-order-persisted-version-20261130` (`e8b0e173b4756db55d395f79c07bfd0f98f2a21e`): Substituída funcionalmente: recibos persistidos, ORDER_RECEIPT_COLUMNS, comparação updated_at e testes na main; #476 reconciliada. Manter ref divergente até prova integral dos diffs.
- `fix/blog-politica-imagens-20261111` (`2502a889c6499525fd361556ea94331822b96b67`): Recuperado: política de imagem contraditória em Blog.tsx e teste ausente; adaptação mínima e teste histórico.
- `fix/ci-advisory-lint-timebox-20261112` (`9a07b4eb38e72af02e2a2f6f19ff314ff0862ae5`): Não reaplicar: tornaria observabilidade externa obrigatória, contradiz a operação atual e o gate opcional estabelecido.
- `fix/ci-gitleaks-scan-range-20261105` (`0dbd792744f43d18fa2657bd455dfa303944ede8`): Finalidade recuperada pela implementação atual run-gitleaks-ci.sh, pins e diff; não restaurar tags/scripts antigos.
- `fix/editorial-intent-resolver-20261029` (`b96216444ed5d07028139e45d5c86e96c9009c82`): 203 commits/156 paths exclusivos na comparação; não importar em massa. Residual editorial requer equivalência por slug e contraste com versões R6–R12.
- `fix/editorial-supplemental-inventory-20260929` (`e01b7f7b75d186e06b688fd96928e5ad2530bc7d`): Substituída: prerender-cities.mjs tem postsBySlug/overrides e checkApprovedOwnersRenderable; manter evidência histórica.
- `fix/empresas-cold-ssr-meta-20261203` (`e38d00ffd26b03e341a6bf1992f28a2cda688912`): Já recuperada: import SSR exclusivo de Empresas e OfertaSuporteCuritiba e teste HTTP de title/robots/description na main.
- `fix/f1-router-error-state-20261202` (`e314963cfd9b3931e0dc96d6a9b7c66f3d633266`): Já recuperada: useRouterState matches error/notFound/_notFound. Run 46929096967 queued: preservar ref.
- `fix/home-triagem-anchor-20261111` (`1e653235f116690aeb41ecfb1d6bcc103763be5b`): Antigo formulário #triagem substituído pelo composer canônico atual; não restaurar mecanismo independente. Preservar branch até equivalência dos casos antigos.
- `fix/lcp-visual-qa-after-426-20261113` (`7bcd373b57a3cc749766bb0619cf23579dcf3c6b`): 6 commits, 8 arquivos antigos CI/ConsentBanner/SmartSearch; F4-R13 cobre performance; não sobrescrever contratos atuais.
- `fix/local-similarity-monitor-env-20261202` (`2711fc9d4d11fb5e7c802bd956052a59742588f4`): Já recuperada: domínio explícito e VITE_SITE_INDEXING_ENABLED true no workflow main.
- `fix/oti-ci-shard-rerun-20261201` (`c479415a07d3b270558edd85e0d39d1497d75bef`): Já recuperada: estado .last-run, rerun seletivo e separado no ci.yml atual.
- `fix/recovered-blog-owners-serial3-20260929` (`d999d36b3fb7f05190e0d3a00a050ce552c530d6`): Gate de owners renderizáveis já existe. Antiga fonte blogRecoveredPosts removida; preservar conteúdo exclusivo até revisar equivalência por slug.
- `fix/restaurar-artigos-indexados-gsc-20260928` (`6a4342e068540fd96e4db6ab2a5fbcdd2720ffc8`): Dois dos slugs têm corpo na fonte suplementar atual; terceiro não está nesse mapa. Manter ref e verificar registro/alias/corpo antes de qualquer alteração editorial.
- `fix/restore-strict-observability-after-426-20261113` (`9e4649de25ca1be25ba1074c4567b511331af819`): QA temporária strict incompatível com contrato atual sem infraestrutura externa; não reintroduzir.
- `fix/security-ignore-local-dotenv-20261111` (`e844a68bb97d7beb2f1c944eaf3aa58728ec4521`): Recuperado somente .gitignore: novos dotenv raiz ignorados, exemplos preservados, sem ler/modificar arquivos já rastreados. Prova sintética; não se afirma exposição/segredo real.
- `fix/seo-gate-producao-indexabilidade-20261014` (`522cef77461ca684ff86a15eaef5ddb7e3f37f4e`): 185 commits/108 paths, risco de desfazer SSR atual e governança consolidada. Preservar até equivalência focal.
- `fix/seo-marca-home-20261106` (`afaf0d0098ddb8c225653d9b9b61254bc775ea52`): Home atual já possui brandConfig e aria-label de marca; não restaurar design antigo. Metadata precisa de comparação focal se houver residual.
- `fix/trust-claims-copy-20261101` (`973858774f306385a4e13c98648d0d0b7120deb8`): Guatupê já usa redação correta e mais precisa; outras 5 superfícies precisam de comparação focal antes da remoção divergente.
- `fix/trust-claims-negation-copy-20261005` (`9b8e95ea1c2c6d6db3b023939c0a255ce2b3cfe5`): 129 commits/96 paths; consolidação de blobs observacionais já está no CI. Preservar ref até revisão de delta editorial específico.
- `fix/trust-claims-negation-fp-allowlist-20261005` (`09d83d22cba219433c1e1bb84bd2e4e90a5dc4be`): Exceções amplas antigas; não afrouxar regras de claims vigentes. Preservar até prova de necessidade atual.
- `fix/worker-compat-date-runtime-20261118` (`a888cb6957bf280a77c034dbcdd38a899f219244`): Runtime date atual 2026-12-04; mudanças de log do budget são diagnóstico, não correção de métrica. F4-R13 é responsável pelo desempenho.

## 12 substituídas divergentes não removidas nesta análise

- `fix/campaign-suppress-social-proof-20261202` (`12c57b847a6a586aa944090b9ea3a4e79c85700d`): #484: Recuperada seletivamente — F2 R1 mecanismo reservado de CTA/campanha, origem autorizada; nenhuma proposta concorrente.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/curitiba-oferta-fotografia-moderna` (`5da0b1d70be7a1a872e947b65778fcea76028e06`): PR histórica encerrada, referência preservada e delta exclusivo não descartado. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/f1-home-chat-gateway-527` (`776a82cb668d6664b8ea29063b6164ddb9be6f59`): #534: Substituída funcionalmente — F2 R1/R3 fallback sem env e erro redigido, sem segundo endpoint.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/f4-seo-curated-context-links-509` (`ca2a1cd93acc6c0e0098c82d93a94fc94a06807d`): #523: Adaptação SSR incorporada seletivamente no F4; gate R11 check:seo:curated 471/471, zero achados, sem reduzir critérios; questão #509 resolvida no GitHub.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/fila-zero-r7-historical-final` (`101b9737a61fe7f9770793785f5acd2b38eff708`): #668: Delta documental/teste de 2 arquivos, 1 ahead/65 behind; main preserva aria-expanded false/true nos dois menus, prontidão local, foco explícito, Enter, destino /#diagnostico-ia e viewport. Não reintroduzir networkidle ou trocar teclado por mouse. docs/FILA_ZERO_F3_R7.md, seção Reconciliação seletiva R8, prova 47488730647 (30/30) e CI R11 funcional aprovado.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/home-chat-privacidade-20261203` (`aec91dbd9309b7a5087aa339775343ef60eb60b2`): #547: Recuperada seletivamente — F2 R1/F1 R4 trackingPrivacy, UTMs e origem canônica; 6/6 aquisição/dedup no R4.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/home-triage-publish-reconciliation-20261203` (`65486601ef9b5c530dfe1f40b85cc51d99019872`): #548: Substituída funcionalmente — F2 R1/R3 triagemChat.functions, chatBridge e fallback canônico single-shot; não repetir endpoint.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/motion-f0-performance-recovery` (`0c3eba88e7ca20c9166faa54a9fa0f496b147fee`): #577: Objetivo de performance equivalente pelo isolamento SSR e orçamento de serviços/Lighthouse R11 aprovados, sem alegar INP de campo; harness histórico permanece na branch.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/oti-contextual-cta-guard-r1-20261202` (`382e7cd10ffeddb81ad966db0270d4634fadb964`): #493: Recuperada seletivamente — F2 R1 revisão WhatsApp/context/handoff, recibo R5 em validação.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/oti-f4-editorial-audit-10c-20261202` (`3c9c1459957efa21713e399484cd45b32f4f2866`): #497: Recuperada seletivamente — R1 64b91008, três arquivos auditoria 10C e gate fail-closed.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/oti-seo-eeat-sitemap-20261202` (`0397412317361a2b7b2ca151826787b612061bcf`): #489: Recuperada seletivamente — F2 R1 + F1 trackingPrivacy/safe origin; F4 SEO SSR 405/409, sem gate relaxado.; commits não ancestrais ficam preservados. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.
- `fix/restaurar-owners-blog-gsc-serial2-20260929` (`f443ffff905c8a190dce6ae590954928fab43f1a`): comparação GitHub mostra commits exclusivos mas diff do merge base sem arquivos; preservar a referência, não excluir automaticamente. Sem comprovação suficiente de preservação integral do histórico exclusivo para excluir agora.

## Proteções e referências

- `fix/oti-r13-residuos-git` (#688) mantida intacta; não retarget, merge ou alterar.
- `fix/fila-zero-r10-security-staging` e `fix/gitleaks-fast-fail-snapshot-20261110`: referências operacionais preservadas.
- Branch visual R12 preservada por workflow explícito. As demais três branches R12 são ancestrais; nenhuma exclusão automática.

## Estado do trabalho e validação

- Recuperações: correção editorial (texto e regressão original) + prevenção de novos dotenv raiz (padrões e regressão sintética).
- Pré-checagem focal: política antiga falha e texto novo passa nas 3 asserções históricas. Repositório temporário com nomes artificiais: padrões antigos não ignoravam `.env.production`/`.env.staging`; padrões recuperados ignoraram `.env`, `.env.production`, `.env.staging`, `.env.local`, mantendo exemplos rastreáveis. Arquivos já rastreados não são removidos nem examinados. Não se afirma presença ou exposição de segredo real.
- Protocolo security-evidence-triage: id preventivo `F1-R14-dotenv-ignore`, origem branch histórica 2026-11-11, evidência `.gitignore` + Git check-ignore sintético; status confirmed para lacuna preventiva, gate PR pendente. Sem mudança em Secret Scan, papéis, workflows, dados ou permissões.
- CI completo obrigatório no HEAD publicado; nenhuma transferência de resultados da R13. Sem publicação Lovable ou merge independente.
- Exclusões realizadas neste checkpoint: 0. Exclusões pendentes de confirmação da operação pelo painel GitHub; prestar contas com lista pós-ação e HEAD.
- Rollback: reverter apenas alterações desta PR; refs removíveis devem manter SHA registrado e prova de integração.
