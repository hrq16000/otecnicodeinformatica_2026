# OTI FILA ZERO — F2 R3 — jornada e triagem contextual

Código: OTI-FILA-ZERO-F2-R3-20261204
PR: #659 (draft) · Branch: `fix/fila-zero-f2-conversion`
Base exata: `1f01467a3206a7d7940335b88d4070ded94567ee` (R2). Sem merge na main ou publicação.

## Delta funcional

- Distingue falta de energia de equipamento ligado sem vídeo (sintoma do catálogo, não causa); não presume falta de energia para tela apagada ou ausência de imagem. Não recomenda formatação só por tela azul. Reconhece falta de carga, reinícios, falhas de armazenamento/arquivos e instalação/configuração. Mantém ambiguidade para solicitações independentes. Ortografia informal é normalizada por aliases explícitos da lista fechada, sem fuzzy matching de texto privado.
- Reaproveita ambiente empresarial (servidor, NAS quando explícito, computador central, rede), impacto operacional e preferência de modalidade na ficha v1. A ponte valida novamente as opções/proveniência; coleta, visita e remoto só quando a matriz comercial permite. Sem promessa de atendimento. Correções de janela não descartam ambiente anterior; resposta curta (inclusive “n”, “em casa”, “sim mas não dá imagem”) é interpretada no contexto da pergunta. Um “não” para “liga normalmente?” não significa falta de energia.
- Relato suficiente de PC/PF com perfil, equipamento, tipo, sintoma, funcionamento e janela explicitamente informados segue pelo resolver local sem RPC extra. O restante continua no fluxo com timeout e contingência R1/R2. Catálogo de serviços existente extraído para módulo de dados puro, reexportado pelo diagnóstico legado: compatibilidade preservada, consumidor não precisa importar módulo de funções/SDK para ler nomes. Não há segunda classificação nem importação antecipada do provedor no caminho novo.
- CEP: consulta sem efeito colateral no contexto global, resposta inválida rejeitada, seleção manual e desmontagem invalidam resultado atrasado. O CEP opcional nunca impede digitação manual. Mantém timeout de 4 s, sem nova consulta/serviço. Dados privados e tracking permanecem nos contratos R1/R2.
- Reaproveita os limites, modal único, correção, revisão, SSR, retomada, recuperação 404/500 e WhatsApp de R1/R2. Revisão antes de abrir WhatsApp; testes interceptam URL e verificam mensagem.

## Equivalências históricas e fronteira

A matriz R2 já cobre #573/#501/#493/#489/#484 (contexto), #571/#569/#556/#554/#531 (handoff), #552/#541 (validação), #548/#544/#540/#539/#537/#534 (contingência híbrida), #547 (sanitização), #533 (E2E), #535 (ledger), #447 (composição). Não reaplicar patches antigos. Lacunas pontuais remanescentes de #571/#569/#556/#554/#531 e #552/#541 são tratadas com os mesmos DTO e catálogo; #548/#544/#540/#539/#537/#534 preservam a contingência local, agora também evitam RPC redundante no relato completo. Não restaurar motores/rotas/CI antigos.

O motor não deve inventar a oferta. Para F5: as categorias de montagem/upgrade e equipamentos genéricos, inclusive impressoras/roteadores/servidor avulso, continuam subordinadas à rota comercial vigente (coleta forçada nos casos definidos); confirmar se a oferta de coleta/entrega, atendimento rápido, emergencial e parceiros fora da cobertura precisa de distinção canônica. “Urgente hoje” é prioridade técnica, não promessa de visita hoje nem início automático do sintoma. Não criar novos preços, municípios, disponibilidade ou modalidade. Sem alteração no catálogo de preços, política comercial, contratos de parceria ou LPs congelados.

## Fricção e validação

| Evidência | Resultado |
| --- | --- |
| Unitários focais de 12 arquivos | 178/178, incluindo novas regressões e preservação R1/R2 |
| Integração de 5 arquivos | 28/28 (funil real, handoff local, diagnóstico legado e bridge) |
| E2E focal R3 | 12/12 (Chromium desktop/mobile, Firefox; 390/768/1440 e SSR sem JS por projeto) |
| Gates locais CTA, contrato analytics, analytics PII, regressões de segurança | Aprovados |
| TypeScript global | Bloqueio anterior em `vite.config.ts:68`, tipo wrangler; nenhum erro apontado nos arquivos F2 após correção local |
| WebKit | Não executado (dependências nativas do host ausentes na R2) |

Fixture E2E R3: “Meu notbook liga normalmente. Preciso de configuração de programa há poucos dias. É pra mim em casa. Estou em Curitiba, PR. Preciso esta semana.” Sem nova pergunta conversacional; abre qualificação já preenchida, foco no diálogo único, nome sintético, aceites, revisão; 2 ações Continuar + 1 Agendar, abertura única interceptada com nome sintético/localidade/relato. Sem envio real, rede externa bloqueada. A regressão R2 do relato sem typo também foi preservada no arquivo. Testes de CEP com resposta mockada, sem consulta real.

R2 CI confirmado: build/unit/integration/E2E funcional e SSR verdes (1.256 unit, 39 integração, 60 E2E focais anteriores); Lighthouse Home mobile LCP 3.506 ms / limite 3.500 ms (run 47463840716). Não reduzir orçamento. A mudança de import/fluxo elimina acoplamento e RPC desnecessário, não representa medição de LCP ou conversão real. Os checks do novo SHA devem ser confirmados no GitHub; suíte global e publicação não executadas nesta rodada.

## Handoff F1 / F3 / F5

- F1: conciliar geração de tipos/wrangler, executar gates originais na árvore integrada e validar Lighthouse, sem contorno. PR #659 permanece draft e somente F1 pode integrar nos termos da ordem de release.
- F3: conservar `ConversationalEntry`/DTO v1 e lógica de foco/feedback, exibir e revisar valores canônicos; multi-seleção de ambiente permanece corrigível no funil. Nenhum CSS/estrutura visual compartilhada alterado.
- F5: avaliar as distinções de modalidades/urgência/cobertura listadas acima na própria fonte comercial. F2 não altera política.
- Rollback: revert focal deste commit sobre R2, preservando o candidato e gates. Nenhum workflow, dependência, LP congelada ou main alterados.
