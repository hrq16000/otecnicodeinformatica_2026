# OTI-DOMINANCIA-LOCAL-R3-F3 — #409 / #724

## Escopo

Entrada: `153b638a7e86b9a64aa17cbfa336a2efe9ac804d`. #716 `134eaf963328c151c8aa4294945174c30c5a1255`; #718 `8f32b74ae6b26f5ed451a5df613675c85baf2e84`; #723/F5 `d47c32010984ee034ea3741e309f7c880fe79240`. Os três últimos não mudaram desde a investigação R2. Base/R1, fixtures, seis handoffs simulados, SSR frio, geometria, antidoorway e paridade: [R2](../local-r2-f3/README.md). Não repetir a auditoria anterior. O radar em 768px permanece fora da propriedade F3. Nenhuma alteração de LP congelada, política, preço, gate, sample, motor comercial, bootstrap compartilhado ou interlink F2.

## Patch local efetivo

`src/components/local/LocalPriorityJourney.tsx`: os CTAs auxiliares e finais das três rotas antes abriam a sessão manual sem encaminhar o relato já preenchido. Agora, quando há relato, acionam o botão de continuação **do próprio compositor canônico** (inclui edits, dossiê e resposta pendente); quando o compositor está ocupado, não iniciam sessão concorrente; sem relato, permanece a abertura manual. Sem copiar relato para atributo, persistir texto livre adicional, forçar rota/modalidade ou modificar preço. A atribuição do handoff contextual permanece a do compositor com o mesmo path e UTMs; o CTA físico não é tratado como lead. Os CTAs continuam âncoras de fallback neutro e a proteção pré-hidratação do root não muda. Nova sugestão distingue montar do zero, visita não introduz uma expressão genérica confundida com endereço privado, instrução pós-compositor pede escopo de rede e situação das peças, sem pressupor cobertura, modalidade ou disponibilidade.

Teste de regressão do componente **antes 0/5, depois 5/5** (mesmo teste, checkout isolado do HEAD de entrada; adaptador mockado para inspecionar a entrega). Com a suíte existente do compositor: 10/10. Abrange as três rotas, relato alterado, encaminhamento de edição e resposta pendente, clique repetido durante handoff, fallback sem relato. O motor não foi simulado para atestar orçamento: exercitado diretamente nos testes de contrato abaixo.

O teste E2E adicional em `e2e/local-priority-journey.spec.ts` contempla 390/768/1440, teclado, relato, localidade, notebook preenchido, reabertura, uma instância e ausência WA. Runner isolado reproduzível [browser-cta-continuity.mjs](browser-cta-continuity.mjs) (mesma interceptação do R2, sem POST/RPC/saída externa), no build antes e depois:
```
node docs/ai-first/evidence/local-r3-f3/browser-cta-continuity.mjs dist /tmp/oti-r3 --assert
```
**Não executado nesta R3**: Playwright não encontra Chromium instalado; wrapper /usr/bin/chromium existe mas binário /usr/lib/chromium/chromium está ausente. Não houve download externo ao GitHub. A E2E de seis jornadas, incluindo UTMs e prévia/handoff, está no R2 (6/6 handoffs simulados, 0 leads confirmados; os quatro defeitos permaneciam). Não usar essa evidência histórica para alegar homologação nova. Hidratação tardia, foco, geometria, jornada inteira e Lighthouse do HEAD final precisam da validação real. Particularmente, o buffer global pré-hidratação é do proprietário compartilhado; esta mudança não modifica seu mecanismo.

## Contrato de continuidade

| Informação | Prioridade e persistência | Condição de transição |
|---|---|---|
| Confirmada pelo usuário (UI) | máxima; registrar origem e confirmação; reabrir sem perguntar novamente | só resposta nova explicitamente corretiva ou edição deliberada pode invalidar o dado; invalidar apenas dependências incompatíveis |
| Relato explícito | manter o significado dito, status relatado, acima de extração probabilística | extrair campos conhecidos; pedir confirmação se ambíguos, nunca repetir pergunta de campo inequívoco |
| Extraída/inferida | hipótese/sugestão (IA ou derivada), menor que declaração explícita | distinguir hipótese de diagnóstico; não converter em aceitação nem disponibilidade |
| Página/preset | contexto de origem e sugestão, não declaração | não substituir equipamento, sintoma, cidade, UF, modalidade ou fatos confirmados |
| Desconhecida/pendente | vazio, sem preencher por fallback | pergunta singular necessária; modalidade/escopo/preço não autorizados; não aplicar coleta automaticamente |

Distinguir `relato → equipamento → problema → hipótese → localidade → indicação técnica → modalidade comercial/disponibilidade → estimativa → revisão → handoff`. Relato completo pula perguntas **já respondidas**, não a apresentação/ciência da modalidade. Mudança em dado confirmado preserva os demais e invalida estimativa, aceites e revisão dependentes; apresentar novamente a modalidade se o escopo afetado mudar. Cidade/UF validadas e separadas do endereço privado; não trocar cidade por origem da URL. Um campo pendente não constitui negativa (PC novo não está montado, portanto liga = não aplicável, não "não liga"). Estimativa canônica é referência sujeita a avaliação, jamais agendamento. WhatsApp somente por ação após revisão, sem chamar clique de lead confirmado.

### Novas transições, sem repetir sondagem integral R2

[continuity.mjs](continuity.mjs) importa a máquina, extração, bridge, catálogo e (se presente) motor **reais** dos snapshots. Reusa fixtures R2 e acrescenta estados de confirmação, correção, rede 1/múltiplos, montagem convencional/gamer, upgrade/troca/diagnóstico e preço com fatos confirmados.
```
node docs/ai-first/evidence/local-r3-f3/continuity.mjs <checkout> --assert
```
Falha fechada até integração pelos proprietários. Sem --assert gera JSON de diagnóstico. Não adicionada aos gates de terceiros nem usada para tornar um gate artificialmente verde.

| Transição | #724 | #716 / #718 | delta isolado #716 |
|---|---:|---:|---:|
| confirmado × modelo/preset; correção apenas dependências; localidade confirmada | 3/3 | 3/3 | 3/3 |
| A abertura com campos anteriores válidos; avanço details | 0/2 | 0/2 | 2/2 |
| C visita e controle privacidade | 0/2 | 0/2 | 2/2 |
| B rede multi/um dispositivo | 0/2 | 0/2 | 0/2 |
| D montagem inicial convencional/gamer | 0/2 | 0/2 | 0/2 |
| D controles não-montagem (upgrade/troca/diagnóstico) | 3/3 | 3/3 | 3/3 |
| D distinguir as três intenções, sem colapsar propósito | 0/1 | 0/1 | 0/1 |
| D referência canônica com fatos confirmados | não aplicável | 2/2 | 2/2 |
| **Total** | **6/15** | **8/17 cada** | **12/17** |

Dados brutos sintéticos: [724](transitions-724.json), [716](transitions-716.json), [718](transitions-718.json), [propostas A/C aplicadas a cópia isolada de #716](transitions-716-proposed.json). O controle não-montagem apenas verifica que não vira assembly; não comprova distinção comercial entre troca/diagnóstico. Nenhum patch compartilhado aplicado à #724.

### Handoff aos proprietários

**#716 — A.** Estado inicial de A-entrada-completa tem PF/PC, desktop, liga-normal, lentidão, nome, localidade, evento, urgência; anteriores válidos. `firstMissingStep` pula modality porque `validateStep` é sempre ok; `advance` também pula. [A-entry.patch](A-entry.patch), [A-advance.patch](A-advance.patch) em cópia de #716: os dois testes passam. Deliberação do proprietário: persistir a ciência da modalidade por revisão de fatos, respeitar reabertura e alterações; o delta mínimo só afeta a apresentação informativa, não cria consentimento/agenda. Browser E2E tem de comprovar 3/4→5→6→7.

**#716/#718 — C.** `entryPrivacy.ts` destrói "para configurar a impressora e o computador desktop que liga e inicia normalmente" após "no meu endereço". [C-privacy.patch](C-privacy.patch) neutraliza apenas a locução sem endereço literal "no/em meu endereço para configurar" e antecipa as regex já existentes CPF/CNPJ à remoção dos rótulos, pois o controle sintético revelou fragmento de CPF após o primeiro ponto. Antes: equipamento ausente e fragmento do CPF sintético; depois: PC/desktop/liga-normal/impressora, nenhum fragmento do controle. Teste de contrato positivo e negativo passa. Revisar suite de privacidade completa antes de integrar; não liberar endereço literal nem alargar regex indiscriminadamente.

**#716/#718 — B.** `entryExtraction.ts` + `chatBridge.ts` + `triageConfig.ts`/adapter: rede multicliente está sem classificação, PC vem apenas do preset; rede de um notebook preserva tipo mas não o sintoma. Usar classificação de rede/Wi-Fi do catálogo existente e campo explícito de escopo (um/distribuído/pendente). Não confundir Wi-Fi com cabeamento físico ou roteador necessariamente defeituoso. Não exigir tipo/estado de PC em problema de rede compartilhada; se a rede é de um único aparelho, reaproveitar notebook conhecido; perguntar só o que falta (associação vs internet vs cobertura e escopo). Propagar ao orçamento como rede, modalidade comercial pendente se insuficiência. Nenhum novo motor, preço ou categoria local paralela.

**#718/#716 — D.** `pcSymptoms` e `SERVICE_SYMPTOM` reduzem montagem a troca; `determineServiceRoute` herda coleta; `technicalBudgetTriage` reconhece `kind=assembly`, mas o upstream conserva troca/ligar obrigatório e coleta. Distinguir intenção em contrato compartilhado: montagem inicial (normal/gamer) × upgrade × troca × diagnóstico; dimensão independente da variante do PC, disponibilidade das peças (já tem/precisa/pendente), compatibilidade/escopo e indicação (bancada/visita/pendente). Novo PC sem montagem: estado de energia não aplicável; não utilizar "não liga" nem "não sei" para ativar coleta. Não mapear peças presentes a logística confirmada. Confirmação da montagem precede preço; o motor candidato (sem alterações) com fatos confirmados bancada/escopo compatível/risco ordinário/tipo/peças fornece R$199,00 convencional e R$349,00 gamer (referências a partir de, status manual-assessment); sem fatos, sem referência/sem modalidade comercial. Troca de fonte e diagnóstico têm hoje o mesmo propósito e categoria; upgrade tem categoria distinta mas purpose de troca. Deltas mínimos são na classificação/DTO, validação de campos condicionada à intenção, e projeção/adapter, não recalcular preço no F3.

## F5 — SSR frio e F1 — HTML sem JS

[F5-cold-ssr.patch](F5-cold-ssr.patch): seguir o padrão existente de SJP em `legacyRouteElements.tsx`, importações eager somente SSR para Curitiba e Domicílio; cliente continua lazy. **Validado em cópia isolada** de #724 (HEAD de entrada + patch proposto, não branch F5): build aprovado; parse DOM com `parse5`, processo Node separado por rota, GET ao handler compilado. [Atual](ssr-cold-current.ndjson): CWB e Domicílio H1 em ancestral hidden, SJP visível. [Proposta](ssr-cold-F5-proposed.ndjson): 3/3 H1 sem ancestral hidden, fallback presente, HTTP 200. Não confundir com teste visual JS-off: F5 deve validar runner Chromium frio, bundle cliente, JSON-LD SSR, Lighthouse e radar sob sua propriedade. Nenhuma modificação do bootstrap na #724.

[F1-static-cta.patch](F1-static-cta.patch): substituir apenas CTA comercial nos três paths por link neutro existente `/funil-indisponivel`, descrição honesta de que triagem interativa exige JS, sem WA direto, sem simular lead. Executado no gerador real em sandbox sobre as 205 rotas curadas; [relatório](static-proposed.json): 3/3 CTA direto removido e fallback presente; 202/205 HTML byte a byte idêntico, inclusive demais campanhas/rotas. F1 integra a redação/condições/interlinks do R2, não alterar LP congelada, validar output completo gerado e no-JS. Não modifica script compartilhado na #724.

## Validação F3

- Build de produção, TypeScript `--noEmit`, `check:cta-funnel`, Prettier + ESLint + Node syntax (checagem de qualidade dos dois MJS) aprovados.
- Gate antidoorway original, 169 páginas (168 indexáveis): aprovado, tanto no handler frio como após requisições de aquecimento; sem modificar limite nem amostras. [Introduções SSR](ssr-intros.json) algoritmo original, 120 termos/4-gramas: 48/181 = **0,265193**, idêntico à R2 final, abaixo de 0,4.
- Interlinks da F2 intactos (nenhum arquivo de página/layout/cidades alterado); não houve novo preço, biblioteca, LP, rota, deploy, lead real, mudança em WA Funnel, composição global ou assets.
- Gates integrais dependem de Actions no HEAD publicado. O domínio de triagem compartilhado e SSR frio/HTML estático continuam bloqueantes até integração de #716/#718/F5/F1; não declarar continuidade integral aprovada. O radar 768px não foi alterado.
