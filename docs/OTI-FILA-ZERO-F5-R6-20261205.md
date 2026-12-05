# OTI-FILA-ZERO-F5-R6-20261205 — saneamento residual

## Limites e base

Candidata integradora #658, SHA exato `85a07397bb037228fbd04f8d9235fd226dd0b9b5`.
PR histórica #657 R5 `12a5eab26d108b22c23f262590e5870fc654892e` já é ancestral da base. Não refazer CAS, recibos, RBAC, conversão, rascunhos, telefone, paginação, reconciliação ou importação de laudos. Sem main, deploy, SQL real, cobrança, importação, mensagem, credencial ou conector ativo. LP4–LP7 e kit Windows R2.1 congelados.

## Matriz única de decisão comercial

Fonte executável: `config/commercial-policy.mjs`; fachada TS `src/lib/config/commercial.ts` / `src/lib/precosConfig.ts`; fachada Node `scripts/lib/commercial-policy.mjs`. A issue #611 e o contrato R2 F2 de 03/12 documentam aprovação. Não substituir ou arredondar a tabela unilateralmente.

| Condição | Vigente (fonte canônica / #611) | Conflito ou ausência de decisão | Consumidores / ação |
| --- | --- | --- | --- |
| Normal 10–17h | Remoto ou presencial, a partir de R$ 99,99, até 20 min; remoto normal sem resolução encerra sem cobrança; presencial remunera tempo | Pacote fixo antigo de R$ 199,99/2 h revogado; adicionais somente com nova proposta | Home, campanhas, FAQs, catálogo, ficha, triagem, termos, OS/recibos: conservar regra; remover apresentação residual de pacote/precificação de serviço |
| Emergencial ou 17–22h | R$ 299/h; confirmação antes da execução | Instrução arredondada anterior R$ 300/h; não trocar | Fonte, FAQ, catálogo, campanha, mensagem e orçamento: preservar R$ 299 |
| Madrugada 22–08h | R$ 499–599/h; faixa prevalece sobre emergência | Instrução arredondada anterior R$ 500–600/h; não trocar; critério dentro da faixa indefinido | Mesmos consumidores; manter faixa, não calcular cobrança |
| 08–10h | Sem tarifa normal definida; urgência expressa conforme regra | Continuidade, fracionamento, feriados, dias especiais sem tarifa aprovada | Agenda, orçamento, administração; pedir decisão, não presumir |
| Montagem | Convencional simples a partir de R$ 199; gamer a partir de R$ 349 | Valores antigos de configuração inteira R$ 1.800/3.500/5.000 sem contrato de fornecimento; workstation sob orçamento | Página legada, catálogo, ficha: separar mão de obra e peças; nenhum preço fechado |
| Diagnóstico e coleta | Diagnóstico próprio R$ 99,99 quando aplicável; coleta/entrega mínimo pré-aprovado R$ 299,99, não preço universal do reparo; cancelamento até 24h corridas após coleta | Página/FAQ antiga de desistência sem limite; formulário legado apresenta diagnóstico por desistência sem especificar janela. Confirmar se, e em que situações, diagnóstico é cobrado dentro da janela; não arbitrar | Página e schema alinhados; formulário/Gate e mensagens legadas precisam de revisão coordenada da copy de aceite, sem mudar o funil homologado |
| Cobertura e deslocamento | Operação própria Curitiba/RMC sob disponibilidade; remoto compatível; demais regiões condicionadas a parceiro elegível/disponível; até 15 km conforme modalidade, excedente R$ 2/km aprovado antes | #399 modelo nacional propõe outros raios, taxas, repasses e preços; #421 não prova cobertura | Páginas, landing, FAQ, catálogo, diretório; não publicar disponibilidade ou tarifa nacional |
| Rede nacional #399 (proposta histórica, não vigente) | Não ativada | R$ 159,99/1h (R$ 9,99 operação), R$ 359,99 urgência (R$ 29,99 operação), R$ 69,99 adicional, distâncias 3/30 km e faixas por km; incidência, repasse, cancelamento, reembolso, notas e rodízio pendentes | Decisão comercial/jurídica e autorização; nenhum checkout, taxa, cobrança ou rodízio nesta rodada |

## Evidência e correções de código

- #610/#611/#614: `ColetaEntrega.tsx` tinha FAQ de desistência sem limite, Offer.price fixo e segunda especificação incondicional. A apresentação agora usa a regra canônica de cancelamento e PriceSpecification.minPrice derivado da fonte; não promete devolução funcionando, preço fechado ou execução automática. O espelho estático menciona a mesma condição e disponibilidade, usa valores canônicos e não declara remoto imediato. Preservar a paridade e gates no integrador.
- `servicosCore.ts` e metadata de formatação: mesmo texto sem preço duplicado, preservando parser literal do gate. `servicosLocal.ts` e `GeoSpecificFAQs.tsx`: valor do diagnóstico pela fachada, condicionado à modalidade e não confundido com reparo.
- `HomePricingBlock.tsx`: retirar preço de formatação sem aprovação e âncora fixa de remoção de vírus; usar preço normal e escopo atuais; não alterar layout, motion ou páginas congeladas. `MontagemPc.tsx`: mão de obra convencional/gamer canônica e workstation sob orçamento; peças separadas. `ComputadorNaoLiga.tsx`: coleta pode ser necessária; não anunciar diagnóstico fixo para equipamento que não liga. Bloco local CIC: não redigitar visita ou prometer escopo.
- Contratos já presentes, sem reimplementação: catálogo lê a fonte canônica; Home FAQ inclui regras horárias via REGRA_SUPORTE_REMOTO / NOTA_VISITA_PRESENCIAL; campanha /oferta-suporte-curitiba usa fachada, regra normal e faixas; `precosConfig.test.ts` valida 2.880 combinações minuto/urgência; `fichaComercial.ts` usa preços da fachada; `assets/js/lead-engine.js` consome commercialConfig; administração não reprecifica histórico. Não editar máquina da triagem nem cópias congeladas.

## Lead, OS, documentos, auditoria e exportação — handoff F1

O contrato F2 R5 registra `requires_coleta` e `wa_message`, mas não uma modalidade estruturada completa. `seoJourney.functions.ts` cria OS a partir do UUID persistido, copia contexto comprovado, verifica RBAC/QA, unicidade e vínculo; não copia modalidade não comprovada. Não extrair modalidade de texto, de clique, nem inferir remoto/presencial pela ausência de coleta. Não preencher legado.

Proposta aditiva, **não implementada em SQL nem no funil**: acordar enum fechado de modalidade **confirmada** e distinção de recomendada/orientação/indeterminada com F1; validar servidor e origem do aceite, permitir nulo em legado, persisti-la no mesmo recibo idempotente, copiar somente a confirmação válida para OS autorizada, preservar confirmação administrativa se já existente e não retroagir. F1 deve coordenar migration/testes de RLS, atomicidade, readback/recibo, revogação, auditoria, unicidade e exportação autorizada exclusivamente em ambiente isolado. Não introduzir migration concorrente. Nenhuma associação heurística de texto ou PII.

R5 evidencia recibos idempotentes, reconciliação e exportação agregada sem PII; laudo JSON/HTML local com proveniência e SHA-256 (não assinatura). Preservar. Homologação de persistência/auditoria/Edge real depende de F1, credenciais e ambiente autorizado; mocks não são prova de produção.

## Diagnóstico 360° (#625) — plano de homologação física, não realizada

O workflow `.github/workflows/oti-diagnostico360-windows.yml` já reconstrói e verifica ZIP/sha256, executa autoverificação, WinForms e coleta VM com par HTML/JSON e conteúdo embutido. `tools/oti-diagnostico360/LEIA-ME.md`, TESTAR-OTI.cmd, INICIAR-OTI.cmd e COLETAR-OTI.cmd já suprem os auxiliares necessários. Não alterar nem reempacotar o R2.1.

| Cenário físico (todos pendentes de execução autorizada) | Procedimento e evidência mínima |
| --- | --- |
| Windows 10 e 11 compatíveis / PowerShell 5.1, desktop e notebook | Confirmar SO/arquitetura, hash do ZIP/manifesto, extração íntegra, selftest e interface. Registrar versão, exit code e falhas; sem contornar política corporativa |
| Armazenamento SATA/HDD, SATA SSD, NVMe; conectividade e telemetria variável | Coleta passiva, cotejar identificação/saúde com ferramentas nativas e documentação do fabricante; diferenciar informação indisponível, erro e valor real; nunca realizar leitura ativa em unidade frágil |
| Bateria/temperatura/sensores, RAM, CPU, vídeo e adaptadores | Cotejar dados efetivamente retornados; não transformar ausência de sensor em normalidade. Testes opcionais pequenos somente com autorização/backup e elegibilidade conforme o kit; não são certificação de hardware |
| Sessão sem administrador, equipamento sem telemetria, cancelamento e falha | Confirmar que resultados ausentes ou pulados ficam explícitos, que não há fallback inventado nem gravação física; registrar timeout/exit code e diagnóstico de erro |
| Saída local e reimportação | HTML/JSON da mesma coleta, schema e data, igualdade do JSON embutido, hash dos arquivos, edição/exportação local e reimportação; registrar limitações; não enviar inventário bruto a terceiros |

Guardar registros locais com autorização, remover nome, serial, rede, arquivos pessoais e outros identificadores antes de eventualmente anexar resumo ao GitHub. Status de cada cenário: NÃO EXECUTADO. Assinatura de código e validação física dependem de equipamento e credencial/autorização apropriados. Nenhuma alegação de aprovação física.

## Parceiros (#421, #399, #599)

O v2 offline já valida geografia com registro local, proveniência categórica, deduplicação, elegibilidade, bloqueios e revogação; `shared-service-catalog.server.ts` mantém piloto server-side desligado por padrão, credencial específica, prazo, versão, validação de portal e fallback local. Não reimplementar nem ativar. Lacuna comprovada: o envelope v2 não declara portal de origem/destino e a flag de consentimento da própria origem não comprova autorização da finalidade no destino. O contrato v3 aditivo `reviewEncontreyPartnerImport` exige origem Encontrey, destino OTI, autorização explícita da fonte e pares opacos de consentimento confirmados pelo operador de forma independente. Reutiliza a revisão v2, contagens agregadas, revogação e dedup; nenhum registro criado/ativado, nenhum contato/URL pessoal e nenhuma associação com disponibilidade. Não usar v2 isoladamente para importar do portal antigo. Os testes v3 são sintéticos, não declaração de autorização real.

## Separação de pendências

| Classe | Trabalho restante / responsável |
| --- | --- |
| Decisão comercial | Resolver arredondamentos R$ 299/499–599 versus instruções anteriores; hora não precificada, critérios e condições de desistência; contrato nacional e jurídico/financeiro |
| Contrato SQL e autorização | Campo modalidade confirmado, tipos, consumo transacional e RLS: somente F1 com F2, sem schema real; auditoria e exportação com autorização |
| Banco/credencial | RLS e Edge efetivos, sessão/token, prova remota autorizada; preservar fail-closed |
| Equipamento | Todos os cenários físicos #625, resultados, falhas e assinatura; nenhum hardware real disponível nesta rodada |
| Acesso e consentimento | Exportação administrativa autorizada da origem, inventário real, base legal/consentimento específico, validação e titularidade; não confundir com outro portal/WordPress |
| Ativação externa | Conector desligado, homologação API protegida, aprovação e credencial própria; nenhuma indisponibilidade deduzida de ausência de dados; sem cadastro em massa |
| Homologação de código | Novos testes focais de apresentação e revisão v3; CI GitHub do novo SHA, SSR, gates no integrador. Não atribuir o CI da R5 ao delta R6. |

Handoff: delta exclusivamente para a PR integradora #658, respeitando a propriedade das frentes e preservando LPs/SEO (F4: alterações pontuais de metadata/espelho, não editar artigos). Issues permanecem abertas, pois integração, decisões e homologações externas não concluídas.
