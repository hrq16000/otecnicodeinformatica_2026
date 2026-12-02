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
