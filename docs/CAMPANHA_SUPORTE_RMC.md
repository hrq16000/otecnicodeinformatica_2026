# Campanha permanente — suporte de informática em Curitiba e RMC

**Código:** `OTI-CAMPANHA-SUPORTE-RMC-R1-20261201`  
**Portal:** O Técnico de Informática — https://otecnicodeinformatica.com.br  
**Landing R2:** `/oferta-suporte-curitiba` (integrada via PR #479 e refinada pela PR #482).  
**Estado:** rota responde no domínio oficial; a versão pública inspecionada ainda exibe pop-up global indevido. A versão correspondente ao HEAD atual da `main` ainda não teve publicação confirmada nem smoke completo.

## Oferta permanente

### Suporte remoto — R$ 99,99
- Cobrança somente se o problema compatível for resolvido em até 20 minutos, contados do início da sessão autorizada.
- Se não houver resolução nesse limite, a sessão é encerrada sem cobrança.
- Qualquer continuidade exige nova proposta e autorização prévia.
- Elegibilidade: equipamento liga, sistema inicia e há conexão estável; foco em software e configuração.
- Não inclui reparos físicos, peças ou recuperação de dados em mídia danificada.

### Visita técnica presencial — a partir de R$ 99,99
- Atendimento inicial de até 20 minutos no endereço por R$ 99,99.
- Opção estendida de até 2 horas por R$ 199,99.
- O valor remunera o tempo técnico aplicado; não promete solução universal.
- Tempo adicional ou mudança de escopo exige nova proposta e autorização.
- Deslocamento de até 15 km conforme modalidade; excedente de R$ 2,00/km, informado e aprovado antes do agendamento.
- Peças, componentes, licenças e materiais não inclusos.

### Coleta e entrega
- Mínimo pré-aprovado de R$ 299,99 preservado.
- Diagnóstico, condições de cancelamento, peças e demais termos seguem a política vigente.

## Cobertura
Curitiba e cidades metropolitanas já promovidas pelo portal: São José dos Pinhais, Pinhais, Colombo, Araucária e Campo Largo. Demais municípios da Região Metropolitana de Curitiba mediante consulta de agenda e deslocamento. Não anunciar unidade física ou disponibilidade garantida em todas as localidades.

## Direção da campanha
- Não usar Black Friday: a oferta é permanente.
- Mensagem principal: problema de informática? escolha suporte remoto por R$ 99,99 se resolvido em até 20 minutos ou atendimento presencial a partir de R$ 99,99 para até 20 minutos; opção presencial estendida de até 2 horas por R$ 199,99.
- CTA principal: abrir o funil contextual desta página; o WhatsApp é a etapa final, após triagem, resumo e revisão explícita.
- Preservar rastreamento de origem/campanha sem incluir dados pessoais em URLs ou analytics.
- Não confirmar horário nem disponibilidade automaticamente.

## Próximas rodadas
1. **R1 — Política comercial:** consolidar fontes, regras e pontos públicos de preço.
2. **R2 — Landing:** criar a página comercial dedicada, mobile-first, com FAQ, interlinks, WhatsApp e atribuição.
3. **R3 — Homologação/publicação:** gates, QA 390/768/1440, acessibilidade, smoke, confirmação do deployment e aprovação do disparo.

Nenhuma PR deve ser integrada nem campanha enviada antes da homologação e aprovação correspondentes.

## Microrrodada R1 — reconciliação residual (01/12/2026)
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


## 02/12/2026 — correção final de conversão e pop-ups da landing
- **Base atual da main na abertura da rodada:** `f7e1139936f9d1e0bb93073893a265176daccd0f`; PR #479 integrada em `91bc37e8`, PR #482 integrada em `f24df67c`, PR #481 integrada em `f7e11399`.
- **Funil:** os cinco CTAs próprios da landing já usam `data-wa-funnel="required"`, origem única e preset contextual. Header (desktop/mobile) e CTA primário do rodapé também recebem `editorialContext` específico da campanha e abrem o mesmo funil. O interceptador canônico impede navegação direta ao WhatsApp após hidratação; o href externo permanece apenas como fallback SSR/sem JavaScript. O E2E valida as entradas em 390/768/1440.
- **Problema confirmado em produção:** o `SocialProofProvider` global injeta `ExitIntentPopup` com diagnóstico grátis, desconto, contador regressivo e resposta em cinco minutos, além de mensagens de disponibilidade/escassez sem fonte de agenda validada.
- **Correção desta rodada:** desabilitar o `SocialProofProvider` somente em `/oferta-suporte-curitiba`, preservando o comportamento das demais páginas; reforçar E2E para os cinco CTAs e ausência de notificações/pop-up nesta landing.
- **CI observado na main:** run `46798940234`; unit, build e E2E bloqueante concluídos com sucesso; Lighthouse skipado por regra do workflow; shards E2E observacionais ainda em execução, com falhas observacionais já registradas. Não transformar falha observacional em falha do gate bloqueante sem evidência.
- **Publicação:** a rota responde no domínio oficial, mas o conteúdo público observado ainda contém o pop-up indevido. O projeto Lovable existente mostra builds falhos/prévia desatualizada para pushes recentes; Vercel não reconhece projeto ligado a este repositório. Não declarar deploy da main atual até confirmar SHA de produção e smoke.
- **Sem disparo:** nenhuma mensagem foi enviada aos grupos de WhatsApp.


## 02/12/2026 — refinamento UX, responsividade e acessibilidade da landing
- O resumo de suporte remoto no Hero agora declara o preço canônico, o limite de remote.maxResolutionMinutes minutos contado do início da sessão autorizada e a ausência de cobrança quando não houver resolução. A fonte `config/commercial-policy.mjs` não foi alterada.
- O aviso comercial abaixo das modalidades usa `text-slate-600` sobre o fundo claro, corrigindo o contraste do texto pequeno.
- O E2E da landing percorre os cinco CTAs reais (Hero, remoto, presencial, cobertura e final) em 390, 768 e 1440 px; exige abertura do mesmo funil, origem correta, preset contextual, URL/UTMs preservadas e nenhuma navegação externa antecipada ao WhatsApp.
- A mesma suíte verifica ausência de overflow horizontal nos três viewports. A rota foi incluída na auditoria axe-core de rotas públicas.
- A PR #484 reúne a supressão de pop-ups não comprovados, o contexto do Header/Footer e estes refinamentos. Aguardar CI do novo HEAD; merge e publicação continuam bloqueados até gates e smoke oficial.
