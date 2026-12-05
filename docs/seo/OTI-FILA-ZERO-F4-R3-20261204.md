# OTI Fila Zero — R3 F4 — SEO residual, autoridade regional e qualidade editorial

Código OTI-FILA-ZERO-F4-R3-20261204 · PR #655 (draft) · retomada de `fa6ae7c7871fb02988768820818dba58257501b3`.

## Evidência anterior e reconciliação

- [CI R2 — build 145500553181](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47465111113/job/145500553181): 409 páginas SSR auditadas; 405 aprovadas (99,02%); 168 recuperadas desde a matriz inicial de 237. Dez ocorrências em quatro LPs. Verify registrou 36/36.
- Main inspecionada; avanço observado posterior à base na camada de social proof, sem alteração do universo curado ou dos artigos. Integradora #658 já contém R2; os componentes regionais compartilhados em evolução pela integradora não foram reeditados aqui.
- Estoque estático: 180 + 58 - 49 sobrepostos = 189 slugs únicos; 105 aprovados pela política editorial, 84 noindex. Há 108 aprovados no conjunto incluindo três programáticos. R3 não muda slugs, publicação ou política de indexabilidade.

## LPs: solução compatível e limite de congelamento

LP6/LP7 registravam tipos legados no slot institucional. Nas rotas vivas, `FrozenHomeArchiveSchema` registra a entidade LocalBusiness do construtor institucional existente com precedência de página. O teste verifica o slot SSR sem inventar breadcrumb, endereço ou nova entidade. Nenhum arquivo sob `src/frozen-home/` foi editado. Redução esperada: quatro ocorrências de tipos inválidos; os números finais são os do CI deste HEAD, não estimativa.

| Rota | Pendência da R2 | Ação R3 |
| --- | --- | --- |
| LP4 | BreadcrumbList ausente | patch não aplicado |
| LP5 | BreadcrumbList ausente; introdução duplicada | patch não aplicado |
| LP6 | dois tipos inválidos; BreadcrumbList ausente | integração do slot canônico; breadcrumb em patch |
| LP7 | dois tipos inválidos; BreadcrumbList ausente; introdução duplicada | integração do slot canônico; demais em patch |

A navegação de versões históricas é uma lista de versões irmãs, não um caminho hierárquico. Indexabilidade não justifica emitir breadcrumb sem correspondência visível. A repetição literal no HTML também não se resolve com metadados, ocultação ou exceção de auditoria. `docs/seo/recovery/lps-metadados-e-introducoes-requer-autorizacao.patch` é proposta reversível, **não aplicada**. Requer autorização explícita antes de alterar snapshots, revisão visual em desktop/mobile, regressão dos funis, conferência do manifesto de congelamento e validação SSR. Não foi executado `git apply --check` nesta sessão. #509 permanece aberta.

## Onda editorial: seis recuperações materiais, sem promoção

Intenção informacional específica por URL, sem duplicar a intenção comercial da página de serviço. IDs de responsabilidade abaixo são identificadores propostos de intenção, não registros de publicação; o registry de ondas monitora somente artigos efetivamente aprovados. O responsável editorial permanece o institucional já utilizado pelo portal; não há testemunho ou execução de laboratório inventada.

| Slug existente | Limite editorial (owner proposto) | Não duplicar |
| --- | --- | --- |
| como-configurar-cron-jobs-linux | linux-cron-agendamento — agendar, testar e observar | guias de backup e systemd |
| como-configurar-rede-linux-netplan | linux-netplan-configuracao — rede em sistemas que adotam Netplan | firewall, SSH e serviço de redes |
| como-usar-systemd-linux | linux-systemd-servicos — estados e logs de unidades | monitoramento e gestão de pacotes |
| como-monitorar-servidor-linux | linux-monitoramento-operacional — observar sinais e falhas | systemd e serviços comerciais |
| como-instalar-postgresql-linux | linux-postgresql-operacao — instalação, papéis e recuperação | backup genérico e serviços comerciais |
| como-usar-docker-linux-guia-completo | linux-docker-operacao — persistência, rede e configuração | gestão de pacotes, PostgreSQL e firewall |

Cada guia agora tem título e descrição específicos, texto próprio, exemplos conservadores, critérios de validação, limites, três links contextuais e três perguntas com respostas visíveis. Consulta técnica primária documentada em `config/editorial-primary-repository-sources.json` (16 arquivos oficiais, com URL, blob SHA e data real de consulta). Exemplos de operação não foram executados em hosts. A revisão documental não substitui teste de ambiente, capa com proveniência, revisão de densidade/similaridade, ligações de entrada e aprovação editorial. **Os seis continuam noindex**; 0 novas promoções, 84 estáticos noindex no total. Datas originais preservadas.

## Autoridade regional e prevenção

- Curitiba e áreas atendidas: remover alegações quantitativas e generalizações sem evidência, esclarecer modalidade própria/condicionada e parceiros fora da cobertura própria, orientar diagnóstico concreto. São José dos Pinhais: orientação localizada sem alegar instalações ou disponibilidade presumida. Sem mudar NAP, preço ou slugs.
- Gate de promoção existente: checar revisão factual concluída, data e referências existentes com URL HTTPS e afirmação sustentada; conhecimento estável exige justificativa explícita. Arquivos GitHub de documentação oficial exigem registro exato da consulta, não liberação genérica do domínio.
- A similaridade de um artigo novo com legado deixou de ser tratada como dívida herdada. Só pares totalmente registrados na baseline podem ter esse tratamento. Não se alteraram limiares, mínimo de links ou baseline.
- Testes focais do slot e da evidência editorial adicionados. CI do novo HEAD é a fonte da matriz e do resultado final; não há atestado antecipado de aprovação. Sem acesso a dados GSC, o estado permanece desconhecido.

## Issues e handoff F1

- #509: R2 comprovou 405/409; R3 resolve o tipo legado sem modificar snapshots e documenta a autorização residual. Não fechar.
- #516: entidade legada LP6/7 tratada na rota viva, emissor e slot canônicos reaproveitados. Confirmar em CI.
- #97: cron, Netplan e monitoramento recuperados; PostgreSQL, systemd e Docker complementam a infraestrutura. Bash, Apache/Nginx, LAMP e demais guias ainda exigem consulta e revisão. 
- #32, #49, #397, #429: preservado o pipeline e trabalho anterior; progresso factual em seis guias, sem declarar encerramento de backlog. 
- #409: revisão da linguagem regional e das modalidades; sem novas localidades artificiais.
- #518: efeitos do monitor e distinção GSC indisponível preservados; nenhuma consulta ou alteração externa.

Próxima onda: selecionar guias de Windows 11/recuperação/segurança/backup com documentação verificável, resolver proveniência das capas e ligações de entrada, medir qualidade com gate real antes de aprovação controlada. Resolver as LPs apenas após autorização do contrato de congelamento. F1 deve incorporar este delta somente após revisar resultados da PR, sem repetir build global desnecessariamente. Nenhuma publicação, merge na main ou solicitação de indexação.
