# F4 — Contrato E2E do chat de triagem (Home OTI)

**Base F3:** `main` em `384affb3`. **Issue:** #549; integração candidata #548.
Este documento define o aceite; não declara homologação nem autoriza deploy.

## Preparação (sem envio real)

- Testar o build SSR da Home (`/`), com dados sintéticos e UTMs de QA.
- Isolar respostas de IA/capability por mock na fronteira HTTP ou server function real do candidato; bloquear gateway real, telemetria externa, escrita de leads e navegação para WhatsApp. Não usar credenciais de produção.
- Ler modalidade e preço do motor `getPricingRules` e de `config/commercial-policy.mjs`, não da IA. Usar o modal de triagem existente; nenhum funil paralelo.
- Evidenciar navegador, viewport, cenário, SHA, resultado e trace/screenshot de falha sem PII.

## Cenários obrigatórios

| Cenário | Ação | Resultado esperado |
| --- | --- | --- |
| Happy path | Na Home, digitar “Meu notebook não liga” (fixture técnica); enviar pelo teclado; mock retorna diagnóstico estruturado válido. Clicar em Continuar Atendimento/Continuar para agendamento. Confirmar somente os dados ainda ausentes, passar pelos aceites e abrir revisão. | Resposta anunciada em `aria-live`, com serviço preliminar. Modal contextual mantém rota/atribuição, pré-preenche PC/notebook e sintoma compatível; não inventa bairro nem sobrescreve escolhas confirmadas. A primeira etapa incompleta é exibida; termos nunca pulados. Revisão mostra Coleta e entrega e mínimo canônico de R$ 299,99 (a confirmar contra a política comercial do SHA). Observação e prévia são coerentes e sanitizadas. Parar antes de “Agendar agora”; zero navegação/WhatsApp e zero lead real. |
| Sem env de IA | Habilitar a Home normalmente em ambiente isolado, retirar a chave de IA de servidor e simular resposta de indisponibilidade/capability falsa. Inspecionar o HTML antes da hidratação e a Home hidratada. Digitar um sintoma reconhecível. | Textarea SSR original “Descreva o problema” e botão “Indicar serviço” continuam disponíveis; resposta local single-shot sem alegar IA, ou triagem manual se inconclusiva. Sem spinner indefinido, sem chave no cliente e sem chamada ao provedor real. |
| Gateway 429 | Mockar HTTP 429/código de rate limit do caminho usado pelo chat e pelo single-shot; enviar fixture. | Mensagem amigável “Muitas consultas agora. Tente novamente em instantes.”, rascunho preservado, opção de triagem manual utilizável (incluindo fallback local quando aplicável). Sem retry automático em loop, sem travamento, erro técnico bruto ou WhatsApp real. |

## Matriz e critérios de aceite

- **390 / 768 / 1440 CSS px** (alturas sugeridas: 844 / 1024 / 900), Chromium / Firefox / WebKit; executar cada cenário em cada combinação, incluindo `reducedMotion: "reduce"`. Verificar também pré-hidratação com bundles atrasados e JavaScript desabilitado: textarea SSR sem envio do relato por URL.
- Teclado: Tab e Shift+Tab, Enter/Espaço nos controles, foco visível, abertura do modal, foco contido, Escape volta ao chat sem perder rascunho e reabertura preserva dados. Sem rolagem horizontal/overflow, chat e modalidade/preço legíveis, sem animação/scroll suave forçado em reduced-motion; axe WCAG 2A/2AA sem violações sérias/críticas na região.
- Privacidade: relato, PII e extração não aparecem em URL de navegação/analytics/logs. Dados de sessão limitados, aviso factual de persistência na revisão e compor link de WhatsApp apenas após revisão explícita; testes inspecionam a prévia ou o link mockado, nunca navegam ao destinatário.
- Aceite F3: executar `npx vitest run --project unit src/lib/funnel/__tests__/chatBridge.test.ts`; oito casos verdes, sem skips/expected-failure. Aceite F4: matriz acima verde, `npm run verify` → `npm run build` → `npm run deploy:check` (+ `test:a11y`), security/brand-isolation/trust-claims/ai-images e Lighthouse mobile com baseline LCP/TBT, smoke de preview. Publicação separada, somente com confirmação do dono.

## Estado desta rodada de QA

- Base `384affb3`: suíte existente `src/lib/funnel/chatBridge.test.ts` = 10/10 PASS. A nova suíte exata = 5/8 PASS. Casos 02, 05, 07 vermelhos: equipamento inválido limpa aceites do estado existente; bairro não confirmado pode ser aplicado; notas ainda retêm os dois tipos de PII sintética. São testes de contrato, não falhas esperadas.
- A API atual expõe `firstMissingStep` (equivalente ao startStep) e `options.suggested` (proveniência sugerida; ausência representa escolha explícita), não um campo `fieldOrigins`. Os testes exercem o runtime real.
- #548 possui `e2e/home-chat-triagem.spec.ts` com matriz de widths, fallbacks, SSR e revisão, ainda não integrado à main. Seu CI 47006433562 falhou na integração antes de E2E/Lighthouse. Nenhum resultado F4 verde inferido.
- **No-go:** corrigir os três contratos em micro-rodada F3 própria (fora do escopo desta PR de QA), validar novamente sem alterar assertions; depois executar F4 no candidato integrado. Nenhum acesso a dados reais nem envio de mensagens nesta rodada.
