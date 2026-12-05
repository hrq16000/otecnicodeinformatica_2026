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
| #659 | fix(fila-zero): F2 — inteligência conversacional, triagem e conversão | Frente integradora/R2; R3 em andamento |
| #658 | DO NOT MERGE — OTI Fila Zero R2 F1: integração isolada | Frente integradora/R2; R3 em andamento |
| #657 | F5 R1 — estabilização operacional, catálogo, OS, Diagnóstico 360° e contratos | Frente integradora/R2; R3 em andamento |
| #656 | fix(ux): Fila Zero F3 R1 — experiência visual, motion e navegação | Frente integradora/R2; R3 em andamento |
| #655 | DO NOT MERGE — OTI FILA ZERO F4 R2: SEO integral, SSR e editorial | Frente integradora/R2; R3 em andamento |
| #647 | fix(home): triagem contínua, saída de emergência e widgets | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #642 | feat(home): Home Elite — conversão, autoridade técnica e cobertura nacional | Composição antiga/sobreposta; preservar Home atual, deltas compatíveis sob F3 |
| #626 | OTI Diagnóstico 360° R5: coletor Windows real e laudo HTML/JSON | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #624 | feat(home): congela versão publicada da Home Premium em /lp6 | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #617 | fix(comercial): R2 — integração canônica de preços, catálogo e consistência | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #616 | feat(catalog): OTI R2 F3 — catálogo premium e valores canônicos | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #615 | fix(comercial): R2 F5 — consistência de campanha, FAQ e páginas regionais | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #612 | feat(comercial): R2 F2 — política tarifária canônica por horário e montagem | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #605 | feat(home-f3): conversão premium sem formulários concorrentes | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #600 | Piloto R2: catálogo central com conector isolado e desativado | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #590 | sec(f5): endurecer acessos anônimos e privacidade de tracking | Parcial; bloqueio externo Supabase e RLS |
| #589 | fix(seo): corrigir vocabulário da fonte central LocalBusiness (#516) | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #585 | feat(motion): F3 — Serviços e Empresas, composição editorial e motion acessível | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #584 | feat(motion): F5 editorial — leitura estática, acessibilidade e hierarquia | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #583 | feat(motion): F4 — layouts comerciais e regionais cinematográficos | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #579 | feat(motion): F1 — motor reutilizável, SSR estático e motion acessível | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #578 | feat(home): F2 — composição cinematográfica editorial e fallback estático | Composição antiga/sobreposta; preservar Home atual, deltas compatíveis sob F3 |
| #577 | fix(perf): recuperar baseline e caminho crítico F0 do motion | Parcial; baseline/contratos preservados; homologação ou delta residual pendente |
| #573 | feat(f2): CTAs contextuais e microtransições acessíveis | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #571 | test(funnel): F4 — conciliar testes e preservar confirmação do visitante | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #569 | feat(funnel): ponte chat IA → triagem com precedência e PII | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #568 | docs(motion): F0 — inventário, baseline 390/1440 e NO-GO | Parcial; baseline/contratos preservados; homologação ou delta residual pendente |
| #556 | feat(funnel): ponte pura F2 com precedência e sanitização PII | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #554 | test(funnel): add bridge unit tests and define E2E contract for chat triage | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #552 | test(triage): add unit tests for conversational AI and document UI contract | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #548 | fix: reconciliar triagem híbrida, CTA contextual e gates da Home | Substituído pelo contrato canônico documentado; não fechar antes de integração |
| #547 | fix(home): minimizar dados da sessão e eventos do chat IA | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #544 | CRO: bridge do diagnóstico, agendamento e WhatsApp revisado (#543) | Substituído pelo contrato canônico documentado; não fechar antes de integração |
| #541 | F2/F3 — contrato validado de triagemChat + chatBridge (referência para #527 e #537) | Substituído pelo contrato canônico documentado; não fechar antes de integração |
| #540 | Release candidate: diagnóstico híbrido Home, F2→F3→F1→F4 (#538) | Substituído pelo contrato canônico documentado; não fechar antes de integração |
| #539 | F1: diagnóstico híbrido serverless + fallback local 1,8 s (#538) | Substituído pelo contrato canônico documentado; não fechar antes de integração |
| #537 | feat(triagem): convergência Home chat local, extração e funil contextual | Substituído pelo contrato canônico documentado; não fechar antes de integração |
| #535 | F4: ledger, gates e no-go da rodada home-chat-triagem (#527) | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #534 | F1 — fallback single-shot sem env e erros de IA sanitizados (#527) | Substituído pelo contrato canônico documentado; não fechar antes de integração |
| #533 | F3 — gate E2E Home chat, privacidade e matriz cross-browser (#527) | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #531 | F2 — triagem inicial da Home: handoff contextual, privacidade e acessibilidade (#527) | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #523 | fix(seo): adaptar links contextuais do validador curado ao SSR (#509, etapa 1) | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #522 | Evolução Viva 360° R4 — motion contextual na triagem e conversão | Parcial; baseline/contratos preservados; homologação ou delta residual pendente |
| #517 | fix(os): proteger persistência do painel durante refresh concorrente (F1) | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |
| #514 | docs(gov/seo): governança editorial isolada, evidência SSR e saneamento #460 | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #512 | feat(ux/motion): experiência cinematográfica da Home e campanha Curitiba | Composição antiga/sobreposta; preservar Home atual, deltas compatíveis sob F3 |
| #508 | docs(gov/seo): homologação local, metadados da campanha e saneamento editorial | Parcial; baseline/contratos preservados; homologação ou delta residual pendente |
| #501 | feat(ux/funnel): Frente 2 — Curitiba, CTA contextual e privacidade (#484, #489, #447) | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #497 | fix(editorial): auditoria 10C sem falso verde ou push direto | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #493 | fix: enforce contextual WhatsApp review before handoff | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #489 | fix: enforce SEO, contextual CTA and telemetry privacy contracts | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #484 | fix(campaign): suppress unverified pop-ups on Curitiba offer | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #460 | docs(skills): integrar inteligência compartilhada de referências (sem runtime) | Substituído pelo contrato canônico documentado; não fechar antes de integração |
| #447 | Home: respostas às buscas reais por problemas e triagem contextual | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #429 | Editorial: revisar cinco guias de diagnóstico e recuperação | Recuperação seletiva/equivalência documentada nos handoffs R1/R2; não fechar |
| #362 | Fix CTR metadata consistency for gestor and soluções | Incorporado na candidata; ancestralidade e matriz R2; homologação final pendente |

| Issue | Título | Classificação |
| --- | --- | --- |
| #654 | OTI Fila Zero R1 F3 — experiência visual consolidada | Frente F3 em andamento |
| #641 | OTI-R2-F1-HOME-ELITE-2026 — Home comercial de alta conversão | Composição concorrente; sem substituição não autorizada |
| #625 | OTI Diagnóstico 360° R5 — homologação real no Windows e laudo JSON/HTML | Parcial; evidência e pendências nos handoffs; não fechar |
| #623 | OTI-HOME-LP6 — preservar Home Premium publicada | Implementação/equivalência na candidata R2; homologação final pendente |
| #614 | OTI R2 F3 — Catálogo Premium de serviços | Implementação/equivalência na candidata R2; homologação final pendente |
| #611 | OTI R2 F2: política tarifária canônica e conciliação obrigatória de consumidores | Implementação/equivalência na candidata R2; homologação final pendente |
| #610 | R2 F5 — consistência comercial em FAQs, campanha e páginas regionais | Implementação/equivalência na candidata R2; homologação final pendente |
| #599 | Piloto do núcleo de serviços: conector de catálogo isolado e desativado | Parcial; evidência e pendências nos handoffs; não fechar |
| #591 | Padrão universal: entrada conversacional de IA → funil contextual, 404 e campanha | Implementação/equivalência na candidata R2; homologação final pendente |
| #582 | Motion F3 — Serviços e Empresas (OTI-MOTION-F3-SERVICOS-EMPRESAS-20261202) | Parcial; evidência e pendências nos handoffs; não fechar |
| #580 | Motion F4 — composição editorial dos layouts comerciais, serviço e regiões | Parcial; evidência e pendências nos handoffs; não fechar |
| #576 | OTI-MOTION-F1-ENGINE-20261202 — infraestrutura reutilizável de motion | Parcial; evidência e pendências nos handoffs; não fechar |
| #572 | F2 UX — CTA contextual, diálogo acessível e FAQ Curitiba | Implementação/equivalência na candidata R2; homologação final pendente |
| #567 | Motion cinematográfico global — Fase 0: inventário, baseline e fronteiras | Parcial; evidência e pendências nos handoffs; não fechar |
| #561 | UI/a11y: tokens CSS isolados e controlador de teclado | Parcial; evidência e pendências nos handoffs; não fechar |
| #559 | PWA R1: infraestrutura offline, cache seguro e SEO canônico | Parcial; evidência e pendências nos handoffs; não fechar |
| #555 | Ponte pura F2 → funil: precedência explícita, proveniência e sanitização PII | Implementação/equivalência na candidata R2; homologação final pendente |
| #549 | QA F3/F4: testes unitários da ponte chat e contrato E2E | Implementação/equivalência na candidata R2; homologação final pendente |
| #543 | CRO: bridge segura do diagnóstico da Home para agendamento e WhatsApp | Implementação/equivalência na candidata R2; homologação final pendente |
| #538 | F1: endpoint serverless híbrido de diagnóstico com timeout de 1,8 s (#527) | Implementação/equivalência na candidata R2; homologação final pendente |
| #536 | Convergir chat estruturado, orientação local e funil contextual da Home | Implementação/equivalência na candidata R2; homologação final pendente |
| #527 | Home — homologação da triagem conversacional e handoff contextual (F2→F3→F1→F4) | Implementação/equivalência na candidata R2; homologação final pendente |
| #521 | Evolução Viva 360° — R4: motion do atendimento e progresso sem interferir na F2 | Parcial; evidência e pendências nos handoffs; não fechar |
| #518 | SEO semanal: adaptar monitor HTTP/redirects ao SSR e distinguir indisponibilidade do GSC | Parcial; evidência e pendências nos handoffs; não fechar |
| #516 | SEO: corrigir tipos LocalBusiness fora do vocabulário Schema.org | Parcial; evidência e pendências nos handoffs; não fechar |
| #515 | F1 — proteger o recibo persistido da OS de leituras atrasadas e erros de refresh | Implementação/equivalência na candidata R2; homologação final pendente |
| #511 | F2 — Exit-intent contextual e honesto na Home e campanha Curitiba | Parcial; evidência e pendências nos handoffs; não fechar |
| #509 | SEO: adaptar check:seo:curated ao HTML SSR sem reduzir critérios | Parcial; evidência e pendências nos handoffs; não fechar |
| #483 | Desbloquear build Lovable da main atual e homologar oferta Curitiba/RMC | Bloqueado externamente (Lovable fora de escopo) |
| #421 | Estudo P1: importar técnicos de informática do Encontrey com conciliação e consentimento | Bloqueado por política/consentimento/integração externa |
| #409 | Benchmark Curitiba: vencer pela busca local, confiança e comunidade técnica | Parcial; evidência e pendências nos handoffs; não fechar |
| #399 | Rede nacional: contratação direta, cadastro duplo, taxas fixas e rodízio transparente | Bloqueado por política/consentimento/integração externa |
| #397 | Conteúdo: transformar decisão sobre Windows 11 em guia técnico revisado | Parcial; evidência e pendências nos handoffs; não fechar |
| #383 | Performance: reduzir LCP móvel e custo de hidratação dos serviços | Ainda implementável; performance/editorial sob responsáveis |
| #361 | Fix CTR metadata consistency for gestor and soluções | Implementação/equivalência na candidata R2; homologação final pendente |
| #209 | Documentar missão de visibilidade no Google e em respostas de IA | Parcial; evidência e pendências nos handoffs; não fechar |
| #104 | Editorial: atualizar guia de 2FA/MFA com recuperação e FAQ | Parcial; evidência e pendências nos handoffs; não fechar |
| #97 | SEO: Onda Linux 2 — reescrita fail-closed de conteúdos template | Ainda implementável; performance/editorial sob responsáveis |
| #49 | SEO: zerar backlog editorial noindex por qualificação em ondas | Ainda implementável; performance/editorial sob responsáveis |
| #32 | Aprimorar guias dinâmicos: Markdown, dados estruturados e revisão do guia de bateria | Parcial; evidência e pendências nos handoffs; não fechar |

## Handoff R3

HEADs verificados no início: #659 `1f01467a3206a7d7940335b88d4070ded94567ee`; #656 `3999ea00197c2506ec4ad7086a63d471ea182880`; #655 `fa6ae7c7871fb02988768820818dba58257501b3`; #657 `fc4b980864bf551d2e862f05c2a8b398aceb13b5`. Já ancestrais por comparação R2. Nenhum delta R3 disponível nessa consulta; reconfirmar quando as frentes entregarem. Próximos passos mínimos: validar a árvore desta intervenção, integrar somente novos commits, medir Lighthouse e comprovar RLS em ambiente autorizado. Não fechar histórico sem evidência funcional.
