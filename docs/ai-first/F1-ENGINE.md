# OTI IA FIRST — F1 / contrato do motor v1

Código: OTI-IA-FIRST-F1-ENGINE-20261203. Base: `b70ace4521c926a6febe3da6b23a781c6315e9e0`. Norma: PR #592 / issue #591. Branch: `feat/ai-first-f1-engine`.

**Checkpoint inicial:** contrato publicado na branch antes da implementação; F2/F3 podem consumir os tipos, sem ativar uma release. Não integrar independentemente da homologação coordenada.

## Entrada / saída (F2 e F3)

- Continuar usando `triagemChat({ data: { mensagens, known } })` e os campos existentes `extracao`, `pronto`, `proximaPergunta`, `motivo`. `known` é reservado às escolhas confirmadas, não a hipóteses anteriores. A nova propriedade opcional `entrada: ConversationalEntry` (tipos em `src/lib/funnel/entryContract.ts`) fornece o dossiê estruturado v1. Compatibilidade com mocks/consumidores sem essa propriedade.
- `technical` usa IDs do catálogo real, `fields` e `business` são mapas de escolhas canônicas; `urgency` é janela comercial explícita (72h/semana/sem-pressa), `estimatedUrgency` é severidade técnica separada. `modality` é derivada pela máquina, não pelo modelo; pode estar ausente se faltar informação. Finalidade corresponde ao objetivo/sintoma canônico PF ou necessidade/engajamento PJ.
- `locality` é um objeto determinístico (município, UF, IBGE, bairro quando validado, rótulo); `localityPending` indica conflito/ambiguidade. Não é sugestão do modelo. Endereço privado não integra o DTO da IA.
- `provenance`: chaves planas (`equipment`, `symptom`, `customerType`, `fields.liga`, `business.biz-intent`, `urgency`, `locality.city` etc.); origem e confirmação separadas. Precedência confirmação > relato explícito validado > IA compatível > preset > default. Derivação técnica não constitui consentimento.
- `status`: local/ai/unavailable/rate-limited/quota/invalid-response. O fallback mantém a triagem e as pendências úteis; no máximo uma pergunta por turno e duas no histórico. `questionsAsked` conta perguntas complementares anteriores, não a saudação.
- Para continuar, usar o bridge existente (`publishCompletedTriage`, `openFunilComChat`, `applyChatExtraction`, `firstMissingStep`); enviar `entrada` na extração quando disponível, sem serializar em atributos HTML, URLs ou eventos. A localidade será aplicada por adaptador validado, nunca como `fields.bairro` da IA. Endereço textual só em memória e quando necessário, sem enriquecimento automático. Nenhuma abertura de WhatsApp sem o fluxo oficial de revisão e aceite.
- O contrato não cria rota, formulário, preço, chave, GPS, gateway ou lead adicionais. F2/F3 devem renderizar as sugestões como editáveis, não prometer diagnóstico, e nunca reprocessar o mesmo texto sem alteração.

## Conciliação e validação

Em andamento: conciliar #537/#548/#556 sobre a árvore atual; preservar bridge e máquina existentes, implementar extração, precedência, privacidade, testes focados. Pendente: checks da PR, integração conjunta F2/F3, QA e homologação da release. Rollback: revert focal após eventual integração; sem reescrita ou publicação isolada.

## Implementação desta rodada

**Contrato inicial remoto:** `b5b49fbb915737e4cd5cfa99f113cf059942e090`. A extensão v1 é aditiva; o servidor sempre retorna `entrada` para a versão implementada. `problem` é o rótulo do sintoma do catálogo; `purpose` é o objetivo PF ou a necessidade PJ; `functioning` espelha a opção canônica de funcionamento quando disponível. `preset` opcional no input recebe o resultado de `resolveTriagePreset`, nunca localização física. `known` aceita os campos legados e `customerType`, `urgency`, `businessIntent`, `businessEngagement`, exclusivamente confirmados.

### Reconciliação

| PR consultada | HEAD consultado | Decisão |
| --- | --- | --- |
| #537 | `e80391d9716e56524e45aa0b2dd577606d8f24c4` | Reusar o motor local `triage-engine.js`, catálogo e máquina presentes na main; não importar a duplicação de adaptadores JS nem a alteração ampla de CTAs/Home/root. |
| #548 | `65486601ef9b5c530dfe1f40b85cc51d99019872` | Manter o bridge de conclusão explícita e proposta canônica; não adotar um endpoint, pipeline, lead ou fluxo paralelo. |
| #556 | `778d214dc703c31ab607ba26ff8d3a9bbddcce71` | Recuperar a estratégia de redação e procedência por campo e conciliar com os resets e adaptadores já integrados. Não aceitar localidade ou nome da extração do modelo. |

### Comportamento

- `entryExtraction.ts` adapta sinais inequívocos e o motor local existente a IDs e rótulos do catálogo; `triageMachine.ts` continua sendo a única autoridade de modalidade, termos, preço e etapas. Dispositivo ambíguo não ganha ID arbitrário. PJ não recebe escolhas PF. Classificação remota depende do estado de funcionamento necessário.
- `triagemChat.functions.ts`: análise local primeiro, IA estruturada somente quando faltar classificação, sem retry automático, timeout de 20s, telemetria desabilitada, `store:false`; modelo nunca recebe localidade nem decide modalidade. Sem chave/429/402/resposta inválida => retorno estruturado com dados locais e pronto para funil manual; nenhuma mensagem de erro original. Até duas complementares, uma por turno, nenhuma repetição da pergunta canônica. Resposta curta a pergunta de funcionamento é confirmada. O gateway recebe apenas vocabulário técnico fechado, não o relato integral. Isso deliberadamente reduz cobertura de expressões incomuns; lacunas seguem para revisão.
- `geoContext.ts` + `LocalidadeInput`: mantém catálogo de Curitiba/RMC, UF PR e códigos IBGE para cobertura operacional; bairros só quando município/bairro são compatíveis. A partir de 14/12/2026, GeoIP silencioso pode sugerir município + UF do visitante somente quando país BR, UF válida e município confirmado no catálogo IBGE; a origem é aproximada, corrigível e não confirma endereço, cobertura ou disponibilidade. Não inferir cidade pelo bairro isolado, rota regional, DDD ou IA. Municípios fora do catálogo operacional permanecem editáveis/pendentes, sem prometer atendimento local. Endereço fornecido (rua/número, CEP/complemento se explícitos) permanece privado em memória apenas para visita/coleta; não implica validação postal/entregabilidade nem autorização de GPS. GPS somente por ação explícita e permissão do navegador; nenhuma solicitação automática.
- `chatBridge` valida combinações contra a máquina, preserva escolhas explícitas, distingue origem por campo e não importa nome/bairro do modelo. `applyEntryLocation` aplica localidade do parser por adaptador separado. Endereço editável no campo opcional pertinente e removido quando modalidade/região muda; nunca exigido para remoto. `firstMissingStep` e avanço do modal reutilizam `validateStep`, mantêm termos, coleta, critérios de aceite e revisão; submit revalida gates locais. Mensagem final só após ação explícita.
- Sessão: relato, diagnóstico detalhado, nome, localidade, endereço e notas ficam em memória antes de envio autorizado. `triage_data` contém somente marcador de estado sem texto; a máquina salva apenas escolhas canônicas, não aceite, PII ou texto livre. Remontagem na mesma página mantém resultado; reload completo não recupera relato/endereço/aceites, por projeto. Chaves antigas com dados privados são descartadas/saneadas. Origem enviada restringe-se à rota canonical, sem query/hash; somente UTMs de formato permitido são propagadas. A captura global de UTMs e os emissores de eventos da Home pertencem às frentes consumidoras e não foram editados.

### Uso pelas F2/F3

```ts
const result = await triagemChat({ data: { mensagens, known, preset } });
// result.entrada: dossiê canônico opcional para compatibilidade legada.
// Renderizar provenance, status, localityPending, proximaPergunta; manter
// relato local apenas em memória. Não enviar nova chamada sem alteração.
if (result.pronto) {
  const extraction = { entrada: result.entrada };
  publishCompletedTriage(extraction, relato);
  // No clique explícito "Continuar":
  openFunilComChat(extraction, relato, ctaLocation);
}
```

O consumidor deve chamar a análise local mesmo quando `triagemChatDisponivel` indicar que a IA remota está indisponível; esse booleano conserva sua semântica legada de capacidade do gateway. Não usar `sessionStorage` para restaurar relato nem inserir `entrada.locality` em dataLayer/DOM/URLs. Não aplicar área de rota como local confirmado. O adaptador preserva evento com marcador e APIs legadas, sem envio automático.

**Feito:** implementação, testes do motor e dos bridges, validação de consumidores do chat Home sem editar a Home. **Em andamento:** gates globais e PR em preparação, sem merge/deploy. **Pendente F2/F3:** portar consumidores para `entrada`; adaptar testes legados que exigem PII em sessionStorage, remover emissões de texto livre e captura de rota desconhecida nos consumidores autorizados, integrar composer/404/landing e executar QA da release. Nenhum envio real, chave de IA, Max Mode, workflow, dependência, preço ou publicação.

### Evidências de validação e decisão de entrega

- Testes focados finais: **156/156**, 14 arquivos (unitários do motor, catálogo/máquina, migração segura, bridge, DTO, mocks 402/429/sem chave e consumidores HomeChatTriagem). Zero chamadas reais ao gateway ou WhatsApp.
- `npm run verify`: primeira execução passou Biome e motion, e executou 1142 testes (1124 passaram, 18 falharam). Após ajustar as suítes diretamente relacionadas e remover a contaminação de estado por remontagem, o recorte final está verde; execução geral subsequente foi interrompida pelo ambiente (exit 137) e a execução completa com 2 workers revelou três expectativas de `src/components/home/DiagnosticoIa.integration.test.tsx` ainda presas ao storage do relato/qualificação antiga, depois foi encerrada por falta de memória. Não declarar verify verde, nem reescrever testes da Home nesta frente. Biome focal passou. Typecheck completo interrompido por limitação do executor; build foi executado.
- `npm run build`: exit 0 (Vite client + SSR/Nitro + postbuild); validou o delta de runtime antes da última ampliação pontual da regra de redação de complemento. Testes focados reexecutados após essa alteração. Artefatos gerados em public/root de build não entram no commit.
- `npm run deploy:check`: 10 gates aprovados, interrompido no 11º de 38 (`validate:jsonld`): `UNKNOWN_SSR_UNAVAILABLE`, sem snapshots em `dist-jsonld`. O gate anterior de determinismo JSON-LD SSR passou; não confundir com aprovação completa. Nenhuma execução de publish.
- **NO-GO para release isolada.** PR draft, aguardando conciliação #592/F2/F3, suíte integral, CI, E2E e homologação. Não alterar gates ou fechar PRs concorrentes. Handoff será o SHA real do HEAD remoto da PR.

## Ordem final — checkpoint de continuidade (03/12/2026)

Retomado **o HEAD remoto `c194cce609f03c996f0cc7f119297920b6131e3a` da PR #596**, sem reiniciar branch, construir segundo motor ou editar UI/layouts. O [CI anterior](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47041597950) passou unit + scripts; falhou em integração jsdom, bloqueando as dependências. Security, Security recurring e gates SSR reais anteriores concluíram com sucesso (runs 47041598099, 47041597899, 47041597955).

### Contrato runtime v1 definitivo (F2/F3/F4)

- Manter `triagemChat({data:{mensagens,known,preset}})`, `TriagemChatOutputSchema`, `entrada.version === 1`, `extracao` legada e funções canônicas. Somente escolhas confirmadas em `known` (inclusive ramo, urgência e campos PJ). Respostas curtas à pergunta canônica de funcionamento são confirmadas em todo o histórico. Não interpretar "não" isolado como ausência de energia. O servidor limita a duas complementares e não chama a IA após encerrar a triagem; 402/429 e indisponibilidade conservam dados válidos.
- O dossiê v1, após edições do visitante, é a fonte estruturada no handoff. O bridge revalida IDs/combinações, recalcula a modalidade e seus dependentes, e preserva procedência apenas de valores efetivamente válidos. Não reaplica a extração textual sobre edições/omissões explícitas do dossiê; o relato ainda pode ser enviado ao bridge local em memória para revisão privada e eventual endereço explicitamente fornecido.
- F2/F3: preservem o relato agregado (turnos do usuário, não perguntas) apenas em memória; chamem `openFunilComChat({ entrada: dossieEditado }, relato, ctaLocation)` no clique explícito. Não enviem o relato para eventos, storage, atributos ou URL. Usar `publishCompletedTriage` apenas para resultado em memória. Revisão antes do link; nenhum aceite inferido. Sem DTO, o adaptador legado continua extraindo texto local.
- `applyEntryLocation(answers, extraction, { suggested, provenance })` é a extensão opcional compatível; uma localidade já confirmada não pode ser sobrescrita por sugestão. Sugestão anterior rastreada pode ser corrigida; endereço anterior é invalidado ao mudar localidade. DTO do modelo não produz endereço, dispositivo GPS ou localidade. Curitiba/RMC: catálogo local com UF/IBGE determinísticos; conflitos ficam pendentes, sem adivinhar região. Um endereço não é associado a outra localidade após correção.
- `triage_state`: tanto leitura original quanto migração fazem a mesma projeção canônica que a escrita. Nome, bairro, endereço, relato livre, notas e aceites legados não voltam nem na primeira leitura. Remontagem local do resultado conserva memória; reload real não recupera PII. O visitante confirma qualificação novamente; os IDs técnicos permanecem.
- Coordenação F2: os três cenários legados de `DiagnosticoIa.integration.test.tsx` foram migrados **somente nos testes**, não no runtime da Home; verificam marcador memory-only, qualificação explícita no modal, termos, coleta, revisão e abertura mockada única; contrato compartilhado comunicado na PR #596. Nenhuma persistência privada restaurada. F2 mantém responsabilidade pelo composer e emissores de evento; F3 por contexto de portal; F4 por integração/checks/release.

### Evidências desta rodada

- **133/133**, 8 arquivos: suítes de funil, funções conversacionais, bridge, localidade, migração, HomeChatTriagem e DiagnosticoIa legadas. Zero envio real de WhatsApp e nenhuma chamada real de IA.
- Verificado o delta com `git diff --check`. Biome passou no verify; lint motion foi encerrado pelo executor (exit 137) em duas tentativas. Retentativa com `--continue` chegou aos testes e foi bloqueada por controle de segurança devido a possível conexão externa Supabase; não contornar nem declarar aprovação integral. Não foi alterado runner, gate, credencial, CI ou regra comercial.
- Typecheck integral (`tsc --noEmit`) e recorte estático com config temporária foram interrompidos pelo executor (exit 137); nenhum resultado de aprovação. Build oficial: prebuild concluído; Vite client interrompido no transform (exit 137). O build verde da rodada anterior não certifica esta árvore. Artefatos de build não versionados nesta PR.
- **Pendente / F4:** CI do novo SHA, typecheck/build/verify completos em runner com recursos adequados e isolamento/autorização comprovada para testes externos; execução de deploy:check e QA integrada na release. Gates do HEAD anterior são apenas referência. **NO-GO para release isolada**; a entrega é runtime + testes focados + handoff, não publicação.

- No funil OTI, o GeoIP entra pelo callback de sugestão, com procedência `derived` e `confirmed=false`; não chamar o setter de edição explícita nem promover a estimativa a escolha confirmada. A sugestão permanece apenas em memória, recebe indicação visível de aproximação e pode ser substituída por correção manual ou localidade explicitamente informada no chat.
