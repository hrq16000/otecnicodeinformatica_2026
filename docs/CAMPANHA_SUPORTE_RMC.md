# Campanha permanente — suporte de informática em Curitiba e RMC

**Código:** `OTI-CAMPANHA-SUPORTE-RMC-R1-20261201`  
**Portal:** O Técnico de Informática — https://otecnicodeinformatica.com.br  
**Landing R2:** `/oferta-suporte-curitiba` (implementada na PR #479; aguardando gates e publicação).  
**Estado:** contrato R2 aprovado pelo proprietário em 03/12/2026; validação e publicação da nova versão pendentes. O histórico das rodadas anteriores fica preservado abaixo. Ver [política R2](OTI-R2-F2-COMMERCIAL-POLICY-20261203.md).

## Oferta permanente

### Suporte remoto — a partir de R$ 99,99 no horário normal (10h às 17h)
- Cobrança somente se o problema compatível for resolvido em até 20 minutos, contados do início da sessão autorizada.
- Se não houver resolução nesse limite, a sessão é encerrada sem cobrança.
- Qualquer continuidade exige nova proposta e autorização prévia.
- Elegibilidade: equipamento liga, sistema inicia e há conexão estável; foco em software e configuração.
- Não inclui reparos físicos, peças ou recuperação de dados em mídia danificada.

### Visita técnica presencial — a partir de R$ 99,99
- Atendimento inicial de até 20 minutos no endereço, a partir de R$ 99,99 no horário normal (10h às 17h).
- O pacote fixo anterior de duas horas foi descontinuado. Qualquer tempo adicional depende de orçamento aprovado.
- O valor remunera o tempo técnico aplicado; não promete solução universal.
- Tempo adicional ou mudança de escopo exige nova proposta e autorização.
- Deslocamento de até 15 km conforme modalidade; excedente de R$ 2,00/km, informado e aprovado antes do agendamento.
- Peças, componentes, licenças e materiais não inclusos.

### Emergencial e madrugada
- Atendimento emergencial ou das 17h às 22h: R$ 299 por hora; das 22h às 08h: R$ 499 a R$ 599 por hora (faixa da madrugada prevalece).
- Das 08h às 10h, sem urgência expressamente confirmada, não há tarifa normal definida. Não presumir valor ou disponibilidade.
- Montagem convencional simples a partir de R$ 199; montagem gamer a partir de R$ 349. Não confundir montagem com pacote de atendimento.

### Coleta e entrega
- Mínimo pré-aprovado de R$ 299,99 preservado.
- Diagnóstico, condições de cancelamento, peças e demais termos seguem a política vigente.

## Cobertura
Curitiba e cidades metropolitanas já promovidas pelo portal: São José dos Pinhais, Pinhais, Colombo, Araucária e Campo Largo. Demais municípios da Região Metropolitana de Curitiba mediante consulta de agenda e deslocamento. Não anunciar unidade física ou disponibilidade garantida em todas as localidades.

## Direção da campanha
- Não usar Black Friday: a oferta é permanente.
- Mensagem principal: problema de informática? No horário normal (10h às 17h), suporte remoto ou presencial a partir de R$ 99,99 por até 20 minutos, respeitando as condições de cobrança, escopo, deslocamento e autorização. Informar a faixa emergencial ou da madrugada antes do agendamento.
- CTA principal: consultar compatibilidade, cobertura e disponibilidade pelo WhatsApp.
- Preservar rastreamento de origem/campanha sem incluir dados pessoais em URLs ou analytics.
- Não confirmar horário nem disponibilidade automaticamente.

## Próximas rodadas
1. **R1 — Política comercial:** consolidar fontes, regras e pontos públicos de preço.
2. **R2 — Landing:** criar a página comercial dedicada, mobile-first, com FAQ, interlinks, WhatsApp e atribuição.
3. **R3 — Homologação/publicação:** gates, QA 390/768/1440, acessibilidade, smoke, confirmação do deployment e aprovação do disparo.

Nenhuma PR deve ser integrada nem campanha enviada antes da homologação e aprovação correspondentes.

## Histórico da política anterior — superado pelo contrato R2 de 03/12/2026

Os registros abaixo são evidência histórica e não constituem oferta vigente.

### Microrrodada R1 — reconciliação residual (01/12/2026)
- PR oficial #479 e branch existentes preservados; quatro commits anteriores aproveitados, seguidos de três commits de correção/hardening.
- Corrigidos termos, políticas, FAQs locais, banners (incluindo condição de resolução no mobile), agendamento, chat, fichas de preço, conteúdo editorial diretamente contraditório e fontes SSR/LLMs; corrigido o texto duplicado "até até". As descrições serviço × bairro foram encurtadas, mantendo paridade estática/runtime.
- Triagem e OS: visita com valor e limite canônicos, deslocamento e autorização de adicionais; mantidos os identificadores e fluxos existentes. A OS atual continua com visita, laboratório e impressora 3D; suporte remoto permanece na triagem, sem introdução de nova modalidade persistida nesta rodada. Mínimos de coleta e 3D mantidos, sem misturar visita no resumo de 3D.
- Validação local: 51/51 testes direcionados (preços, triagem, migração de estado e OS); gates de política e ficha comercial aprovados; auditoria de metadados sem erros (74 avisos de tamanho). Biome e motion passaram na execução do verify. O verify integral foi interrompido por tentativa de acesso a endpoint externo não verificado; o build chegou à etapa que exige Bun, ausente no ambiente. Não houve confirmação de build, deploy:check, CI remoto ou QA visual.
- **Gate de homologação R1 permanece fechado.** Não integrar, publicar, iniciar R2 ou enviar mensagens. Próxima ação: ambiente de CI apto, validação segura dos testes integrais, build, deploy:check, QA e aprovação.

## Atualização de homologação R1 — 01/12/2026
- Fonte comercial única: `config/commercial-policy.mjs`; `src/lib/config/commercial.ts` é a fachada consumida pelo frontend e `scripts/lib/commercial-policy.mjs` atende aos scripts Node.
- Corrigida a causa raiz do build SSR: scripts Node não podem importar diretamente módulos `.ts` sem loader; os geradores de LLM/prerender agora leem o JSON canônico.
- Inventário E-E-A-T atualizado após as mudanças de copy: 249 ocorrências (105 comprovadas, 21 institucionais, 123 condicionais, 0 removidas, 0 pendentes).
- Dependência transitiva crítica `cross-spawn` atualizada de 7.0.6 para 7.1.2 em `package-lock.json` e `bun.lock`; aguardar Security audit e instalação congelada.
- Commits de hardening: `88050ec`, `3dc2ffe`, `d4cb526`. A CI do último HEAD ainda precisa confirmar os gates.
- R1 permanece sem homologação final até CI, build, gates locais e QA visual aprovados. Não houve merge, publicação nem disparo.


## Implementação da landing R2 — 01/12/2026
- Criada a rota `src/routes/oferta-suporte-curitiba.tsx` na PR #479, com layout responsivo, modalidades remoto/presencial, regras comerciais derivadas da fonte canônica, cobertura Curitiba/RMC, processo de triagem, FAQ e CTA WhatsApp com tracking.
- Conciliação comercial posterior: atendimento presencial passa a exibir entrada de R$ 99,99 para até 20 minutos, mantendo a opção estendida de até 2 horas por R$ 199,99; fonte canônica, OS, home, preços e landing devem refletir os dois níveis sem confundir tempo técnico com garantia de resolução.
- Incluídos links relacionados para atendimento remoto, atendimento domiciliar, preços e áreas atendidas.
- Adicionado link da landing ao rodapé público e incluída a URL no manifesto de sitemap curado e nos metadados estáticos de prerender.
- Commit inicial da landing: `9d5a3a0`; complementos: rodapé `879fa8e`, sitemap `3e18798`, metadados `cf06dac`.
- **Não declarar publicada:** a PR permanece aberta; aguardar regeneração de routeTree pelo build, CI completo, QA responsivo e publicação oficial.
