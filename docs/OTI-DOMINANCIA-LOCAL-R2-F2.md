# OTI-DOMINANCIA-LOCAL-R2-F2 — grafo e malha comercial

Mandato #409, PR #721, base da rodada `d013492b528e48e241c8ed5ff60473939c19d996`.
Medida em 08/12/2026 no build SSR da candidata, não no ambiente de produção.
Reutiliza os inventários, benchmark TCG Link / A52 / A72 e matriz consulta/URL
de [R1](OTI-DOMINANCIA-LOCAL-R1-F2.md); não presume posições atuais no Google.

## Grafo dirigido reproduzível

Depois do build e dos gates locais SSR, executar:

```sh
python3 scripts/report-local-commercial-graph.py dist > /tmp/oti-local-commercial-graph.json
```

O JSON contém nós classificados, arestas dirigidas, ocorrências por aresta,
status HTTP do snapshot, atributos públicos dos CTAs, distâncias BFS a partir
da Home, origem dos links aos dois destinos PJ e destinos sem prioridade.
Somente links de `<main>` entram na contagem (inclusive breadcrumbs); nenhum
link de cabeçalho ou rodapé é usado para mascarar órfãos editoriais. Não é um
relatório de indexação Google, crawl externo ou quantidade de atendimentos.
`@triagem` representa entrada no funil, nunca conversão ou contratação
confirmada. Links informacionais não são contabilizados como conversões.

O grafo final tem 228 nós: 3 entidade/cobertura/PJ, 6 municípios, 94 bairros,
100 serviços (69 serviço×cidade), 16 problemas, 3 modalidades, 5 orientações
e 1 entrada abstrata na triagem. São 4.950 arestas dirigidas no escopo.

Exemplos de percursos observados, sem criação de URLs:

| Etapa | Destino e conexão observada |
| --- | --- |
| Entidade | `/` → `/areas-atendidas` ou diretamente para os hubs de Curitiba/SJP |
| Município | `/tecnico-informatica-curitiba` → `/servicos/redes-wifi/curitiba`; SJP → `/servicos/redes-wifi/sao-jose-dos-pinhais` |
| Serviço | serviço local → pai `/servicos/redes-e-wifi`, `/problemas/wifi-instavel` (Curitiba), serviços relacionados indexáveis, hub municipal |
| Problema | `/problemas/wifi-instavel` → serviço de redes ou entrada na triagem |
| Modalidade | Home/cobertura/hub → `/atendimento-domicilio` ou `/atendimento-remoto` (consulta de modalidade); `/coleta-e-entrega` para logística aplicável |
| Contratação | serviço/problema/modalidade → `@triagem` → respostas, confirmação e revisão pelo motor existente. Não é uma decisão automática de modalidade/cobertura. |

As etapas não são uma árvore obrigatória: o visitante pode voltar ao hub,
consultar um problema, comparar modalidades ou iniciar a triagem na própria
página. O JSON expõe as arestas reais; não inventa links problema→modalidade
quando a escolha depende da triagem.

### Anomalias e delta medido

| Indicador (mesmo recorte 69 páginas) | R1 | R2 |
| --- | ---: | ---: |
| Ocorrências de links para serviços de dois segmentos | 20.590 | 1.137 |
| Ocorrências repetidas no mesmo par origem/destino | 2.155 | 47 |
| Destinos fora das 69 combinações prioritárias | 207 | 0 |
| Ocorrências para tais destinos | 14.842 | 0 |
| Rotas serviço×cidade alcançáveis a partir da Home | 69/69 | 69/69 |
| Bairros âncora alcançáveis no corpo comercial | 93/94 | 94/94 |
| Páginas serviço×cidade com entrada contextual | template e exceção legada distintos | 69/69 |

A grade exaustiva de `ServiceCityLinks` oferecia todo o produto cartesiano,
incluindo rotas canonicalizadas/noindex e repetição de links nos blocos.
Agora navega pelo mesmo serviço em outro município aprovado ou por outro
serviço na mesma cidade, respeitando `resolveLocal` (index, sitemap,
canonical self), com retorno ao município, cobertura e catálogo. As 47
repetições residuais são links entre blocos editoriais/breadcrumbs e a
navegação relacionada, não a antiga tabela duplicada. A redução não é
supressão de rota, redirect, alteração de sitemap ou promessa de atendimento.

A distribuição BFS passa de 14 rotas a 2 cliques e 55 a 3 para 14 a 2, 43 a 3
e 12 a 4. As 12 a 4 estão em Araucária, Campo Largo, Pinhais e Colombo:
remoto, suporte home office/PJ, backup PJ, preventiva PJ, TV/celular.
Não há órfão nesse recorte; o clique extra substitui atalho cartesiano sem
contexto por caminho regional legítimo. Próxima oportunidade, sob F1/F3:
priorizar localmente apenas os serviços desses hubs com intenção demonstrada;
não acrescentar matriz universal nem inflar a Home.

A única exceção de template, `/servicos/redes-wifi/sao-jose-dos-pinhais`,
usava `ServicoBairroTemplate` e oferecia quatro combinações de serviço×bairro
noindex (Afonso Pena, Cruzeiro, Aristocrata, Costeira). O ramo **exclusivamente
de serviço×cidade indexável** reutiliza a malha/entrada contextual; o H1,
conteúdo, FAQ, URL e política permanecem. Os bairros continuam acessíveis
pelos hubs próprios. Não se muda o template dos bairros nem se inventa
visita confirmada.

Tingui (âncora do lote 9, já indexável) constava de `CURITIBA_BAIRROS`,
mas não recebia link no corpo do grafo R1. A região Norte de
`/areas-atendidas` agora utiliza a entrada existente. Não alteramos a Home,
o diretório compartilhado ou o hub Curitiba concorrente.

## Sobreposição PJ Curitiba — não confundir unicidade e intenção

| Evidência | suporte-tecnico-empresarial/curitiba | suporte-empresas/curitiba |
| --- | --- | --- |
| H1 | Suporte técnico empresarial em Curitiba | Suporte de TI para empresas em Curitiba |
| Title | Suporte Técnico Empresarial em Curitiba — Chamado e Visita (separador pipe no HTML) | Suporte de TI para Empresas em Curitiba — Atendimento técnico (separador pipe no HTML) |
| Oferta principal | Canal de chamados, rotina de intervenções, remoto/visita, avulso/recorrente | Incidente/impacto operacional, caixa/estações/rede, priorização, remoto/visita |
| Elementos compartilhados | Empresas, estações, rede, impressora, arquivos, impacto, remoto, visita, agenda, escopo | Mesmos elementos; também prevenção/escopo de projetos |
| Pai de catálogo | /servicos/suporte-tecnico-empresarial | O mesmo |
| Links recebidos R1 no grafo (origens/ocorrências) | 68/89 | 67/86 |
| Links recebidos R2 no grafo | 21/22 | 19/19 |
| HTTP / H1 / canonical / robots | 200, H1 próprio, self, index/follow | 200, H1 próprio, self, index/follow |
| Sitemap | sitemap-servicos.xml | sitemap-servicos.xml |
| Jaccard (gate doorway) | 0,145, sem localidade 0,134 (par) | idem |

São ângulos editoriais reais, mas sobrepostos no objetivo comercial e no
mesmo serviço-pai; o gate de similaridade lexical não exclui canibalização
de consultas. O snapshot GSC de 24/08/2026 tem somente quatro bairros,
nenhuma das duas URLs; não existe evidência contemporânea de consultas,
impressões ou alternância de URL no GitHub. Por isso **não se afirma ausência
de canibalização nem se decide desindexar/redirecionar**. A #717 deve decidir
diferenciação legítima (rotina/chamado versus restabelecimento por impacto)
ou consolidação comprovada com dados, antes de qualquer mudança de catálogo.
Não introduzir promessa de SLA, assistência imediata, contrato mensal
padronizado ou cobertura além das condições operacionais.

R2 corrige a sugestão pública de serviço: o alias `suporte-empresas` passa a
usar o serviço-pai aprovado `suporte-tecnico-empresarial`, mantendo a rota
distinta, público empresarial, origem e município sugerido. Atendimento
remoto leva intenção remota, não um serviço inventado ou visita confirmada.

## CTAs e concorrentes

Os 6 links de Curitiba e 5 de SJP continuam navegação de descoberta,
sem criar lead nem iniciar triagem. A navegação para catálogo, cobertura,
problemas e modalidades continua informacional. Os CTAs de serviço×cidade e
impressora (incluindo 4 CTAs R1) preservam a posição e o contexto: usa-se
`portalCta`, rota pública, ID de serviço canônico quando existe, cidade/UF
como sugestão, mensagem e canal de entrada. `PortalEntryLink` utiliza o
mesmo contrato `data-wa-editorial-ready` + `wa-funnel:open` da F3, sem
motor novo. O fallback SSR é a rota neutra existente
`/funil-indisponivel`; sem JS, o visitante pode escolher contato oficial,
sem abertura automática ou alegação de revisão. Esse fallback genérico não
transporta respostas ou contexto dinâmico; a jornada hidratada preserva
contexto e UTMs no funil existente. Nenhuma mensagem real ou lead gerado.
A telemetria do clique fica com o handler canônico, sem tracking duplicado.

O benchmark R1 mostrou TCG Link forte em infraestrutura e suporte gerenciado;
A52/A72 com oferta de suporte local, reparos e instalação. A malha corrigida
melhora decisão prática: necessidade/problema → serviço e território reais
→ modalidade sujeita a avaliação; títulos, conteúdos específicos (por exemplo
diagnóstico Wi-Fi SJP, compatibilidade de montagem, canal PJ) e critérios
reais de contratação permanecem. Não copiar textos nem simular posição
orgânica ou cobertura dos concorrentes. Sem consultas live de GSC/Bing,
Maps/Ads ou alteração de entidade externa nesta rodada exclusivamente GitHub.

## Conciliação F1/F3 e dependências

Referência de F3: #724 `1cee345a2db0294e6988b379f93649129b27f4a5`.
A conciliação anterior R1 + F3 via `git merge-tree --write-tree` não tem
conflitos. Hunk a preservar em `src/components/cidade/CidadeLandingLayout.tsx`:

```tsx
{[...(data.servicosLocais ?? []), ...SERVICOS_CANONICOS].map((s) => (
  // o Link e a apresentação da F3
```

Em `src/pages/TecnicoInformaticaCuritiba.tsx`, preservar o array
`SERVICOS_PRIORITARIOS` com as seis rotas locais R1 além dos serviços
canônicos; manter `LocalPriorityJourney`, `LocalPriorityConditions` e
`LocalPriorityCta` do compositor F3. Em `src/lib/cidadesData.ts`, manter
`servicosLocais` de SJP (PC, notebook, montagem, redes, suporte empresarial).
A R2 não altera esses arquivos, o compositor, triagem, motor comercial,
identidade, preços, LPs congeladas ou baseline LCP. A F1 é responsável pelo
merge; sem resolução concorrente da Home. Verificação de merge-tree é
compatibilidade textual, não homologação do build combinado.

O LCP desktop R1 (1.130 ms vs 1.035 ms) permanece com F5. Actions da R1:
ci 48009226542 (lighthouse job 147283921539 — falha de baseline, demais
jobs funcionais/build/unit/typecheck verdes), Lighthouse 48009226575
falhou; gates locais 48009226552 verdes. Não alterar thresholds.

## Evidência focal

- Build SSR com domínio canônico, indexação habilitada e número oficial.
- `check-local-service-intent`: 69/69, 614 pares, Jaccard máximo 0,250;
  `check-local-neighborhood-intent`: 94/94; `check-local-index-policy`:
  84/84; `check-local-interlinking` e `check-local-doorway`: aprovados.
- Specs `local-commercial-entry-r1.spec.ts`, `local-commercial-graph-r2.spec.ts`:
  26 testes (Chromium desktop e mobile), GET sem redirect, canonical/robots,
  malha em todas as 69, 11 interlinks, CTA hidratado, navegação + teclado,
  UTMs de sessão, alias PJ, remoto, Tingui e fallback SSR oficial.
- A verificação SSR é sobre HTML recebido e comportamento hidratado nos casos
  exercitados, não prova renderização visual no-JS de todos os hubs.
  O problema Fizz frio/static body observado pela #724 continua com F1/F3;
  não interfere na preservação dos 11 links em HTML nem justifica alterar
  o runtime compartilhado.

- TypeScript (`tsc --noEmit`), `lint:motion` e `check:trust-claims`: aprovados.
