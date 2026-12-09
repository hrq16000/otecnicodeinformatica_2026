# OTI-DOMINANCIA-LOCAL-R7-F2 — aquisição por intenção
Mandato #409. 08/12/2026 BRT. R6 encerrada: #721 HEAD 7bb28cbc783fef28baca229133e139026e158e6a, sete workflows verdes, handoff [F1](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/721#issuecomment-7537194136). Não editar a PR homologada; a candidata R7 nasce da main c882629c8354d781381865a58a75ffec83f6fcda e deve ser conciliada após integrações. Preservar o contrato 69/69 serviço × cidade, sem repetir auditoria. Zero novas URLs.

## Sinais disponíveis, não dados atuais
Fonte histórica versionada: src/data/gscSnapshot.json, propriedade sc-domain:otecnicodeinformatica.com.br, 11/08–08/09/2026, snapshot 11/09. Total 1.388 impressões, 4 cliques, CTR 0,288%, posição 32,12. Advanced GSC só expôs outra propriedade; GSC Wizard recusou por assinatura. Não atribuir resultados atuais nem inferir volume de demanda ou causa de CTR. O histórico mais recente de 28/09 em docs/missao-descoberta-google-ia.md (1.907 impressões e 8 cliques) é agregado, não substitui consulta × página.

| URL | Impressões | Cliques | Posição | Sinal de consulta |
| --- | ---: | ---: | ---: | --- |
| /conserto-impressora-curitiba | 65 | 0 | 88,7 | conserto de impressora (15), assistência técnica para impressoras (8), reparo de impressora (7) |
| /servicos/suporte-tecnico-empresarial | 30 | 0 | 78,3 | suporte técnico empresarial curitiba (8), suporte técnico para empresas curitiba (6) |
| /problemas/computador-desliga-sozinho | 29 | 0 | 30,5 | computador desligando sozinho (6), pc desligando sozinho (4) |
| /servicos/manutencao-de-notebook | 21 | 0 | 75 | assistência técnica notebook curitiba (5), conserto de notebook curitiba (4) |
| /servicos/suporte-tecnico-empresarial/curitiba | 10 | 0 | 80,9 | manutenção computador empresa curitiba rápido (2) |
| /problemas/impressora-nao-imprime | 5 | 0 | 67,2 | impressora não quer imprimir (3) |
| /problemas/wifi-instavel | 2 | 0 | 4,5 | internet lenta (1), queda de internet (1) |

Posições distantes pedem relevância e descoberta antes de atribuir problema a snippet. Wi-Fi é amostra insuficiente para conclusão sobre CTR. Sobreposição histórica de consultas PJ e notebook entre pai/local não prova canibalização atual; R6 já separou intenções, observar após release. Não mexer nas páginas sob #717/#721/#724/#713.

## Extensão da matriz R6: intenção × concorrência
Fontes públicas consultadas em 08/12: TCG https://www.tcglink.com.br/servicos-de-informatica-em-curitiba/ ; A52 https://tecnicoinformaticacuritiba.tec.br/ ; A72 https://a72.tec.br/ . Comparação de escopo publicado, não ranking SERP, desempenho ou qualidade efetiva. Quando não há equivalência explícita na página consultada, registrar como não observada, não ausência em todo o portal.

| Intenção e URL existente | TCG | A52 | A72 | Oportunidade / responsável |
| --- | --- | --- | --- | --- |
| Técnico em Curitiba, visita em casa /tecnico-informatica-curitiba e /atendimento-domicilio | rede e suporte PF/PJ | visita e software/hardware | visita e manutenção | Distinguir visita, remoto, coleta; contexto e orçamento aprovado; #724/#721, P0 |
| PC desliga sozinho, durante uso /problemas/computador-desliga-sozinho | manutenção geral | preventiva e peças | manutenção e desempenho | R7: separar corte de energia e reinício; resposta condicional; P0 |
| Notebook, conserto a domicílio /servicos/manutencao-de-notebook | hardware/software | formatação, preventiva | manutenção, formatação | Diagnóstico, quando requer bancada; title e snippet com intenção de reparo; #717/#721, P0 |
| Instalar/consertar impressora /conserto-impressora-curitiba e /problemas/impressora-nao-imprime | compartilhamento em rede | instalação | USB, Wi-Fi e rede | R7: quatro respostas por teste interno, fila, rede e modalidade; pai já R6; P0 |
| Internet lenta ou queda /problemas/wifi-instavel e /servicos/redes-e-wifi | Mesh, cabeamento, roteador | configuração de rede | lentidão e roteador | R7: teste comparativo antes de trocar plano; P0 |
| PC gamer em casa /servicos/montagem-de-pc e /servicos/pc-gamer | upgrades, não montagem gamer explícita | montagem gamer | montagem e seleção de componentes | Diferenciar construção, falha e validação pós-serviço; R6/#717, P1 |
| Chamado empresarial /servicos/suporte-tecnico-empresarial e /empresa-de-ti-curitiba | infraestrutura, compartilhamento | assistência empresa | pequenos negócios | Impacto operacional, inventário, avulso vs recorrente; R6/#717, P0 |
| Emergência /atendimento-domicilio e /precos-e-politicas | rapidez anunciada, janela não observada | flexibilidade, janela não observada | agilidade, janela não observada | Explicar urgência técnica vs horário/agenda, sem garantir 24h nem SLA; encaminhar F3/F1, P0 |
| SJP/RMC /tecnico-informatica-sao-jose-pinhais e /areas-atendidas | SJP e municípios explícitos | Curitiba e região | Curitiba/RMC para internet | Diferenciar cobertura, deslocamento e disponibilidade real; R6/#724, P0 |

Não criar novas landings nem replicar texto de concorrente. Titles/snippets das rotas comerciais mais promissoras permanecem com proprietários; nenhuma edição de title/meta nesta PR. Para futuros testes de snippet, usar consultas reais e posição comparável, não promessa de ganho.

## Três melhorias implementadas e verificáveis
1. Desligamento: reescrita da resposta principal com hipótese não determinística, distinção corte/reinício; referência Dell.
2. Wi-Fi: resposta principal separa aparelho, rede e provedor com comparação segura; referência Microsoft existente.
3. Impressora: 4 perguntas objetivas (o que/como/por que/onde) no componente conversacional existente, sem novo CTA, com 2 fontes Microsoft específicas.
Seis pares pergunta/resposta espelhados em FAQ estático e fonte runtime, mais teste focal de paridade e elegibilidade curada. Fontes: https://support.microsoft.com/pt-br/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows ; https://support.microsoft.com/pt-br/windows/hardware/printer/troubleshooting-offline-printer-problems-in-windows ; https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows ; https://www.dell.com/support/kbdoc/pt-br/000132224/o-computador-reinicia-ou-desliga-de-forma-intermitente-trava-para-de-responder-ou-ocorre-um-erro .
Limite: FAQ base antiga de impressora contém afirmação excessiva sobre IP fixo; fonte clusterProblemas.ts pertence à #717. Encaminhar ao proprietário para alinhar com novo critério, não modificar nesta frente. Preservar todos os CTAs, rotas, canonicals, política e malha #721. Nenhuma nova dependência ou alteração de workflow.

## Conciliação de rastreamento #725
Leitura dos shards versionados na main: 14/14 destinos listados em #725 constam uma vez nos shards consultados (main, regioes, servicos, bairros, problemas); 5/14 também estão no manifesto R4 (#721): Curitiba, SJP, domicílio, Água Verde e impressora Curitiba. União lógica de manifestos = 75 + 14 - 5 = 84 URLs; adicionar três sintomas R7 (todos em sitemap-problemas.xml) resulta em 87 candidatas distintas, não modificar os sitemaps.
P0 após release: hubs Curitiba/SJP/domicílio, impressora Curitiba (sinal histórico), suporte empresarial, manutenção notebook; P1: redes, montagem, PC gamer, preventiva, backup, sintomas R7, Água Verde; Home (#725) somente validação de release, campanha nacional subordinada à #713. 69 rotas regionais permanecem preservadas; não solicitar tudo em massa. Só reprocessar URLs alteradas e indexáveis depois de SHA público comprovado, HTTP 200, H1 SSR sem JS, canonical self, robots, JSON-LD, sitemap servido, links e gates pós-deploy. Nenhuma submissão efetuada.

## Descoberta e medição
O robots.txt versionado libera busca tradicional e OAI-SearchBot, mantendo rotas privadas bloqueadas; GPTBot é categoria distinta de treinamento. Não alterar política. llms.txt é gerado e complementar, não requisito; investigar horários do gerador hardcoded com proprietário comercial antes de qualquer ajuste. Google recomenda SEO de base e conteúdo único útil, sem schema especial para IA: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide . Respostas curtas e verificáveis, sem claims fabricados. Comparar 28 dias consolidados pré/pós release, por consulta × página e dispositivo; cliques, impressões não marca, CTR condicionado à posição, contatos qualificados (não confundir clique WhatsApp com pedido). Registrar presença/citação em conjunto fixo de perguntas, sem inferir garantia. Sem acesso GSC atual, não afirmar ganhos. Métrica interna R7: 4 novas perguntas e 2 respostas revistas; 6 pares espelhados, 3 páginas já curadas, zero URLs criadas. CI, build, E2E, HTML SSR real e validação combinada ainda pendentes.
