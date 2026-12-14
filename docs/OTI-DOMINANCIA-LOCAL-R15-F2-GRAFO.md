# R15-F2 — grafo e aquisição
Base e3ffa30f; #409/#728/#518. #734 integrada no HEAD original d9e3c1e (6/6); delta metadata R15 preservado em candidata independente. Inventário 204/15/189 e 49 pares lexicais preservado.
## Relações verificadas
- Equipamento → sintoma → serviço: clusterEquipamentos.ts, clusterProblemas.ts, problemaPagesData.ts e owners dedicados. Notebook e desktop descreviam ausência de imagem sem link ao owner /problemas/computador-nao-da-imagem. Dois links distintos adicionados ao bloco existente; manter falha de energia separada. Teste de unicidade/destino curado. SSR React a homologar; espelho cluster-equipamentos-static.mjs não possui campo relacionados; sem novo renderer.
- Marca → modelo: brandsData.ts e MarcaPage.tsx; /marcas/apple noindex. triageConfig.ts já coleta marca/modelo e hipótese de modalidade, não duplicar enum. Marca não prova especialidade ou disponibilidade de peças; revisar afirmações legadas com F4.
- Sintoma → hipótese → modalidade: triageConfig.ts, diagnosticoCatalog.ts, clusterProblemas.ts; hipótese não diagnóstico, F3 decide com confirmação.
- Entidades definicionais → problemas, ferramentas, decisões, artigos, serviços, cidades: entidades.ts (10 nós), atlasInformatica.ts, atlasPontes.ts, atlasPonteServicos.ts, diagnosticoChecklists.ts, ferramentasTecnicas.ts. Cidade/bairro: geography.ts, localIndexPolicy.json, #731; identidade não implica operação, parceiro ou presença física. Não criar grafo runtime concorrente.
## Matriz A descoberta, B compreensão, C comparação, D contratação
| Consulta | Estágio e owner/candidato existente | Continuidade e lacuna |
| --- | --- | --- |
| Meu computador não liga | A/B /problemas/notebook-nao-liga se notebook; desktop /equipamentos/desktop | confirmar tipo, energia e vídeo; visita/coleta sob triagem |
| Notebook liga sem imagem | A/B /problemas/computador-nao-da-imagem | C tela/POST; D /servicos/manutencao-de-notebook; ponte implementada |
| Computador lento | A/B /problemas/computador-lento | C /ferramentas/checklist-computador-lento; D /servicos/upgrade-ssd-ram se indicado; metadata unificada |
| Técnico perto de mim | D hub municipal após confirmação | sem GPS/loja fictícia |
| Conserto notebook Curitiba | D /servicos/conserto-notebook/curitiba | B /equipamentos/notebook; visita/coleta condicionadas |
| Assistência SJP | D /tecnico-informatica-sao-jose-pinhais | confirmar município e modalidade |
| Conserto PC gamer | D /servicos/pc-gamer | C estabilidade/fonte/temperatura; não montagem automática |
| Reparo placa de vídeo | D /servicos/conserto-placa candidato condicionado a escopo GPU | B /problemas/computador-nao-da-imagem; prova operacional pendente |
| Assistência MacBook | D /servicos/manutencao-de-notebook candidato condicionado à capacidade | /marcas/apple noindex; validar modelo/peça/bancada |
| Recuperação dados | D /servicos/recuperacao-de-dados | B /problemas/arquivos-apagados; risco da mídia, preservar #717 |
| Suporte empresarial | D /empresa-de-ti-curitiba | chamado /servicos/suporte-tecnico-empresarial/curitiba; separar recorrência de incidente |
| Domicílio | D /atendimento-domicilio | visita conforme agenda; coleta/bancada quando indicada |
## Benchmark focal 10/12/2026 (sem ranking)
A72 https://a72.tec.br/reparo-notebook-curitiba/ e https://a72.tec.br/assistencia-tecnica-para-notebook-dell-em-curitiba/ destacam notebook/modelo/domicílio; OTI diferencia por sintoma e compatibilidade, não replica páginas por marca. A52 https://tecnicoinformaticacuritiba.tec.br/ destaca visita e montagem gamer; distinguir reparo sob carga de montagem. TCG https://www.tcglink.com.br/servicos-de-informatica-em-curitiba/ e https://www.tcglink.com.br/manutencao-computadores/ articulam serviços/rede/sintomas; OTI deve ligar decisões diagnósticas a owners curados. Sem volume ou conversão comprovados.
## #518 / GBP
GSC OTI indisponível; não repetir tentativa paga nem usar propriedade 0web. Após acesso autorizado: consulta×página, cliques/impressões/CTR/posição/dispositivo, 28 dias comparáveis após publicação comprovada; verificar canonical Google e estados descoberta/rastreamento/indexação separadamente. Similaridade lexical não autoriza alterar canonical. Matriz GBP R14 preservada; confirmar horários reais, operação e agenda, não declarar loja/24h/29 municípios ativos. Nenhuma alteração externa.
