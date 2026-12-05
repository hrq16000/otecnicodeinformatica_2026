# OTI FILA ZERO — F1 R3 — checkpoint isolado

Código: OTI-FILA-ZERO-F1-R3-20261204. Base `e07293b4b99a6b61177104ebe80e144d4394d1ca`. PR #658 draft; não publicar, não alterar main.

## Bloqueios comprovados e correções

- Security 47465581850/job 145501412220: o runner mostrou VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY vazias. Projeto esperado em supabase/config.toml: `bwyskhzxvgyvyzshxkbf`. Recurring 47465581869/job 145501467665 falhou no mesmo preflight. CI 47465581851/job 145502072733: verify/deploy:check falharam no gate remoto e no SEO curado; 405/409 aprovadas, 10 ocorrências em LP4–LP7 congeladas. Não alterar LPs nem reduzir critérios.
- Corrigida divergência entre gate público e preflight: GitHub Actions exige configuração VITE explícita, sem fallback de arquivo ou alias. Diagnósticos enumerados sem valores de credenciais. Fixture Node cobre configuração ausente, inválida, projeto divergente e chave privilegiada.
- O teste antigo de privilégio reutilizava chave pública quando sessão não existia: agora o recurring exige SUPABASE_TEST_USER_ACCESS_TOKEN de usuário sintético não administrador, valida sessão e has_role antes do RPC, distingue 401 de negação autenticada e não emite corpo de erro nos logs. Não provisionar token nem executar consulta de produção. A revogação persistente, limitação atômica e prova RLS de banco seguem pendentes, migration #590 isolada.
- Build R2 registrou INEFFECTIVE_DYNAMIC_IMPORT em client.ts, funnelAnalytics, errorReporter e indexingPolicy. Removida ligação estática SDK Supabase de funnelAnalytics: o transporte de click_events é carregado apenas no envio; payload já sanitizado, falha não interrompe conversão. Não declarar redução de LCP/TBT sem nova medição. Outros imports permanecem por contratos SSR/client; não alterar snapshots ou fluxo F2.
- Base R2: 1369 unit, 47 integração, 19 Node, typecheck, E2E funcional, Quality, Windows aprovados; npm audit 0 high/critical, Semgrep sem bloqueios. Novo SHA requer todos os gates.

## Inventário atual do GitHub

Consulta open confirmou 56 PRs (51 históricas + cinco frentes) e 40 issues (39 históricas + #654). A classificação abaixo reaproveita evidências dos handoffs R1/R2 F1–F5; não é prova individual nova de todos os itens. Nenhuma PR/issue fechada.

| PR | Título | Classificação |
| --- | --- | --- |
| #659 | fix(fila-zero): F2 — inteligência conversacional, triagem e conversão | Conciliação R5 — HEAD `56e0ab08d6e2f46986b7d67ac5692befc8b73f80`, 1294 unit e 41 integração no HEAD da frente; deltas R4/R5 conciliados após prova focal. |
| #658 | DO NOT MERGE — OTI Fila Zero R2 F1: integração isolada | Integradora R5 — draft/HOLD, candidato em branch isolada; gates consolidados no HEAD efetivo via Actions. |
| #657 | F5 R1 — estabilização operacional, catálogo, OS, Diagnóstico 360° e contratos | Conciliação R5 — HEAD `12a5eab26d108b22c23f262590e5870fc654892e`, 1272 unit e 54 integração na frente; projeções SQL tipadas e prova focal na candidata. |
| #656 | fix(ux): Fila Zero F3 R1 — experiência visual, motion e navegação | Conciliação R5 — HEAD `94cda5e46653ef7b902dc8525819507e974b8886`, CI/Lighthouse verdes na frente; scroll sob demanda sem import estático. |
| #655 | DO NOT MERGE — OTI FILA ZERO F4 R2: SEO integral, SSR e editorial | Conciliação R5 — HEAD `4a825307b94f5be2cab11ce98a0cb7300e37f8be`, delta editorial revisado; integração corrige o nome da onda e links SSR, prova oficial focal 145536321260 verde. |
| #647 | fix(home): triagem contínua, saída de emergência e widgets | Incorporada — compare R2; Home contínua, fallback/triagem E2E R4 (197 aprovados). |
| #642 | feat(home): Home Elite — conversão, autoridade técnica e cobertura nacional | Decisão do proprietário — Home Elite integral sobreposta à Local First; F3 R1 documenta conflitos de Index/Hero, preservar trabalho único. |
| #626 | OTI Diagnóstico 360° R5: coletor Windows real e laudo HTML/JSON | Incorporada — compare R2 e homologação Windows R4; validação de laudos F5, equipamento físico distinto (#625). |
| #624 | feat(home): congela versão publicada da Home Premium em /lp6 | Incorporada — compare R2; rota/manifesta LP6 presentes em #617, congelamento preservado. |
| #617 | fix(comercial): R2 — integração canônica de preços, catálogo e consistência | Incorporada — compare R2 e contratos canônicos; catálogo, preços, FAQ e busca na candidata. |
| #616 | feat(catalog): OTI R2 F3 — catálogo premium e valores canônicos | Incorporada — compare R2; catálogo, busca/filtros e testes de preço F5. |
| #615 | fix(comercial): R2 F5 — consistência de campanha, FAQ e páginas regionais | Incorporada — compare R2; consumidores canônicos no relatório F5 R3, E2E R4. |
| #612 | feat(comercial): R2 F2 — política tarifária canônica por horário e montagem | Incorporada — compare R2; política tarifária canônica e testes de preço F5, sem inventar janela 08–10. |
| #605 | feat(home-f3): conversão premium sem formulários concorrentes | Incorporada — compare R2; modal canônico e continuidade E2E F2 R3/R4. |
| #600 | Piloto R2: catálogo central com conector isolado e desativado | Recuperada seletivamente — F5 R1 (conector versionado de três arquivos) + F5 R3 fallback e conector desativado; ativação exige decisão separada. |
| #590 | sec(f5): endurecer acessos anônimos e privacidade de tracking | Parcial — gates de privacidade incorporados; SQL/Edge R5 isolado com RLS, limite, revogação, auditoria e unicidade aprovados em fixture; prova real depende do ambiente autorizado, sem migration na candidata. |
| #589 | fix(seo): corrigir vocabulário da fonte central LocalBusiness (#516) | Incorporada — compare R2; LocalBusiness canônico e wrappers LP6/7 F4 R3, zero erros de tipo no R4. |
| #585 | feat(motion): F3 — Serviços e Empresas, composição editorial e motion acessível | Recuperada seletivamente — F3 R1 estilos Serviços/Empresas 0eeb4363, CSS SSR R3, visual R4 29/29 CLS zero. |
| #584 | feat(motion): F5 editorial — leitura estática, acessibilidade e hierarquia | Recuperada seletivamente — F3 R1 masthead/cards 01c4bf5d e SSR estático, preservar conteúdo F4; visual R4 29/29. |
| #583 | feat(motion): F4 — layouts comerciais e regionais cinematográficos | Recuperada seletivamente — F3 R1 PageHero 846c4186, moldura comercial opt-in e CTA/SEO preservados; visual R4 29/29. |
| #579 | feat(motion): F1 — motor reutilizável, SSR estático e motion acessível | Recuperada seletivamente — F3 R1 wrapper AnimatedSection estático, reduced motion e falha segura; não incluir motor concorrente. |
| #578 | feat(home): F2 — composição cinematográfica editorial e fallback estático | Decisão do proprietário — composição editorial anterior à Home Local First; F3 R1 documenta substituição integral não autorizada. |
| #577 | fix(perf): recuperar baseline e caminho crítico F0 do motion | Equivalente — baseline antiga de performance substituída pela divisão SSR e medições R4 no SHA final 35cf850c (78 relatórios/26 combinações) e serviços; revalidar novo candidato. |
| #573 | feat(f2): CTAs contextuais e microtransições acessíveis | Recuperada seletivamente — F2 R1 CTA contextual e diálogo canônico, F3 navegação/foco; E2E R4. |
| #571 | test(funnel): F4 — conciliar testes e preservar confirmação do visitante | Recuperada seletivamente — F2 R1 chatBridge DTO/precedência e confirmação; testes de integração R4. |
| #569 | feat(funnel): ponte chat IA → triagem com precedência e PII | Recuperada seletivamente — F2 R1 chatBridge, origem canônica e sanitização; testes F2 R3/R4. |
| #568 | docs(motion): F0 — inventário, baseline 390/1440 e NO-GO | Obsoleta como baseline atual — inventário/NO-GO histórico preservado; R4 medição consolidada em 35cf850c substitui números antigos, não excluir branch. |
| #556 | feat(funnel): ponte pura F2 com precedência e sanitização PII | Recuperada seletivamente — F2 R1 chatBridge versão/precedência/PII e testes, sem ponte duplicada. |
| #554 | test(funnel): add bridge unit tests and define E2E contract for chat triage | Recuperada seletivamente — F2 R1 testes unit da ponte e E2E handoff (12 focais R3). |
| #552 | test(triage): add unit tests for conversational AI and document UI contract | Recuperada seletivamente — F2 R1/R3 triagemChat, contingência e extração contextual, testes 178 focais. |
| #548 | fix: reconciliar triagem híbrida, CTA contextual e gates da Home | Substituída funcionalmente — F2 R1/R3 triagemChat.functions, chatBridge e fallback canônico single-shot; não repetir endpoint. |
| #547 | fix(home): minimizar dados da sessão e eventos do chat IA | Recuperada seletivamente — F2 R1/F1 R4 trackingPrivacy, UTMs e origem canônica; 6/6 aquisição/dedup no R4. |
| #544 | CRO: bridge do diagnóstico, agendamento e WhatsApp revisado (#543) | Substituída funcionalmente — F2 R1/R3 revisão/contexto e CTA único, testes E2E. |
| #541 | F2/F3 — contrato validado de triagemChat + chatBridge (referência para #527 e #537) | Substituída funcionalmente — F2 R1/R3 contrato triagemChat + chatBridge, precedência e testes. |
| #540 | Release candidate: diagnóstico híbrido Home, F2→F3→F1→F4 (#538) | Substituída funcionalmente — F2 R1/R3 endpoint híbrido canônico e composição Local First; sem segundo motor. |
| #539 | F1: diagnóstico híbrido serverless + fallback local 1,8 s (#538) | Substituída funcionalmente — F2 R1/R3 timeout 1,8 s provedor/2,5 s RPC, contingência local. |
| #537 | feat(triagem): convergência Home chat local, extração e funil contextual | Substituída funcionalmente — F2 R1/R3 extração/contexto/continuidade no funil único. |
| #535 | F4: ledger, gates e no-go da rodada home-chat-triagem (#527) | Recuperada seletivamente — ledger F2 R1 e matriz R3/R4/R5, evidências CI preservadas. |
| #534 | F1 — fallback single-shot sem env e erros de IA sanitizados (#527) | Substituída funcionalmente — F2 R1/R3 fallback sem env e erro redigido, sem segundo endpoint. |
| #533 | F3 — gate E2E Home chat, privacidade e matriz cross-browser (#527) | Recuperada seletivamente — F2 R1 E2E Home teclado/foco/modal/3 larguras; 12 focais R3 e 197 E2E candidato R4. |
| #531 | F2 — triagem inicial da Home: handoff contextual, privacidade e acessibilidade (#527) | Recuperada seletivamente — F2 R1 handoff contextual, caminho neutro e diálogo único, preservado no candidato. |
| #523 | fix(seo): adaptar links contextuais do validador curado ao SSR (#509, etapa 1) | Recuperada seletivamente — gate curado SSR F4 R2, de 237/409 a 405/409; residual LPs (#509). |
| #522 | Evolução Viva 360° R4 — motion contextual na triagem e conversão | Parcial — motion de diálogo/progresso F2/F3: preservar contrato compartilhado; F3 R1 documenta que CSS global antigo não deve ser reaplicado. |
| #517 | fix(os): proteger persistência do painel durante refresh concorrente (F1) | Incorporada — compare R2; CAS/rascunho por OS F5 R3, testes administrativos R4. |
| #514 | docs(gov/seo): governança editorial isolada, evidência SSR e saneamento #460 | Recuperada seletivamente — curadoria AGENTS/ledger R1/R2 F1, governança editorial F4, sem sobrescrever histórico. |
| #512 | feat(ux/motion): experiência cinematográfica da Home e campanha Curitiba | Decisão do proprietário — campanha/hero em outra base, F3 R1: manter versão atual, não reaplicar composição integral. |
| #508 | docs(gov/seo): homologação local, metadados da campanha e saneamento editorial | Parcial — governança e metadados F4 R2/R3 recuperados; residual de qualificação editorial/noindex e LPs congeladas; F4. |
| #501 | feat(ux/funnel): Frente 2 — Curitiba, CTA contextual e privacidade (#484, #489, #447) | Recuperada seletivamente — F2 R1 CTA origem/revisão/privacidade e campanha Curitiba preservada, E2E R4. |
| #497 | fix(editorial): auditoria 10C sem falso verde ou push direto | Recuperada seletivamente — R1 64b91008, três arquivos auditoria 10C e gate fail-closed. |
| #493 | fix: enforce contextual WhatsApp review before handoff | Recuperada seletivamente — F2 R1 revisão WhatsApp/context/handoff, recibo R5 em validação. |
| #489 | fix: enforce SEO, contextual CTA and telemetry privacy contracts | Recuperada seletivamente — F2 R1 + F1 trackingPrivacy/safe origin; F4 SEO SSR 405/409, sem gate relaxado. |
| #484 | fix(campaign): suppress unverified pop-ups on Curitiba offer | Recuperada seletivamente — F2 R1 mecanismo reservado de CTA/campanha, origem autorizada; nenhuma proposta concorrente. |
| #460 | docs(skills): integrar inteligência compartilhada de referências (sem runtime) | Substituída funcionalmente — curadoria OTI/AGENTS e skill de segurança R1/R2, sem software externo instalado. |
| #447 | Home: respostas às buscas reais por problemas e triagem contextual | Recuperada seletivamente — F2 R1 conteúdo editorial de problemas preservado na Home, sem cherry-pick de FAQ/layout concorrente. |
| #429 | Editorial: revisar cinco guias de diagnóstico e recuperação | Recuperada seletivamente — F4 R1/R2 reescritas de guias preservadas no noindex até qualificação; revisão/material novo não implica publicação. |
| #362 | Fix CTR metadata consistency for gestor and soluções | Incorporada — compare R2; metadados SSR sem falha na matriz R4 (405/409). |

| Issue | Título | Classificação |
| --- | --- | --- |
| #654 | OTI Fila Zero R1 F3 — experiência visual consolidada | Frente F3 em andamento |
| #641 | OTI-R2-F1-HOME-ELITE-2026 — Home comercial de alta conversão | Decisão do proprietário — não substituir Home Local First por composição antiga; F3 R1 #642. |
| #625 | OTI Diagnóstico 360° R5 — homologação real no Windows e laudo JSON/HTML | Bloqueada externamente — Windows CI R4 verde, F5 laudo/arquivo validado; homologação física de equipamento e pacote real exige ambiente autorizado. |
| #623 | OTI-HOME-LP6 — preservar Home Premium publicada | Equivalente — LP6 presente em #617, `src/routes/lp6.tsx` e manifesto congelado; R4 preserva snapshots. |
| #614 | OTI R2 F3 — Catálogo Premium de serviços | Equivalente — catálogo, busca/filtros, CatalogPhoto e preço canônico F5/F3 na candidata R4. |
| #611 | OTI R2 F2: política tarifária canônica e conciliação obrigatória de consumidores | Equivalente — compare R2 #612 e testes de política/preço F5 R3; preservar condição 08–10 não definida. |
| #610 | R2 F5 — consistência comercial em FAQs, campanha e páginas regionais | Equivalente — #615 ancestral, consumidores F5 R3, FAQ/serviços/regiões R4. |
| #599 | Piloto do núcleo de serviços: conector de catálogo isolado e desativado | Decisão do proprietário — conector R2 versionado e fallback F5 R3 recuperados, desativação deliberada; ativação externa não autorizada. |
| #591 | Padrão universal: entrada conversacional de IA → funil contextual, 404 e campanha | Equivalente — F2 R1/R3 entrada conversacional única, recuperação 404/500, CTA contextual e E2E. |
| #582 | Motion F3 — Serviços e Empresas (OTI-MOTION-F3-SERVICOS-EMPRESAS-20261202) | Parcial — CSS SSR Serviços/Empresas F3 R3 e CLS zero R4; validar nova composição no integrado, F3. |
| #580 | Motion F4 — composição editorial dos layouts comerciais, serviço e regiões | Parcial — PageHero/composição comercial F3 R1, demais layouts editoriais/regiões exigem QA sem sobrescrever SEO; F3/F4. |
| #576 | OTI-MOTION-F1-ENGINE-20261202 — infraestrutura reutilizável de motion | Parcial — AnimatedSection SSR/reduced motion F3 R1; não reaplicar motor paralelo, verificar deltas específicos F3. |
| #572 | F2 UX — CTA contextual, diálogo acessível e FAQ Curitiba | Equivalente — CTA contextual, diálogo acessível e campanha F2 R1/F3 R3, E2E R4. |
| #567 | Motion cinematográfico global — Fase 0: inventário, baseline e fronteiras | Parcial — inventário antigo preservado, baseline R4 78 relatórios melhor; QA motion residual F3. |
| #561 | UI/a11y: tokens CSS isolados e controlador de teclado | Parcial — tokens e controlador a11y em clientInit, F3 navegação/teclado e E2E; restante visual com F3. |
| #559 | PWA R1: infraestrutura offline, cache seguro e SEO canônico | Equivalente — PWA: manifesto SSR e registrador clientInit, 4/4 pwa-privacy.test.mjs no SHA 35cf850c (private/no-store/offline 503/cache antigo); sem ativação remota. |
| #555 | Ponte pura F2 → funil: precedência explícita, proveniência e sanitização PII | Equivalente — chatBridge F2 R1/R3 DTO/precedência/proveniência e sanitização, testes R4. |
| #549 | QA F3/F4: testes unitários da ponte chat e contrato E2E | Equivalente — suite ponte R3 + E2E teclado/foco/SSR sem JS e 3 larguras; R4 197 E2E. |
| #543 | CRO: bridge segura do diagnóstico da Home para agendamento e WhatsApp | Equivalente — revisão humana/CTA único F2 R1/R3; recibo F2 R5 em validação. |
| #538 | F1: endpoint serverless híbrido de diagnóstico com timeout de 1,8 s (#527) | Equivalente — triagemChat.functions F2 R1/R3 timeout provedor 1,8 s e RPC 2,5 s; contingência testada. |
| #536 | Convergir chat estruturado, orientação local e funil contextual da Home | Equivalente — F2 R1/R3 chatBridge/extração/contexto e handoff único, E2E. |
| #527 | Home — homologação da triagem conversacional e handoff contextual (F2→F3→F1→F4) | Equivalente — F2 R1/R3 unit/integração e E2E Home, F1 R4 consolidado; sem fechar antes main. |
| #521 | Evolução Viva 360° — R4: motion do atendimento e progresso sem interferir na F2 | Parcial — motion contextual sem interferência de funil, F3 R1 #522; revisão escopada F2/F3. |
| #518 | SEO semanal: adaptar monitor HTTP/redirects ao SSR e distinguir indisponibilidade do GSC | Parcial — monitor SSR distingue falha HTTP/redirecionamento/HTML inválido F4 R2; prova GSC/edge semanal externa pendente. |
| #516 | SEO: corrigir tipos LocalBusiness fora do vocabulário Schema.org | Equivalente — LocalBusiness canônico #589 + slot LP6/7 F4 R3; R4 0 erros de tipos JSON-LD, sem editar snapshots; #509 separado. |
| #515 | F1 — proteger o recibo persistido da OS de leituras atrasadas e erros de refresh | Equivalente — F5 R3 CAS e preservação de rascunho/recibo por OS; R5 testes administração focais. |
| #511 | F2 — Exit-intent contextual e honesto na Home e campanha Curitiba | Parcial — CTA honesto/campanha F2 R1 preservados; exit-intent específico deve ser verificado por F2/F3, sem novo popup intrusivo. |
| #509 | SEO: adaptar check:seo:curated ao HTML SSR sem reduzir critérios | Decisão do proprietário — gate curado SSR 405/409; 6 ocorrências apenas LP4–LP7 congeladas, patch F4 R3 não aplicado; requer autorização de congelamento. |
| #483 | Desbloquear build Lovable da main atual e homologar oferta Curitiba/RMC | Bloqueada externamente — Lovable fora do escopo e não autorizado. |
| #421 | Estudo P1: importar técnicos de informática do Encontrey com conciliação e consentimento | Bloqueada externamente — pré-análise offline F5 R3 recuperada; integração/consentimento dos técnicos e dados reais não autorizados. |
| #409 | Benchmark Curitiba: vencer pela busca local, confiança e comunidade técnica | Parcial — linguagem regional F4 R3 corrigida; autoridade/benchmark real sem GSC ou alegações inventadas. |
| #399 | Rede nacional: contratação direta, cadastro duplo, taxas fixas e rodízio transparente | Bloqueada externamente — decisão de contratação/consentimento/política de cobrança/rodízio, F5 R3 sem dados reais. |
| #397 | Conteúdo: transformar decisão sobre Windows 11 em guia técnico revisado | Equivalente — `windows-11-vale-a-pena-atualizar` revisado com fact-check/FAQ, registro, espelho, link pilar SSR; prova editorial 145536321260: 115/115 HTML indexáveis, sem publicar. |
| #383 | Performance: reduzir LCP móvel e custo de hidratação dos serviços | Equivalente — orçamento global 78/78 relatórios no SHA 35cf850c, CI job 145528632573, serviços aprovados; R5 novo SHA exige revalidação. |
| #361 | Fix CTR metadata consistency for gestor and soluções | Equivalente — #362 ancestral e metadados SSR R4 sem falha; sem afirmar CTR externo. |
| #209 | Documentar missão de visibilidade no Google e em respostas de IA | Equivalente — `docs/missao-descoberta-google-ia.md` recuperado da #210: missão, métricas históricas datadas, alvos mensuráveis, medição mensal, citabilidade e regra de decisão; `docs/CONTRATO_SEO_CONHECIMENTO_IA.md` complementa execução. Não atribuir métricas antigas ao presente. |
| #104 | Editorial: atualizar guia de 2FA/MFA com recuperação e FAQ | Equivalente — `como-configurar-2fa-em-tudo` aprovado no registro e espelho 11H; corpo distingue MFA/2FA, recuperação Google, códigos, parada, FAQ com 5 perguntas reais e referências CISA/NIST; prova editorial SSR 145536321260 verde. |
| #97 | SEO: Onda Linux 2 — reescrita fail-closed de conteúdos template | Parcial — seis guias Linux (cron, Netplan, systemd, monitoramento, PostgreSQL e Docker) promovidos R5 com prova de governança SSR. Bash, Apache/Nginx, LAMP e dual boot permanecem noindex; F4. |
| #49 | SEO: zerar backlog editorial noindex por qualificação em ondas | Parcial — 112 estáticos aprovados/77 noindex, 3 programáticos, 115 HTML indexáveis no espelho e sitemap 416 URLs comprovados no job 145536321260; backlog residual de conteúdo F4. |
| #32 | Aprimorar guias dinâmicos: Markdown, dados estruturados e revisão do guia de bateria | Parcial — Markdown seguro, slots e falhas distintas F4 R2; proposta SQL de revisão de bateria não executada/depende de autorização. |

## Handoff R3

HEADs verificados no início: #659 `1f01467a3206a7d7940335b88d4070ded94567ee`; #656 `3999ea00197c2506ec4ad7086a63d471ea182880`; #655 `fa6ae7c7871fb02988768820818dba58257501b3`; #657 `fc4b980864bf551d2e862f05c2a8b398aceb13b5`. Já ancestrais por comparação R2. Nenhum delta R3 disponível nessa consulta; reconfirmar quando as frentes entregarem. Próximos passos mínimos: validar a árvore desta intervenção, integrar somente novos commits, medir Lighthouse e comprovar RLS em ambiente autorizado. Não fechar histórico sem evidência funcional.


## Atualização R4 — OTI-FILA-ZERO-F1-R4-20261205

Mesma matriz, sem contagem adicional: 51 PRs históricas + cinco frentes, 39 issues históricas + #654, conforme inventário R3. Os estados alterados acima são evidências de recuperação na candidata, não encerramento na main. As demais classificações da R3 permanecem; nenhuma issue/PR foi fechada.

- Base integradora `4c41ea254998da57909cf338919593d5b6d0bf7b`. Deltas R3 exclusivamente: #659 `9f1fcc89067c3daabb8fa037a4f15f9e2586dca3`, #656 `2bbe6f87d425338e17d60df2a83d51d068ef2418`, #655 `d81e672d934aa4a6654b98a531260e4135dbd25a`, #657 `36321eead7cee70ada0fa6c6d6577c6382c4e61a`. Quatro parents adicionais para rastreabilidade, sem reaplicar R1/R2. Conciliação sem substituir a composição vencedora de Serviços: CatalogPhoto, preço, busca, ambos os filtros e FAQ mantidos; reserva geométrica F3 e controles indisponíveis até hidratação. Ledger preserva os handoffs.
- CI 47467081069/job 145506580746: cinco falhas de aquisição/deduplicação por import() assíncrono do transporte. Restaurada implementação R2 do transporte (blob 1e12ef61b5b8982f1965ddaca664ccfa9207fb71), mantendo sanitização, QA, deduplicação e contrato de chamada imediata; nenhum teste alterado. A etapa focal executa os dois arquivos antes da suíte completa no mesmo job. Isto restaura a semântica, não comprova performance nem aprovação do novo SHA.
- F3: [29/29 e CLS zero](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47469497206/job/145517394915) no SHA de origem; não atribuir a medição ao integrador sem reexecução. F2: 178 unitários, 28 integração e 12 E2E focais, conforme handoff. F5: [1.259 unit + 50 integração](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47467837264/job/145508951356), 19 Node; sem alterar pacote Windows. F4: wrappers, dados regionais e evidência editorial no checkpoint R3. LPs congeladas preservadas; patch de metadados/introduções apenas documental, requer autorização.
- Bloqueio externo único de ambiente remoto: disponibilizar aos runners autorizados VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY vinculadas ao projeto configurado bwyskhzxvgyvyzshxkbf. Para prova de usuário comum, SUPABASE_TEST_USER_ACCESS_TOKEN de conta sintética não admin. Preflight deve rejeitar projeto ou chave privilegiada; sem fallback, sem segredo em log, sem consulta/migration de produção.
- Encerramento verificável: os itens incorporados/recuperados/substituídos já marcados nesta matriz são candidatos a fechamento *somente* após integração definitiva e evidência funcional (não por ancestralidade isolada). Itens de entrega única e ainda parciais permanecem abertos.
- Residual atribuído: F1 #383 (Lighthouse traces e caminho crítico Home/empresas; TBT 362/350 no job 145509442475 e LCP 3848/3500 no job 145510582613), #590 (prova RLS/autorização e unicidade, revogação persistente e rate limit atômico da OS; supabase/functions/os-codigo, os-consulta, os-stream), #559 (PWA em candidato consolidado); F3 #582/#580/#576/#567/#561/#521, PRs #642/#578/#512/#577/#568/#522 (preservar visual e equivalência, sem substituir layout); F2 #511 (exit-intent contextual); F4 #518/#516/#509/#409/#397/#209/#104/#97/#49/#32 e PR #508 (gates/editorial, noindex/LPs congeladas e evidência primária); F5 #599/#625 e PR #600 (conector desativado, homologação física Windows e contratos de operação); #421/#399 consentimento/política externa; #483 Lovable fora de escopo. #641 permanece composição concorrente sem autorização de troca. Nenhuma solução remota ou medição inventada.

HOLD: manter #658 draft, nenhuma publicação, merge, migration em produção, alteração de snapshots ou budget. Validar somente o candidato consolidado.

### Evidência inicial R4 (candidato `17bc4ad789cc3928fc192c357be4331a61282e05`)
- [CI 47471657074/job 145521408018](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47471657074/job/145521408018): foco 6/6 (cinco regressões corrigidas), 1.410 unitários/125 arquivos, 49 integração/10 arquivos (2 skips do gate remoto), 19 testes Node; todos executados sem falha. TypeScript e Windows aprovados. Não contar os seis focais novamente no total.
- Quality CI 47471657094: quatro scripts F4 reprovados exclusivamente em Prettier. Correção gerada pelo mesmo pacote versionado e checada no job focal [145522168380](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47471890117/job/145522168380), diff auditável; sem mudança de comportamento/gate.
- [Prova isolada SQL 145522168191](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47471890117/job/145522168191), branch `integration/oti-fila-zero-security-r4-20261205`, SHA `b7911e8a88523a7c51dcf3f872ddc83c207f8c48`: PostgreSQL 16 descartável; RLS de reviews verificadas/publicadas, negação de coluna privada, SELECT * e OG, índice único de lead em OS (INSERT/UPDATE duplicados rejeitados, OS sem lead preservadas) aprovados. Sem rede Supabase, migration no ramo isolado, sem produção. Prova do schema real e revogação persistente não aprovadas.
- Security/recurring do candidato reprovados por VITE_SUPABASE_URL_MISSING, ambas variáveis VITE ausentes, conforme logs. Não repetir sondagem de configuração; manter uma pendência externa.

- Candidato inicial: [E2E funcional](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47471657074/job/145522110492) 197 aprovados / 7 skips previstos; [visual](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47471657074/job/145524129868) 29/29, todas as 12 medições CLS zero; [performance-servicos](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47471657088/job/145521408042) 24 medições em oito rotas aprovadas e gates locais SSR verdes. O SEO curado agora aponta 6 ocorrências (antes 10), 405/409 aprovadas: quatro breadcrumbs ausentes e duas introduções duplicadas nas LPs congeladas; nenhuma falha JSON-LD/metadados. Não alterar os snapshots nem falsificar breadcrumbs. Verify e deploy:check permanecem reprovados pelos bloqueios identificados. Nenhuma homologação de produção.
- Novo ajuste focal de performance: `ReviewsGrid` e `useAggregateRating` acessam dados exclusivamente em efeitos no cliente, mas traziam o SDK como import estático, inclusive em B2B. Mover para o ponto assíncrono efetivo, preservando a projeção pública, filtros, SSR e layout; tratar rejeição com fallback honesto sem skeleton infinito. Teste de integração cobre projeção/filtro e contingência. O relatório de build ainda aponta outros imports estáticos; não prometer redução do LCP/TBT até medição do novo candidato.
- Segurança adicional na candidata: SSE sem cache e diagnósticos de banco sem mensagens brutas. Branch isolada (`afc7c1294fb4e6eeaf2ccf2e08b96cf0148da614`) implementa revogação persistente, session/stream vinculados a UUID, negação para anon/authenticated e reserva atômica 12/IP e 8/telefone por 10 min, com prova de concorrência de PostgreSQL. Validação de schema real, autorização da operação e limitação do pedido/emissão de código permanecem; não integrar/aplicar migrations automaticamente.


## Atualização R5 — OTI-FILA-ZERO-F1-R5-20261205

Base F1 R4: `35cf850cce8d4a2e47ecd2d84681c0d181282ce5` (R4 Lighthouse global **aprovado**, 78 relatórios/26 combinações, run 47473660236 job 145528632573; performance de serviços, E2E funcional/visual, SSR local, Quality, Windows e TypeScript aprovados). 1410 unitários, 51 integrações e 19 Node; dois skips remotos identificados. Não atribuir os resultados R4 ao novo HEAD.

Deltas novos consolidados: #659 `56e0ab08d6e2f46986b7d67ac5692befc8b73f80`, #656 `94cda5e46653ef7b902dc8525819507e974b8886`, #655 `4a825307b94f5be2cab11ce98a0cb7300e37f8be`, #657 `12a5eab26d108b22c23f262590e5870fc654892e`. Apenas diferenças posteriores às referências R3 já incorporadas; pais explícitos, sem reescrita. F2: preservados sanitização de rotas/labels e payload, contratos R4 de aquisição inalterados, recibo idempotente e localidade revisada. Obrigado: FAQ/JSON-LD SSR preservados; F3: foto/CLS, carregamento BackToTop no scroll e sem reexport estático. F5: projeção tipada de leitura, reconciliação de lead/OS e laudo, sem mascarar erros. F4: espelho/registro com identificador compatível e links de pilar dos sete slugs já aprovados; conteúdo e critérios intactos.

- [Validação focal F2/F3/F5](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47475998064): TypeScript, 41 unitários, 31 integrações, 4 checks PWA, 10 Node e parse do laudo; sem dupla contagem com o gate consolidado.
- [Validação editorial/SSR](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47476255872/job/145536321260): TypeScript, 36 testes, formatação oficial, build, 498 snapshots gerados no ambiente descartável, governança pré/pós-build 115/115 artigos indexáveis, sitemap 416 URLs. Nenhum snapshot congelado alterado.
- [Prova segurança R5 isolada](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47475342601), HEAD `817de5d5d78397950d522605190ed16601771954`: PostgreSQL sintético RLS; reserva concorrente de 3 solicitações/telefone e 8/IP por hora, emissão atômica CAS + auditoria (3/telefone e 30/admin/hora), verificação 8/telefone e 12/IP por 10 min, falhas genéricas, consumo+registro de sessão atômicos, rollback auditado, revogação e conversão concorrente de lead em OS únicas. 10 unitários de segurança, 1 Node, gate RLS 44 migrations; contrato Edge e SQL no ramo isolado. Prova local não equivale a validação Edge/remota nem autorização de migration/deploy. Mantida isolada até verificação de schema e operação no ambiente autorizado.
- Bloqueio único de configuração remota: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` ausentes, projeto esperado `bwyskhzxvgyvyzshxkbf`; sessão sintética não-admin `SUPABASE_TEST_USER_ACCESS_TOKEN` para prova autenticada quando ambiente autorizado disponível. Sem credencial inventada/fallback, sem teste em produção. Gate integral SEO preservado: aguarda decisão para LP4–LP7 congeladas (6 ocorrências R4, patch existente não aplicado). Nenhum deploy, merge na main ou fechamento antecipado.

### Contagem final do inventário histórico (itens únicos)

GitHub: 56 PRs abertas = 51 históricas + 5 frentes; 40 issues abertas = 39 históricas + #654 (controle). Os cinco PRs e #654 não são somados às recuperações históricas.

| Classificação | PRs históricas (51) | Issues históricas (39) |
| --- | ---: | ---: |
| Incorporada por ancestralidade | 11 | 0 |
| Recuperada seletivamente | 24 | 0 |
| Substituída funcionalmente | 8 | 0 |
| Equivalente com evidência | 1 | 20 |
| Obsoleta como baseline atual | 1 | 0 |
| Parcial | 3 | 12 |
| Bloqueada externamente | 0 | 4 |
| Decisão do proprietário | 3 | 3 |
| Total | 51 | 39 |

44 PRs contempladas por incorporação/recuperação/substituição/equivalência e 20 issues com equivalência funcional/documental; não são todos encerramentos nem número de commits, não somar conjuntos PR/issue como entregas únicas. Uma baseline histórica obsoleta (#568) preservada. As classificações de recuperação parcial mantêm os deltas exclusivos disponíveis. Contagem não prova aprovação dos gates do novo HEAD.

### Residual mínimo por responsável

- F1 / segurança: #590 e branch security-r4 (acima), prova remota única e revisão de schema antes de migrar; #383 requer Lighthouse do HEAD integrado, #559 prova PWA focal já verde. F5 / #625 exige equipamento Windows autorizado; #421 e #399 exigem consentimento, regras e ambiente, #599 mantém conector deliberadamente desativado. Não usar dados reais.
- F3/F2 / #522, #582, #580, #576, #567, #561, #521, #511: validar motion, acessibilidade e exit-intent no contrato atual; evitar reaplicar engines/conteúdos sobrepostos ou popup intrusivo; preservar Home Local First. #642/#578/#512/#641: composição alternativa depende do proprietário, não sobrescrever.
- F4 / #508, #509, #49, #97, #518, #409, #32: congelamento precisa autorização explícita e evidência de QA; qualificação editorial restante (77 noindex) permanece fail-closed; guias dinâmicos/bateria dependem de dados autorizados; métricas GSC/edge/autoridade requerem acesso externo. Não promover automaticamente.
- #483 Lovable: fora da autorização desta rodada. Nenhuma PR/issue histórica fechada enquanto candidata não estiver integrada à main. Gates efetivos no PR #658; este documento não é aprovação antecipada.
