# OTI-DOMINANCIA-LOCAL-R6-F3 — handoff comercial, #409

## Estado imutável e propriedade

#724 `9cd3de39ec56a155d7a9d0a77b8104aae37049d5`, base `c882629c8354d781381865a58a75ffec83f6fcda`: 6/6 workflows previamente homologados, mergeable/Draft, nenhum commit novo. [Handoff definitivo F1](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/724#issuecomment-7536332357). Não repetir R3/R5 nem reabrir superfície local. #716 `134eaf963328c151c8aa4294945174c30c5a1255` (5/7), #718 `8f32b74ae6b26f5ed451a5df613675c85baf2e84` (6/6), motores ainda não conciliados. R3 original: `docs/ai-first/evidence/local-r3-f3/`. F1 concilia HTML estático e interlinks F2, não F3.

Esta branch QA contém **somente documentação, testes de contrato e patches como texto**. Nenhum patch aplicado às branches dos proprietários, #724, main, Home/Hero/LPs congeladas ou infraestrutura. Propostas exercitadas em worktrees destacadas dos SHAs acima; sem DB, RPC, leads, WhatsApp real, novas tarifas ou motor paralelo.

## Reprodução e resultados

Usar Node e dependências existentes do checkout. `node contracts.mjs <checkout> [--assert]` (o modo assert falha fechado). Aplica as funções reais de extração/bridge/máquina/adaptador/motor/projeção. Na #716 também serializa a projeção real, testa o bloqueio de construção do link sem revisão e o código existente de UTMs; URL sintética, sem abrir a janela. Relatórios `results-*.json` conservam resultado por fixture, origem, modalidade, motivos pendentes e referência. Para relatório bruto, redirecionar stdout; não há relógio em assertions.

| Contrato | #716 antes | #716 proposta | #718 antes | #718 proposta compartilhada |
|---|---:|---:|---:|---:|
| Classificação (10 relatos x 4 origens) | 10/40 | 40/40 | 10/40 | 40/40 |
| Referências canônicas e complexidade | 10/10 | 10/10 | 10/10 | 10/10 |
| Projeção da referência / item não aditivo | 4/4 | 4/4 | 4/4 | 4/4 |
| Fatos confirmados, origem e cidade | 4/4 | 4/4 | 4/4 | 4/4 |
| Etapa inicial de modalidade | 0/4 | 4/4 | 0/4 | 4/4 |
| Perda de intenção após limpar dossiê por edição | 0/4 | 4/4 | 0/4 | 4/4 |
| Montagem confirmada, alteração de tipo/revisão | 4/4 | 4/4 | 4/4 | 4/4 |
| Serialização resumo e revisão/link/UTM | 8/8 | 8/8 | N/A | N/A |
| **Total** | **40/78** | **78/78** | **32/70** | **70/70** |

Origem: `/servicos/redes-e-wifi`, `/tecnico-informatica-sao-jose-pinhais`, `/bairros/batel`, `/problemas/notebook-nao-liga`; a página divergente é um controle adversarial de precedência, não caso de navegação artificialmente aprovado. As quatro origens são rotas do código, mesmas frases e mesmas condições. O teste não substitui E2E navegador. #718 não possui a projeção UI/serialização #716, portanto N/A e sem dupla contagem.

## Diagnóstico causal e divisão dos deltas

- A (R3/R5 confirmado): `chatBridge.ts:firstMissingStep` e `WhatsAppFunnel.tsx:advance` pulam modalidade porque a validação é sempre ok. Impedir ambos os saltos, não transformar ciência de modalidade em confirmação de agenda. Proposta conservadora revisita modalidade em sessão restaurada, inclusive com termos antigos; para evitar reapresentação da etapa na mesma revisão, o proprietário deve persistir marca explícita de ciência vinculada aos fatos/revisão, invalidada após correção. Não reduzir gate.
- B: `entryExtraction.ts` não tem categoria residencial de rede compartilhada; `outro` força coleta, PC não tem sintoma Wi-Fi. Proposta acrescenta à configuração canônica `rede` (somente relato inequívoco de múltiplos aparelhos/dispositivos) e `rede-wifi` para PC conhecido, distingue infraestrutura de manutenção de uma estação. Visita é indicação técnica, não disponibilidade; sem tarifa automática e sem presumir internet estável. Não confundir cabeamento (instalação física) e Wi-Fi.
- C: `entryPrivacy.ts` remove toda frase após "no meu endereço para configurar" e perde desktop/power/periférico; reutiliza C-privacy R3 com preservação de CPF/CNPJ. `chatBridge.ts` não pode preencher lacuna deliberada de dossiê v1 com preset novamente (caso novo: notebook + TV em páginas PC). Preset continua permitido para entrada legada e não supera resposta confirmada. `determineServiceRoute` não assume coleta sem equipamento.
- D: montagem era `trocar-componente`; novo PC precisava informar se liga e era direcionado à coleta. `triageConfig`, `entryExtraction`, `routePresetHint`, `triageMachine`, `technicalBudgetTriage`, e mapeamento legado: objetivos distintos (montagem inicial, upgrade, troca). Remove energia e pergunta de assistência anterior inaplicáveis, montagem fica orientação até definir bancada/visita, modalidade de coleta não automática. A categoria de gamer é preservada na entrada, e tipo da montagem é solicitado no componente existente da #716 independentemente de rota. Mantém preço pendente sem escopo confirmado.
- E (novo): `WhatsAppFunnel.tsx:commit` elimina `commercialEntryRef` em qualquer alteração de campo; `technicalBudgetTriage` depois reduzia montagem a manutenção genérica (4/4 falharam). Classificação canônica persistida no sintoma evita depender do dossiê antigo. Só fatos confirmados determinam preço; usuário pode alterar modalidade/escopo, invalidar revisão e confirmar novamente. Não promover `relato`/`preset` a escopo, risco, tempo, cobertura ou contratação confirmada.
- Contrapeso: `technicalBudget.ts` e política canônica **inalterados**. Casos de risco complexo, display delicado (notebook), recuperação, cabeamento complexo, backup empresarial e LCD automotivo fora de escopo não viram visita inicial automaticamente. Quando aplicável e expressamente confirmado, visita normal R$ 99,99/20min; montagem convencional R$ 199 e gamer R$ 349 (a partir de). Diagnóstico R$ 99,99 pode ser referência independente de bancada, não valor de reparo completo. `manual-assessment` pode preservar item de referência; projeção não promove item a preço total. Peças fornecidas pelo cliente são distintas de não aplicável.

## Patches para revisão — não aplicar cegamente

- `shared-proposal.patch`: sete arquivos compartilhados, aplica em ambos os SHAs e incorpora A-entry/C-privacy R3; resolvem as transições da matriz em cópia isolada. `716-ui-proposal.patch`: componente #716 (A-advance, scope de montagem independente da origem e ícone de rede). Não aplicar o UI patch na #718. `historical-contract-update.patch`: atualizações explícitas de quatro testes herdados cujas asserções codificavam o comportamento antigo; revisão obrigatória do proprietário, não remoção/relaxamento de testes. Na #716, mesma suíte de oito arquivos: base 241/241; proposta com testes originais 237/241 (4 divergências semânticas intencionais); proposta mais patch separado dos testes 241/241. Na #718, proposta compartilhada mais patch separado dos testes: 220/220 em seis arquivos focais. TypeScript completo da proposta #716 aprovado. `git diff --check` limpo.

```sh
# em checkout de cada proprietário, antes de qualquer integração:
git apply --check /path/shared-proposal.patch
git apply /path/shared-proposal.patch
# exclusivamente #716, também após coordenação:
git apply /path/716-ui-proposal.patch
# opcional, após revisar semântica anterior/nova:
git apply /path/historical-contract-update.patch
node /path/contracts.mjs . --assert
```

## Aceite ainda necessário pelo integrador

78/78 e 70/70 são contratos determinísticos experimentais, não aprovação de workflow nem comportamento real de todas as frases. Confirmar integração entre #716/#718, compatibilidade com schema/telemetria, migração de estado e catálogo de opções do gateway com novos IDs, testes de correção/negativos adicionais, regressão visual e E2E em 390/768/1440. Verificar montagem: o relato "já tenho as peças" continua no resumo, mas confirmação estruturada das peças, compatibilidade, duração, complexidade, risco e escolha bancada/visita deve ser solicitada no contrato canônico quando necessária; a UI atual #716 confirma apenas tipo/serviço de montagem, não todos os fatos de `TechnicalBudgetInput`. O teste com fatos completos usa fixture explícita, **não prova que a UI os coleta**. Sem esses fatos, valor completo deve permanecer "sujeito à avaliação". Não criar preço provisório, não somar referências independentes, não declarar que lead foi confirmado. Revisão deve ser vinculada à versão/snapshot real e invalidada ao editar; verificar isso no browser, inclusive fechamento/reabertura/alterações. Handoff #724 permanece independente da remediação do motor; F1 decide escopo de integração.
