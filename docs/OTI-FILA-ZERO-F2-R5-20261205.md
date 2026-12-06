# OTI FILA ZERO — F2 R5 — correção final da triagem, persistência e conversão

Código: OTI-FILA-ZERO-F2-R5-20261205 · PR #659 (draft)
Branch `fix/fila-zero-f2-conversion`, pai exato R4 `bfd768ab80770665ede0d89d249657471dd4db95`.
Sem merge/main, publicação, operação real, mensagens reais ou alteração de regras comerciais.

## Evidência da regressão e causa concreta

CI R4 [47472542432 / job 145524302191](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47472542432/job/145524302191): 1.293 testes unitários/scripts verdes; 5/40 integrações falharam. SSR [47472542442](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47472542442) aprovado. O stack das cinco falhas aponta para `persistClickEvent` em `funnelAnalytics.ts:479`, chamado antes do envio. O mock R4 oferecia `insert().abortSignal()`, porém seu retorno não era thenable, portanto `insert().then()` da telemetria disparava TypeError. O cliente Supabase real implementa os dois métodos. Não é evidência de falha do INSERT em produção.

A correção utiliza o builder **real** do SDK já instalado, com URL exclusivamente sintética, autenticação sem persistência/refresh e transporte local injetado; apenas POST para click_events/funnel_submissions simulado, sem backend. Nenhum mock de sucesso substitui a lógica de produção: a resposta HTTP 201 permite o recibo, 409 não confirma registro; assertivas verificam o ID, payload, sinal de cancelamento, ausência de RETURNING/SELECT e o estado exibido. Não se alterou a telemetria, limite de espera, proteção de concorrência ou preço para deixar os testes verdes.

| Cenário originalmente reprovado | Resultado |
| --- | --- |
| PC funcionando, instalação de programa, remoto | Aprovado; modalidade, sintoma, revisão e 1 INSERT |
| TV não liga, coleta, aceites | Aprovado; termos, 10 checkboxes, faixa, preço existente e 1 INSERT |
| Triagem incompleta | Aprovado; zero INSERT de lead e zero WhatsApp |
| Categoria Outro | Aprovado; preservada e sem INSERT antecipado |
| Preset de TV após escolha PF | Aprovado; equipamento preservado, zero INSERT/WhatsApp |
| Regressão adicional do recibo | 409 não confirmado; 201 confirmado, retry usa o mesmo UUID; nova chamada deduplicada |

## Handoff F2 → F5 — contrato final

Consultado o [relatório final F5 R4](https://github.com/hrq16000/otecnicodeinformatica_2026/blob/7a1cddfa6b991457090142574f72da3a72fac2f3/docs/OTI-FILA-ZERO-F5-R4-20261205.md) e o consumidor `createSeoOrder` no mesmo SHA. A conversão copia city/neighborhood_slug do lead. Antes, esses campos vinham da rota de aquisição, mesmo que o cliente revisasse outra localidade. Agora o funil envia a localidade da revisão; somente catálogo existente/validação determinística preenche city/neighborhood_slug em snake_case canônico. Origem e serviço da página continuam em origin_route/route_family/service_slug, e atribuição/UTMs ficam intactas. Bairro isolado, localidade externa/não reconhecida ou ausente não é promovido a localização estruturada: o texto autorizado permanece no dossiê. Nenhuma nova coleta, geolocalização, inferência de endereço/cobertura ou chamada externa.

| Campo | Fonte e semântica |
| --- | --- |
| id | UUID v4 da revisão autorizada; PK existente e leadId do recibo somente se INSERT confirmado |
| equipamento / marca / sintoma | Equipamento conhecido, marca informada e sintoma/necessidade da triagem; não inventar equipamento ou marca se ausentes |
| wa_message | Resumo revisado, relato, modalidade indicada, localidade informada, aceites e referência humana; limite de 4.000 caracteres da R4, nenhum payload adicional |
| requires_coleta | Indicador da modalidade de coleta; remoto/presencial/orientação distinguíveis na mensagem revisada, não por inferência a partir do booleano |
| city / neighborhood_slug | Localidade canônica da revisão ou null; não origem inferida |
| origin_route / route_family / service_slug / journey_id / landing_route / UTMs | Origem e aquisição pré-existentes, preservadas independentemente da localidade |

O recibo discriminado R4 permanece: `{status:"persisted", leadId}` somente após ACK do INSERT; timeout, erro ou colisão não provam registro nem ausência. WhatsApp permite continuar com resumo local após falha; abertura não equivale a envio, aceite de orçamento, pagamento ou OS. O mesmo UUID/referência/mensagem em retomada e a invalidação por navegação/edição são preservados. F5 recebe lead existente por leitura administrativa autorizada e confirmação explícita do operador; RBAC, bloqueio QA, CAS e idempotência administrativa ficam na F5/F1. Nenhuma migração, leitura anônima de lead ou vínculo por dados pessoais.

## Validação focal R5

- **6/6** no arquivo originalmente reprovado (5 antigos + conflito/recibo real com builder SDK).
- **12/12** focais unitários em 4 arquivos, incluindo idempotência, autorização, origem/localidade divergentes, contrato RPC empresarial e import frio.
- **38/38** integrações sintéticas em 7 arquivos: todos os testes locais do projeto de integração, incluindo Home, retomada da R4, diagnóstico, bridge, busca e administração. Proteção de HTTP e credenciais/URL sintéticas locais; nenhuma chamada ao backend nem envio. A primeira seleção local também coletou o arquivo de 3 testes SECURITY DEFINER: o guard de rede bloqueou os 3 com erro explícito, não simulamos aprovação. A execução final selecionou os 7 arquivos sintéticos explicitamente; os 3 testes dependentes de backend permanecem apenas para CI/homologação autorizada. Nenhuma mudança em configuração, gates ou teste de segurança original.
- SSR R4 verde; continuidade, contingência, 404/500, geolocalização voluntária, foco/teclado e SSR de R1–R4 preservados, não redesenhados nem reexecutados indiscriminadamente.
- F1 deverá confirmar árvore consolidada, checks originais, tipagem global Wrangler preexistente e orçamentos Lighthouse. Sem nova medição de TBT nesta rodada.

**Encerramento F2:** resolvidas as cinco falhas e a divergência geográfica demonstrável no contrato com F5. Nenhuma nova rodada de desenvolvimento sem defeito concreto. Ficam à F1 os gates oficiais e a homologação integrada; F5 mantém verificação do lead e conversão administrativa explícita. Rollback por revert focal do delta R5, sem apagar R1–R4. #659 permanece draft; não publicar.
