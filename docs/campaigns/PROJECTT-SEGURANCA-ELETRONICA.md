# PROJECTT — Segurança Eletrônica

**Código de rastreio:** `PROJECTT-CINEMATIC-V3-PR746-20261212`  
**Repositório:** `hrq16000/otecnicodeinformatica_2026`  
**PR proprietária:** [#746](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/746)  
**Rota:** `/seguranca-eletronica`  
**URL de produção prevista:** `https://otecnicodeinformatica.com.br/seguranca-eletronica`

## Escopo visual

A rota mantém a apresentação cinematográfica V3 original da campanha OTI × PROJECTT, com cenas, mídia, controles de movimento e CTAs contextuais. A campanha permanece `noindex`, adequada a tráfego direcionado, e conserva um funil próprio, separado da triagem de assistência técnica.

## Descoberta e navegação

A campanha possui pontos de entrada internos, sem misturar sua oferta com a triagem de informática:

- Menu principal **Empresas** → coluna **Segurança eletrônica** → **Segurança eletrônica (OTI × PROJECTT)**. A mesma definição alimenta o menu desktop e as navegações mobile.
- Home → faixa secundária **Outras especialidades** → **Segurança eletrônica (OTI × PROJECTT)**. A chamada permanece discreta e não altera o hero nem a vitrine principal de informática.
- Página `/empresas` → card contextual **Segurança eletrônica e controle de acesso**, com destino direto à landing dedicada.

Todos os pontos levam a `/seguranca-eletronica`; a qualificação só começa pelos CTAs próprios da campanha. O cabeçalho e o rodapé usam a logo oficial de `brandConfig.logo`/`brandConfig.logoAlt`; nenhum ícone improvisado substitui a marca institucional.

## Contrato do funil

A interface de avaliação é uma apresentação própria da campanha; a qualificação não implementa uma máquina de estados paralela. Ela reutiliza o motor canônico empresarial do OTI por meio de `PROJECTT_TRIAGE_CONTEXT` em `src/lib/funnel/triageMachine.ts`.

- **Empreendimento e contato:** nome de contato, organização (opcional) e tipo de empreendimento.
- **Escopo:** soluções de interesse (CFTV, controle de acesso, portaria/visitantes, interfonia, alarmes, entregas, aplicativo, integração, modernização e implantação), faixa de unidades/acessos e detalhes opcionais.
- **Localidade:** componente oficial `TriageField` → `LocalidadeInput`, com autocomplete e alternativa por CEP; sem GPS automático.
- **Termos e revisão:** duas confirmações contextuais, resumo completo e mensagem final visível antes do registro.
- **Registro:** usa o `recordSubmission` existente, com idempotência, UTMs sanitizadas e confirmação de persistência. A mensagem de WhatsApp só é disponibilizada depois do registro confirmado e da ação explícita do visitante.
- **Contexto comercial:** não exibe nem importa preços, SLA ou regras de assistência técnica de informática. Escopo, orçamento, prazo e disponibilidade de segurança eletrônica são definidos após avaliação.
- **Privacidade:** texto livre não é gravado em armazenamento local do navegador. As respostas permanecem em memória enquanto a rota estiver montada; fechar e reabrir o diálogo mantém o progresso. O registro enviado pelo visitante segue o contrato de leads já existente.
- **Fallback:** após hidratação, o handler React em fase de captura intercepta os oito CTAs e abre o dialog PROJECTT sem navegar. O `href="#avaliacao"` permanece dentro da landing como fallback de navegação; sem JavaScript, o aviso `<noscript>` oferece o canal oficial como alternativa explícita. `/contato` nunca é o destino primário de um CTA da campanha.

## Contrato dos CTAs

Todos os oito CTAs possuem `data-wa-funnel="required"`, `data-wa-message` e uma localização única:

| Localização | Ponto de entrada |
|---|---|
| `header` | Navegação |
| `hero` | Hero principal |
| `service_residents` | Solução para moradores |
| `service_administration` | Solução para administradoras |
| `service_digital_access` | Acesso digital |
| `final_cta` | CTA de encerramento |
| `footer` | Rodapé |
| `sticky` | CTA flutuante |

## Acessibilidade e comportamento

- Dialog acessível com retorno de foco ao CTA de origem, Escape e scroll interno.
- Estado de movimento reduzido respeitado; controles de pausa mantidos.
- Modal responsivo, sem abrir WhatsApp antes da revisão e do registro.
- UTMs e rota de origem preservadas até o registro e o handoff.

## Contrato de SSR e indexação

A rota `/seguranca-eletronica` precisa emitir `title`, `description` e `robots=noindex, follow` já na primeira resposta SSR, inclusive em isolate frio. Por isso, a página é importada eager somente no bundle SSR por `legacyRouteElements`; no cliente, o carregamento continua dividido por rota. Não remover essa exceção sem substituir o gate E2E de HTML bruto e a validação Lighthouse de noindex.

Como a rota é deliberadamente `noindex`, não se aplica a ela a pontuação agregada `categories:seo >= 0.90`, pois o Lighthouse reduz essa categoria ao identificar que a página não deve ser rastreada. Os perfis desktop e mobile possuem uma matriz exclusiva para essa rota: preservam integralmente os gates de performance, acessibilidade, LCP, CLS, INP, FCP, TBT e TTFB; mantêm `document-title`, `meta-description` e `canonical` como erros bloqueantes; e registram `is-crawlable` como aviso esperado. O gate E2E de HTML bruto continua bloqueando se `robots=noindex, follow` não estiver presente no SSR. A exigência SEO >= 0.90 permanece inalterada para todas as rotas indexáveis.

## Evidências automatizadas

- `e2e/projectt-campaign.spec.ts`: renderização, logo institucional, cenas, `noindex`, abertura individual dos oito CTAs no funil PROJECTT, triagem canônica, LocalidadeInput, revisão sem handoff antecipado, retorno de foco e preservação ao fechar/reabrir.
- `src/lib/funnel/triageMachine.test.ts`: campos PROJECTT, validação contextual, termos, resumo e mensagem sem preços de suporte.
- Quality CI, TypeScript, Vitest, E2E, Lighthouse, budgets e segurança permanecem gates obrigatórios antes da integração.

## Continuidade — abertura resiliente do funil (31/12/2026)

- Diagnóstico do código: o download do componente só começava na ativação do CTA e o overlay de Suspense bloqueava a página enquanto carregava, sem saída no caso de falha de chunk.
- Candidata: antecipação limitada ao foco/ponteiro sobre um dos oito CTAs; a mesma promessa é reutilizada no clique, sem abrir a avaliação, registrar dados ou alterar a atribuição. Download não é iniciado automaticamente na entrada.
- Durante carregamento lento, aviso não bloqueante pode ser fechado; a resolução tardia não abre a avaliação cancelada. Falha de chunk informa que nada foi enviado e oferece recarga preservando a URL. Ao fechar o aviso ou a avaliação, foco retorna ao CTA original.
- Testes Playwright com download suspenso e abortado (UTMs QA): verificar prewarm por intenção, cancelamento, reutilização, tratamento de falha, foco e abertura normal. Não realizar registro comercial ou WhatsApp.
- Escopo exclusivo PROJECTT: sem mudança de marca, oferta, CFTV, preço, rota, noindex, mídia, integrações, infraestrutura ou campanha de anúncios. Verificação do domínio público anterior à candidata confirmou a landing existente; performance e comportamento da candidata dependem dos gates CI/preview. Nenhuma publicação inferida.
- F-S2 CFTV segue isolada na PR #773: requer confirmação comercial e homologação dos gates. F-S1 #765 já integrada.

### Homologação R2 — recuperação local e convivência com o consentimento

- Base integrada `f4171db85be359e20defe2a807fcb1c543f060e5`, candidata inicial conciliada `2c5235b6d639fde2694bb76e5ca0842ac1e1d47f`. [E2E funcional](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/53021679754/job/164177447115): 247 aprovados, 4 pulados, 3 falhas dos novos cenários, em desktop e mobile.
- Falha de chunk: o import dinâmico emite `vite:preloadError`; o recovery global de chunks recusava a falha e recarregava a rota antes da rejeição local, confirmado pelo log de navegação. A rota reivindica em capture somente erro com URL de seu próprio módulo PROJECTT durante o import; não chama `preventDefault` e mantém a rejeição para o aviso local. Listener removido ao finalizar import. Eventos de outros módulos, sem identificação inequívoca ou fora dessa janela continuam sob o recovery global.
- Falha mobile: clique real em Fechar aviso foi interceptado repetidamente pelo banner de consentimento. O aviso agora respeita a variável canônica `--consent-banner-h` e safe-area, com altura máxima/scroll; não oculta, aceita nem altera consentimento.
- Testes: prova unitária de ordenação capture/root e escopo; E2E confirma abort efetivo, documento original/UTM preservados, cookie visível e sem sobreposição, cancelamento sem reabrir e import compartilhado, SSR sem JS com CTA e canal oficial. Preservados os oito CTAs, funil, fluxo de revisão, UTMs, conteúdos, política e roteamento. CI do novo HEAD pendente; nenhuma solicitação comercial enviada, sem merge/publicação.

### Homologação R3 — contrato explícito no recovery raiz

- [E2E R2](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/53024699477/job/164187838430), HEAD `cb385951fb22dfb2979d07ec825e38bc0d4fffb4`: 250 aprovados, 4 pulados e 2 falhas desktop/mobile no abort real (aviso ausente). Cenários de consentimento e SSR sem JS passaram. Build gerou `ProjecttFunnel-vwJLFePN.js`.
- Reprodução isolada em Chromium Playwright: import nativo de `/assets/ProjecttFunnel-vwJLFePN.js` abortado por interceptação de rede, evento criado conforme helper Vite 8.3.8. Payload real: `Failed to fetch dynamically imported module: http://example.test/assets/ProjecttFunnel-vwJLFePN.js`. Ordem observada no alvo window: listener global registrado primeiro, depois listener capture registrado depois. O teste jsdom R2 não refletiu a ordenação real. 
- Agora o listener raiz consulta diretamente o contrato de propriedade enquanto o import PROJECTT está pendente. Apenas falha inequivocamente identificada pelo URL desse módulo é delegada; não cancela a rejeição nativa. Outros casos (inclusive após liberação) conservam o recovery anterior, sem alterações nos demais listeners ou outros imports. A liberação é idempotente.
- O E2E mantém a falha de rede real e comprova payload observado, evento não cancelado, documento original, foco, aviso e recarga explícita. CI R3 pendente; sem merge, publicação, envio ou alteração comercial.

## Estado de publicação

A implementação original foi integrada à `main` pela PR #746. A descoberta interna descrita acima é entregue em uma PR de continuidade. A integração de código não comprova publicação: a URL pública e o SHA efetivamente servido precisam ser confirmados separadamente.
