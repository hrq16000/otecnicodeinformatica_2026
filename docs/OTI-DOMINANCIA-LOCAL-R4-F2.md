# OTI Dominância Local R4/F2 — descoberta comercial (#409)

PR #721, baseline R3 `3759cb8a8aa7c10f1f8b9027af95c7fe8cc696e1`. Reutiliza [R1](OTI-DOMINANCIA-LOCAL-R1-F2.md) e [R2](OTI-DOMINANCIA-LOCAL-R2-F2.md), sem reabrir a arquitetura aprovada. Escopo: metadados, clareza editorial e inventário de rastreamento. Durante a preparação a F1 conciliou a #721 com a main pós-#723 no SHA `5516f76e94031b48d9266e1e413b0f7c83343617`; a R4 parte desse SHA e preserva integralmente a conciliação. Não altera H1, URLs, canonicals, política de indexação, sitemap, malha, triagem, preço, LPs congeladas ou gates.

## Contrato de busca comercial (não é ranking)

A prioridade é uma hipótese por intenção e lacuna comprovada no código, **não** uma alegação de alto volume, baixa CTR ou posição atual. R3/GSC no run 48122183109 retornou indisponível; R1 identificou apenas snapshot antigo de quatro bairros. Não há export autenticado por consulta/URL para comparar impressões/cliques nesta execução exclusivamente GitHub. Nenhuma métrica privada é versionada. Reutilizamos o benchmark editorial TCG/A52/A72 da R1, sem copiar textos ou recriar páginas.

| Intenção | Dono comercial existente | Diagnóstico / decisão R4 |
| --- | --- | --- |
| Técnico de informática Curitiba | /tecnico-informatica-curitiba | Title e H1 já direcionam PC/notebook; meta SSR e estática divergiam. Uma descrição factual comum, com triagem, modalidade, orçamento e disponibilidade. |
| Técnico de informática São José dos Pinhais | /tecnico-informatica-sao-jose-pinhais | Title omitia "informática" apesar de H1/corpo e intenção locais. Title específico e meta com bairro, modalidade e serviços reais; H1 e proposta local distintos de Curitiba. |
| Assistência técnica domiciliar | /atendimento-domicilio | H1 já expressa modalidade. Title e descrição divergiam; explicitar visita e avaliação no endereço versus coleta/bancada, sem prometer solução no local. |
| Conserto de notebook | /servicos/conserto-notebook/curitiba; /servicos/conserto-notebook/sao-jose-dos-pinhais | Curitiba title restringia a duas modalidades, embora corpo preveja remoto. Title destaca diagnóstico e coleta sob consulta (logística local), sem repetir o title de Araucária. Snippet identifica falha, triagem e possíveis modalidades sem confirmar coleta. SJP já diferencia por diagnóstico (preservado). |
| Conserto de impressoras | /conserto-impressora-curitiba | Title/H1 e descrição já explícitos (marcas, papel, impressão, conexão, driver); quatro CTAs contextuais e link no hub. Não duplicar ou alterar promessa. |
| PC gamer | /servicos/montagem-de-pc/curitiba; /servicos/montagem-de-pc/sao-jose-dos-pinhais (montagem); /servicos/pc-gamer/curitiba; /servicos/pc-gamer/sao-jose-dos-pinhais (defeito/revisão) | Titles de montagem omitiam gamer/convencional. Explicitar lista de peças, compatibilidade e testes; não promover diagnóstico de máquina montada como montagem nova. H1 e conteúdo técnico mantidos, abertura Curitiba explicita jogos/trabalho. |
| Suporte empresarial | /empresa-de-ti-curitiba (descoberta); /servicos/suporte-tecnico-empresarial/curitiba (chamado/continuidade) | Title/H1, escopo, impacto e links existentes respondem à intenção. Sobreposição com /servicos/suporte-empresas/curitiba já identificada na R2; não alterar aliases do catálogo #717 sem dados reais de alternância. |
| Redes e Wi-Fi | /servicos/redes-wifi/curitiba; /servicos/redes-wifi/sao-jose-dos-pinhais | Curitiba afirmava visita sempre obrigatória e descartava ajustes remotos; título, descrição, intro, bloco e FAQ passam a distinguir configuração de medição física. SJP já faz essa distinção; manter sua contextualização própria. |

Meta description é um candidato a snippet, não o snippet garantido do Google. Os sete destinos têm titles de 47–68 e descrições de 140–160 caracteres (sem sufixo de marca do gerador). Não se altera a estrutura de H1 nem se adiciona repetição de palavras-chave. As fontes locais serviço×cidade em JSON são compartilhadas por SSR e prerender. Para os três hubs, espelhar exatamente os hunks de texto em `cidadesData.ts`, `TecnicoInformaticaCuritiba.tsx`, `AtendimentoDomicilio.tsx` e `curated-routes-meta.mjs` na integração F1/F3 (as linhas anteriores foram confirmadas iguais na #724).

### Priorizar por desempenho real quando houver acesso
1. Exportar privadamente query + landing + dispositivo para 28 dias completos comparáveis, filtro orgânico Brasil; separar marca, cidade, serviço, Maps e Ads.
2. Classificar por impressões significativas e CTR inferior ao padrão de posição/dispositivo do próprio portal, sem misturar impressões de URLs distintas; comparar alternância de URL por mesma consulta (especialmente PJ).
3. Priorizar P0 conforme a evidência, acompanhar cliques qualificados e entrada no funil, não confundir abertura WhatsApp com contratação. Após publicação, aguardar rastreamento e amostra comparável antes de atribuir melhoria ao delta.

## Manifesto de indexação e campanha nacional

[Manifesto da #721](seo/OTI-DOMINANCIA-LOCAL-R4-F2-INDEXACAO.json): 75 URLs efetivamente afetadas na candidata (69 serviço×cidade, dois hubs, cobertura, impressora, domicílio, Água Verde). Canonical self, HTTP esperado 200, index/follow e sitemap específico extraído do inventário versionado; prioridade de rastreamento operacional, não `<priority>` nem ranking. Validar cada rota na versão publicada antes de solicitar indexação. Os demais bairros não são artificialmente marcados como alterados; a malha não promove noindex/canonicalized.

A campanha nacional permanece exclusiva da #713 `76053e14a3492ae51dd9b05edb526759be1fdad1`: metadados canônicos compartilhados, sitemap-main.xml, visita local condicionada a operação própria ou parceiro/agenda/deslocamento, preço derivado de commercialConfig, fallback remoto quando compatível. CI 47987946973: build 147213831774 com 472/472 e verify/deploy-check=0; unit 147212876752: 5 testes de campanha; Firefox 147213831806 confirmou head sem JS. Não é homologação de produção: Lighthouse geral da #713 permanece reprovado. Não copiar o delta nacional nem solicitar indexação; preparar prioridade P0 somente após integração e versão publicada comprovadas.

## Performance recebida — não desenvolver em paralelo

Blob `f534c6e8f97eec13cb0482f38a84f4827c0921a5` de `src/routes/__root.tsx` é idêntico nas #723 `06e86901607ed76d9777eb4bcbfb960ae3dd98ee` (7/7 workflows) e #720 `b0fd1908a3385aaa910d37634b45310cd1e4d243` (F1). A F1 já incorporou o delta e os demais arquivos homologados da #723 no HEAD `5516f76e94031b48d9266e1e413b0f7c83343617`, com o mesmo blob root. A R4 não replica nem modifica nenhuma correção da F5; mantém a exclusão cinematic para Água Verde e toda a integração F1. O SHA integrado da #720 não está integralmente verde; a aprovação da #723 não substitui CI da composição #721.

## Validação e release

R3: 472/472, 36/36 verify e 39/39 deploy:check; 69/69, 94/94 e 84/84, antidoorway e interlinking aprovados. CI R3 48122183010 teve somente Lighthouse reprovado (Água Verde), E2E funcional e visual aprovados. R4 deve validar seu próprio SHA com os gates existentes, incluindo SEO curado, build, metadados, similaridade, interlinks e Lighthouse. Nenhuma solicitação de indexação nesta fase. F1 é responsável pela integração e verificação da versão; #409 permanece aberta para descoberta e mensuração orgânica.
