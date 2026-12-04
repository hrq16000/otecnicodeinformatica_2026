# OTI IA FIRST — F3 / Portal comercial

**Código:** OTI-IA-FIRST-F3-PORTAL-20261203
**Branch:** feat/ai-first-f3-portal
**Base conferida:** b70ace4521c926a6febe3da6b23a781c6315e9e0
**Contrato:** PR #592 / issue #591; F1 v1 em b5b49fbb915737e4cd5cfa99f113cf059942e090.
**Base da PR empilhada:** F2 `d47bd4aa6ac016e78080c9d26282d038addd5df3` (componente real; F1 ainda apenas contrato).
**Estado:** rodada R2 implementada; composição F2 e CTAs estendidos aos templates públicos autorizados; handoff runtime F1/F2 e homologação integrada pendentes. Não publicar isoladamente.

## 1. Feito

- Prioridade Curitiba: as ações hero, remoto, presencial, cobertura e final têm mensagens distintas e identificação estável. A região anunciada NÃO preenche a cidade do visitante nem a modalidade aprovada. Cabeçalho e rodapé recebem o contexto editorial conforme #484/#489; conteúdo, condições, valores, imagens e FAQ foram preservados.
- Serviços: hero e CTA final partem do mesmo contexto; catálogo e buscas existentes intactos.
- Empresas: removido o formulário paralelo que concatenava dados pessoais na URL e navegava diretamente ao WhatsApp. Os dois CTAs abrem o funil existente e anunciam a intenção PJ; o novo motor deverá tratar PJ como sugestão, sem adivinhar equipamento/prioridade.
- ServicoLandingLayout: o serviço canônico (data.path), o título e o público inequívoco alimentam os quatro pontos de entrada. InlineTriageCTA e MobileServicoFunnelBar recebem apenas um prop opcional do layout para marcar a âncora real, incluindo captura pré-hidratação; o CTA flutuante global não foi alterado.
- CidadeLandingLayout, BairroLocalLayout e BairroMalhaLayout: cidade/UF/bairro do catálogo são **área anunciada**, com origem pública `route_suggestion`; não inventar localização. A ação urgente e cada serviço da malha preservam sua própria intenção, sem alterar a URL via hash.
- PageHero: apenas rotas comerciais conhecidas que já usam este componente (hubs de conserto, arrumar-pc, atendimento a domicílio e cidades legadas) ganham contexto. Políticas/rotas administrativas e informativas não recebem novo fluxo.
- Nenhuma dependência, alteração de motor, Home, ErrorRecovery, ConversationalEntry, CTA flutuante global, root, preços, rotas, schema, CI ou deploy.

## 2. Adaptação de composição (F1/F2)

`src/components/commercial/portalEntryContext.ts` é apenas um view model determinístico, construído com dados públicos do template — não faz extração, não grava sessão, não chama IA e não cria modal.

- `createPortalEntry(input)` produz `PortalEntryContext`: superfície, rota sem query/hash, CTA, título, intenção, ação de campanha, serviço público opcional, sugestão de público empresarial e área sugerida, exemplos editáveis, mensagem pública.
- `curitibaEntry(action)` é a única definição das cinco ações da campanha.
- `portalCta(entry, href?)` marca as âncoras reais com o contrato de captura vigente: `data-wa-funnel="required"`, `data-cta-location`, `data-wa-message`. O href é o fallback oficial; não há redirecionamento programático ou nova sessão. Metadados `data-ai-entry-*` são públicos; não armazenar relato, endereço ou respostas nesses atributos.
- Nos oito heróis autorizados, `data-ai-entry-slot` identifica a composição do **componente real** `ConversationalEntry` da F2, logo após o texto introdutório. O `key` por rota reinicia estado ao navegar. A ação manual continua disponível também na âncora existente. PageHero só monta o composer em rotas comerciais reconhecidas.
- `portalComposerProps(entry)` adapta o view model para a API real da F2: `context` com surface, route, CTA próprio *_composer e mensagem estática; sugestões editáveis, título, placeholder, `canonicalEntryAdapter` oficial, fallback neutro de siteConfig. Não há instância/implementação adicional do motor, modal, sessão ou análise. `known` da F1 fica reservado a respostas confirmadas; não inventamos IBGE nem escrevemos `fields.bairro`.
- Limite da API no SHA F2 conferido: `canonicalEntryAdapter.analyze` envia apenas mensagens e known confirmados; ainda não encaminha contexto da rota como dados estruturados ao motor. A ação manual emite a origem/mensagem corretas, mas o handoff pós-análise usa o bridge legado `openFunilComChat(extraction, "")`, cuja origem ainda é Home. F1/F2 devem conectar contexto de rota (sugestão), origem comercial e revisão v1 no handoff oficial. Não marcar pré-preenchimento do motor nem análise real como homologados, e não contornar essas fronteiras com um adapter concorrente.
- O renderizador F2 deve mostrar erro/indisponibilidade e opção manual, respeitar redução de movimento, manter largura mínima zero/sem overflow na composição e preservar a posição de origem. O pedido não é enviado ao WhatsApp antes da revisão explícita.
- Direção de arte: linguagem técnica, precisa, acolhedora; preservar fotografia, contraste e hierarquia dos heróis existentes, deixar a entrada sob a proposta de valor. Nenhuma animação nova nesta composição; Motion continua a cargo da release coordenada.

## 3. Conciliação e fronteiras

- #484 e #489: mudanças contextuais da campanha contempladas pelo novo adapter; não integrar o restante das PRs nem alterações comerciais de copy fora desta frente.
- #586 Motion: sobrepõe os oito templates nesta rodada. Ensaio local em árvore temporária da revisão Motion `c6b35e22a2e677c3002d38ff62153a17329492ce`: merge textual resolvido em PageHero (manter opt-in comercial) e OfertaSuporteCuritiba (manter media/estilos Motion e usar o adapter como fonte das ações); demais arquivos integraram sem conflito. Não enviar a árvore temporária à main, nem substituir as melhorias da F6.
- Um teste existente da F6 (`e2e/motion-f3-services-business.spec.ts`) exige o formulário antigo em Empresas. Na integração final, atualizar essa expectativa para âncora/funil e composer, sem enfraquecer a cobertura de conversão. Esta branch não edita a suíte de outra frente.
- Histórico R1: problemas/hubs estavam fora da fronteira original. A ordem final R2 autorizou exclusivamente os templates públicos sem proprietário em outra frente; cobertura e exclusões abaixo.
- F1 ainda está no contrato b5b49fbb; F2 publicou d47bd4aa com a API visual efetiva. A PR F3 fica empilhada sobre `feat/ai-first-f2-experience` para limitar o diff aos arquivos exclusivos e evitar import quebrado na main. O coordenador pode integrar o delta F3 após F1/F2 e resolver as sobreposições Motion; não integrar isoladamente.

## 4. Evidências e gates

- Árvore temporária conciliada com Motion (c6b35e22), contrato F1 (b5b49fbb) e componente real F2 (d47bd4aa): 18/18 testes Vitest em quatro arquivos, incluindo os 11 casos da F3 e os 7 da F2. Verifica cinco ações da campanha, renderização de uma única entrada por template, textarea desabilitado e fallback no SSR, ação manual, rota/serviço/público, Empresas sem formulário paralelo, serviço com quatro entradas, localidade e PageHero comercial vs legal. Dependências globais de layout mockadas; não é E2E da aplicação.
- `npm run check:cta-funnel`: passou na árvore temporária, inclusive atributos de captura e preço mínimo. O TypeScript completo passou na primeira composição Motion+F3 (antes do componente F2); após o componente F2 o processo global foi encerrado pelo ambiente (código 137); a checagem TypeScript focalizada nos arquivos F3/F2, com suas dependências e declarações de tipos, passou sem erros.
- Tentativa Playwright local da campanha em 390/768/1440 + reduced-motion e Empresas sem JS: processo Vite encerrado pelo ambiente antes da navegação (ERR_CONNECTION_REFUSED). Não declarar viewport, diálogo, acessibilidade ou performance aprovados. Não houve chamada ao modelo, envio WhatsApp ou lead real.
- Rodar na integração final: `npm run verify`, `npm run build`, `npm run deploy:check`, `npm run test:a11y`, E2E contextual em 390/768/1440, SSR sem JS, reduced-motion e Lighthouse no SHA consolidado. Usar UTMs QA; bloquear destinos externos nos testes e nunca enviar WhatsApp/ticket real. Nenhum gate relaxado.

## 5. Handoff

1. Receber SHA do runtime F1 e a revisão da F2 para repassar contexto da rota e origem comercial no handoff v1. Validar os contratos reais (sem promover sugestões a confirmações).
2. Retestar a composição já conectada em árvore integrada com os SHAs finais. Validar problemas/hubs agora incluídos na R2.
3. Reconciliar as sobreposições Motion e a expectativa antiga de Empresas, confirmar PF/PJ, campo revisável, fallback e rastreio autorizado. Rodar gates no mesmo SHA, homologar visual/responsivo e somente depois autorizar publicação integrada.

**Rollback:** revert focal da PR F3 ou do delta de integração após o merge, preservando conteúdo, catálogo, histórico e o funil canônico; sem deploy independente, alterações ao banco ou reescrita de histórico.


## 6. R2 — ordem final (03/12/2026)

**Continuidade:** HEAD original da PR #595 `2b2e43e3682f64702701ef965eeb39f12f06ff40`, sem reinício. F1 runtime observado em `5714af854420f4b2ec50576d0dc4b12812a27c35`; F2 permanece em `d47bd4aa6ac016e78080c9d26282d038addd5df3`.

### Feito
- Campanha Curitiba: cinco intenções distintas (hero, remoto, presencial, cobertura, final). Um composer por rota, usando somente o componente/adapter canônicos da F2; nenhum motor, armazenamento ou modal paralelo. A composição passa a expor o preset canônico de equipamento/sintoma da rota e os metadados públicos de contexto (`suggestedArea`, `audienceHint`, `serviceSlug`, `coverage`, `intent`, `campaignAction`). A localidade é identificada explicitamente como sugestão de rota, nunca como endereço confirmado.
- Ampliação: hub e templates de problemas (incluindo tela azul, computador lento, notebook não liga), hubs equipamentos/soluções/bairros/áreas atendidas, equipamentos atendidos, atendimento remoto, empresa de TI Curitiba, técnico Curitiba e assistência especializada Curitiba, categorias regionais e arrumar-PC por cidade. Retirada da mini-triagem duplicada nos problemas; CTAs de seção/FAQ conservam atribuição pública e entram pelo funil canônico. Nenhum relato privado no fallback.
- Seis pares do gate de similaridade (São José dos Pinhais, Pinhais, Campo Largo, Araucária): em `CidadeLandingLayout` a introdução local substantiva volta a preceder o composer compartilhado. O teste reproduz a janela de 120 palavras, 5-gramas e Jaccard < 0,4 em SSR de componente; seis pares aprovados, **limite original inalterado**, sem scripts de gate modificados. O gate real SSR continua obrigatório.
- Preservados H1, conteúdo comercial/local, indexação/canonicals/JSON-LD, preços, links e CTAs existentes; Home, root, motor, workflow e catálogo não alterados. A rota manual transacional /atendimento e os procedimentos noindex não recebem uma segunda entrada.
- Novos contratos Playwright: 15 rotas amostradas × 390/768/1440; cinco ações da campanha × 3 viewports; SSR sem JS, reduced-motion, sugestões editáveis, canonical e ausência de overflow. Cobertura de cluster mantém UTM/variante/rolagem e verifica que o FAQ abre um único funil sem navegar ao WhatsApp. Destinos externos bloqueados nos cenários transacionais; relatos sintéticos.

### Validação e pendências
- Vitest focado em `portalEntryContext.test.tsx` e `portalEntryTemplates.test.tsx`: **20/20**; SSR de componentes com dependências mockadas, não o SSR integral.
- `npm run verify`: Biome passou; `lint:motion` encerrado pelo ambiente (137), inclusive na tentativa com memória limitada.
- `npm run build`: prebuild completou; Vite encerrado na transformação (137).
- `npm run deploy:check`: Vite iniciou, mas SSR ficou indisponível durante o boot; exit 1. Portanto E2E de navegador, a11y, SEO SSR integral e Lighthouse não homologados localmente. Nenhum gate mascarado; CI da PR e CI integrada são necessárias.
- Handoff F2: adapter canônico no SHA empilhado ainda não encaminha preset/contexto nem mantém a origem comercial no handoff pós-análise; apontado na PR #593. A integração F1/F2 deve consumir os metadados estruturados como sugestões, validar as modalidades PF/PJ e encaminhar `ctaLocation` à função oficial. Não implementar um segundo motor/bridge para compensar.
- F4 deve integrar os SHAs coordenados, reconciliar Motion, executar gate real de similaridade e todos os comandos oficiais + E2E e a11y. **NO-GO isolado** enquanto não houver CI integral verde e homologação do runtime.
