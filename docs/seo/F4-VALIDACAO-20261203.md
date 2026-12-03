# F4 — Revalidação de governança e SEO (03/12/2026)

Base exata auditada: `main@d51aac6378194acbb218182f9c77828c08f6f0eb` (merge #575).
Continuidade do [relatório F4](../OTI-F4-GOV-SEO-20261202.md).
Este registro é evidência complementar, não um novo roadmap ou autorização de publicação.

## Feito / evidências

- #500, #451, #496 e #503 já integradas: governança documental,
  saneamento de similaridade SSR e monitor HTTP diário. Não repetir esses patches.
- [CI da main, job build 143959661261](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47019969739/job/143959661261):
  build SUCCESS, verify **36/36** (testes executados no job unit separado),
  deploy:check **38/38**, ambos exit 0. Snapshot SSR JSON-LD: **404/404**
  rotas, zero falhas. Gates de canonical/âncoras, robots, schema, governança
  editorial, saúde de indexação e inventário de afirmações verdes.
  Security e Security recurring scan concluídos com sucesso no mesmo SHA.
- `report:afirmacoes` executado no CI: **270 afirmações, 476 URLs mapeadas,
  404 curadas**. `check:afirmacoes` e `check:trust-claims` passaram.
  Artefato versionado `src/data/trustClaimsAudit.json` (blob
  `50cd9046abdca7c27bfb444400af6dd181f6fba4`) registra 109 comprovadas,
  21 institucionais, 140 condicionais, 0 removidas e 0 pendentes.
  Não há razão para alterar classificações do ledger ou regenerar o inventário
  apenas para criar um diff. A divergência registrada em #524 não se reproduz
  neste HEAD; não constitui nova demonstração independente de cada claim.

## Curadoria e robots: teste focal executado em Node

Os 10 arquivos de geradores, dependências de caminhos e dados foram recuperados
do SHA acima e verificados individualmente por `git hash-object`.
Executou-se `node scripts/generate-sitemaps.mjs` e
`node scripts/generate-robots.mjs` em diretório temporário com três cenários
(dotenv ausente, variáveis explícitas, sem credenciais). A validação XML
analisou os oito filhos com parser e comparou URLs únicas, origem HTTPS,
ausência de query/fragmento, exclusões privadas e presença da campanha Curitiba.
A cópia focal não continha a base opcional de fingerprints de lastmod; não
é validação de datas, build completo ou resposta HTTP de produção.

| Filho | XML versionado antes do build | Gerador canônico |
| --- | ---: | ---: |
| main | 69 | 70 |
| serviços | 98 | 98 |
| regiões | 6 | 6 |
| bairros | 94 | 94 |
| problemas | 16 | 16 |
| equipamentos | 5 | 5 |
| soluções | 6 | 6 |
| editorial | 109 | 109 |
| **Total único** | **403** | **404** |

- Domínio oficial + flag true: 404 URLs distintas, todas na origem
  `https://otecnicodeinformatica.com.br`, sem query/fragmento, sem rotas
  administrativas/diagnóstico interno/OS/funil indisponível; a campanha
  `/oferta-suporte-curitiba` está na saída gerada.
- Domínio oficial + flag false: 0 URLs e robots Disallow: /, sem sitemap.
- Domínio ausente + flag true: 0 URLs e robots bloqueado.

O XML versionado ainda omite a campanha, mas o gerador já a inclui
(`scripts/lib/curated-urls.mjs`), confirmado em laboratório e no CI do build.
Não corrigir o XML manualmente nem mudar a política de indexação para resolver
essa diferença de artefatos. O CI verifica as saídas geradas. Não se presume
que o domínio público esteja servindo este HEAD nem que o Google já indexou
as 404 URLs.

## Em andamento / bloqueios de escopo

| Rastreio | Estado técnico e encaminhamento |
| --- | --- |
| #516 | Ainda reproduzível na fonte: `src/lib/siteConfig.ts` (blob `1a5cf4e0e5a9d692b8d64346e1132f303a9fa290`) declara LocalBusiness, ProfessionalService e ComputerRepairService; `src/lib/localBusinessJsonLd.ts` (blob `df7733a894435ed55837348b5b8dfcc7022f0876`) consome o array. Conforme o diagnóstico #516, remover os tipos não reconhecidos/depreciados na fonte única e verificar todos os consumidores, sem inventar endereço, avaliação ou claims. Ambos os arquivos ficam fora de `src/lib/seo/`. Não criar um helper sem consumidor para fingir correção. Gate schema verde não resolve automaticamente o defeito de vocabulário. |
| #509 / #523 | Extração de links SSR tem patch focal aberto; ainda há outras categorias de diagnóstico. São scripts, fora da fronteira atual; não substituir ou incorporar o patch em outra PR. |
| #518 / #497 | Monitor semanal e auditoria 10C dependem de scripts/workflows reservados, sem nova execução semanal comprovada neste registro. |
| #508 / #514 | Disputam AGENTS, relatório F4 e STATUS_EXECUCAO; conservar ambos os diffs até conciliação. |
| #586 | Motion F6 tem candidato integrado e CI próprios. Este documento é independente, não muda F0–F5, nem interfere no release. |

Canonical dos documentos HTML e paridade JSON-LD precisam continuar sendo
validados pelo SSR real. A função `absoluteUrl` da configuração canônica já
prefixa HTTPS e o domínio configurado; não há evidência nesta amostra que
justifique modificar essa função. É também externa à fronteira solicitada.
Não alterar headings, URLs, copy, dados de clientes, funis, componentes,
preços, workflows ou thresholds. Não alterar ledger sem evidência nova.

## Próxima validação e rollback

Branch `f4-seo`: somente este Markdown de evidência, em caminho exclusivo
para não sobrepor os arquivos reservados pelas PRs #508, #514 e #586.
A unidade, build e gates acima pertencem à main auditada; checks da nova PR
devem ser confirmados pelo SHA próprio antes do merge documental.
A homologação e publicação da Motion F6 continuam independentes.
Rollback: reverter apenas o commit documental. Nenhum deploy ou envio GSC
realizado nesta micro-rodada.
