# OTI-DOMINANCIA-LOCAL-R2-F3 — #409 / PR #724

## Escopo e referências fixas

Base `9df563132b1130b4521981d9db17bdbcab8d0a66`; R1 `1cee345a2db0294e6988b379f93649129b27f4a5`; #716 `134eaf963328c151c8aa4294945174c30c5a1255`; #718 `8f32b74ae6b26f5ed451a5df613675c85baf2e84`; F2 #721 `d013492b528e48e241c8ed5ff60473939c19d996`. Nenhum contrato compartilhado, LP, URL, canonical, política, preço, gate ou orçamento alterado. A reconciliação incorpora somente os 11 destinos locais da F2 nas duas páginas de cidade (hunks exatos de #721: 6 Curitiba, 5 SJP; deduplicar ao integrar #721). Domicílio permanece intacto. F1 conserva a integração de #713/#720.

## Antidoorway — reproduzido e resolvido

Run 48010329706 / job 147286555137: Curitiba × SJP, 0,445 ≥ 0,4. Gate `scripts/check-local-doorway.mjs`: primeiro `<main>` (ou HTML integral na ausência), remove script/style/tags/entidades, retira acentos, aplica lowercase, mantém alfanuméricos e espaço, primeiros 120 termos, Jaccard de conjuntos de 4-gramas. Não compara somente os parágrafos de proposta; breadcrumb, hero e compositor entram na mesma janela. [Texto literal normalizado, cardinalidades e três medições](ssr-intros.json).

| Candidato | Interseção / união | Jaccard | Gate integral |
|---|---|---:|---|
| R1 (antes) | 69 / 155 | 0,445161 | 1 falha, exatamente a do CI |
| Protótipo mais extenso | 27 / 199 | 0,135678 | aprovado, descartado por alongar a dobra |
| R2 final compacto | 48 / 181 | 0,265193 | aprovado, sem padrão doorway |

Mesmo lockfile, builds de produção, handler SSR compilado, rotas de `rotasLocais` e gate original sem alteração; interceptação em processo do fetch de `SSR_BASE_URL` por restrição de sockets. Fontes: `cidadesData.ts` (proposta, demanda e bairros), `logisticaColeta.ts` (faixa/janela sem garantia), `TecnicoInformaticaCuritiba.tsx` (cobertura e modalidades). Curitiba: falhas de Windows/energia/rede, avaliação remota, visita e bancada. SJP: cobertura própria metropolitana sob agenda, impacto em aparelhos, bairro e janela de retirada por distância. A instrução do compositor agora explicita a informação útil para cada entrada. Não prometer cobertura fixa, visita agendada ou preço fechado. O layout compacto preserva o campo visível a 390px, sem aumentar a carga de recursos.

## Matriz de estados e reprodução (motor compartilhado, não corrigido aqui)

Sondagem de contrato **real** (resolver, bridge, máquina, orçamento e projeção conforme o checkout); a expressão de avanço é lida diretamente do fonte do componente de cada commit e exercitada com sua máquina. Não constitui E2E de #716/#718: os quatro checkouts foram avaliados com as mesmas fixtures e os mesmos imports de contrato. E2E final #724 realizado em Chromium; R1 tinha E2E adicional de base lento/notebook. Fonte completa em [fixtures](fixtures.json), [reproduce](reproduce.mjs), [base](contract-base.json), [724](contract-724.json), [716](contract-716.json), [718](contract-718.json). Use `node docs/ai-first/evidence/local-r2-f3/reproduce.mjs <checkout> --assert` para teste de regressão: deve falhar enquanto as falhas existirem; não foi inserido nos gates de terceiro. Use sem `--assert` para relatório diagnóstico. E2E existente em `e2e/local-priority-journey.spec.ts` exige etapa 5 explicitamente.

Estado inicial: `EMPTY_ANSWERS` sem consentimentos, relato sintético, PF, urgência semana. URL com UTMs QA; preset de rota é apenas sugestão. Ordem: **relato → equipamento → problema → hipótese (não diagnóstico fechado) → localidade → modalidade técnica → modalidade comercial → estimativa → revisão → WhatsApp**. Campo já conhecido não deve ser perguntado de novo; confirmação não pode ser inventada.

| Caso | Equipamento / problema / hipótese do resolver | Localidade no bridge | Primeira etapa | Técnica → comercial (candidatos #716/#718, antes de completar campos) | R2 final no navegador |
|---|---|---|---|---|---|
| lento | PC desktop, liga normal, vírus/lentidão; avaliação de desempenho | Batel, Curitiba (PR validado) | identity, nome | visita → maintenance, visita; condições pendentes | 3→4→6→7, visita R$99,99/20min |
| notebook | PC notebook, não liga; hipótese alimentação/placa, não laudo | SJP, PR | identity, nome | coleta → specialized, coleta; logística pendente | 3→4→6→7, mínimo coleta R$299,99 |
| impressora | PC desktop, liga normal, impressora-periférico | Batel, Curitiba (PR validado) | identity, nome | visita → maintenance, visita | 3→6→7, visita R$99,99/20min |
| Wi-Fi | sem equipamento/sintoma explícito; PC apenas preset da rota, categoria sem precisão | Batel, Curitiba (PR validado) | identity; campos faltantes | visita heurística → null/null, orçamento não classificado | 3→4→6→7 após escolha manual PC/liga/outro, visita |
| visita | redator elimina equipamento, tipo, sintoma e estado de energia | Batel, Curitiba (PR validado) | equipment (repetição) | fallback coleta sem evidência → null/null | 2→3→6→7 após corrigir equipamento, visita |
| montagem | PC desktop; categoria montagem-de-pc, purpose/sintoma trocar-componente, estado de energia não aplicável ao novo PC | SJP, PR | identity | coleta heurística → assembly, modalidade comercial null | 3→6→7 após selecionar estado desconhecido, mínimo coleta R$299,99 |

### Origem, precedência, persistência e transições

| Estado | Fonte / precedência | Persistência e transição esperada / perda real |
|---|---|---|
| Relato + origem | formulário editável, URL e UTMs; CTA separado | transcript sanitizado em memória no bridge, `entryPathRef` / UTMs; no handoff simulado as três UTMs e origem foram preservadas (6/6). Redação C elimina conteúdo útil, não só endereço. |
| Equipamento | confirmação > explícito > IA > rota > derivado; `resolveEntry`, `applyChatExtraction` | respostas catalogadas em `sessionStorage` versionado; UI não deve substituir confirmado por preset. B: rota sugere PC, não evidência. C: dado eliminado antes da extração. |
| Problema / hipótese | sintoma catalogado, contexto do relato, sugestão preliminar | persistir sintoma/flags pertinentes; mudar equipamento invalida só dependências. B: rede multicliente não tem classificação residencial útil; D: categoria ≠ purpose convertido em troca. |
| Localidade | declaração validada por catálogo, UF/IBGE derivados, rota não confirma local | `applyEntryLocation` guarda rótulo bairro/cidade; protege confirmado e retira endereço privado se localidade explicitamente mudar. Todos os relatos preservam cidade, UF na entrada (Batel rótulo sem UF no campo, UF PR no dossiê). Não inferir disponibilidade. |
| Modalidade técnica | `determineServiceRoute` e dados, não preço | `modality` informativa é sempre validada; `advance` pula para terms em todos os quatro commits. Equipamento ausente atualmente retorna coleta, não confirmação. |
| Modalidade comercial | #716/#718 `adaptTriageToBudget`, evidência estrita; #716 `projectFunnelModality` distingue availability | motor não deve preencher logística ou disponibilidade por inferência; montagem classificada como assembly, modalidade comercial null. Oferta R1 ainda aplica regra coleta no funil legado. |
| Estimativa | política canônica e fatos confirmados; variante conventional/gamer ainda a perguntar | referência não é autorização, não somar nem presumir coleta; revisão e condições devem ser regeneradas após alterações. |
| Revisão | aceite explícito e resumo do estado corrente | `canonicalPersistedAnswers` exclui aceite, logística e review; não reutilizar consentimento antigo. Teste de reabertura mantém etapa após PF selecionado, sem popup extra. |
| WhatsApp | clique final após revisão, com origin/UTM | captura `window.open`, escrita/RPC e tráfego externo bloqueados; 6 simulados, 0 leads confirmados; não registrar conversão/OS. |

### Handoff objetivo para proprietários #716/#718 / F1

- **A (F2 #716, componente compartilhado)**: `WhatsAppFunnel.tsx:advance` contém `while (target < currentSteps.length - 1 && currentSteps[target] !== "terms" && validateStep(target, current).ok) target++;`; `triageMachine.ts:validateStep` retorna ok para `modality`. Repro: caso lento (estado inicial PF, pc, desktop, liga-normal, lentidão, Batel, semana); após validar details, target index 4 (etapa visual 5), passa a 5 (etapa visual 6). Esperado: parar em modality e distinguir indicação técnica da disponibilidade. Asserção: `transition.actual === "modality"`; E2E `visited.has(5)`. Ao reabrir preservar confirmações, sem contornar etapa por carregamento.
- **B (F1 motor + F2 continuidade)**: `entryExtraction.ts:extractExplicitTechnical` não reconhece rede residencial sem aparelho nomeado; `routePresetHint.ts` fornece PC por cluster. Não transformar PC em confirmado; retêr extensão do impacto (todos os aparelhos), rede e hipótese antes de submeter. Teste: relato Wi-Fi fixture sem PC explícito; classificação de rede, uma pergunta focada só se necessário; sem escolher sintoma "Outro" genericamente. Testar rede de uma máquina × todos os aparelhos.
- **C (F1 motor/redação)**: `entryPrivacy.ts:sanitizeChatTranscript`, regex de rótulos privados `endereço|endereco ... [^.!?;\\n]+` apaga "para configurar a impressora e o computador desktop que liga e inicia normalmente". O JSON captura `redacted` + `technicalPrompt`; não é ambiguidade de dois dispositivos, o trecho desaparece antes de `deviceRules`. Ajustar reconhecimento/redação sem vazar rua, número, CEP, senha ou identificadores e sem relaxar a política de privacidade. Teste positivo sem endereço sensível registra PC, desktop, liga normal, impressora e visita solicitada; teste negativo com endereço real/sintético no mesmo período garante que PII segue redigida. Disponibilidade continua pendente.
- **D (F1 #718 + F2 #716)**: `pcSymptoms` mapeia montar PC para trocar-componente, `extractExplicitTechnical` ajusta apenas servicoSlug, e `resolveEntry` mantém purpose/symptom de troca; `triageMachine.ts:determineServiceRoute` herda rota coleta. O motor candidato já reconhece `kind: assembly` mesmo com incoerência e não confirma modalidade comercial. Esperado: intenção distinta; verificar peças, convencional/gamer e escopo, sem exigir que computador ainda não montado ligue, sem atribuir coleta. Aplicar **somente** preço canônico correspondente quando facts suficientes. Asserções fixture `assembly-purpose`, `assembly-symptom`, `assembly-route`. Nenhuma mudança no motor/funil nesta frente.

## UX / SSR / HTML estático (F1)

[Antes](before/geometry.json) e [depois](after/geometry.json): 9/9 por versão HTTP 200, um compositor, teclado (exemplo → textarea editável), um modal, foco interno, zero overflow e zero abertura WA antes da revisão. Viewport 900px de altura, Chromium headless 141, movimento reduzido, QA UTMs, assets locais, bloqueio externo. Capturas JPEG originais, nomes `0` Curitiba, `1` SJP, `2` Domicílio; largura no sufixo.

| Rota | 390 campo y antes→depois / fim botão final | 768 | 1440 |
|---|---|---|---|
| Curitiba | 644→676 / 867 | 603→603 / 764 | 371→371 / 531 |
| SJP | 681→713 / 905 | 574→603 / 764 | 371→371 / 531 |
| Domicílio | 618→618 / 809 | 574→574 / 735 | 371→371 / 531 |

O protótipo longo deslocava o campo a 811px em SJP; versão final foi compactada. Campo inteiro na viewport de 900px; botão SJP exige 5px de rolagem nesse viewport, sem promessa universal de primeira dobra. Reabertura após PF (confirmação de fechamento aceita): etapas 3→3 / 3→3 / 2→2, sem duplicação. Atraso artificial de 1,2s em recursos JS: três acessos com readiness 0 abriram exatamente um modal, sem WA; não é medição de throughput de rede real. JS desabilitado em SSR aquecido: H1 e link neutro visíveis 3/3. [SSR frio isolado](ssr-cold.ndjson): Curitiba e Domicílio estão em segmento React streaming oculto até execução de JS; SJP não. Portanto no-JS frio **não homologado**. F1 precisa revisar carregamento lazy/Suspense das duas rotas no SSR sem ampliar indevidamente JS inicial; preservar SEO/Lighthouse.

[Paridade estática](static-parity.json): `scripts/curated-static-body.mjs:staticBodyFor` gera link `noscript_static` diretamente a WA, sem compositor ou fallback nas três rotas. F1/#713/#720: mudar apenas caminhos comerciais elegíveis para alternativa SSR neutra `/funil-indisponivel` e avaliação em etapas, com mesmos textos de intro/condições canônicas, hierarquia e interlinks F2; não usar fallback para simular lead, não criar novo modal nem URL concorrente. Testar cold SSR sem JS, HTML estático servido diretamente e hidratação tardia; exigir 0 links WA comerciais antecipados.

[Seis jornadas finais](after/journeys.json): 6/6 aceite e revisão, cada uma exatamente um handoff simulado apenas após clique final; 0 registros confirmados (UI indica que registro não foi confirmado). Todos os relatos e UTMs sintéticos. Todos pulam modalidade visual 5; visita e Wi-Fi exigem correção manual; montagem segue coleta incorreta. Não aprovar continuidade comercial integral.

## Validação técnica

- Builds R1, protótipo e candidato final aprovados; gate antidoorway original reprovou R1 e aprovou ambas as correções. `tsc --noEmit` e `check:cta-funnel` aprovados. `verify` não homologado: ambiente sem Docker para teste integrado e política de execução bloqueou tentativa de acesso a destino externo fora do escopo GitHub. Não contornar. `deploy:check` bloqueado por Wrangler `uv_interface_addresses`; nenhum deploy.
- Sem dependências novas, alterações de budgets, thresholds, baselines ou amostras. Sem alteração de contrato de terceiros. Lighthouse oficial e 6 workflows devem ser aferidos no HEAD publicado; a geometria/SSR não substituem performance temporal.
- Runner de browser reproduzível: `node docs/ai-first/evidence/local-r2-f3/browser-geometry.mjs dist <out>` e `node docs/ai-first/evidence/local-r2-f3/browser-journeys.mjs dist <out>`; instalar Chromium pelo Playwright. Captura mocka exclusivamente transporte/WA; não envia leads. Executar o E2E existente com SSR padrão no runner oficial. O diagnóstico de contratos é propositalmente fail-closed com `--assert`. Não usar reexecuções indiscriminadas.
