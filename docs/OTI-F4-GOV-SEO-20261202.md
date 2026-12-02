# F4 — Governança, SEO, E-E-A-T e saneamento editorial (02/12/2026)

Código operacional: `OTI-EXEC-PARALELO-F4-GOV-SEO-20261202`  
Base auditada: `main@b245980b92866ab8c8e716ee7667f9d2f80e6ec2` (não representa deploy público).  
Branch isolada: `feat/f4-gov-seo-saneamento`. Não altera rotas, workflows, CI ou dependências.

## Classificação das cinco PRs

| PR | HEAD na triagem | Classificação | Evidência e ação definida |
| --- | --- | --- | --- |
| [#447](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/447) | `896381c64465` | **NECESSITA CORREÇÃO** | Modifica somente `src/pages/Index.tsx` (fora da F4). O novo CTA usa `data-cta-location` e `to="/atendimento"`, mas seu diff não contém `data-wa-funnel="required"` nem `data-wa-message`; encaminhar à F2, validar abertura contextual com E2E. Não integrar aqui. |
| [#456](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/456) | `d5dc033d7e87` | **INTEGRÁVEL, CONDICIONADA A GATES** | Dois arquivos documentais, sem runtime; conteúdo de `AGENTS.md` e curadoria de ferramentas absorvidos nesta branch. CI original no HEAD antigo falhou; exigir novos gates na branch F4 antes de integrar ou encerrar a PR original como substituída. |
| [#460](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/460) | `a57a38a530ae` | **NECESSITA CORREÇÃO** | Draft com `.agents/skills/` e roteamento transversal, fora da custódia documental exclusiva; separar escopo e confirmar referências/licenças antes da inclusão. Sem merge bruto, sem instalações. |
| [#451](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/451) | `f355736e81ff` | **INTEGRÁVEL, CONDICIONADA A GATES** | Apenas `docs/GITHUB_QUEUE_SAFETY.md`; protocolo absorvido nesta branch. HEAD já conciliado com `main@b245980b92866ab8c8e716ee7667f9d2f80e6ec2`; CI `46814963800` ainda estava em andamento na consulta. Não declarar homologação antecipada. |
| [#429](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/429) | `48e7b1742d03` | **NECESSITA CORREÇÃO** | Draft com 18 arquivos e alteração em `.github/workflows/ci.yml`, E2E, componentes e dados editoriais. Correção de rerun de CI já indicada para PR #480 na própria descrição. Separar textos e documentação úteis de alterações proibidas; atualizar a base e validar. Não fazer merge bruto. |

**Fechamentos:** nenhuma das cinco PRs foi demonstrada integralmente obsoleta ou substituída na `main` no momento desta inspeção. Não fechar preventivamente; reclassificar #456/#451 como **SUBSTITUÍDA** somente após confirmar merge da F4 com SHA em `main` e ausência de conteúdo exclusivo. Não deduzir merge de simples redução de contagem.

## Similaridade local — diagnóstico e tratamento

- O histórico em `docs/relatorio-microrodada-local-1-2.md` identificou que as primeiras 120 palavras do `<main>` das páginas serviço × cidade eram dominadas pelo mesmo cabeçalho/template. Isso gerou **28 pares** históricos acima de 0,400; a revisão editorial específica reduziu o maior score histórico para **0,100** sem modificar o threshold. **Esses números são históricos, não medição nova de 02/12.**
- Gates atuais inspecionados: `scripts/check-intro-similarity.mjs` (0,400); `scripts/check-local-doorway.mjs` (Jaccard 0,45; sem localidade 0,82; introduções família 0,40; bairro×cidade 0,40); `scripts/check-cross-cluster-similarity.mjs` (aviso 0,50; bloqueio 0,62); `scripts/check-programmatic-similarity.mjs` (aviso 0,70; bloqueio 0,80). Nenhum limite foi alterado.
- **Causa de futuros alertas não comprovada** sem relatório do run afetado. Antes de modificar texto, identificar par `a × b`, score, fragmento renderizado, mesma base/deploy, normalização e distinção de intenção; diferenciar falha de render SSR de duplicação editorial verdadeira.
- Correção aceita: introdução e corpo específicos por serviço/local, sinais e perguntas reais daquele atendimento, title/H1/description próprios, FAQ visível e JSON-LD correspondente, URLs existentes. Não trocar apenas topônimo, inserir conteúdo fictício, desativar gate, elevar limite ou promover noindex sem evidência.

## SEO estruturado, metadados e confiança — inspeção estática

- `src/pages/OfertaSuporteCuritiba.tsx` foi **lido sem alteração**: possui `PageSEO`, H1, H2, `FAQPage` via `useJsonLdSlot` e cinco CTAs (hero, remoto, presencial, cobertura, final) com `data-cta-location`, `data-wa-funnel="required"` e `data-wa-message` no código-fonte observado.
- `src/pages/Index.tsx`: `PageSEO` e `JsonLdSchema`. `src/pages/BlogPost.tsx`: `title`, `meta description`, `twitter`, H1 e `BreadcrumbList`, `Article` e `WebPage` via slots, sujeitos a política editorial.
- `public/robots.txt` e `public/sitemap.xml` da `main` apontam ao domínio canônico e sitemaps curados. O robots declara ser gerado por `scripts/generate-robots.mjs`. **Não editar arquivos gerados manualmente.**
- `config/commercial-policy.mjs` é a origem dos valores. `scripts/report-trust-claims-panel.mjs` escreve `src/data/trustClaimsAudit.json` e tem modo `--check` fail-closed. Sem rodar o script, não afirmar 100% de paridade de claims.
- Esta leitura é **estática**. Não comprova que o HTML do deployment contenha scripts JSON-LD corretos, canonical/robots coerentes, H1 único ou FAQ visível em todas as páginas.

## Gates exigidos (não omitir)

1. `npm run report:afirmacoes` e `npm run check:afirmacoes`; conferir diff gerado em `src/data/trustClaimsAudit.json` e a política canônica. A F4 não deve gravar `src/data/` fora de escopo; encaminhar divergência à frente proprietária.
2. `npm run verify` e `npm run build` na mesma árvore/HEAD; falhas devem impedir integração.
3. `npm run deploy:check`, `npm run validate:jsonld:require`, `npm run check:local-doorway`, `npm run check:local-intro-similarity`, `npm run check:programmatic-similarity` e `npm run check:cross-cluster`, observando nomes e artefatos existentes em `package.json`.
4. Conferir HTML SSR real nas rotas `/`, `/oferta-suporte-curitiba`, um guia aprovado, uma cidade e um bairro: canonical absoluto, index/noindex, title/description, H1, breadcrumb/FAQPage em paridade com elementos visíveis, schema sem claims não comprovados e sitemap correspondente.
5. Revalidar HEAD da branch, SHA da `main`, exigências de revisão e checks antes de qualquer merge; publicação externa é outra etapa.

**Execução nesta inspeção:** não foi possível executar `npm run report:afirmacoes` ou `npm run deploy:check` porque não havia checkout instalável do repositório no ambiente; a conexão GitHub ofereceu leitura/escrita de arquivos e consulta de runs, não shell remoto do projeto. Não confundir esse impedimento com aprovação ou falha dos comandos. O domínio público também não pôde ser inspecionado por esta sessão.

## Responsabilidades cruzadas e rollback

- F1: `src/routes/os/`, lógica SSR e hidratação. F2: componentes de conversão e landing de Curitiba. F3: `.github/workflows/`, dependências e Playwright/CI. F4: documentação, auditoria SEO e semântica fora das rotas funcionais.
- Preservar CTA contextual: origem/UTMs, dados já confirmados, resumo e revisão antes do WhatsApp; fallback sem JS documentado; não expor PII.
- Rollback focal da F4: reverter somente o commit documental consolidado. Não reverter de forma cruzada as outras frentes ou desfazer correções técnicas já integradas.


## Homologação CI e reconciliação — 02/12/2026

- Base atual na consulta: `f21e6031e121e59578e92dd328be1ecddc66402e`. #451 integrada com blob idêntico; remover redundância do delta da F4 pela conciliação da base. #456 tem documento idêntico e agora a regra de roteamento explícita no AGENTS; manter aberta até comprovação na main.
- [CI do HEAD anterior d1c90c9](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46815918391): build, verify 36/36 e deploy:check 38/38 passaram; metadados, H1, canonical, SEO, sitemap, robots, interlinking e indexação aprovados no ambiente de teste. Auditoria inicial sem erros e 75 avisos. E-E-A-T: 103 páginas aprovadas; inventário gerado com 270 afirmações, 476 URLs mapeadas (404 curadas). O gate check:trust-claims passou; não sobrescrever o inventário em src/data nesta frente.
- Schema.org: 1.317 nós dos tipos LocalBusiness/Service/FAQPage/BreadcrumbList em 404 páginas curadas; snapshots SSR: 404 HTMLs e 2.848 blocos JSON-LD, zero erros. Paridade: 486 HTMLs, 2.225 perguntas em 427 FAQPage, 110 ofertas, 486 LocalBusiness. Gate cross-cluster: 206 páginas, máximo 0,069.
- Bloqueio transversal: [Lighthouse job](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46815918391/job/143237898497) reprovou exclusivamente no budget identificado de LCP mobile Home (mediana 4922 ms, limite 3500 ms). A diff F4 não contém runtime nem CI; causa exata não isolada, encaminhar evidência à frente responsável. Não modificar thresholds nem repetir CI aprovado manualmente. E2E ainda em andamento na consulta.
- Evidências acima pertencem ao HEAD anterior, não ao commit desta conciliação nem ao domínio público. Aguardar validação do novo HEAD e não publicar antes de homologação integral.


## Fechamento da #500 e inspeção Search Console — 02/12/2026

- PR #500 integrada em `6179163dcd985630091bda70d25db041cc18df84`; CI [46817210065](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46817210065) com unit, build, E2E, Lighthouse e segurança aprovados. #456 encerrada por substituição comprovada, branch original preservada; #451 já integrada.
- Propriedade GSC URL-prefix verificada: `https://otecnicodeinformatica.com.br/`. Consulta via API Google Search Console: 10 sitemaps processados, sem erros/avisos; os dois índices reportam 403 URLs. Google leu sitemap-main.xml em 27/11/2026 (69 URLs); sitemap.xml em 25/11/2026 (403).
- XML público verificado no navegador em 02/12: 404 URLs distintas em oito filhos (main 70, serviços 98, regiões 6, bairros 94, problemas 16, equipamentos 5, soluções 6, editorial 109). A landing `/oferta-suporte-curitiba` consta do sitemap-main.xml; tem index/follow e canonical self no DOM publicado. A última leitura do Google ainda não a inclui. Não editar sitemap gerado manualmente.
- Inspeção Google em nove URLs: Home, cidade Curitiba, Batel e artigo HD/SSD retornaram PASS/Submitted and indexed; landing oferta Curitiba, dois rascunhos (invasão de rede e Linux netplan), /admin e /status-os retornaram URL desconhecida. Preservar exclusão de rascunhos/admin/OS; todos os quatro não constam dos XML. No Batel, a última captura Google reporta avisos não bloqueantes de Image Metadata (creator/copyrightNotice); conferir licença/fonte antes de qualquer correção runtime, não inventar dados.
- A amostra anterior de produção confirma 34 blocos JSON-LD parseados, cinco H1/canonical/description e robots coerentes nas rotas públicas. Não confundir HTML hidratado com SSR bruto nem sitemap submetido com todas as páginas indexadas. Não há prova do SHA de deployment.
- Próxima ação GSC: solicitar preferência de rastreamento da landing pela interface de inspeção ou ressubmeter o sitemap.xml após autenticação autorizada. Nenhum novo envio foi executado nesta consulta: conector de escrita sem assinatura/credencial ativa; a interface Google exige login. Google decide indexação; não usar API Indexing para páginas comerciais comuns, nem IndexNow como se fosse Google.

## Extração documental conservadora — 02/12/2026

- #460: copia somente o documento de curadoria `docs/agent-tools-selection-2026-11-21.md` do HEAD `a57a38a530aeb3bf6de3067c3b102e87a8489092` (blob `f0db7be2cb9bead8c27292e1fdc5956b9d6a2831`). Trata-se de registro histórico, não aprovação de ferramentas, licenças ou execução; nenhuma fonte externa foi revalidada nesta extração. A skill transversal e o roteamento permanecem na PR original para revisão de escopo.
- #429: preserva somente o rascunho `docs/editorial/guia-usb-c-carrega-mas-nao-da-video.md` do HEAD `48e7b1742d0364533c6cdd69b8a62fdd58966672` (blob `604a70e80e9bbf85d38d664ed23f24b5c939c271`). Sem nova URL, indexação, publicação, registro editorial ou alegação de teste físico. Os cinco guias já aprovados ainda têm revisão de novembro exclusiva da PR original; 17 arquivos mistos permanecem intocados.
- Não encerrar #429/#460, porque os seus demais deltas não estão incorporados. #447 permanece sob F2. Nenhuma alteração em código de aplicação, CI, dependências, thresholds ou dados. Rollback restrito aos três documentos desta PR.


## Reenvio confirmado no Google Search Console — 02/12/2026

- Com autorização do usuário e propriedade URL-prefix verificada como siteOwner, o sitemap de índice `https://otecnicodeinformatica.com.br/sitemap.xml` foi reenviado via API às 02:57:21 BRT, lido às 02:57:23 BRT; sem pendência, erros ou avisos. A consulta subsequente ainda reporta 403 URLs submetidas no índice (agregação do Google), não a quantidade de URLs indexadas.
- O filho comercial `https://otecnicodeinformatica.com.br/sitemap-main.xml` foi submetido às 02:57:39 BRT e lido às 02:57:43 BRT; sem pendência, erros ou avisos, com 70 URLs submetidas (antes 69). O inventário XML público continua sendo 404 URLs distintas; não confundir contagem de sitemap com cobertura de indexação.
- Nova inspeção por URL da landing `/oferta-suporte-curitiba`: **Detectada, mas não indexada no momento** (verdict NEUTRAL). Google associa a URL aos sitemaps sitemap-index.xml, sitemap-main.xml e sitemap.xml. Evolução frente à inspeção anterior (URL desconhecida); não há confirmação de rastreamento ou indexação. [Inspeção](https://search.google.com/search-console/inspect?resource_id=https://otecnicodeinformatica.com.br/&id=6oDnbCx0ZsMsB0scxLZ_Ew&utm_medium=link&utm_source=api).
- Nenhum pedido de indexação individual foi realizado: a API de inspeção apenas consulta e a submissão de sitemaps é mecanismo de descoberta, não garantia de inclusão. Acompanhar o relatório de indexação, sem repetir envios ou promover rascunhos/admin/OS ao sitemap.
- CI do HEAD documental anterior [46819596250](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46819596250) concluída com sucesso; jobs Lighthouse/E2E não executados pela política vigente de diff exclusivamente documental. Preservar as mudanças concorrentes da main `ec9689bc06df166ecbec19cee4d463eb403e065f` integralmente; nova validação exigida para o HEAD reconciliado. Nenhuma alteração F4 em aplicação, CI, dependências, configuração ou limiares.

## 02/12/2026 — OTI-EXEC-SIMULTANEO-F4-GOV-SEO-20261202

**Base de validação local:** `ec9689bc06df166ecbec19cee4d463eb403e065f`; branch
`feat/f4-gov-seo-saneamento` atualizada sem força a partir de
`72edad118e92b47187e4dddc2bc92491aa14eef2` (merge #505). Conteúdo runtime da
base é idêntico ao da #505 (somente três documentos integrados). A PR #505 foi
validada pelo [CI 46821215659](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46821215659),
com unit/build, segurança e gates locais aprovados; E2E e Lighthouse dispensados
pela regra documental vigente. Não herdar aprovação para novo HEAD com delta de script.

### Evidência local real (base ec9689b)

| Comando | Resultado |
| --- | --- |
| `npm run check:brand-isolation` | Exit 0: 2013 arquivos, nenhum identificador herdado. |
| `npm run report:afirmacoes` | Exit 0: 270 afirmações, 476 URLs mapeadas, 404 curadas. Inventário local gerado, não comitado pela F4. |
| `npm run build` | Exit 0, build Nitro/Vite com avisos não bloqueantes. |
| `npm run deploy:check` | Exit 0: 38/38, zero falhas; snapshots SSR. |
| `npm run check:programmatic-similarity` | Exit 0: 100 páginas locais indexáveis, 4950 pares, máximo 0,427. |
| `node scripts/with-ssr-server.mjs npm run check:local-intro-similarity` | Exit 0: 69 rotas, 2346 pares, máximo 0,120; limite 0,400. Execução sem servidor corretamente falhou; repetição apenas local com o harness existente. |
| `npm run check:cross-cluster` | Exit 0: 206 páginas, máximo 0,069, sem duplicidade acima do limite. |

A #496 já resolveu o falso verde de cobertura e os gates reais aprovaram
([run 46815935555, job 143237568547](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46815935555/job/143237568547)).
O resultado local confirma: não há falha ativa de similaridade que justifique
reescrever páginas. Preservados Jaccard 5-gramas, limites programáticos
0,70/0,80/0,90, cruzado 0,50/0,62 e introdução 0,400; nenhum limiar alterado.

### SEO estruturado e divergência de espelho

- SSR real: 404 páginas curadas, 2848 blocos JSON-LD válidos, 1317 nós auditados
  dos tipos LocalBusiness/Service/FAQPage/BreadcrumbList; 486 HTMLs com paridade,
  2225 perguntas em 427 FAQPage, 110 ofertas, 103 páginas aprovadas em E-E-A-T.
- Cinco snapshots examinados: Home, oferta Curitiba, cidade Curitiba, Batel e
  guia de HD/SSD. Todos com H1 único, um main, canonical próprio, index/follow,
  description e JSON-LD parseável (34 blocos).
- Campanha: 6 blocos JSON-LD, 1 H1, 7 H2, 5/5 FAQs correspondem literalmente
  ao texto renderizado. As duas condições de cobrança e a cobertura coincidem
  também com o espelho curado; as respostas de adicionais e de garantia têm
  redação diferente (não uma divergência comercial constatada). Não alterar
  componentes da F2; manter a fonte canônica derivada pelo commit
  [0eaf298](https://github.com/hrq16000/otecnicodeinformatica_2026/commit/0eaf2984af59a08f0f600b4dbed52af8245f53b2).
- Corrigido apenas title/description do espelho em
  `scripts/curated-routes-meta.mjs` para igualdade com o HTML SSR. FAQ derivado
  de `commercialConfig` mantido. Não inserir tipos não verificados ou claims
  fictícios, não modificar markup de aplicação. F2 pode posteriormente unificar
  a redação das duas respostas sem criar uma nova fonte de política.
- Smoke do domínio durante deploy:check: manifesto `ec9689b`, sete rotas HTTP
  200, oito filhos XML e robots/índice acessíveis. Não equivale ao deployment
  do novo commit nem comprova indexação individual. Search Console permanece
  conforme evidência anterior; nenhum novo envio redundante.
- Dependências instaladas somente no checkout transitório via lockfile; Bun
  1.4.2 em prefixo temporário. Arquivos gerados pelos comandos não integram o delta.

### Saneamento e classificação

| PR | Classificação | Ação e evidência |
| --- | --- | --- |
| #456 | SUBSTITUÍDA | Encerrada anteriormente após documento e regra AGENTS equivalentes na main (#500, `6179163`). |
| #451 | INTEGRÁVEL / INTEGRADA | Merge `f21e6031e121e59578e92dd328be1ecddc66402e`; protocolo preservado. |
| #460 | INTEGRÁVEL PARCIAL | Documento original incorporado pela #505; adaptar o método específico da marca em docs e roteamento AGENTS nesta branch. Proposta de skill transversal não deve ser ativada nem importar regras de outros projetos. Após integração comprovada do delta sanitizado, classificar como substituída e fechar preservando branch. |
| #429 | NECESSITA CORREÇÃO | Rascunho USB-C integrado documentalmente pela #505. Arquivos restantes incluem CI, testes, conteúdo e registros de aplicação; desmembrar e reconciliar em PR editorial dedicada, sem merge bruto e sem apagar. Nenhuma nova URL ou aprovação editorial. |
| #447 | NECESSITA CORREÇÃO | Home em src/pages/Index.tsx, pertencente à F2; #501 referencia o trabalho. Preservar original até comparação do delta aprovado, sem interferir em componentes. |
| #505 | INTEGRÁVEL / INTEGRADA | Merge `72edad118e92b47187e4dddc2bc92491aa14eef2`. Sitemaps submetidos e evidências documentadas. |

Demais PRs observadas abertas no início: #499/#502/#476 (F1, OS/SSR),
#501/#493/#489/#484 (F2, funil), #504 (F3, otimização E2E),
#497/#503 (monitores com workflow, requerem F3; não integrar na F4) e #506
(recuperação de páginas de erro, execução dedicada). Classificação conservadora:
necessitam validação/reconciliação pela frente proprietária; nenhum fechamento
por idade. Nenhuma modificação de CI, aplicação, dependências, thresholds ou
sitemaps gerados nesta micro-rodada.

### Checagens auxiliares e limite de homologação

- Auditoria `npm run audit:seo` após correção dos metadados: exit 0, 74 avisos não bloqueantes.
- O comando auxiliar legado `npm run check:seo:curated` (não integra pipelines oficiais) retornou exit 1 com 570 diagnósticos em 199 rotas sobre snapshots SSR. Causas comprovadas de incompatibilidade: procura links apenas no antigo `data-static-shell`/noscript, inexistente no SSR moderno (199 diagnósticos), e rejeita a entidade LocalBusiness institucional compartilhada no domínio raiz (179 diagnósticos). Há ainda slots, grafos JSON-LD, breadcrumbs e possível duplicidade H1/introdução a classificar; não presumir todos falsos positivos. `scripts/check-curated-meta.mjs`, também não registrado como comando oficial, depende do antigo index.html inexistente. Não desativar, flexibilizar ou mascarar esses diagnósticos; abrir micro-rodada específica para adaptar o validador ao SSR e confirmar os achados restantes. O resultado 38/38 refere-se exclusivamente ao pipeline oficial executado na base informada.

## Continuidade — 02/12/2026, 13h BRT (desmembramento documental)

- A main observada em `20c04d447dab944d7aab6cbe8b2887392547554e` já contém #499 (OS), #507 (pipeline), #510 e #513 (motion). Nenhuma delas modifica os quatro documentos desta entrega. A #508 (`ff7cbc81bc2a00da2464de93b254c52c7b9df491`) continua aberta: [CI 46825578122](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46825578122) aprovou unidade, build, E2E funcional/visual, segurança e gates locais SSR (runs 46825578138, 46825578192 e 46825578166); revisão Codex sem achados. O [job Lighthouse](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46825578122/job/143270326723) reprovou o budget **mobile /oferta-suporte-curitiba: mediana LCP 4634 ms > 3500 ms**. Não há evidência causal de regressão pelas duas linhas do script de espelho. Mesmo sintoma em #497 e #503; encaminhar F2/F3. Nenhum rerun ou mudança de limiar.
- Dividir o delta: esta micro-PR é exclusivamente documental (AGENTS e três Markdown), com a política de CI documental **já existente**, unidade/build/verify/deploy:check e segurança obrigatórios; não afirmar que Lighthouse passou no novo HEAD se dispensado. A alteração de title/description no script `scripts/curated-routes-meta.mjs` permanece na #508, não entregue aqui, e continua dependente do gate completo. Não encerrar #508 nem integrar o script por meio da PR documental.
- #460: a proposta transversal original não será instalada; somente a curadoria específica OTI e sua regra subordinada aos contratos locais são absorvidas. Fechar como substituída somente após verificar ambos os documentos na main. #429 permanece aberta com delta editorial a desmembrar; #447 permanece sob F2; #511 segue com F2 (pop-up/revisão contextual). #451 integrada e #456 já encerrada com evidência.
- Produção consultada antes desta intervenção: manifesto `b214b89`, build 02/12/2026T06:47:22.273Z; a main está à frente. Não deduzir publicação da #513 ou desta PR. Sem submissão redundante ao GSC, sem promover rascunhos/OS/admin a index.
- Rollback: reverter apenas o commit documental. Não modificar aplicação, CI, dependências, snapshots, gates ou arquivos gerados.
- **Smoke posterior na mesma rodada:** manifesto público HTTP 200 atualizado a `20c04d4` (buildTime 2026-12-02T16:32:05.313Z), correspondente à main observada. Home e campanha HTTP 200, robots index/follow, canonical próprio, H1 único; 7 e 6 JSON-LD respectivamente, todos parseáveis. Rota inexistente HTTP 404, noindex/nofollow, sem canonical, H1 único e zero JSON-LD (contrato #506 confirmado no HTML SSR). `robots.txt` e os dois sitemaps HTTP 200; índice com 8 filhos, comercial 70 locs, campanha presente. Primeira sondagem via urllib recebeu 403/respostas não parseáveis em parte das rotas; repetição normal via curl obteve os códigos acima. Isso é smoke técnico, não validação semântica integral nem indexação pelo Google.

### Vocabulário Schema.org — novo achado semântico

- Smoke SSR de `20c04d4`: Home e campanha emitem `@type: ["LocalBusiness", "ProfessionalService", "ComputerRepairService"]`. Os blocos parseiam, mas o [Schema.org v30.1](https://schema.org/docs/full.html) não lista ComputerRepairService nem TechnicalService, e [ProfessionalService](https://schema.org/ProfessionalService) está depreciado. Isso não invalida a sintaxe JSON, mas impede afirmar conformidade integral do vocabulário.
- Origem confirmada: `src/lib/siteConfig.ts:88` (blob 1a5cf4e...), consumida por `src/lib/localBusinessJsonLd.ts` (blob df7733a8...). O verificador estrutural atual valida propriedades dos tipos reconhecidos, sem assegurar que todas as entradas do array @type sejam válidas no vocabulário oficial. Rastreado na [issue #516](https://github.com/hrq16000/otecnicodeinformatica_2026/issues/516): usar LocalBusiness e Service/serviceType com dados reais, preservar IDs e paridade visível; implementação do runtime depende da frente proprietária. Não criar endereço, avaliações ou tipo fictício. Nenhum arquivo de aplicação ou CI foi modificado.
- #476 encerrada por substituição pela #499, com evidência de blobs e testes preservados no [comentário de fechamento](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/476#issuecomment-7352118018). #503 reconciliada em `b1fd885d` pela frente paralela; o apêndice de status de ambas as PRs deve ser preservado no merge. [Issue #383](https://github.com/hrq16000/otecnicodeinformatica_2026/issues/383#issuecomment-7352184629) recebeu evidência atual de LCP da #508.
