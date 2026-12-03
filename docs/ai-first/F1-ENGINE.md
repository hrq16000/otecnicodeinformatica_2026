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
