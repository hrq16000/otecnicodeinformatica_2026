# OTI-FILA-ZERO-F2-R1-20261204 — handoff funcional

**Frente:** F2 (inteligência conversacional, triagem e conversão). Branch
`fix/fila-zero-f2-conversion`. Base imutável: candidata #617, commit
`4e00078a42b9914fff0713b84acf82ccabd46f52`; main consultada
`9aaa2cf8ee7fc1325ba5d7664771ad93beab614e`. Entrega empilhada na
candidata, sem fazer merge ou publicar. F1 é responsável pela integração
do delta desta frente e pela validação do SHA integrado.

## Recuperação e decisões

Foram examinados estado, títulos e arquivos modificados das PRs indicadas,
os contratos atuais, código e testes da candidata. #647 (HEAD
`dfabe201b0de60be6a6f73756e5668e3ec65b106`) e #605 (HEAD
`787a03b7584ac3c544d0485b929e9e86b56156fc`) são ancestrais de #617
(relação de comparação ahead, behind=0). Não foram reaplicadas.

| PRs | Destino funcional |
| --- | --- |
| #647, #605 | Preservadas: Home contínua, escolha de solução, recuperação de erro, widgets e handoff. |
| #573 | Preservado CTA contextual e diálogo canônico; revisão/foco na F2; microtransições/organização visual ficam com F3. |
| #571, #569, #556, #554 | Ponte consolidada `chatBridge.ts`: DTO versionado, precedência de confirmação, proveniência, validação e testes. Mantida uma ponte; corrigida invalidação de dados dependentes e recuperadas regressões. |
| #552, #541 | Aproveitados contratos e testes de `triagemChat` existentes; asserções adicionais para fallback/continuidade. |
| #548, #544, #540, #539, #537, #534 | Substituídas as propostas antigas de endpoint híbrido por `triagemChat.functions.ts` e extrator canônico, timeout 1,8 s do provedor, 2,5 s da RPC, contingência local single-shot. Não criar um segundo endpoint. |
| #547 | Recuperado o princípio de minimização: UTMs filtradas, origem canônica, sem bairro livre nos eventos, mensagens de erro genéricas e estado conversacional efêmero. |
| #533 | Matriz E2E da Home recuperada no contrato atual, com três larguras, teclado, foco, modal único, JS desligado e interceptação de requisições externas. |
| #535 | Evidência e ledger recuperados neste checkpoint; passos de homologação e decisão de merge pertencem à F1. |
| #531, #501, #493, #489, #484 | Preservado mecanismo único, CTA de origem, SSR e revisão; recuperados preset perdidos na primeira escolha PF, caminho/UTM seguros e bloqueio de origem WhatsApp não autorizada. |
| #447 | Conteúdo editorial existente mantido; nenhum cherry-pick de layout/FAQ nesta frente. |

Issues examinadas: #591 (entrada universal), #572 (CTA contextual), #555
(ponte/precedência/PII), #549 (QA), #543 (handoff seguro), #538 (fallback
híbrido), #536 (convergência) e #527 (homologação). Não encerrá-las antes
de prova do delta na árvore integrada. O inventário de arquivos e as
comparações funcionais fundamentam as decisões, não uma alegação de
equivalência integral de cada PR antiga.

## Mudanças e contratos para F3

- Preservar `ConversationalEntryProps`, `EntryAdapter.analyze/continue`,
  `EntryRequest`, `EntryAssessment`, opções de catálogo e origens
  `reported/suggested/route/confirmed`. A confirmação explícita prevalece;
  correção de equipamento/perfil invalida dependências. Derivados são
  recalculados; campos incompletos seguem para revisão, não são inventados.
- A Home continua usando o adaptador local determinístico; as entradas
  comerciais usam a RPC canônica com deadline e fallback no mesmo extrator.
  Relato existente, respostas e origem são mantidos no handoff. No máximo
  duas perguntas úteis; nunca repetir a pergunta anterior.
- Quando não houver pergunta, solicitar o funil automaticamente; o
  resultado `requested` não prova abertura. `waitForFunnel` verifica o
  modal canônico `[role="dialog"][data-triage="1"]`, com cancelamento e
  deadline, e oferece recuperação acessível se ele não montar.
- F3 deve conservar `role=status`, estado ocupado, rótulos/inputs,
  botões de revisão e correção, foco do diálogo, link SSR /atendimento,
  saída de emergência e ausência de sobreposição. Não criar segundo funil
  nem disparar WhatsApp ao analisar. Manter reduced-motion e estilos
  existentes; esta frente não alterou CSS.
- A abertura por CTA aproveita o preset validado da rota e mensagem
  contextual, sem sobrescrever dado explícito. Etapas preenchidas são
  ignoradas pelo validador canônico; consentimento e revisão permanecem.
- A prévia e a mensagem final usam o mesmo compositor; o identificador e
  horário são preenchidos no envio. Espera limitada de gravação CRM
  impede bloquear a abertura após aceite. WhatsApp só abre no clique final,
  exceto a recuperação independente já autorizada e preservada.
- UTMs de campanha são conservadas como tokens, não texto livre; URLs
  desconhecidas têm origem neutra `/unknown`; parâmetros, relato,
  endereço e dados de identidade não entram no payload analítico.
  O CRM existente mantém o conteúdo revisado estritamente no envio
  autorizado. Nenhum lead real foi criado durante os testes.
- Localidade reconhecida somente no catálogo existente; uma cidade/UF
  externa ao catálogo exige revisão manual, sem inventar código IBGE,
  bairro ou Curitiba como localização padrão na mensagem.

## Validação, continuidade e limites

- Testes unitários focais: 170 aprovados em 19 arquivos (extração, ponte,
  máquina, RPC, privacidade, UTMs, componentes e recuperação SSR).
- Integração focal: 28 aprovados em 5 arquivos, incluindo simulação do
  WhatsApp e preset de serviço. Sem chamadas reais ao WhatsApp ou CRM.
- Contingência 500: 4 E2E Chromium aprovados, em 390/768/1440 px e axe
  WCAG no fixture isolado, sem JavaScript e com WhatsApp interceptado.
- Gates locais: contratos de analytics, CTA e regressões de segurança
  aprovados. Não foram alterados thresholds, workflows ou dependências.
- TypeScript global: erro anterior à F2 em `vite.config.ts:68`,
  propriedade `wrangler` incompatível com o tipo configurado; F1 deve
  conciliar a infraestrutura e executar todos os gates do candidato
  integrado. Foram corrigidos os usos de opção inválida nos testes F2.
- E2E Home: 4/4 Chromium aprovados no SSR local: 390/768/1440 px,
  teclado, foco, diálogo único, etapas preenchidas, consentimento/revisão,
  WhatsApp interceptado e navegação alternativa sem JavaScript.
  O projeto mobile também coleta a spec; gates globais e matriz completa
  permanecem pendentes até execução no SHA consolidado.
- Pendências de escopo: homologação visual F3; validação de todas as
  rotas do candidato integrado; QA de cadastro de localidades externas.
  Não modificar LPs congeladas, políticas comerciais, arquitetura de
  publicação ou banco. Não integrar/fechar PRs antigas nem publicar
  nesta rodada. Rollback: revert do commit focal F2, sem remover #647/#605.
