# OTI-FILA-ZERO-F5-R12 — segurança integral e robustez operacional

- Base main pós-R11: `1190e9428da2769c7216ffdc85da513099540493`.
- Branch exclusiva `fix/oti-r12-security-operational`; [PR #683](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/683), draft, F1 #687.
- Commit de segurança `869559bb757a8e6b293085ea74a09e2701efbea0`; operação e primeiro gate integral de PR `05909035629b290259952562ddc26d4cc259adab`. Este documento acompanha o ajuste final do método integral; conferir o HEAD efetivo e seus checks na PR.
- Sem merge, publicação, Lovable, banco real, credenciais, migrations, alteração de tarifas ou integração externa.

## Triagem de evidência — Security 47597184554 / job 145916907824

[Log original](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47597184554/job/145916907824): 125 achados bloqueantes, 3.400 alvos, 563 regras, ~99,9% de linhas analisadas. Achado estático não implica exploração demonstrada. O scanner não deve ser desativado nem receber baseline artificial.

| Regra | Ocorrências | Fronteira / correção verificável |
|---|---:|---|
| github-actions-mutable-action-tag | 116 | 22 workflows; substituir tags por SHAs completos confirmados via GitHub oficial. Risco de alteração de código externo com os privilégios do runner. |
| workflow-run-target-code-checkout | 1 | Cloudflare: manter evento de Deploy bem-sucedido, push/main e repositório idêntico; só executar se head_sha for igual à revisão confiável github.sha do default branch. Checkout desta última, não do payload acionador. Revalidação de main/rollback/ambiente production preservados. |
| run-shell-injection | 2 | Editorial: booleano via env e duas chamadas literais. Oportunidade: dias via env, inteiro positivo validado e argumento entre aspas. Não interpolar entrada no programa shell. |
| npm-missing-minimum-release-age | 1 | .npmrc min-release-age=7; manter legacy-peer-deps e ambos lockfiles. |
| bun-missing-minimum-release-age | 1 | bunfig.toml 604800 s (7 dias), sem as quatro exclusões históricas por pacote. Bun 1.4.2/frozen-lockfile preservados. |
| react-dangerouslysetinnerhtml | 4 | CFTVCityTemplate (1), CategoryLocalTemplate (3) e um uso equivalente no hub adjacente. JSON-LD é dado, não HTML executável: serialização com escape de todo menor-que e script filho textual; preserva valores JSON e SSR. Teste de fechamento de script misto e injeção img. Sink SSR existente já escapa o menor-que; não abrir exceções nem reescrever editor. |
| **Total** | **125** | Corrigidos no código; status de validação pelo log do HEAD. |

### Proveniência dos pins

Refs GitHub oficiais consultadas em 06/12/2026 retornaram objetos do tipo commit (sem tags anotadas intermediárias). Não atualizar major nem mudar comportamento intencionalmente.

| Action | SHA confirmado | Evidência |
|---|---|---|
| actions/checkout | 11d5960a326750d5838078e36cf38b85af677262 | [ref oficial v4](https://api.github.com/repos/actions/checkout/git/ref/tags/v4) |
| actions/setup-node | 49933ea5288caeca8642d1e84afbd3f7d6820020 | [ref oficial v4](https://api.github.com/repos/actions/setup-node/git/ref/tags/v4) |
| actions/upload-artifact | ea165f8d65b6e75b540449e92b4886f43607fa02 | [ref oficial v4](https://api.github.com/repos/actions/upload-artifact/git/ref/tags/v4) |
| actions/cache (inclui restore/save) | 0057852bfaa89a56745cba8c7296529d2fc39830 | [ref oficial v4](https://api.github.com/repos/actions/cache/git/ref/tags/v4) |
| actions/download-artifact | d3f86a106a0bac45b974a628896c90dbdf5c8093 | [ref oficial v4](https://api.github.com/repos/actions/download-artifact/git/ref/tags/v4) |
| oven-sh/setup-bun | 0c5077e51419868618aeaa5fe8019c62421857d6 | [ref oficial v2](https://api.github.com/repos/oven-sh/setup-bun/git/ref/tags/v2) |

Distribuição: checkout 32, setup-node 30, upload-artifact 31, setup-bun 15, cache 5, download-artifact 1, cache/restore 1, cache/save 1. Total 116. Os pins preexistentes e as actions locais foram preservados.

### Instalação reproduzível

- npm CI continua `npm ci` com pacote/lock R11 intactos; Bun continua `bun install --frozen-lockfile` com versão 1.4.2. Nenhuma versão de dependência do app foi atualizada, nenhum lock regenerado.
- [Definição oficial npm 11.10.0](https://github.com/npm/cli/blob/v11.10.0/workspaces/config/lib/definitions/definitions.js): min-release-age em dias, atua na resolução. Exigir npm >=11.10 ao resolver novas versões e conferir `npm config get min-release-age` = 7; não confundir essa política com auditoria, integridade do lock ou garantia contra código malicioso. O Node 22 do runner observado fornece npm 10.9.9: não atribuir a ele suporte a esta opção. Instalações npm de projeto no CI são bloqueadas no lock, não atualizam resolução.
- [Bun oficial](https://github.com/oven-sh/bun/blob/main/docs/pm/cli/install.mdx) usa segundos e suporta minimumReleaseAge. Frozen lock não exige novo cálculo de versões. Removidas exclusões históricas.
- Risco residual de ferramentas avulsas: lighthouse-prod instala uma major 12 e a auditoria usa bunx npm; wrangler e bootstrap Bun já têm versão direta exata, mas ferramentas de instalação fora do lock não representam reprodução integral de transitivas. Congelar ferramenta/baseline e utilizar runtime npm >=11.10 ao resolver novas ferramentas; não substituir ferramenta de produção ou métricas sem homologação. Não foi acionado workflow de produção nesta rodada.

## Evidência oficial (commit de código 0590903)

- [Security 47599395566 / 145923985349](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47599395566/job/145923985349): audit 0 high/0 critical, gitleaks, diff 0, scan integral independente 3.403 alvos, 563 regras carregadas / 294 executadas, zero achados, 8 arquivos acima de 1 MB e 9 padrões .semgrepignore preexistentes. As contagens de regras de `scan` e `ci` diferem; não declarar equivalência de 563 regras executadas antes da prova. Ajuste final usa o mesmo `semgrep ci` 1.187.0, os mesmos quatro rulesets e metadados Git genéricos para impedir que o parser PR deduza baseline; mantém o CI diff-aware original. [Fonte oficial do comportamento](https://github.com/semgrep/semgrep/blob/v1.187.0/cli/src/semgrep/meta.py). Verificar log final antes de GO.
- [Prova isolada R11 145923872896](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47599395566/job/145923872896): PostgreSQL real isolado, ACL/RLS anon/user/admin, review columns, OG, tokens, RPC, cinco controles negativos de mutação, REST sintético JWT. Nenhum endpoint hospedado.
- [CI 47599395560/job 145923971244](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47599395560/job/145923971244): 1.817 unit + scripts em 162 arquivos, 65 integrações em 11; 26 no painel de OS, 5 lucro, 2 métricas/privacidade, 1 JSON-LD SSR, 7 política tarifária, 7 catálogo compartilhado, 4 PWA, 9 trackingPrivacy, 6 Diagnóstico 360 R3/R4. Typecheck/e2e-security aprovados. Quality e Security recurring aprovados no mesmo SHA. Não transferir homologação para outro SHA automaticamente.
- A base pós-R11 passou [CI 47597184522](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47597184522), build/verify/deploy:check no job 145917386316, exceto o Security integral em run separado. Não equivale a deploy.

## Operação e privacidade

- OS: centavos exatos, custo real e valor cobrado ambos válidos para lucro; zero explícito é válido, ausente/inválido não se converte em zero; margem ponderada pelo total cobrado, indefinida quando cobrança zero. Exibir totais, faltantes e agrupamentos sintoma/bairro/modalidade/equipamento, indicar leitura obsoleta. Cobrado não é pagamento recebido. Nenhuma nova coluna nem tarifa; preservar fallback de colunas financeiras antigas, CAS, recibos, rascunhos e autorização.
- Quadro semanal: leitura server-side apenas de id/data/status/etapas, reduzida a marcos/timestamps; autorização antes/depois por página, limite 10.000, rejeição de inconsistência/duplicata, sem sobreposição do polling, sem resultado vazio fictício ou erro bruto. A paginação ainda não é snapshot transacional; não afirmar atomicidade global.
- Catálogo, política e FAQ: preservar fonte canônica `config/commercial-policy.mjs` e consumidores, nenhuma mudança tarifária. #611 mantém 08–10 sem tarifa presumida; dúvidas comerciais históricas sobre arredondamento/coleta/nacional exigem dono. Conteúdo congelado e legado não ativados. A revisão de JSON-LD não comprova ofertas históricas CFTV; não ativar ou alterar preços sem decisão separada.
- Diagnóstico 360: preservar kit Windows e contratos/laudos/compare validados; não simular telemetria nem prometer dispositivo físico homologado. A VM/fixture não é bancada real.
- Parceiros/integrador: conector server-side flag desligada com fallback local; pré-análise de importação offline e nenhuma ingestão/convite/telemetria real. PWA mantém offline, cache seguro e não cacheia privado/autorizado.

## Fila reconciliada — somente código

| Ref | Situação verificada / ação |
|---|---|
| #657 | HEAD 12a5eab26d108b22c23f262590e5870fc654892e, main adiante 121 / atrás 0. Encerrada por execução concorrente, histórico preservado. |
| #615 | HEAD bc79bef7cd025a053e6c143a9efbf581d1244e5c, main adiante 238 / atrás 0. Encerrada por execução concorrente. |
| #616 | HEAD a245de0eb0cc63a15957329e1256297d1a806076, main adiante 238 / atrás 0. Encerrada por execução concorrente. |
| #590 | HEAD 3aebb3a6c4e18e614586012cada28c5e2719ffa9 diverge, 1 commit exclusivo; substituída pelos gates unificados de privacidade e prova R11 de ACL/RLS/REST. Encerrada com justificativa, sem reaplicar migration histórica. Não prova estado gerenciado. |
| #611/#614/#610 | Escopo de código concluído/encerrado com base na equivalência F1, main ancestral e CI base. Publicação SHA segue competência F1/dono. |
| #599 | Encerrada por execução concorrente: piloto offline/desligado, 7/7 testes. Não ativar. |
| #559 | Encerrada por execução concorrente: manifest SSR/registrador clientInit, 4/4 testes de privacidade PWA. |
| #421 | Aberta por fonte/exportação e consentimento externos; sem importação. |
| #399 | Aberta por definição operacional, jurídica e tarifária separada; sem checkout/rodízio/repasse. |

Handoff F1 #687 registrado (comentário 7450173328); conciliar apenas HEAD exato e validar gates integrais incluindo R11 e Semgrep full. Não publicar e não mergear nesta frente. Rollback da intervenção via revert dos commits R12 em candidata, sem reescrever Git ou alterar produção. 

### Gate visual — correção incremental a partir do artefato oficial

No CI `47599981669`, job `145929232030`, o teste de blog 390px registrou CLS 0,07316059 (>0,02). A repetição passou, mas o gate de flakiness reprovou. Replay offline do HTML SSR, CSS e fontes WOFF2 do artefato CI `15966947965` (sem scripts ou rede): com atraso de 450ms, o título em 390px muda de 102px para 68px; CLS 0,05614. A reserva mínima de linhas, limitada ao masthead do blog, preserva a altura e reduz CLS a 0,00535; em 360px 0,02633→0,00009, em 768px 0,05913→0,00084, em 820px 0,02231→0,00078 e em 900px 0,05786→0,00071. Sem alterações de snapshot, limite, exclusão, fonte ou conteúdo editorial. Novo teste Playwright serve as fontes reais com atraso controlado, verifica a geometria antes/depois e o mesmo orçamento de CLS; incluído no job visual já existente. O teste e a suite completa precisam passar no novo SHA antes de homologação. Nenhum acesso a produção.

### Sincronização de foco — CI 47601974122

[Job 145932011249](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47601974122/job/145932011249) passou unitários, mas 64/65 integrações: mensagem do 2º relato visível antes do efeito passivo que devolve foco ao textarea (document.activeElement ainda body). Os arquivos do teste e componente no HEAD F2 2cb89c1 e F5 3a4eb3a são idênticos. Aguardar a mesma condição de foco por waitFor já utilizado no arquivo, no input e no CTA; nenhuma alteração em implementação, conteúdo, timeout, fluxo ou asserção. Prova exige novo CI e visual; avisar F1 antes de homologar.

### Teste visual determinístico — CI 47602249064 / 145935782941

O gate anterior (incluindo /blog 390 original) passou 38/39. O novo teste de fontes atrasadas falhou apenas em 390px, de forma determinística nas três tentativas: título estável, mas masthead variou 28,046875px. Artefato real 15968495645, SHA256 6cd7289f8024d622a8e453612b35913880668ffa793ce551a0447f67935d998a, trace retry1: screencast 6739ms mostra lead em cinco linhas no fallback Linux do runner; 6930ms mostra quatro com Figtree. A reserva mínima de cinco linhas para o lead até 412px preserva os cards subsequentes sem alterar texto, fonte, clipping, snapshot, teste ou limite. Novo SHA precisa passar os 39 testes, inclusive mesma asserção de geometria.
