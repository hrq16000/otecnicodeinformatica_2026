# Contrato comercial R2 F2 — 03/12/2026

**Código:** OTI-R2-F2-COMMERCIAL-POLICY-20261203  
**Escopo:** O Técnico de Informática; Curitiba/RMC; nenhuma propagação a outros portais.  
**Fonte executável:** `config/commercial-policy.mjs`, tipagem `config/commercial-policy.d.mts`, fachada `src/lib/config/commercial.ts`.  
**Substitui:** a oferta permanente anterior de visita de R$ 199,99 por até 2 horas. A montagem de PC não é uma visita de duas horas.

## Política aprovada pelo proprietário

| Referência | Janela local (America/Sao_Paulo) | Valor e unidade |
| --- | --- | --- |
| Horário normal — remoto ou presencial | 10:00 inclusivo a 17:00 exclusivo | A partir de R$ 99,99 por até 20 minutos |
| Emergencial ou faixa da tarde/noite | Urgência confirmada fora da madrugada ou 17:00 inclusivo a 22:00 exclusivo | R$ 299 por hora |
| Madrugada | 22:00 inclusivo a 08:00 exclusivo (atravessa meia-noite) | R$ 499 a R$ 599 por hora |
| Montagem convencional simples | Conforme orçamento e disponibilidade | A partir de R$ 199 |
| Montagem gamer | Conforme orçamento e disponibilidade | A partir de R$ 349 |

**Sem definição:** 08:00–10:00 sem emergência expressa, tarifa de continuidade no horário normal, fracionamento/arredondamento de hora, critério de seleção dentro da faixa da madrugada, dias especiais ou feriados. Não inventar valores, não presumir que uma janela de preço constitui disponibilidade. Urgência explícita aplica a tarifa emergencial; a faixa específica da madrugada prevalece quando houver coincidência. Valores de montagem são referências iniciais, não tarifas horárias nem garantia de execução.

## Regras preservadas

- Remoto normal: cobrar o valor de entrada somente se problema compatível resolvido em até 20 minutos desde o início da sessão autorizada. Sem resolução, encerra sem cobrança; qualquer continuidade depende de nova proposta e autorização. Não converter automaticamente uma sessão não resolvida em atendimento horário.
- Presencial normal: remunera tempo técnico; não promete resolução universal. Alteração de escopo ou tempo exige nova proposta e autorização prévia.
- Emergencial/madrugada: tarifa de referência por hora, escopo e valor confirmados antes da execução. Não calcular cobranças automáticas, misturar cobrança de remoto normal não resolvido, ou arbitrar arredondamento.
- Coleta/entrega: mínimo pré-aprovado de R$ 299,99; regra de cancelamento vigente de 24 horas corridas após coleta; condições de peças, diagnóstico, pagamento, garantia e aprovação preservadas.
- Deslocamento vigente: até 15 km conforme modalidade; excedente R$ 2,00/km informado e aprovado antes do agendamento. Distância, deslocamento, urgência, coleta e entrega impactam orçamento; não inventar novos preços logísticos.
- Garantia da mão de obra registrada; peças seguem fornecedor/fabricante. Nenhum serviço sem aprovação.

## API para as demais frentes

- `commercialConfig.attendanceRates`: `normal`, `emergency`, `overnight`, `timezone`, `hourlyRule`, `unpricedWindowLabel`. Cada faixa declara `pricing`, `unitMinutes`, `startMinute`, `endMinute`, `priceLabel` e valor numérico (ou mínimo/máximo da madrugada).
- `getAttendanceRate(localMinute, isEmergency?)`: recebe minuto local explicitamente confirmado, entre 0 e 1439, não consulta relógio nem infere urgência ou localização. Retorna união discriminada `AttendanceRate | null`. Exemplos: 599 → null; 600 → normal; 1019 → normal; 1020 → emergency; 1320 → overnight; 479 → overnight; 480 → null; 480 com urgência confirmada → emergency; 1320 com urgência confirmada → overnight. Nenhum retorno representa preço final ou autorização.
- `commercialConfig.assembly.conventional/gamer`: `priceValue`, `priceLabel`; a UI deve prefixar “a partir de”.
- `FAIXAS_ATENDIMENTO`, `REGRA_HORARIOS_ATENDIMENTO`, `HORARIO_NORMAL_LABEL`, `VALOR_EMERGENCIAL_HORA_LABEL`, `VALOR_MADRUGADA_HORA_LABEL`, `VALOR_MONTAGEM_PC_CONVENCIONAL_LABEL`, `VALOR_MONTAGEM_PC_GAMER_LABEL` em `precosConfig.ts`; `POLITICA_TARIFARIA` em `politicaComercial.ts`.
- Compatibilidade: `presentialVisit.priceValue/priceLabel/maxMinutes/timeLabel` agora representam a entrada normal, não pacote de duas horas; `VALOR_PACOTE_2H_LABEL` é um aviso textual sem preço fixo (deprecated). ID `visita-2h` se mantém exclusivamente técnico até conciliação dos consumidores e dados históricos. Não usar esse ID como rótulo de produto. Não recalcular históricos, propostas aprovadas ou ordens já registradas.

## Validação focal

Node nativo: sintaxe aprovada; 20 casos explícitos (fronteiras e entradas inválidas), 2.880 classificações minuto/urgência, valores, labels, unidades e invariantes de cobrança/coleta/deslocamento aprovados. Não equivale a verify/build/deploy:check integral.

Primeiro CI da PR #612: 1.169 testes aprovados e 6 falhas em quatro suítes; os testes da política anterior e OS descritos abaixo permanecem fora da fronteira. Prettier e sintaxe da fonte comercial verificados localmente na revisão; rótulo de duração compactado para reduzir o comprimento dos metadados gerados, sem alterar a janela de atendimento. Diagnóstico mantido como valor independente. Gates integrais devem ser reexecutados.

## Conciliação de consumidores e gates — fora da fronteira R2 F2

A main de base `e6b6d711e998702198ea2c36b4087176d6498a0d` contém expectativas explícitas da tarifa revogada:
- `src/lib/precosConfig.test.ts`, `src/lib/funnel/triageMachine.test.ts`, `src/lib/funnel/triageMigration.test.ts`: testes exigem R$ 199,99/2 horas.
- `src/lib/os/modalidadeOs.test.ts`: duas asserções proíbem a presença do rótulo de visita no resumo de coleta/3D. A entrada normal passa a compartilhar o número do diagnóstico (R$ 99,99), que deve continuar no resumo; verificar o contexto da modalidade, não a coincidência de preço.
- `scripts/check-politica-atendimento.mjs`: verificação textual legada exige o preço e duração anteriores na fachada.
- `src/lib/fichaComercial.ts`, `src/lib/os/modalidadeOs.ts`, `assets/js/lead-engine.js` e consumidores da apresentação antiga: conciliar labels/duração e estados legados, sem reprecificar histórico.
- `public/llms.txt` e `public/llms-full.txt`: regenerar pela cadeia oficial; não editar artefatos manualmente.
- Frentes de página, conversão, SEO e funil: substituir eventuais cópias da opção estendida e divulgar faixas/montagem com contexto (incluindo metadados, schema e termos), usando a API acima. Não declarar que todas as páginas já refletem a regra.

**Gate:** rodar os gates oficiais no candidato final. Qualquer expectativa incompatível, conteúdo contraditório ou inventário desatualizado bloqueia integração/publicação; atualizar testes para o contrato novo sem suprimir verificações. Esta frente não altera arquivos fora da fronteira, não desativa gates, não publica preço antigo nem aprova merge parcial. Base após #602 e a recuperação de erros (mesmos seis blobs comerciais); PRs paralelas mantêm independência; o documento registra o delta comercial, não uma release confirmada.

## Retomada de integração — 03/12/2026

Após autorização do proprietário para integrar à main, o candidato de integração reúne F2 (#612, `2f1a11df8906d8820f397569e2747f1830d5afe7`), catálogo F3 (#616, `a245de0eb0cc63a15957329e1256297d1a806076`) e consistência F5 (#615, `bc79bef7cd025a053e6c143a9efbf581d1244e5c`). Os deltas F3/F5 não se sobrepõem. As branches originais ficam preservadas; não se mistura a release visual em andamento F1.

Conciliação: ficha comercial, banner e preço da visita, FAQ, clusters e páginas de categoria, termos/aceites da OS, triagem e resumo PJ, opção de duração do motor legado, geradores estáticos de conteúdo e metadados. Sem alterações a rotas, armazenamento de OS histórica, cobrança automática, autenticação, gates de CI ou thresholds. Testes de quatro suítes migrados ao novo contrato, com asserções explícitas de preço/duração/janela, ausência de oferta revogada e distinção entre visita e diagnóstico. Acrescentadas 2.880 classificações de horário e urgência; gates comerciais legados passam a validar as regras canônicas atuais em vez das strings revogadas. Não executar merge parcial: candidato integrado aguarda testes oficiais e conciliação das frentes ainda em andamento.
