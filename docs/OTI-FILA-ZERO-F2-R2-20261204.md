# OTI-FILA-ZERO-F2-R2-20261204 — triagem e continuidade

- Branch: `fix/fila-zero-f2-conversion`; PR #659 contra a candidata #617.
- Retomada: R1 `14969ff599cbab19b94972d641ca3ae5c91ec99c`.
- R1: CI #47459814014 falhou em 1/1233 unitários; o teste de localidade esperava o fallback manual antigo. SSR #47459814002 aprovado. A regressão agora verifica o evento único, relato, equipamento, sintoma, bairro e o handoff automático real após falha da RPC.

## Delta funcional e contrato F3

- Um único resolvedor, máquina e modal; sem novos endpoints, dependências, regra comercial ou snapshot. Vocabulário técnico fechado ampliado; lista canônica de opções preservada. Termos populares, tela azul, energia, lentidão, aquecimento, falha de armazenamento (sem afirmar diagnóstico), recuperação, impressão/periféricos, redes, montagem e upgrade. Urgência técnica não promete janela comercial.
- Correção explicitamente sinalizada (por exemplo, “Corrigindo: TV sem som”) troca a evidência ativa; invalida dependências, conserva relato original e termos independentes. Relato comum ou modelo não sobrescreve confirmação; conflitos de equipamentos/sintomas permanecem a escolher, não são arbitrariamente resolvidos. Uma nova correção do visitante pode substituir escolhas confirmadas no mesmo funil. Sem marca/modelo inventado.
- Home: máximo de duas perguntas preliminares, apenas lacunas reais. “Não sei” é uma opção canônica quando existente. Cancelamento conserva turno em memória e retoma uma vez; GPS antigo não sobrepõe seleção posterior. Contrato F3: `EntryAssessment`, `EntryRequest`, `EntryAdapter`, DTO `ConversationalEntry` v1, `wa-funnel:open`, proveniência e IDs continuam estáveis. Foco no diálogo e ação explícita de revisão, não restaurar diálogo concorrente ou PII em storage.
- RPC: limite original de 2,5 s; resposta inválida usa resolvedor local, respostas canceladas ignoradas. UI preserva a contingência. Envio final: snapshot de revisão invalidado em fechamento, edição/retorno e reset; clique duplo bloqueado; somente a abertura final revisada atravessa interceptação global. Reabertura de handoff idêntico não reseta aceites e respostas.
- WhatsApp: saudação única, relato mais recente limitado com início e fim, nota gerada substituída em vez de anexada de novo, observações manuais conservadas, campos vazios excluídos. Metadados de rastreio com sintoma categórico e bairro validado; rota de origem pública capturada no início. Atribuição comercial existente e aceites continuam obrigatórios. Não enviar conversação a analytics; manter apenas o registro operacional autorizado da solicitação após revisão.

### Atrito medido nos fixtures

| Cenário | Observação |
| --- | --- |
| Home com perfil, equipamento, funcionamento, objetivo, evento, localidade e janela informados | 0 perguntas conversacionais adicionais; abertura automática na primeira lacuna (nome). Restam qualificação, aceites e revisão; 2 ações Continuar e 1 ação explícita Agendar, sem navegação intermediária. |
| Relato ambíguo/equipamento desconhecido | No máximo 2 perguntas complementares; depois segue à primeira lacuna no funil. Sem repetição da mesma pergunta dentro da conversa. |
| Fechamento durante registro pendente e retorno do mesmo handoff | 0 reaberturas de WhatsApp antigo; aceites não reaplicados, volta à revisão e 1 nova ação explícita Agendar. |
| Nova correção de equipamento | Remove sintoma/identidade técnica incompatível; preserva dados independentes em memória; novo aceite quando necessário. |

Não confundir contagem dos fixtures com taxa de conversão ou métricas de produção.

## PRs anteriores: equivalência do delta

Comparada a lista atual de arquivos de todas as 22 PRs solicitadas com a recuperação consolidada R1; sem reaplicar patches ancestrais. Regressões adicionais no contrato atual:

| PRs | Equivalência/ação R2 |
| --- | --- |
| #573, #501, #493, #489, #484 | CTA contextual, campanha e modal único: matriz E2E de rotas, revisão simulada, foco e interceptação de abertura. Não restaurar revisão/chat paralelo antigo. |
| #571, #569, #556, #554, #531 | `chatBridge.ts` e DTO v1 substituem ponte antiga JS; testes de precedência, nova correção marcada, deduplicação e retomada; teste integrado real do handoff. |
| #552, #541 | Contrato/validação de resposta, distinção severidade/janela, continuação de pergunta e cancelamento testados nas interfaces existentes. |
| #548, #544, #540, #539, #537, #534 | Propostas híbridas antigas substituídas por timeout RPC + contingência determinística atual; não restaurar endpoints/CI/política antigos. Queda de rede, resposta atrasada e estrutura inválida testadas. |
| #547 | Sanitização fechada do vocabulário, mensagem compacta, nota única, categoria em tracking, validação dos gates analytics/PII. |
| #533 | Expansão do E2E existente por superfícies e navegadores, sem alterar workflow. |
| #535 | Ledger e handoff atualizado; nenhum catálogo de afirmações reintroduzido. |
| #447 | Preservada composição editorial já integrada; fora da fronteira de comportamento. |

## Evidência e limites

- Unitários focais: 142/142 em 9 arquivos (inclui regressão R1, cancelamento, resposta inválida, correções, múltiplos equipamentos, recuperação e migração de privacidade).
- Integração focal: 28/28 em 5 arquivos; requisição pendente, clique duplo, saída, retomada, revisão e WhatsApp interceptado.
- E2E: 48 casos distintos em Chromium desktop/mobile e Firefox (16 por projeto, inclui Home em 390/768/1440 e SSR sem JS, serviços, empresas, soluções, cidade, bairro, problemas, guia editorial, campanha, remoto, LP4/LP5, CTA flutuante). A primeira coleta teve dois timeouts na campanha por selecionar botão de atalho desabilitado; reteste com seleção do equipamento e sintoma aprovou os três navegadores, assim como o CTA flutuante. Sem lead/mensagem real; rede externa bloqueada em browser, UTMs sintéticas.
- WebKit baixado, mas dependências nativas ausentes (`libgtk-4.so.1`, `libgraphene-1.0.so.0`, `libwoff2dec.so.1.0.2`); não executado.
- Gates locais: `check:cta-funnel`, `check:analytics-event-contract`, `check:analytics-pii`, `check:security-regressions` aprovados. TypeScript global continua bloqueado pela incompatibilidade anterior em `vite.config.ts:68` (wrangler). A suíte global local foi interrompida por tentativa de endpoint externo não autorizado; apenas as suítes focais isoladas foram executadas depois. Não considerar CI global verde até o resultado do novo SHA.
- A matriz de rotas é representativa, não uma auditoria de todas as URLs do portal; F1 deve executar os gates originais na árvore integrada. A R1 mantém recuperação independente 500; teste unitário de recuperação preservado. F3: aparência e homologação visual; F1: sanitização compartilhada, infraestrutura TypeScript, checks oficiais, decisão de integração. Política comercial, workflows, dependências e LPs congelados intactos.
- Não publicar, não integrar à main. Rollback: revert focal deste commit sobre R1; preservar a árvore candidata e todos os gates existentes.
