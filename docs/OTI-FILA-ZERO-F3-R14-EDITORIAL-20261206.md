# OTI-FILA-ZERO-F3-R14 — recuperação seletiva editorial

## Base e escopo

- Base consolidada #687: `20a5f9d3a315eb7e3a93744aa3726688b4882091`, 7/7 pré-merge e 4/4 pós-merge da R12; nenhuma afirmação de publicação externa.
- PR #688: `26ef075a11a6b5a6d5a6a3b10d40bcda50ae06e6`, base main, aberta. Comparação de caminhos dos 8 arquivos de código/teste desta rodada com os 18 caminhos de #688: **zero sobreposição**.
- Inventário R12 e suplemento reaproveitados (67 refs `seo/`, `editorial/`, `content/`); HEADs sem alteração contra o inventário. Comparação individual por merge-base e árvore, seguida de comparação das linhas substantivas adicionadas no delta histórico contra a versão atual do caminho. Contagem literal é indício de incorporação, não prova semântica nem autorização de descarte. O [JSON](oti-fila-zero-r14-editorial-inventory.json) registra SHA integral, merge-base, arquivos, PRs históricas e decisão individual.
- Nenhuma das 67 é ancestral da main ou tem todos os caminhos alterados byte a byte idênticos. Não excluir trabalho por idade/divergência. Revisão focal dos deltas úteis descritos abaixo; revisões semânticas restantes continuam preservadas.

## Implementação

1. **2FA/MFA**: recupera os esclarecimentos de TOTP (código local não equivale a autenticação offline nem resistência a phishing) e passkey/chave física, vindos das duas branches `editorial/104-2fa-mfa-*`. O módulo base já contém a FAQ de recuperação Google. Ao invés de restaurar overrides antigos, acrescenta 2 perguntas visíveis às 5 existentes, preservando a extração canônica e o schema. Fontes CISA/NIST da revisão histórica #352 e Google #432 preservadas; a data publicada e datas da verificação documental original não são alteradas. Revisão do delta registrada no registro editorial.
2. **Impressora Curitiba**: três cards de sintomas voltam à sequência diagnóstico → separação da causa → indicação de peça, a partir de `seo/impressora-curitiba-main-atual-20260928` e `seo/conserto-impressora-curitiba-gsc-20260928`. Papel/tração/sensor/obstrução, suprimento/cabeça/alinhamento/fusor, caminho mecânico. Sem alteração de title, description, path, links, preços, schema, CTA ou critérios de indexação.
3. **Computador desliga sozinho**: adapta o delta histórico de `seo/problemas-wifi-desliga-main-20260928`, `seo/wifi-desliga-main-atual-20260928` e `seo/consolidar-pendencias-gsc-main2-20260928` (este último e o primeiro têm árvore idêntica). Fonte instável é hipótese, não certeza; comparação controlada com fonte compatível; não abrir fonte. Tomada somente sem sinais de risco. A FAQ interrompe uso/energização inclusive para backup quando houver cheiro, estalo, aquecimento anormal, líquido ou dificuldade para religar. Sem alteração de metadados, URLs, links, sitemap ou regras de indexação.
4. **Regressões**: ampliação do teste de FAQ Google para verificar as sete perguntas em ordem, as cinco anteriores intactas, respostas visíveis e equivalentes no FAQPage; dois testes de segurança do diagnóstico de desligamento; teste focal dos cartões da impressora e preservação de links.

## Evidência de validação

- Reconstrução local dos 8 arquivos a partir da base, aplicando substituições únicas; blobs locais conferidos contra os 8 blobs criados pelo GitHub.
- Verificação estática Node independente 3/3: FAQ 5→7 (preservadas integralmente as cinco e todos os demais artigos); metadados e links da impressora intactos; paths do cluster intactos e critérios de parada presentes. `node --check` do novo teste mjs passou. `git diff --no-index --check` sem mensagens de whitespace.
- Não há node_modules neste executor; não baixar dependências de infraestrutura externa. Vitest e gates oficiais serão aferidos pelos workflows desta PR. Não alegar build/SSR/healthcheck completos antes dos runs. Sem alterar testes oficiais para esconder falhas.
- Sem banco, Lovable, deploy, lockfile, merge independente, sitemap, noindex ou conversão reconstruída.

## Resultado da tentativa de remoção

A única duplicidade de **referência com HEAD idêntico** é `seo/blog-borda-primeira-pagina-rebase-20260928` e `seo/blog-tv-wifi-formatacao-gsc-20260928`, ambas em `7a8ef83fb8a74c56b2db035a012f860e0a7ca7db`. A segunda é a referência original do HEAD da #241 e deve permanecer. A primeira corresponde à #250 encerrada; busca nominal em código/docs operacionais excluindo o inventário encontrou zero; branch protected=false, regras vazias, zero PR aberta usando head/base, nenhum run in_progress/queued/requested/waiting/pending. Último GET autenticado confirmou ambos os SHAs imediatamente antes do DELETE. DELETE do GitHub retornou **HTTP 403: OAuth App access restrictions da organização hrq16000**. Nova leitura refs confirmou que ambas permanecem. Não contornar a política de acesso. Nenhum commit exclusivo perdido.

- Total inicial repositório: 328; antes de criar a única branch desta rodada: 332 (4 externas concorrentes). Editorial: 67 → 67; exclusões reais 0. Uma duplicata comprovada, remoção bloqueada. Recuperações aguardam integração real.
- 7 propostas históricas parcialmente recuperadas em 3 tópicos; 1 substituída já documentada; 3 propostas Linux com corpo técnico presente e critérios históricos obsoletos; outras diferenças mantidas conforme matriz. Não confundir triagem de passivo com remoção de referência.

## Matriz de decisão (67)

As linhas de evidência são **presentes literal/total substantivo** do delta histórico no arquivo atual. O JSON registra justificativa por branch e lista de paths. Todos os HEADs continuam preservados.

| Branch | HEAD | Commits divergentes SHA | Linhas encontradas | Decisão |
|---|---|---:|---:|---|
| `content/cobertura-nacional-informativa-20261110` | `8fd4988ad1a1` | 2 | 0/90 | HOLD EXTERNO |
| `content/como-funciona-rede-parceiros` | `00044089d5b1` | 6 | 5/53 | HOLD EXTERNO |
| `editorial/104-2fa-mfa-base-atual` | `2ceb8efdfc45` | 1 | 48/90 | RECUPERADA PARCIAL |
| `editorial/104-2fa-mfa-recuperacao-faq` | `017d3a25a3cb` | 1 | 0/76 | RECUPERADA PARCIAL |
| `editorial/guias-dinamicos-bateria-32` | `59f66644c04b` | 40 | 24/155 | RESERVADA #688 |
| `editorial/retomada-arquivo-corrompido-20261114` | `48e7b1742d03` | 15 | 447/510 | SUBSTITUÍDA COM EVIDÊNCIA |
| `editorial/ssd-installer-main-20260926` | `89c11c5fffcc` | 2 | 43/137 | OWNER ATUAL PRESERVADO |
| `editorial/tela-notebook-gsc-20260926` | `5874befeee94` | 3 | 2/78 | OWNER ATUAL PRESERVADO |
| `seo/apt-dnf-linux-qualificacao-20260927` | `49cd8efc6b37` | 19 | 383/400 | SUBSTITUIÇÃO TÉCNICA |
| `seo/blog-4-oportunidades-gsc-main-20260928` | `686e1cd06c8f` | 3 | 0/5 | OWNER ATUAL PRESERVADO |
| `seo/blog-borda-primeira-pagina-rebase-20260928` | `7a8ef83fb8a7` | 4 | 26/38 | DUPLICADA — DELETE BLOQUEADO |
| `seo/blog-top-opportunities-gsc-20260928` | `31db7fa3307c` | 1 | 0/9 | OWNER ATUAL PRESERVADO |
| `seo/blog-top-opportunities-gsc-main2-20260928` | `e49b1e01fc89` | 6 | 0/51 | OWNER ATUAL PRESERVADO |
| `seo/blog-top2-gsc-20260928` | `cb98739c72e8` | 2 | 1/124 | OWNER ATUAL PRESERVADO |
| `seo/blog-top3-gsc-snippets-20260928` | `a16008c0416a` | 4 | 0/30 | OWNER ATUAL PRESERVADO |
| `seo/blog-tv-wifi-formatacao-gsc-20260928` | `7a8ef83fb8a7` | 4 | 26/38 | REFERÊNCIA RETIDA |
| `seo/campo-largo-sao-marcos-timbotuva-unicas-20260927` | `40bd5717a0f4` | 2 | 35/42 | HOLD LOCAL |
| `seo/cidades-bairros-ancora-rebase-20260928` | `3c2593905755` | 3 | 109/110 | MAIORIA ABSORVIDA |
| `seo/cobertura-nacional-parceiros-20261110` | `164f521905d7` | 5 | 0/140 | HOLD EXTERNO |
| `seo/colombo-campo-largo-cidades-gsc-20260928` | `87b262b20d4f` | 1 | 1/62 | HOLD LOCAL |
| `seo/colombo-paginas-unicas-lote1-20260928` | `9faff50cd2ea` | 3 | 25/64 | HOLD LOCAL |
| `seo/colombo-paginas-unicas-lote2-20260928` | `5d3e5fe9a604` | 3 | 29/63 | HOLD LOCAL |
| `seo/colombo-paginas-unicas-lote3-20260928` | `336c1b7d1cf4` | 3 | 27/65 | HOLD LOCAL |
| `seo/colombo-paginas-unicas-lote5-20260928` | `33ef1c1bddda` | 3 | 16/73 | HOLD LOCAL |
| `seo/comandos-linux-qualificacao-20260927` | `443b09c65d62` | 25 | 503/522 | SUBSTITUIÇÃO TÉCNICA |
| `seo/conserto-impressora-curitiba-gsc-20260928` | `f58b6ace4864` | 1 | 2/28 | RECUPERADA PARCIAL |
| `seo/consolidar-bairros-gsc-main-20260928` | `ad713f1e47a9` | 9 | 686/690 | MAIORIA ABSORVIDA |
| `seo/consolidar-pendencias-gsc-main-20260928` | `4199cf22a0ab` | 3 | 95/102 | MAIORIA ABSORVIDA |
| `seo/consolidar-pendencias-gsc-main2-20260928` | `1c425a0f7bf6` | 5 | 95/115 | RECUPERADA PARCIAL |
| `seo/core-notebook-pc-empresarial-gsc-20260928` | `d67a67d492d0` | 3 | 18/21 | MAIORIA ABSORVIDA |
| `seo/core-servicos-gsc-serial2-20260929` | `e097bc6ae246` | 2 | 18/21 | MAIORIA ABSORVIDA |
| `seo/corrigir-gates-index-schema-20260927` | `f9383f507429` | 3 | 12/21 | HOLD GATES |
| `seo/curitiba-qualificacao-regional-1-20261003` | `febc539c8039` | 2 | 3/30 | HOLD LOCAL |
| `seo/curitiba-qualificacao-regional-1b-20261003` | `a1c16ae2a0dc` | 2 | 3/30 | HOLD LOCAL |
| `seo/diferenciar-ssr-bairros-doorway-20260927` | `db2696dd2886` | 9 | 63/79 | HOLD LOCAL |
| `seo/enriquecer-pinhais-onda1-20260927` | `b29163256f9e` | 3 | 10/88 | HOLD LOCAL |
| `seo/enriquecer-pinhais-onda2-20260927` | `df6d5595f4f9` | 3 | 8/87 | HOLD LOCAL |
| `seo/entidade-tecnico-informatica-20260924` | `a5a7d516025e` | 6 | 105/106 | MAIORIA ABSORVIDA |
| `seo/gsc-cluster-informatica-20260926` | `ced574824ccf` | 4 | 0/49 | HOLD ARQUITETURA |
| `seo/gsc-cluster-informatica-v2-20260926` | `b20c2c50c898` | 4 | 0/49 | HOLD ARQUITETURA |
| `seo/gsc-cluster-informatica-v3-20260926` | `1c9e0c52fadb` | 4 | 0/49 | HOLD ARQUITETURA |
| `seo/gsc-systematic-wave-main-20260928` | `41f2580cd80d` | 4 | 97/132 | MAIORIA ABSORVIDA |
| `seo/hub-servicos-main-atual-20260928` | `77a8d8d61841` | 1 | 0/7 | HOLD HUB |
| `seo/impressora-curitiba-main-atual-20260928` | `850070256ca8` | 2 | 0/3 | RECUPERADA PARCIAL |
| `seo/impressora-offline-gsc-20260930` | `4c89e4d20dc9` | 3 | 9/105 | OWNER ATUAL PRESERVADO |
| `seo/independencia-sjp-conteudo-corrigido-20260928` | `1242874ef701` | 1 | 0/5 | HOLD LOCAL |
| `seo/linux-qualification-wave1-20260926` | `0360155c1451` | 6 | 49/63 | HOLD LINUX |
| `seo/pinhais-cidade-gsc-factual-20260928` | `83fecf8405a6` | 1 | 2/30 | HOLD LOCAL |
| `seo/pinhais-city-gsc-rich-20260928` | `f4204e45b746` | 1 | 2/30 | HOLD LOCAL |
| `seo/pinhais-malha-bairros-indexaveis-20260928` | `b4c7954639f5` | 5 | 108/110 | MAIORIA ABSORVIDA |
| `seo/problemas-video-boot-gsc-20260928` | `693989a92174` | 3 | 3/8 | MAIORIA ABSORVIDA |
| `seo/problemas-wifi-desliga-main-20260928` | `ad1c7042880a` | 1 | 0/13 | RECUPERADA PARCIAL |
| `seo/promocao-linux-onda2-20260925` | `3db5072161ed` | 7 | 12/232 | HOLD LINUX |
| `seo/promover-14-bairros-autorais-index-20260927` | `5ea2e70c53c0` | 2 | 12/17 | HOLD INDEXAÇÃO |
| `seo/promover-campo-largo-roseira-lote11-index-20260927` | `2b44681e7975` | 3 | 2/6 | HOLD INDEXAÇÃO |
| `seo/promover-independencia-sjp-index-20260928` | `6e3f8243c855` | 1 | 2/3 | HOLD INDEXAÇÃO |
| `seo/promover-independencia-sjp-lote13-20260928` | `079ae6b47c3e` | 1 | 2/3 | HOLD INDEXAÇÃO |
| `seo/promover-jardim-independencia-main-20260928` | `9252eabb11c5` | 1 | 2/3 | HOLD INDEXAÇÃO |
| `seo/promover-lote12-autoral-index-20260927` | `1f14813c1910` | 1 | 23/31 | HOLD INDEXAÇÃO |
| `seo/promover-lote13-index-20260928` | `862e53cc6667` | 1 | 4/7 | HOLD INDEXAÇÃO |
| `seo/reaplicar-ssr-antidoorway-main-20260928` | `016505aa59e5` | 1 | 114/115 | MAIORIA ABSORVIDA |
| `seo/servicos-hub-gsc-governanca-20260928` | `f209218b5972` | 1 | 0/7 | HOLD HUB |
| `seo/sjp-braga-sao-francisco-20260927` | `bd218e262fa2` | 2 | 20/49 | HOLD LOCAL |
| `seo/sjp-servicos-gsc-notebook-pc-20260928` | `70369a974c54` | 2 | 68/70 | MAIORIA ABSORVIDA |
| `seo/ssh-linux-qualificacao-20260927` | `2814d3cce919` | 13 | 261/273 | SUBSTITUIÇÃO TÉCNICA |
| `seo/wifi-desliga-main-atual-20260928` | `c9be61759a68` | 2 | 0/5 | RECUPERADA PARCIAL |
| `seo/windows11-instalacao-limpa-gsc-20261001` | `459fb7c838d4` | 3 | 4/117 | OWNER ATUAL PRESERVADO |

## Handoff F1

PR única R14, branch `fix/oti-r14-editorial-recovery`, base main pós-#687. Validar os gates oficiais no SHA exato. Sem issue integralmente resolvida: não fechar #32/#518/#399/#421/#409, tampouco duplicar #688. Rollback: manter main intacta, rejeitar o delta da PR ou reverter por PR específica depois de eventual integração. Branches recuperadas ficam retidas até prova de integração. A duplicata continua pendente tão somente pelo controle OAuth do GitHub.

## Revisão do gate Quality

O [Quality CI do SHA inicial](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47613553427/job/145968457118) encontrou divergência Prettier no novo teste mjs; links internos e sitemap passaram. Reformatação focal com listas e mesmas 11 asserções efetivas, `node --check` OK. Nenhum gate, critério, conteúdo ou snapshot alterado. Validação remota do novo commit obrigatória.
