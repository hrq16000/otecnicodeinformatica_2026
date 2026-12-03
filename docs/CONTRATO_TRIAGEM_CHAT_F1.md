# Contrato F1 ↔ F2 — triagem conversacional

Base verificada: `main` após a PR #542. Este documento descreve o contrato
atual de integração, sem alterar funções, componentes, catálogo ou regras de
negócio. A suíte executável está em `src/lib/__tests__/triagemChat.test.ts`.

## Diferenças em relação ao pedido original

| Ponto | Contrato publicado |
| --- | --- |
| Notebook com tela preta | `pc`, sintoma canônico `nao-liga-placa`, pronto sem pergunta quando a extração é suficiente. |
| Computador lento | Pergunta canônica: `O computador liga normalmente?` (se a partida está ausente). Não há pergunta sobre Windows no enum atual. |
| Relato vago | No máximo duas perguntas; terceiro relato encerra com `pronto=true` e pergunta nula. `outro` é aceito quando classificado; se não houver classificação sustentada, o equipamento permanece ausente, para revisão humana. |
| Severidade técnica | `baixa/media/alta` são válidos. `72h/semana/sem-pressa` são **janelas comerciais** do funil, não severidade da IA. ID inválido é rejeitado pelo schema; `null` do modelo é omitido na saída pública. |
| Handoff | `applyChatExtraction`, `firstMissingStep` e `openFunilComChat` são exports reais de `chatBridge.ts`. `prepareFunilForChat` e `limparPII` não são exports da versão publicada. O snippet abaixo usa adaptadores locais, explicitamente documentais. |

A rejeição de uma extração incompatível é fail-closed; não se deve trocar uma
rejeição por sucesso silencioso apenas para atender a um teste. Alterar frases,
enum, fallback obrigatório ou acrescentar exports ao motor exige outra rodada
de produção, fora deste escopo.

## Snippet TypeScript para a UI

Exemplo de adaptação sem duplicar a máquina de etapas. As mensagens de entrada
devem conter somente o relato técnico indispensável (avisar o visitante para
não informar nomes, telefones, e-mails, senhas, documentos ou endereços).
`known` é reservado a fatos explicitamente confirmados; **nunca** copiar de
volta em `known` todas as hipóteses retornadas pela IA.

O resumo abaixo não tenta remover PII de uma string arbitrária: reconstrói o
texto *exclusivamente* a partir de rótulos estáticos do catálogo validado.
Nenhum trecho do transcript original, localidade, nome, telefone ou observação
livre entra no handoff de demonstração. Não confundir sanitização com simples
truncamento; o bridge publicado limita tamanho, mas não oferece uma função
`limparPII`. Não enviar mensagens, resumo ou dados pessoais à telemetria.

```ts
import {
  triagemChat,
  type TriagemChatInput,
  type TriagemChatOutput,
} from "@/lib/triagemChat.functions";
import {
  applyChatExtraction,
  firstMissingStep,
  openFunilComChat,
  type ChatExtraction,
} from "@/lib/funnel/chatBridge";
import { EQUIPMENTS, type TriageAnswers } from "@/lib/funnel/triageConfig";

type Extracao = TriagemChatOutput["extracao"];
type ResumoSeguro = string & { readonly __resumoCatalogo: true };

// Adaptador DOCUMENTAL; não é um export de chatBridge.
// Reconstituir rótulos permitidos, descartando inteiramente o texto livre.
function limparPII(extracao: Extracao): ResumoSeguro {
  const equipment = EQUIPMENTS.find((eq) => eq.id === extracao.equipment);
  const symptom = equipment?.symptomField.options?.find(
    (option) => option.value === extracao.symptom,
  );
  return (
    [equipment?.label, symptom?.label].filter(Boolean).join(" — ") ||
    "Triagem preliminar; confirme o equipamento e o sintoma."
  ) as ResumoSeguro;
}

function paraBridge(
  extracao: Extracao,
  transcriptResumido: ResumoSeguro,
): ChatExtraction {
  return {
    equipment: extracao.equipment,
    symptom: extracao.symptom,
    fields: {
      ...(extracao.liga ? { liga: extracao.liga } : {}),
      ...(extracao.tipo ? { tipo: extracao.tipo } : {}),
    },
    description: transcriptResumido,
    category: extracao.servicoSlug,
    // Não copiar severidade técnica para o campo urgency do funil:
    estimatedUrgency: extracao.urgencia,
  };
}

// Adaptador DOCUMENTAL: recebe o estado atual do funil, não EMPTY_ANSWERS
// quando o visitante já tiver respostas. A máquina canônica valida e
// preserva dados existentes, resetando dependências/aceites quando necessário.
function criarPreparador(currentAnswers: TriageAnswers) {
  return function prepareFunilForChat(
    extracao: Extracao,
    transcriptResumido: ResumoSeguro,
  ) {
    const { answers } = applyChatExtraction(
      currentAnswers,
      paraBridge(extracao, transcriptResumido),
    );
    return { answers, startStep: firstMissingStep(answers) };
  };
}

// Uma chamada por ação do visitante. Em produção, a UI mantém o histórico
// alternado e envia apenas o necessário (máx. 6 mensagens, última do usuário).
async function exemplo(currentAnswers: TriageAnswers) {
  const mensagens: TriagemChatInput["mensagens"] = [
    { role: "user", content: "notebook tela preta" },
  ];
  const known: TriagemChatInput["known"] = { equipment: "pc" };

  const { pronto, extracao, proximaPergunta } = await triagemChat({
    data: { mensagens, known },
  });

  if (!pronto && proximaPergunta) {
    // Renderizar a única pergunta e aguardar nova resposta do usuário.
    // Não abrir o funil nem repetir chamada automaticamente.
    return { pergunta: proximaPergunta };
  }

  const transcriptResumido = limparPII(extracao);
  const prepareFunilForChat = criarPreparador(currentAnswers);
  const { answers, startStep } = prepareFunilForChat(
    extracao,
    transcriptResumido,
  );

  // Prévia local: revisar categorias e lacunas. O modal mantém seu próprio
  // estado autoritativo e recalcula a etapa com as respostas reais ao abrir.
  return {
    answers,
    startStep,
    // Conectar exclusivamente a um clique explícito em Continuar atendimento.
    continuar: () => openFunilComChat(
      paraBridge(extracao, transcriptResumido),
      transcriptResumido,
    ),
  };
}
```

O resultado é preliminar; não representa confirmação de diagnóstico, visita,
prazo, preço ou garantia. A origem/rota e os UTMs permanecem sob controle do
funil canônico. O evento de abertura leva somente o marcador de intenção;
nunca criar um link WhatsApp direto nesta etapa. O visitante deve completar
dados ausentes e revisar explicitamente a solicitação antes do envio final.
Em caso de chave ausente, erro 429/402 ou validação inválida, apresentar a
mensagem amigável da server function e oferecer a triagem manual existente,
sem retry automático, sem log do relato e sem expor credenciais.

## Executar QA

```sh
npx vitest run --project unit src/lib/__tests__/triagemChat.test.ts
```

A suíte foi movida, não duplicada, para preservar todos os testes existentes.
Os mocks de `streamText` e `createOpenAI`, além do bloqueio de `fetch`,
impedem chamadas reais à API. Não é necessário configurar uma chave Lovable.
