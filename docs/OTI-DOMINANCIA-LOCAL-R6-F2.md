# OTI-DOMINANCIA-LOCAL-R6-F2 — aquisição orgânica e homologação

Mandato #409 · candidata #721 · inspeção 08/12/2026 BRT. Base da investigação: `8f70eb668c14da3b260d492b9c3787e34165618e`. Sem publicação, pedidos de indexação, novas URLs, alterações da Home/LPs ou modificação do gate de performance.

## 1. LCP residual — evidência, não conjectura de correção

[CI 48131170071](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48131170071), [job 147709640001](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48131170071/job/147709640001): 78 relatórios passam budgets globais. Gate relativo desktop / falha: mediana 1044 ms > 1035 ms (baseline 683 ms), diferença 9 ms (0,87% do limite). Score downstream não homologa a candidata. Artefatos lighthouse-summary 16202500335 e lighthouse-reports 16201986485, JSON desktop da rota /:

| Amostra | LCP simulado | TTFB audit | FCP | TBT | Fases LCP observadas (TTFB / atraso / carga / render), ms |
| --- | ---: | ---: | ---: | ---: | --- |
| 18:35:44 UTC | 1044 | 181 | 474 | 236 | 208 / 29 / 35 / 385 |
| 18:35:59 UTC | 1140 | 23 | 388 | 0 | 26 / 41 / 61 / 177 |
| 18:36:12 UTC | 997 | 19 | 389 | 0 | 22 / 16 / 40 / 231 |

O elemento LCP é a imagem da cena da Home, descobrível no documento inicial, eager e fetchpriority high, nas três amostras. Primeira execução tem long tasks (132 ms index JS, entre outras) e TTFB/TBT elevados; a segunda, apesar de TBT zero, é a maior LCP simulada. As fases observadas não são uma soma do LCP simulado. Isso mostra variabilidade de execução e não comprova causalidade de código ou falha de descoberta da imagem. A comparação base→head de #721 não tem delta nos arquivos da Home nem na metodologia. Não há trace bruto no artefato; não atribuir a causa exclusivamente a cache, CPU ou hidratação. Comparativamente, #724 CI 48133744682 (outro SHA/execução) obteve 936, 919 e 812 ms desktop / (mediana 919), com TBT 34/0/0 ms. Não é teste A/B controlado. Revalidar o SHA conciliado com o CI e gate originais; não selecionar amostras, não mudar baseline, limites ou metodologia. Uma execução verde isolada não demonstra melhoria sustentada.

## 2. Matriz de intenção e comparação equivalente

Base pública do benchmark em docs/OTI-BENCHMARK-COMPETITIVO-20261208.md: TCG Link (https://www.tcglink.com.br/servicos-de-informatica-em-curitiba/), A52 (https://tecnicoinformaticacuritiba.tec.br/), A72 (https://a72.tec.br/), observação textual de 08/12; ofertas anunciadas, não teste de qualidade nem amostra SERP. Prioridade de descoberta (D), CTR (T) e conversão (C) é qualitativa; não há ranking/CTR/impressões privados publicados nem promessa de posição.

| Intenção / URL principal existente | Comparável público | Lacuna e vantagem concreta (candidata) | Prioridade |
| --- | --- | --- | --- |
| Técnico de informática Curitiba — /tecnico-informatica-curitiba | TCG visita residencial/PJ; A52 domiciliar | Hub de cidade para modalidade, sintoma e agenda, não repetir catálogo; #724 controla a experiência de entrada | D/T/C P0; validar após integração |
| Assistência técnica em domicílio — /atendimento-domicilio | TCG e A52 visita; A72 domicílio | Distinguir visita, acesso remoto, coleta, escopo e localização antes de agendar; #724 controla entrada | C/T P0; validar após integração |
| Manutenção de computadores — /servicos/conserto-pc/curitiba e /servicos/conserto-pc/sao-jose-dos-pinhais; pai /servicos/manutencao-de-computador | TCG hardware/software; A52 manutenção e formatação | Title por intenção; em Curitiba triagem sem energia/sem vídeo/lentidão; SJP mantém investigação técnica própria, sem repetir hub | D/T/C P0 |
| Conserto de notebooks — /servicos/conserto-notebook/{cidade} | TCG hardware, A52 manutenção; A72 upgrades | Perguntas sobre LED, carga, imagem externa e líquido; orientar preservação de dados e logística; SJP diagnóstico e escolha de modalidade | D/T/C P0 |
| Instalação e manutenção de impressoras — /conserto-impressora-curitiba | A72 impressoras; TCG suporte | Separar falha de um computador vs rede inteira; marcas sem reivindicar credenciamento; link contextual local de Wi-Fi | T/C P0 |
| Técnico de internet e Wi-Fi — /servicos/redes-wifi/{cidade}, pai /servicos/redes-e-wifi | TCG cabeamento; A52 redes; A72 Wi-Fi | SJP passa a usar mesma fonte de title/H1/description/blocos/FAQ e links; Curitiba preserva distinção remoto/medição física. Separar provedor vs cobertura do imóvel, não vender mesh por padrão | D/T/C P0 |
| Montagem de PC gamer — /servicos/montagem-de-pc/{cidade}, diagnóstico /servicos/pc-gamer/{cidade} | A52 montagem; A72 gamer e upgrades | Montagem nova vs sintoma/melhoria de PC existente. Link local recíproco em SJP; em Curitiba sintoma deriva a rota curada de desligamento | D/T/C P1 |
| Suporte empresarial — /servicos/suporte-tecnico-empresarial/{cidade}, recorrência /servicos/suporte-empresas/{cidade} | TCG PJ; A72 manutenção/backup | Chamado por impacto vs planejamento/continuidade: title, H1, descrição, seção de inventário, escopo sem SLA/mensalidade presumidos; interlinks recíprocos, prevenção | T/C P0 |
| São José dos Pinhais/RMC — /tecnico-informatica-sao-jose-pinhais, /areas-atendidas e serviços locais curados | A52 Curitiba/região; TCG/A72 cobertura anunciada | Descrição estática de cobertura corrigida para agenda/modalidade e própria/parceiro; âncoras de município na malha, não filiais fictícias. Outras cidades mantêm política curada | D/C P0 |

As cidades nos caminhos serviço × cidade são `curitiba` e `sao-jose-dos-pinhais`. Parent global é responsável pela oferta técnica geral (#717); não replicar esse conteúdo. As rotas municipais só devem existir enquanto resolvem intenção e logística próprias. A análise R4 já verificou 69/69 rotas serviço × cidade alcançáveis e 94/94 âncoras alcançáveis; não equivale à prova de crawl/index atual. O risco de canibalização PJ é mitigado editorialmente, não declarado resolvido sem observação das consultas reais. Para Wi-Fi SJP, a fonte de verdade também alimenta prerender e o template legado sem trocar origem comercial. O espelho estático usa os interlinks autorais curados e a hierarquia local em vez da rotação genérica de páginas de outras cidades. Sem alteração de política de indexação, sitemap, slugs, endereço, promessa comercial ou criação de landing.

## 3. Aceite e sequência de integração

- #724 (head observado 9cd3de39ec56a155d7a9d0a77b8104aae37049d5) estava aberta/6 workflows verdes na inspeção; ainda não é parte da main observada (c882629c8354d781381865a58a75ffec83f6fcda). Não integrar, cherry-pick ou editar #724 por esta missão. Após merge confirmado, conciliar #721 com a main atual, preservar a revisão de Curitiba/SJP/domicílio e malha de links. Revisar hunks compartilhados e arquivos de teste. Outros trabalhos #713, #717, #720 continuam sob responsáveis respectivos.
- Verificar a matriz em SSR e DOM hidratado (HTTP 200, canonical self, robots index, title/H1/description, breadcrumbs com destino real, Service/FAQPage JSON-LD coerentes, sitemap-servicos.xml ou main/regioes, link contextual e ausência de regressão nas origens).
- Rodar CI completo, quality, segurança, auditoria SSR, perf-servicos e score gate no SHA conciliado. Usar os gates originais. Conferir cobertura dos caminhos de entrada e do funil contextual no E2E existente; nenhuma submissão de índice antes de release comprovada.
- Após publicação comprovada, comparar 28 dias anteriores/seguintes (consulta × página × dispositivo, posição e CTR condicionado à posição, impressões não marca e contatos qualificados). GSC/analytics dependem de acesso já autorizado; não publicar exportações privadas. Oportunidade de descoberta não significa baixa CTR; validar hipótese e priorizar página com impressão real e vantagem de intenção. Handoff F1: manifesto R4 continua válido para caminhos e regras; somente após release validar todos e solicitar recrawl seletivo dos modificados. Sem garantia de ranking.

### Validação pré-commit

Em snapshot de leitura dos arquivos do SHA-base mais os deltas R6, Node executou os módulos estáticos reais com VITE_SITE_DOMAIN=otecnicodeinformatica.com.br: 14/14 rotas estratégicas com metadata/H1/FAQ, canonical definido pela policy, breadcrumb de parent, interlinks autorais curados e Service JSON-LD em paridade; 69/69 rotas locais com pelo menos três links curados. Isso não substitui build, E2E, CI nem validação da release.
A checagem adicional replicou a normalização e Jaccard de 5-gramas do teste existente de SJP (sem topônimos): nenhuma colisão de title/description Curitiba × SJP e máximo 0,025 entre os pares SJP × Curitiba / SJP × SJP, abaixo de 0,45. Mantidos os links pai/cidade. Os títulos e snippets PJ de SJP usam contexto de faturamento, expedição e janelas de manutenção, sem depender somente do topônimo.

### Descoberta no HTML estático

A inspeção do grafo específico de links e breadcrumbs gerados (não do DOM vivo) mostrou 58/69 rotas locais alcançáveis na base, a partir dos hubs Home, Curitiba, SJP, Serviços e Áreas. Substituir a rotação apenas por links autorais cortaria esse alcance. A correção inclui links para serviços curados nos seis hubs municipais e links dos hubs em Áreas atendidas, preservando saídas anteriores dos hubs. Resultado final: 69/69 rotas locais alcançáveis partindo somente de Áreas atendidas e Técnico Curitiba; nenhum dos 58 destinos previamente alcançáveis perdido. O grafo completo desses mesmos seeds cresceu de 113 para 123 nós; não representa estado de indexação nem DOM renderizado. Links e breadcrumb estáticos da Home comparados antes/depois: idênticos. Teste de regressão explícito cobre a descoberta local.
