# OTI-EVOLUCAO-360-COMERCIAL-R2-F1 — contrato de orçamento v1

PR de origem e homologação: #718. Não integra consumidores nem modifica políticas.

## Interfaces canônicas

- `src/lib/technicalBudget.ts`: `TechnicalBudgetInput`, `estimateTechnicalBudget`, `resolveBudgetService`.
- `src/lib/technicalBudgetTriage.ts`: `TriageBudgetRequest`, `adaptTriageToBudget`, `estimateTriageBudget`. Recebe `TriageAnswers`, `EntryProvenance`, `ConversationalEntry`, fatos estruturados confirmados e hints opcionais.
- `src/lib/commercialQuoteContract.ts`: `BUDGET_CONTRACT_VERSION = 1`, `TechnicalBudget`, `PriceReference`, `technicalBudgetSchema`, `CommercialQuoteHandoff`, `commercialQuoteHandoffSchema`, `createCommercialQuoteHandoff`, `CommercialApprovalEvidence` e `CommercialChargeEvidence` com schemas independentes.
- `src/lib/commercialQuotePresentation.ts`: `TechnicalQuoteView`, `TechnicalQuotePricing`, `TechnicalQuoteItem`, `projectTechnicalQuote`, `formatQuoteReference`.

Hierarquia: fatos estruturados confirmados > respostas confirmadas > entradas explícitas validadas > contexto comercial > preset. Os dois últimos ficam em `hints`, **nunca** em `input`. Proveniência ausente, rota, IA, default e derived não confirmam fatos. Conflitos ou valores inválidos bloqueiam referências. Campos dependentes da triagem são validados pelo catálogo, e modalidade usa `determineServiceRoute`, sem usar o fallback de sintomas desconhecidos. A localidade precisa ser confirmada e validada no catálogo Curitiba/RMC; não representa agenda, distância nem habilitação do parceiro. Parceiro exige avaliação própria. O prazo desejado (`72h`, `semana`, `sem-pressa`) é separado de urgência tarifária e horário de agenda. Não há regra para deduzir duração, feriado, compatibilidade, internet, insumos ou custo a partir de texto ou página.

Classificação: visita inicial compatível, diagnóstico de bancada, manutenção, reparo especializado, montagem (variante explicitamente confirmada), infraestrutura, cabeamento (`cabeamento-rede`, identificador do catálogo já utilizado pela fronteira existente), coleta, recorrência e personalizado. Equipamentos e sintomas reais restringem o escopo; nenhuma faixa informal de `symptomMeta.priceHint` entra no motor. Uma troca de display, risco delicado ou reparo complexo não se transforma em visita inicial. Uma coleta só usa o mínimo se seu escopo logístico for confirmado, e o mínimo próprio 3D não implica transporte incluído.

Composição: mão de obra, deslocamento, peças, materiais, consumíveis, logística, complexidade e risco. Estados `reference`, `manual`, `included`, `not-applicable`, `customer-supplied`. Sem somar referências, sem multiplicar horas, sem percentuais, sem preço para insumos desconhecidos. Valor em centavos BRL; `starting`, `minimum`, `diagnosis`, `travel`, `initial-window`, `hourly`, `hourly-range`. Unidade e limites permanecem no valor discriminado. `manual-assessment` pode reter uma referência independente válida, nunca um total. A revisão/apresentação não aprova execução. A falta de preço segue como `null`.

## Handoff F2 — #716

Importar os tipos compartilhados, remover as declarações duplicadas da apresentação existente e usar:

```ts
const result = estimateTriageBudget({
  answers,
  provenance,
  entry,
  confirmed,
  context,
  preset,
});
const quote = projectTechnicalQuote(result, revision);
```

A revisão deve ser opaca, não pessoal, e regenerada em qualquer mudança de evidência, contexto ou política. A F2 mantém seus gates de revisão/continuidade. O prop `quote` já apresenta valores formatados, preservando o tipo e unidade em `reference`. Implementar `not_applicable` e `customer_supplied` como estados distintos, não como inclusão ou zero. Para `assessment_required` mostrar «A definir» como principal e conservar as referências independentes dos itens (inclusive por hora ou faixa). Nunca extrair centavos de textos nem inferir um total. Não alterar LPs congeladas.

## Handoff F5 — #715

Em `commercialOrderAdapter.ts`, trocar o schema privado escalar de quote e seu alias por `commercialQuoteHandoffSchema` / `CommercialQuoteHandoff`, e usar `commercialApprovalEvidenceSchema` para a evidência separada. A forma é plana: `{ ...TechnicalBudget, leadId, revisionId }`. As identidades de lead/revisão vêm de leituras autorizadas, não de armazenamento do navegador ou de IDs inventados. O schema valida formato, versão e consistência; não autentica, não comprova origem nem aprova valor. Só aceitar a origem canônica vigente, não confiar no JSON livre do cliente. A vinculação, autorização, controle de QA, identidade da OS, idempotência e leitura de cobrança continuam responsabilidade da F5; manter esses gates intactos. `createCommercialQuoteHandoff` valida o resultado e o vínculo, não emite IDs. Não converter `hourly-range` em escalar, não preencher `approvedAmountCents` com referência, não usar o valor cobrado como referência. Se não houver revisão válida, evidência vinculada ou cobrança persistida, manter ausente conforme o adaptador operacional.

## Matriz focal de regressão

| Cenário                                                              | Resultado obrigatório                                                                               |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 08h sem emergência; 10h; 17h; 22h; 00h; 07h59                        | Regra literal de getAttendanceRate; 08h–10h sem tarifa ordinária; madrugada tem prioridade          |
| Atendimento atravessando faixa; tempo além de 20 min                 | Avaliação; não acumular faixas, cobrar continuidade ou fracionar hora                               |
| Horário, distância, duração, serviço ou booleano inválidos           | Avaliação sem preencher default                                                                     |
| Parceiro, contexto da landing, preset, origem IA, localidade ambígua | Sem atribuição de cobertura ou tarifa local                                                         |
| PC ligado, escopo, conexão, agenda e insumos confirmados             | Referência inicial de até 20 min, condições da política                                             |
| Display complexo de TV, notebook, celular ou monitor                 | Especializado; não atribuir visita de R$ 99,99                                                      |
| Diagnóstico de bancada e coleta                                      | Referências próprias, nunca somadas; logística confirmada antes de informar mínimo                  |
| Montagem convencional/gamer                                          | Referência de partida somente se variante e escopo confirmados                                      |
| Rede, cabeamento, manutenção, recorrência, dados                     | Classificação correta, dimensionamento manual quando sem regra tarifada                             |
| Deslocamento confirmado e insumos ausentes                           | Referência de deslocamento conforme regra existente, insumos em avaliação                           |
| Handoff/presentation                                                 | Round-trip da faixa/tarifa, rejeição do DTO escalar antigo e totais, aprovação e cobrança distintas |

## Mapa da próxima rodada

1. F2 e F5 consomem o mesmo commit de contrato desta PR e ajustam seus testes privados; não duplicar enums/schemas/regras.
2. Integrador concilia #718, #715 e #716, preserva a revisão/funil canônico, controles de autenticação e OS; avalia efeitos de bundle e performance quando ativar consumidores.
3. Reexecutar testes focais de domínio e consumidores no SHA integrado, incluindo invalidação de revisão, isolamento dos dados, gates de WhatsApp e ordem, associação lead/OS e valores não definidos. Rodar gates obrigatórios existentes sem alterar limites/baseline.
4. Somente após homologação integrada, avaliar merge pela frente responsável. Esta PR permanece isolada e não faz alterações em banco, LPs, funil ou componentes administrativos.

Validação focal com arquivos reais da base e dependências existentes: TypeScript estrito; Vitest 100/100 (53 motor R1 preservados, 7 política comercial, 40 novos cenários R2). Não substitui o typecheck integral e CI da PR.
