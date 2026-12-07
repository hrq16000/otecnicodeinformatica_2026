# OTI R22 — arquivo histórico de provas técnicas (2026-12-07)

Este ref preserva os HEADs originais e seus ancestrais por meio dos pais deste commit. Não é candidata à integração. Não fazer merge, publicar ou executar workflows históricos a partir daqui. A árvore contém exclusivamente este manifesto. Nenhuma alteração na main, gatilhos oficiais ou implementação.

Base de comparação: 2fa51fada27d1869b9e717ffa5ceaef522896c0f. Consolidações #658 e #694; PRs abertas #699/#700 não dependem das referências listadas. Registro de execuções históricas consultado, não reexecutado.

| Branch histórica | HEAD original | Evidência de finalidade superada | Runs consultados no HEAD |
|---|---|---|---|
| `integration/oti-fila-zero-format-20261204` | `d2988c663b4390affbf103e06fa1eb956cd4ce64` | Prova pontual de formatação; único delta workflow histórico. | [47464614010](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47464614010) (success) |
| `integration/oti-fila-zero-r4-focal-20261205` | `74995b55a771a7cb2488b988c5a194500c9bc2ff` | Único delta workflow de teste focal R4, não gate atual. | [47473112523](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47473112523) (success) |
| `proof/fila-zero-f1-r9-lint-20261205` | `2e1ca5a4c7b9330979317e6b1b1a19c40a7ae1d9` | Único delta workflow focal de lint/parser R9. | [47555589909](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47555589909) (success) |
| `qa/catalog-prod-smoke-e9da63d` | `817214e4b8e1bd9ae4b9e77358c65324a23de927` | Sonda pontual de SHA publicado; catálogo e smoke atuais são independentes. | [47019892570](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47019892570) (success) |
| `qa/catalog-webkit-566-09c360da` | `9217aa62ea344ae933142494feb198795c7031bc` | Sonda de WebKit no SHA específico da PR 566; matriz atual tem WebKit. | [47018242122](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47018242122) (success) |
| `diag/npm-audit-20261002` | `f66a780d0d2ec7cef77c298aedb8c8da57fd71f1` | Preview pontual npm audit fix; auditoria atual preservada. | [36994371220](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/36994371220) (success) |
| `integration/oti-fila-zero-r5-focal-20261205` | `2004a660647064498956d44108cb5ced3bbad45a` | Checkpoint R5; 170/243 blobs iguais, todos os demais caminhos presentes exceto workflow focal; consolidação R11/#658. | [47476255872](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47476255872) (success) |
| `integration/oti-fila-zero-r6-combined-proof-20261205` | `86cf5bc622adfd3d368e1dc8029312fd2eaea635` | Checkpoint combinado R6; 21/41 blobs iguais, demais caminhos presentes exceto workflow histórico; consolidação #658. | [47483033124](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47483033124) (success) |
| `integration/oti-fila-zero-r6-focal-20261205` | `17f822e6c7f56faad0ad23fd6b6941d7eb74812e` | CI/inventário/testes mantidos nos gates oficiais; somente workflow experimental ausente. | [47480767582](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47480767582) (success) |
| `integration/oti-fila-zero-r7-bootstrap-proof-20261205` | `8b6e09e3e6732e1064fa82dee403dd6dfa87a680` | Bootstrap e gates de copy/órfãos versionados atuais; único arquivo ausente workflow focal. | [47488730647](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47488730647) (success) |
| `integration/oti-fila-zero-r7-cta-proof-20261205` | `d106f07ab9d360bdd429f2315006f3d87279d1a4` | CTA e testes atuais preservados após R7/R11; único arquivo ausente workflow focal. | [47491100063](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47491100063) (success) |
| `proof/fila-zero-f1-r9-format-20261205` | `78ee0e316ec787ed742c70304be446ccff40f55b` | 700/775 blobs idênticos; 74 evoluídos; único arquivo ausente workflow de prova; R11 obrigatório consolidado #658. | [47593277427](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47593277427) (success) |
| `ci/e2e-observational-weekly-20261202` | `64d7bf7b733f10e8acd81635e85d7149e2efdaa3` | Substituído pela matriz observacional de 3 motores/4 shards na CI oficial e gates E2E bloqueantes. | Nenhuma execução nos eventos consultados |

Esta referência não declara integração dos workflows descartáveis nem autorização para restaurar código antigo. Checkpoints de segurança não listados mantêm seus próprios refs.
