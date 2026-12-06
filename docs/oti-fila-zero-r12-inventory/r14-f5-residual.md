# OTI-FILA-ZERO-F5-R14 — saneamento das referências residuais

Base imutável: `20a5f9d3a315eb7e3a93744aa3726688b4882091` (merge #687). Candidata R12: `5c86f51bee3e55350b13357f018bda558fa7d40c`.

## Reconciliação e recuperação

- Inventário R12: `branches-01.json`–`branches-06.json`, suplemento e pós-consolidação em `docs/oti-fila-zero-r12-inventory/`. Snapshot GitHub: 328 refs; 47 no universo residual solicitado (inclui main e backup), mais duas refs Lovable preservadas fora do lote. Demais frentes não foram alteradas.
- Comparação GitHub por SHA contra a base acima, inclusive merge-base, ahead/behind, delta de arquivos e histórico de PR; blobs e hunks comparados em Git. Nenhuma referência candidata protegida; sem dependência ativa verificada em `.github/`, `scripts/`, `config/` (nomes exatos). Referências históricas com commit imutável não constituem necessidade de manter branch.
- #688 originalmente tinha base na integradora R12: retarget para main, HEAD `26ef075a11a6b5a6d5a6a3b10d40bcda50ae06e6`, mantendo 18 arquivos e rascunho. PRs abertas reconferidas imediatamente antes das exclusões: #688–#693 sobre main, #533 sobre branch F2 fora deste lote. Os 14 HEADs e o HEAD da main foram revalidados por `git ls-remote` antes do lote; todos coincidiam com o snapshot.
- Recuperação única: [docs/MOTION_INVENTARIO.md](../MOTION_INVENTARIO.md), blob `f1fd924b6cce6a41086b8718bf26fa774fa88583` de #568. Referenciado em FILA_ZERO_F3_R6/R7, não existia na main. Registro de 02/12/2026, **histórico, NO-GO**, não é baseline atual nem nova homologação, não altera gates ou runtime. Preservação byte a byte; sem publicar, sem acessar produção.
- Outros deltas exclusivos ou parcialmente substituídos permanecem nas suas refs. Não reativar workflows de prova, migrations, integrações, políticas comerciais, conteúdo editorial ou configurações legadas. Sem trabalho em branches das demais frentes.

## Disposição por referência — snapshot

**Resultado efetivo: 14/14 candidatas ausentes no remoto.** 13 exclusões executadas nesta rodada, confirmadas pela interface GitHub (`Deleted`/`Restore`) e por `git ls-remote`; `f3-ci` deixou de existir entre a checagem de HEAD pré-lote e a sua busca na interface (nenhuma exclusão atribuída a esta execução). 11 referências ancestrais e três PRs merged com delta útil integralmente na main. Rechecagem remota das 49 referências originais: 35 presentes com SHA original (33/47 preservadas, incluindo main e backup, mais duas de sincronização); zero alterações inesperadas. O novo head desta PR está fora do inventário congelado.

| Referência | HEAD exato | Ahead / behind | Disposição / fundamento |
| --- | --- | ---: | --- |
| `backup/home-before-local-first-20261203-2e6c3b8` | `2e6c3b89937a383b3bfce66e2884b2c091516d41` | 0 / 229 | Preservar — Rollback congelado de Home, manter. |
| `chore/brand-image-hygiene-20260925` | `8757fed9651e6303f8bc76fea2a6486026b40ac0` | 2 / 1012 | Preservar — #57 fechada; scripts de isolamento/site-env divergem. Não voltar à política antiga. |
| `chore/brand-isolation-image-hygiene-20260925` | `2f54ac779bf936b9c384542018761414fab14da7` | 9 / 1012 | Preservar — #56 fechada; gate e conteúdo histórico divergentes; manter para evidência. |
| `chore/ci-artifact-hygiene-20261111` | `ef4b471998acf875c0c19e5c6c29b143e22f32ca` | 2 / 771 | Preservar — CI atual diverge da política antiga de retenção e artefato fallback; não alterar CI F3. |
| `chore/ci-nightly-cross-browser-20261202` | `62e1911a112db94c8d7cce66024abd8001d30cf4` | 1 / 404 | Excluída e ausência comprovada — #485 merge ancestral; 8 linhas úteis atuais no ci.yml, cron, condição schedule e instalação por engine confirmados. |
| `chore/partner-export-dryrun-20261111` | `a26276df5be5ab8b0d71c79a0b77b3b5f5f2131a` | 2 / 771 | Preservar — #422 fechada; scripts legados distintos de revisões dry-run existentes; nenhum dado/importação real. |
| `codex/onda-11a-wifi-diagnostico` | `38d1b19419d2080ab406d5fc0d7641d572d639ba` | 3 / 1919 | Preservar — Auditoria editorial de 26/08 permanece na própria ref; métricas antigas e código editorial divergente, não republicar. |
| `codex/onda-11a4-ci-linux` | `233f04f77f0a3b78c91770512d31d8f5201a6d1b` | 51 / 1919 | Preservar — 51 commits, CI e arquivos editoriais divergentes; PR #5 fechada; não restaurar gates antigos. |
| `codex/qualificacao-manutencao-preventiva` | `0f6888e756f9ca7bcdf0634dae9efe1be15a8283` | 13 / 1253 | Preservar — #23 fechada; conteúdo/artefatos divergentes; não sobrepor acervo F4. |
| `codex/ssd-installer-editorial-20260925` | `e40bfcaf7b73ae2fe6c2502ca026df319ed4ec1f` | 1 / 1024 | Preservar — #54 fechada, assets e registros gerados antigos e fontes editoriais divergentes; não trazer conteúdo antigo. |
| `docs/anti-generic-experience-r8-20261127` | `f2ef280d81cc362a35d8a1bd89c424234659e919` | 0 / 482 | Excluída e ausência comprovada — ancestral, delta zero; #463 merged. |
| `docs/contextual-funnel-standard-20261127` | `9115b6db15d9eff328c35c140b7a82a9691fe596` | 1 / 509 | Preservar — #469 merge ancestral, mas parágrafo de funil evoluiu; preservar ref divergente, nenhuma nova regra. |
| `docs/emil-design-engineering-20261127` | `f04ab085cb62aa1e7f1beb9c57921efb28b60a17` | 0 / 486 | Excluída e ausência comprovada — ancestral, delta zero; #464 merged. |
| `docs/evolution-evidence-contract-20261117` | `6446e6f1e803b04b2215fc7acb5d3f50ec4f2f52` | 0 / 513 | Excluída e ausência comprovada — ancestral, delta zero; #453 merged. |
| `docs/f4-governanca-seo-isolada-20261202` | `fa52afdd27aacebdf35bca3007bddd31dd422307` | 7 / 349 | Preservar — #514 recuperada seletivamente; documento/ledger/AGENTS históricos exclusivos; manter. |
| `docs/f4-gsc-saneamento-editorial-20261202` | `026d5dd21a41972845649f5fe49c1b3c3540cf1f` | 0 / 375 | Excluída e ausência comprovada — ancestral, delta zero; #505 merged. |
| `docs/f4-home-chat-qa-527` | `790a0d11b90d629250061dee23d2bdd8087b685f` | 12 / 349 | Preservar — #535/#539 recuperações seletivas; #527 e #533 ainda dependem de trabalho F2/F3. Não substituir Home. |
| `docs/github-queue-safety-20261117` | `f355736e81ff13330049838b8e952cd8464cd95f` | 0 / 386 | Excluída e ausência comprovada — ancestral, delta zero; #451 merged. |
| `docs/missao-visibilidade-google-ia-20260928` | `74400eff150ac2cf7219e13c5d1e9ce283cabb60` | 2 / 925 | Preservar — #210 fechada; missão canônica na main evoluiu. Não promover números de setembro a atuais. |
| `docs/motion-f0-inventario-20261202` | `c10639dbd0173f617651b328ba17a1a4eb599029` | 2 / 325 | Preservar — #568 fechada; docs/MOTION_INVENTARIO.md ausente na main e citado em FILA_ZERO_F3_R6/R7; recuperar blob histórico exato, preservar ref até integração. |
| `docs/motor-contextual-crm-20261128` | `d2c3ddaed8ea66dea3549dbc6e09b555b48c6307` | 2 / 508 | Excluída e ausência comprovada — #470 merge ancestral; dois contratos com blobs idênticos e quatro linhas não vazias de AGENTS presentes na main. |
| `docs/open-source-editorial-workflow-20261118` | `d5dc033d7e87ac8686f15bb74d24577db4c54e8f` | 2 / 533 | Preservar — Documento idêntico e regra AGENTS incorporada; #456 fechada sem merge, preservar histórico divergente. |
| `docs/politica-nacional-chamados-20261031` | `a02b66bf15fba598c00a712aeb7455260820f62d` | 180 / 771 | Preservar — 180 commits; política comercial/migrations e propostas não autorizadas, manter sem aplicar. |
| `docs/security-evidence-triage-20261110` | `151e7da96ca310af15dd192d09cc642bdda0640b` | 0 / 767 | Excluída e ausência comprovada — ancestral, delta zero; #419 merged. |
| `docs/shared-reference-intelligence-20261120` | `a57a38a530aeb3bf6de3067c3b102e87a8489092` | 4 / 532 | Preservar — #460 substituída funcionalmente; método OTI presente, skill portátil ausente e regras diferentes; manter sem duplicar. |
| `docs/universal-ai-entry-20261203` | `ca0bb7954520e22ceda2503b66d75a2eb50e7f53` | 0 / 313 | Excluída e ausência comprovada — ancestral, delta zero; #592 merged. |
| `docs/visual-integrations-20261117` | `a686ec417f0aa30a20efc680ebcbff73f89773d3` | 1 / 533 | Excluída e ausência comprovada — #454 merge ancestral; sete linhas úteis da única alteração AGENTS presentes na main. |
| `f2-ux` | `071d051c1b0b756622e7e9245f760a89c1383dd2` | 1 / 323 | Preservar — #573 fechada; quatro arquivos de UI/teste divergentes, preservar responsabilidade F2. |
| `f3-ci` | `997e25848acad892016a6dedfef777819dbbadbb` | 0 / 322 | Ausente no remoto (não removida por esta execução) — ancestral, delta zero; #575 merged. |
| `f4-seo` | `2b56606db2b53dc6dead804ab6027d00972c5784` | 0 / 315 | Excluída e ausência comprovada — ancestral, delta zero; #588 merged. |
| `f5-sec` | `3aebb3a6c4e18e614586012cada28c5e2719ffa9` | 1 / 314 | Preservar — #590 recuperada seletivamente; 12 arquivos divergentes, migration e controles de segurança não reintroduzidos. |
| `governanca/373-copy-claims-negativos` | `e5aa883497a4c112750a3b73ab4cc7e4076e8942` | 8 / 771 | Preservar — #374/#376 fechadas; oito arquivos distintos de claims/gates; manter, sem sobrescrever governança atual. |
| `integration/oti-fila-zero-20261204` | `09b61745e4b1246123ab9140fb8c6764af62d5ad` | 0 / 19 | Excluída e ausência comprovada — #658 e integrações históricas encerradas, ancestral; docs R6/R7/STATUS registram SHAs imutáveis, sem ref ativa para rollback. |
| `integration/oti-fila-zero-format-20261204` | `d2988c663b4390affbf103e06fa1eb956cd4ce64` | 1 / 125 | Preservar — Workflow de prova/format único, não ancestral; preservar sem reintroduzir workflow. |
| `integration/oti-fila-zero-r12-20261206` | `5c86f51bee3e55350b13357f018bda558fa7d40c` | 0 / 1 | Excluída e ausência comprovada — #687 mergeada; ahead=0, behind=1; #688 retarget para main preservando HEAD e 18 arquivos; sem PR aberta dependente. |
| `integration/oti-fila-zero-r4-focal-20261205` | `74995b55a771a7cb2488b988c5a194500c9bc2ff` | 1 / 103 | Preservar — Workflow focal isolado único; preservar prova por ref, não reintroduzir. |
| `integration/oti-fila-zero-r5-focal-20261205` | `2004a660647064498956d44108cb5ced3bbad45a` | 3 / 93 | Preservar — Prova focal e deltas divergentes; manter até equivalência integral comprovada. |
| `integration/oti-fila-zero-r6-combined-proof-20261205` | `86cf5bc622adfd3d368e1dc8029312fd2eaea635` | 7 / 86 | Preservar — Prova combinada com arquivos/deltas distintos, manter. |
| `integration/oti-fila-zero-r6-focal-20261205` | `17f822e6c7f56faad0ad23fd6b6941d7eb74812e` | 1 / 92 | Preservar — CI/testes e workflow focal divergente; manter prova histórica. |
| `integration/oti-fila-zero-r7-bootstrap-proof-20261205` | `8b6e09e3e6732e1064fa82dee403dd6dfa87a680` | 9 / 77 | Preservar — Prova bootstrap com arquivos exclusivos; preservar. |
| `integration/oti-fila-zero-r7-cta-proof-20261205` | `d106f07ab9d360bdd429f2315006f3d87279d1a4` | 4 / 76 | Preservar — Workflow e E2E divergentes; manter evidência isolada, sem reativá-la. |
| `integration/oti-fila-zero-security-20261204` | `d6b130608795e1d2de0f465300feb2cb17f5bc03` | 1 / 149 | Preservar — Gate/migration e documentação histórica divergentes; manter para evidência, sem executar remotos. |
| `integration/oti-fila-zero-security-r4-20261205` | `dc7836ff6e681851078627b24d648a122f32e364` | 8 / 106 | Preservar — Prova SQL/Deno isolada e contratos históricos; não confundir fixture com ambiente real. Manter. |
| `main` | `20a5f9d3a315eb7e3a93744aa3726688b4882091` | 0 / 0 | Preservar — Fonte única consolidada #687, nunca excluir. |
| `recovery/pr423-queue-same-sha-20261111` | `a1cf68f2658dcd7b2de44ba451796d7679f6bbb8` | 2 / 771 | Preservar — #425 fechada: Index.tsx distinto, recuperação histórica, não sobrepor Home. |
| `release/home-chat-hybrid-538-20261202` | `004131b1fb169f41867b1472fb1fa1af9fdc2150` | 18 / 349 | Preservar — Release/rollback histórico; 18 commits e divergência, preservar. |
| `tmp/rebase-lcp-443-20261116` | `d059029ed0dda29ca75bc57f6f1c0cc3465bd2af` | 1 / 568 | Preservar — Comportamento legados de rota divergente; preservar por falta de equivalência segura. |

Sincronização fora do lote: `lovable-sync` (`4bb9bccdb757e067831b8507e6ade96e9d14a2d1`); `lovable-sync-1794868410` (`04c6c5e158bc03fe8dd4fde439b00626b0521604`). Não intervir.

Validação documental: blob recuperado confere com HEAD original; `git diff --check` do arquivo recuperado sem findings. Diff da primeira versão da PR #691 confirmado: somente dois arquivos adicionados, um deles blob histórico exato. Gates GitHub Actions devem ser conferidos no HEAD final da PR; nenhum PASS de CI anterior é atribuído a este delta. Sem merge independente, sem deploy ou acesso a ambientes externos.
