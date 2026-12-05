# OTI FILA ZERO — F2 R4 — encerramento funcional

Código: OTI-FILA-ZERO-F2-R4-20261205
PR #659 (draft) · branch `fix/fila-zero-f2-conversion` · pai exato `9f1fcc89067c3daabb8fa037a4f15f9e2586dca3` (R3).
Escopo de delta: motor, contrato de entrada, funil, recibo e contexto comercial. Sem publicação, merge em main, lead real ou WhatsApp real.

## Lacunas comprovadas e correções

| Lacuna anterior | Delta R4 |
| --- | --- |
| A assinatura da mensagem era marcada como enviada antes da escrita. Falha de rede bloqueava nova tentativa; a função retornava void mesmo quando falhava. | UUID opaco por revisão autorizada (PK existente), deduplicação da tentativa concorrente/confirmada em memória, retry do mesmo UUID quando não confirmado. Sem hash de relato em storage; revisão alterada gera nova tentativa. |
| Resumo local/abertura do WhatsApp confundidos com lead persistido e mensagem enviada. | Recibo discriminado; confirmação apenas com resposta INSERT sem erro. Timeout, rejeição, conflito e resposta incerta não são prova de escrita nem de ausência. Espera de interface 1,2 s preservada; abort do transporte em 8 s. Fallback permite abrir/copiar mensagem mesmo sem confirmação; tela Obrigado não afirma envio ou agendamento. |
| Fechamento/retomada da mesma revisão podia gerar nova referência; troca de rota durante gravação podia abrir mensagem antiga. | Mesma revisão conserva UUID, referência humana e mensagem; fechamento/edição/troca de caminho invalida abertura atrasada. Contexto público de origem e UTMs sanitizadas capturados na entrada, não substituídos pela rota de saída. |
| O RPC rejeitava as três chaves empresariais introduzidas pelo extrator R3 porque o schema de saída era estrito. | Validador fechado inclui ambiente (lista canônica sem duplicidade), impacto e modalidade, além das duas chaves anteriores. Rejeita campos extras e valores fora do catálogo. Sem novo motor. |
| Monitor e páginas de impressora avulsa sugeriam PC; serviços empresariais sugeriam PC em vez de necessidade empresarial. | Preset editável de equipamento genérico nomeado, sem síntoma presumido; backup e prevenção sugerem necessidade somente após escolha/relato PJ; não inferem urgência, cliente, recorrência ou modalidade. Regras de precedência preservadas. |
| Composer carregava o catálogo funcional inteiro apenas para obter pistas estáticas de rota. | Módulo de pistas estáticas com import de tipo apenas. Resolução e validação no catálogo existente na interação; teste falha se o composer carregar catálogo ou cliente de banco. Não muda SSR, markup do composer, CTA global ou preço. |

## Contrato F1 / F5

Handoff F5 R3 em #657 (relatório `docs/OTI-FILA-ZERO-F5-R3-20261204.md`) consultado: a conversão administrativa deve usar lead persistido com vínculo explícito, autorização e id existente. R4 não cria OS, não vincula por telefone/texto semelhante e não muda tabela, RLS nem permissões.

- `recordSubmission(payload)` recebe `submissionId` UUID v4, `minimumAccepted: true`, sessão, origem pública, atribuição e campos existentes. `SubmissionReceipt = { status: "persisted"; leadId: string } | { status: "unconfirmed" }`. O ID é a PK `funnel_submissions.id`; nenhum SELECT/RETURNING anônimo.
- O dossiê autorizado continua em `wa_message` (até 4.000 caracteres, referência humana e marcador de aceite preservados), equipamento, marca quando informada, sintoma/necessidade PJ e demais colunas existentes. Nome de equipamento e console não são marca. Sem diagnóstico definitivo, valor final ou inferência de cliente.
- `generate_lead` só após confirmação do INSERT e sem publicar UUID, relato ou dossiê nas ferramentas analíticas. Abertura de WhatsApp continua separada e não equivale a envio, OS ou conversão administrativa. O resumo local em sessionStorage mantém só metadados já existentes e estado de confirmação; prazo de leitura 30 min, sem novo relato/PII/UUID. Após abertura bem-sucedida, dados da revisão continuam sujeitos à limpeza anterior; nova triagem é explicitamente nova, não reenvio automático.
- Se a resposta de rede se perder após a escrita, uma colisão de UUID no retry não prova o registro para o visitante. A verificação definitiva exige a leitura administrativa autorizada existente; não relaxar RLS. F5 preserva validação do papel, id do lead e rejeição de conversão QA.
- F5 mantém as distinções canônicas de PF/PJ, modalidades, atendimento próprio/parceiros, janela rápida/emergência, diagnóstico/execução e montagem convencional/gamer. Permanecem as dúvidas de oferta/cobertura da R3; não criar disponibilidade, preços ou promessa.
- F3 mantém o DTO v1 e modal único; texto acessível do recibo e fallback não pode ser trocado por selo de sucesso sem confirmação.

## Inventário residual

Mantidas equivalências registradas em R1–R3, sem reaplicar patches: #573/#501/#493/#489/#484 (contexto); #571/#569/#556/#554/#531 (handoff); #552/#541 (validação); #548/#544/#540/#539/#537/#534 (contingência); #547 (privacidade); #533 (testes); #535 (ledger); #447 (composição). Nesta rodada, ajustes residuais de contexto/handoff/RPC/privacidade e registro confirmável acima; não recriar código ancestral (#647/#605). As issues de recuperação, CEP, modal único, correção explícita e contingência já cobertas pelos checkpoints anteriores não foram reabertas. Mantidos navegação SSR, 404/500, LPs, política comercial, dependências e workflows.

## Validação desta rodada

| Evidência focal | Resultado |
| --- | --- |
| `funnelSubmission.test.ts`, `routePresetHint.test.ts`, `entryBusinessContract.test.ts`, `portalComposerR4.test.ts` | 11/11 (4 arquivos) |
| `HomeConversationHandoff.integration.test.tsx` | 2/2 (modal real; navegação/fechamento durante registro, mesmo UUID e mensagem na retomada, recibo confirmado ou não confirmado + popup bloqueado, WhatsApp interceptado) |
| TypeScript global | Apenas bloqueio preexistente `vite.config.ts:68`, opção wrangler (F1) |
| R3 CI #47467779126 / SSR #47467779757 | Funcional R3 preservado conforme checkpoint; SSR aprovado. CI global não verde. |
| Performance | TBT informado de 362 ms / 350 ms em manutenção preventiva empresarial. Import frio específico do composer removido; não foi executada nova medida Lighthouse local. F1 valida o budget no SHA consolidado, sem reduzir critérios. |

O primeiro teste conjunto local foi interrompido pela proteção de rede; a execução não foi repetida. Os testes novos foram isolados com transporte/registro mockados e dados sintéticos; sem envio, consulta ou gravação real. Sem teste de DB/RLS de produção. Sem novos ciclos E2E/browser nem auditoria ampla (R1–R3 preservadas); gates originais do SHA R4 continuam obrigatórios. A aprovação definitiva da frente depende de CI do delta e conciliação da F1/F5; não há outras lacunas funcionais comprovadas na inspeção focal desta rodada.

Rollback: revert focal do commit R4, conservando R1–R3. Manter #659 draft. Não publicar.
