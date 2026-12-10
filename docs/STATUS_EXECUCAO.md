Warning: truncated output (original token count: 35826)
Total output lines: 665

# O Técnico de Informática — status de execução

**Atualizado:** 06/12/2026  
**Repositório:** `hrq16000/otecnicodeinformatica_2026`  
**Branch oficial:** `main`  
**HEADs de referência R11:** candidata `17accf4f82bec2eff664986a97d437b32cff0f89` · main `29531fa7139449363c78d816612e47e4450ddc82`.


## 06/12/2026 — OTI-FILA-ZERO-F1-R12 (saneamento, HOLD)

Main R11 confirmada `1190e9428da2769c7216ffdc85da513099540493`. F1 fechou 37 PRs e 15 issues mediante evidência. Captura concorrente após saneamento: 10 PRs abertas, 18 issues abertas, 328 branches; 0 branches apagadas. [Registro central R12](OTI-FILA-ZERO-F1-R12-20261206.md) · [inventário por SHA, paginação e comentários](oti-fila-zero-r12-inventory/manifest.json). R11 CI/Lighthouse/recurring passam; Security integral falhou com 125 achados (F5 #683). Handoffs F2 #685, F3 #684 e F5 #683 em draft/gates pendentes, F4 #686 também recebida; 63 paths disjuntos nos quatro deltas, consolidação candidata na PR #687 em HOLD. Fotografia posterior: 7 PRs, 9 issues, 330 branches, sem exclusões; [suplemento](oti-fila-zero-r12-inventory/supplement.json). Sem merge R12 na main ou publicação; branch integradora mantém registro até homologação. #668 reconciliada, #483 permanece aberta por prova de publicação. Preservar trabalho exclusivo, backups e refs Lovable; nenhum descarte automático.


## 06/12/2026 — OTI-FILA-ZERO-F1-R11 (integração definitiva)

**Decisão vinculante do proprietário, substitui orientações antigas de acesso externo ao banco:** OTI está no Lovable Cloud e o backend é gerenciado internamente pela plataforma. Não existe Supabase dedicado administrável pelo proprietário. Não solicitar tokens, credenciais ou acesso ao banco, não contratar infraestrutura externa. Engenharia exclusivamente pelo GitHub; a main pode receber a candidata após os gates aplicáveis. WhatsApp oficial confirmado: `5541997452053` (variável canônica, sem literal em componentes).

- **Baseline:** integradora #658 `17accf4f82bec2eff664986a97d437b32cff0f89`, main observada `29531fa7139449363c78d816612e47e4450ddc82`; ancestral comum `72af5fbbfb0288cc62b33ba3b989388ce6252247`. Preservar 150 commits da integradora e cinco posteriores da main (contato, compilação e custos/margem de OS). R10 aprovou 7/8 workflows, 1.761 unitários, 57 integrações + 2 skips, Node 23, 212 funcionais + 10 skips, 36 visuais, SSR/Windows/TypeScript/Lighthouse/SEO 471/471, 170 elegíveis e 22 estáticos noindex. O recurring falhou na prova autenticada não disponível; não confundir essa falta de evidência com aprovação da segurança remota.
- A prova de ambiente gerenciado não deve virar exigência de acesso externo ou motivo de ciclos indefinidos. Preservar controles reais de segurança no CI, sem acesso administrativo ao ambiente de produção, e registrar separadamente a evidência que o repositório pode efetivamente produzir e as limitações da homologação do serviço gerenciado.
- Contribuições conciliadas: #677 `d28853a01eed28b621c92e424f396f05a2a47fa4` · #678 `357ae3c9472b61f391761dbdd9fb9f43a99e72e4` · #679 `005f1628e40662dfcfcedc34175f39487cc53e7e` · #680 `50f41358590da815d7f0f9a79d9a8ebf6cdcafcd`. F2: origem canônica do backend gerenciado e validação fail-closed; F3: prova efetiva SQL/REST e privilégios em PostgreSQL/PostgREST descartáveis, com análise estática e dependências preservadas, sem alegar catálogo de produção; F4: lock npm/Bun e custos/margem de OS adaptados ao transporte autenticado servidor, CAS e recibo idempotente; F5: contato oficial, gates e consumidores. Uma bateria oficial após integração. Não reabrir auditorias anteriores nem executar migrations. Entregar SHA oficial à F5 somente após merge verificado; confirmação de versão pública continua separada.
- Provas focais da conciliação: [lock npm/Bun](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47592035519), [TypeScript, 66 unitários/scripts, 30 integrações e 5 Node](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47593174945), [5/5 contratos e propagação de falha do gate](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47593277427). F3: [Security](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47592748908) e [Security recurring](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47592748914) aprovados no checkpoint entregue, não equivalem aos checks da integradora. Formatação MJS extraída do runner por hash. Candidata íntegra, aguardando os gates do SHA oficial, sem publicação presumida.
- Entradas históricas que exigiam administração externa, sessões manuais, ambiente dedicado ou credenciais não são instruções atuais; são registro de evidências das rodadas anteriores e foram substituídas por esta seção e AGENTS.md.

## 05/12/2026 — OTI FILA ZERO / F1 R4 (candidata isolada)

- Corrigida regressão de aquisição e deduplicação: retorno do transporte de click_events ao contrato síncrono R2; dois testes originais inalterados. Integração dos HEADs R3 F2–F5, sem substituir o catálogo vencedor: pending geométrico em ambos wrappers e todos os inputs/selects desabilitados antes da hidratação. Snapshots congelados preservados. Matriz histórica atualizada no ledger F1 R3, apêndice R4; gates consolidados obrigatórios.

## 04/12/2026 — OTI FILA ZERO / F1 R3 (candidata isolada)

- **Feito:** diagnóstico exato de configuração Supabase vazia, códigos seguros de validação, contrato de sessão autenticada real no teste de privilégio e transporte Supabase sob demanda na telemetria. Inventário atual de 56 PRs e 40 issues, incluindo as frentes. [Ledger R3](OTI-FILA-ZERO-F1-R3-20261204.md).
- **Pendente:** homologação do SHA, novos handoffs R3, ambiente sintético Supabase comprovado, LPs congeladas e performance. Sem publicação, merge na main ou migrations.

## 04/12/2026 — OTI FILA ZERO / F1 R2 (candidata isolada)

- Código `OTI-FILA-ZERO-F1-R2-20261204`. Integração de cinco pais preservando #617; reparos agrupados após unit PASS: Prettier 15 arquivos conforme runner, compatibilidade Nitro tipada, fonte congelada ZIP Windows e scanner Semgrep atualizado sem reduzir regras. Main avançou externamente; somente delta de social proof trazido à candidata; matriz, SHAs-fonte, conflitos e evidências prévias em `docs/OTI-FILA-ZERO-F1-R2-20261204.md`. Gates do novo SHA são obrigatórios; nenhum merge em main ou publicação.

- Retomada: deltas finais F4/F5 conciliados (50 arquivos, 9 sobreposições), fonte SEO 405/409 e fonte F5 1.294 testes; nova bateria obrigatória. Ver ledger R2. Sem alterar main, LPs ou produção.

## 04/12/2026 — Fila Zero F5 R1 operacional
- **Checkpoint:** `OTI-FILA-ZERO-F5-R1-20261204`; branch `fix/fila-zero-f5-operational`, base #617 `4e00078a42b9914fff0713b84acf82ccabd46f52`.
- **Feito na branch:** recuperação de deltas operacionais, rascunho/concorrência de OS, busca combinada de serviços, validação de laudo local, fallback e limites do catálogo compartilhado, estado de falha no diretório e pré-análise offline de importação sem identificadores reais. Contrato canônico preservado.
- **Pendente:** CI do novo SHA, homologação física Windows, demais módulos administrativos e decisões de parceiros. Handoff F1/F2/F3/F4 em `docs/OTI-FILA-ZERO-F5-R1-20261204.md`. Sem merge ou publicação.

## 04/12/2026 — OTI FILA ZERO / F1 R1 (integração isolada, NÃO PUBLICAR)

**Código:** `OTI-FILA-ZERO-F1-R1-20261204`. Main de referência: `9aaa2cf8ee7fc1325ba5d7664771ad93beab614e`; integradora `integration/oti-fila-zero-20261204` criada a partir de #617 `4e00078a42b9914fff0713b84acf82ccabd46f52`. Nenhum merge em main/deploy/Lovable/DNS. O checkpoint de recuperação `64b91008f9f6bf0917a44928853f239a0da60873` contém somente 13 arquivos novos/modificados da #497 e da camada de telemetria da #590; comparação Git verificada, sem reescrever história. 

- **Incorporadas por ancestralidade:** #647, #517, #589, #605, #624, #626, #362, #612, #615, #616. Main #649 (`9aaa2cf8`) e #651 (`5cb59f96`) também ancestrais. Não repetir merge de PRs filhas. #617 original permanece como checkpoint; nenhuma PR filha fechada sem homologação.
- **#497:** conteúdo recuperado dos três arquivos após confirmar igualdade dos blobs-base. KPI UNKNOWN parcial não é SAUDAVEL, ausência integral SEM_DADOS, regressão permanece BLOQUEADO. Testes de regressão preservados. Auditoria semanal e ledger diário deixam de fazer push [skip ci]; mantêm estado anterior por artefato, geram patch allowlisted e exigem PR normal para atualizar espelhos. Execuções externas manuais limitadas à main. Bun do build oficial fixado à mesma versão 1.4.2 já usada nos jobs Lighthouse/E2E; sem alteração em dependências, lockfiles ou thresholds.
- **Segurança (complemento R1):** encontrados falsos verdes concretos: gate legado devolvia 0 sem credenciais e audit JSON sem metadata era aceito. Reconciliados também os quatro arquivos de gate público/teste mock da #590 (origem e credencial validadas, sem consumir/logar corpos), removido fallback hardcoded do workflow e exigido relatório npm audit válido (contagens consistentes). Testes mock via Security recurring; nenhum acesso manual, SQL ou mudança de credencial. A migration e o reforço estático dependente de ambiente ainda estão exclusivamente na branch de segurança. Nenhum resultado remoto aprovado sem prova. Formatação oficial dos cinco arquivos apontados no Quality CI 47459068505 aplicada a partir do output Prettier do runner (diagnóstico temporário removido); critérios intactos. Quality CI do novo HEAD ainda precisa aprovar. Evidência: CI unit 47458713169/job/145478601652 — 98 arquivos unitários e 8 integração; PWA 4/4, auditoria 4/4, trackingPrivacy 8/8. Security recurring 47459068527/job/145479969425 — 3/3 mocks, preflight de credencial/projeto falhou; Security 47459068473/job/145479803352 — npm audit high=0 critical=0, Gitleaks/Semgrep/headers/RLS/SSR passaram, gate público falhou por configuração inválida/divergente/ausente. Bloqueio externo confirmado, sem credenciais alteradas.
- **#590:** 10 arquivos de sanitização de telemetria/UTM/atribuição e testes no integrador, base idêntica. Branch isolada `integration/oti-fila-zero-security-20261204` @ `d6b130608795e1d2de0f465300feb2cb17f5bc03` contém os seis arquivos restantes de gates/migration e seu runbook. Nenhuma migração executada, nenhuma credencial alterada, nenhum probe de rede disparado por esta frente. Gate remoto depende de Supabase de teste autorizado coerente com o projeto; histórico #590 mostra divergência da configuração do workflow. NÃO mesclar migration antes de comprovação dos grants/RLS em staging.
- **#559/#560:** merge `facb36337117859a8d6594981a7626f3df236d7d` ancestral. SW registra após hidratação; cache de ativos públicos allowlisted, sem HTML SSR, dados administrativos, autorizações ou queries privadas; fallback offline 503/noindex/no-store; purge seletivo de cache obsoleto. Novos testes do SW real com mocks, sem rede, coletados pelo projeto Vitest scripts. Homologação do novo HEAD ainda pendente.
- **#383 — causa do gate após conclusão de #617:** CI 47456770379/job/145472837075 gerou 78 relatórios; Home LCP mediana 3391 ms (amostra 3562), backup empresarial TBT mediana 454 ms > teto geral 350 ms; preventiva teve amostra isolada 383 ms mas mediana 274 ms. Score gate 47456770315 falhou por dependência do Lighthouse canônico. O job de serviços 47456770370 aprovou 8 URLs × 3 (24 relatórios); são conjuntos/limiares diferentes, não declarar global verde. O integrador separa as rotas B2B medidas da tabela legada e carrega wizard/mídia/blocos opcionais de outros slugs apenas quando usados no cliente, com markup SSR completo e sink JSON-LD preservado. Sem alterações de conteúdo/layout/LP. Hipótese de redução de hidratação/parse a validar no novo SHA; não alegar correção mediana sem medição. F3 deve preservar este split técnico se tocar o layout.
- **#383:** orçamento preservado (LCP mobile <= 3500 ms; TBT serviços <= 200 ms, demais assertions oficiais intactas). Correções #649 e #651 presentes. Checkpoint #617: Security recurring, Windows, Quality, Security, SSR real e performance-servicos concluídos com sucesso; CI unit/build/E2E funcional+visual também completos, Lighthouse mobile e score gate ainda em execução nesta consulta (runs 47456770379/47456770315). Não declarar performance global resolvida sem ambos. Compatibilidade Nitro/Wrangler pinada em 2026-12-04 já no #617; dompurify 3.5.1 presente. Não tocar desenho ou LPs congeladas.
- **#577/#568/#567:** inventário de F0 e baseline históricos com proveniência em #568 (run 47010752062, 78 medições). A #577 propõe split Home e duas variantes de imagem; blobs de três arquivos runtime divergem da release, reformulação visual sob F3 e candidato antigo não homologado (build 137). Não aplicar cegamente nem substituir baseline oficial; manter referência histórica e verificar LCP/CLS/TBT, React hydration e fronteira de rota no candidato real. Ainda pendente.
- **#561/#562:** #562 fechada sem merge; tokens/controller são escopo F3. Não assumir substituição nem reintegrar sem confirmação de equivalência funcional.
- **#483:** bloqueio externo de build Lovable; fora da execução GitHub-only e não prova falha deste SSR. Aguardar evidência de CI/host autorizada, sem publicação.
- **#460/#514/#508:** curadoria específica OTI (#514) portada sem instalar skill transversal de #460, com regra subordinada a contratos locais. Arquivo original de curadoria tinha blob idêntico ao base #514; AGENTS preservado com adição pontual. Não copiar status/promessas/deploys antigos; delta histórico #514/#508 continua consultável nas PRs. O script de metadados da #508 diverge e pertence à F4 (#523 também); transferir para F4 sem duplicar integração. #460 método substituído funcionalmente no integrador, não declarar encerrado/main.
- **Automação:** existem tarefas externas anteriores que pretendem mesclar/publicar #617 e mesclar #653 na main. Sinalizadas ao operador; nenhum acionamento ou modificação por esta F1. Cloudflare-edge vinculado a main/Deploy bem-sucedido, IndexNow de ci.yml somente push main, smoke/indexação pós-deploy via repository_dispatch. Não disparar manualmente. Manter integradora e PR draft fora de produção.
- **Handoff:** F2/F3/F4/F5 devem informar SHA, base, PR, arquivos, gates e substituição funcional (se houver). F1 concilia deltas via fast-forward/merge não destrutivo; CI/deps/build/SSR/security/ledger sob F1. Rodar gates oficiais no candidato único; registrar evidências exatas e não encerrar PRs válidas antes da homologação. Próxima rodada: índices de CI final do #617 e do novo candidato, correção causal de eventual falha Lighthouse; homologar staging externo #590; reconciliar SHAs das outras frentes.

## 04/12/2026 — Hero fotográfico premium (#649)
- **Checkpoint:** `OTI-HOME-HERO-PHOTO-CROSSFADE-20261204`. Branch `feat/home-hero-photo-crossfade`, base `7849d4a`, candidato inicial `54ec73f`.
- **Feito:** cinco fotos licenciadas no Hero ativo, crossfade de 1,25 s e permanência de 9 s, pausa/avanço, alternativa estática reduced-motion e carregamento progressivo; LPs congeladas intocadas. Build, verify 37/37 e deploy:check 38/38 aprovados no candidato inicial; quatro workflows oficiais verdes.
- **Correção de integração:** E2E da Home falhou também na main por seletores do composer anterior. Reconciliação limitada às três expectativas já alinhadas na #647, sem absorver sua implementação do funil. O Lighthouse mobile reportou LCP de 3509,6/4836,3/3814,1 ms frente ao limite de 3500 ms. Inicialização do carrossel agora aguarda a primeira foto e dois frames, removendo controles/observadores da primeira pintura; não foi reduzido nenhum limite. Lint, formatação focal e 8/8 testes Hero aprovados no delta.
- **Em andamento:** gates oficiais do candidato corrigido; evidência pública pendente. Integrar somente com os gates aprovados. Preservar a publicação pelo runbook, com Publish/Update reservado ao proprietário; nenhum Lovable executado nesta rodada. Rollback: reverter exclusivamente o merge da #649 se necessário.

## 04/12/2026 — Prova social verificável (issue #650)
- **Checkpoint:** `OTI-HOME-SOCIAL-PROOF-20261204`; base `7849d4a`; branch `feat/home-social-proof-verified-20261204`.
- **Feito:** vitrine pública de avaliações do portal e Google, reutilizando `reviews_public` sem ler dados privados, sem selecionar por nota, com link de origem. A página pública /depoimentos não exibiu avaliações autorizadas. Fallback de três exemplos ilustrativos, explicitamente não apresentados como depoimentos; nenhuma estrela/cliente/atividade simulada.
- **Validação:** 3/3 testes focais, Prettier, ESLint sem erros (um aviso legado do barrel), gate de confiança e inventário de afirmações aprovados.
- **Pendente:** somente homologação do SHA final e integração compatível com #647 (widget visível) e #649 (Hero). Sem Lovable, sem alteração de LPs, banco, preços ou funil. Publicação pública depende de confirmação do runbook.

## 04/12/2026 — Conciliação Hero + prova social
- A referência visual aprovada da Home compacta da #647 foi comparada com a captura efetiva do CI #649: 0,0131% dos pixels diferiram (nenhum canal divergiu 20 níveis). Reaproveitada somente a referência Home, sem alterar tolerância. As correções E2E da #649 já passaram; #651 falhou exclusivamente no mesmo seletor legado.
- O LCP mobile da #649 (4258,8/3570,0/4219,7 ms) e o da #647 sem carrossel (4053,3/3727,8/3645,9 ms) ultrapassaram o limite 3500 ms. Nos relatórios da #647, o LCP foi a foto AVIF original de 12,7 KB, já descoberta no SSR com prioridade alta, com atraso de carregamento simulado e CSS bloqueante. A logo da Home compacta agora tem largura específica de 135px e variante derivada de 270px (12,9 KB vs. 16,8 KB do arquivo de 320px), prioridade baixa e decodificação assíncrona. A marca permanece a mesma; as demais rotas preservam o contrato anterior. Reaproveitado o delta de performance da release #617 (33a756c8): novo AVIF do mesmo recorte 640×264, 12.709→10.183 bytes, original preservado; preload Figtree limitado ao desktop da Home, mantendo font-display swap e todos os preloads das demais rotas. Nenhum limite foi alterado; melhoria de LCP ainda precisa ser demonstrada pelo CI.

- **Integração de prova social:** a composição pública de avaliações da #647 foi reaproveitada sem incorporar mudanças do funil. Exemplos declaradamente ilustrativos são estáticos no SSR e o fetch da view pública é deferido até proximidade do módulo; isso evita inserir o estado vazio após a montagem. Nova rodada local: 15/15 testes focais (incluindo ambas as novas referências AVIF), build Vite, SSR HTML 200 da Home (Hero + exemplos + preload AVIF e font media), /servicos e /lp7 (preloads e ausência do módulo da Home preservados), validações de confiança e afirmações e lint sem erros (um aviso legado). Homologação do candidato consolidado pendente.

## Feito / integrado
- **PR #463 — padrão anti-site genérico:** MERGED em `067e4cc55ff5fc5d527a4391bbe6a94c994d0cc6`. Alterações documentais em `AGENTS.md` e `docs/skills/ANTI_GENERIC_EXPERIENCE.md`; Security, CI e gates locais SUCCESS. As referências TasteSkill, Transitions.dev e React Bits estão documentadas. Isso não equivale a implementação visual no runtime.
- **PRs #476 e #478:** preservadas; nenhuma foi integrada.
- `docs/EVOLUCAO_VIVA_360.md` já estabelece Home-first e R1–R5. O arquivo `docs/STATUS_EXECUCAO.md` passa a ser o checkpoint operacional cumulativo.

## Em andamento / PRs abertas
- **#476 — persistência da versão da OS:** HEAD `e8b0e173b4756db55d395f79c07bfd0f98f2a21e`; 1 commit exclusivo, 4 atrás da main após o merge #463. Security, Security recurring, gates locais SSR e performance SUCCESS; workflow `ci` CANCELLED (run [46356860029](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46356860029)). Não integrar enquanto o check exigido permanecer cancelado.
- **#478 — hidratação da rota pública da OS:** HEAD `3d726c4add4fe94d83ca3512b09b3c79362580a9`; 1 commit exclusivo, 4 atrás da main. Security, Security recurring, gates locais SSR e performance-servicos SUCCESS; workflow `ci` FAILURE (run [46360667856](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/46360667856)), com reprovação do job Lighthouse (budgets FCP/LCP/CLS/TTFB/TBT/INP/A11y) e falha dos shards E2E observacionais. Não confundir o job Lighthouse interno de `ci` com `performance-servicos`, que passou.
- **#447 — Home: buscas reais e triagem contextual:** HEAD `896381c644658cbf1edcee598cb9c3b3f02774a5`; 1 commit exclusivo, 91 atrás da main; CI FAILURE; não fazer merge bruto. Recuperar apenas o delta ainda útil após comparar com o conteúdo atual.
- **#456 — fluxo editorial de recursos open-source:** HEAD `d5dc033d7e87ac8686f15bb74d24577db4c54e8f`; 2 commits exclusivos, 48 atrás; Security e CI FAILURE. Não integrar sem diagnóstico e conciliação.
- #460, #429 e #451 permanecem Draft; não ativar runtime nem repetir documentação já incorporada.

## Próxima evolução visual — R1 Home
- A Home já possui `FastHeroSection`, `ProblemSignals`, `LazyOnVisible`, `HomeDeferredSections`, tokens de animação e 56 keyframes.
- Antes de acrescentar novas bibliotecas ou keyframes, inventariar o uso real, reduzir blur/efeitos redundantes e aproveitar o sistema CSS/IntersectionObserver existente.
- A próxima micro-rodada deve adicionar motion contextual e comprovável em componentes da Home, mantendo H1/CTA imediatos, fallback sem JS/IO, reduced-motion, SSR, LCP e identidade própria.
- A documentação #463 já foi integrada, mas o uso visual de TasteSkill/Transitions/React Bits ainda deve ser demonstrado no produto; documentação isolada não conclui a diretriz.

## Publicação e homologação
- Nenhum deployment/Production foi confirmado nesta rodada para #463, #476, #478 ou #447.
- Não declarar publicado por causa de merge ou CI. Antes de publicar, confirmar host autorizado, SHA exato, deployment READY, smoke do domínio e rollback.
- Não instalar dependências/CLIs/binários automaticamente e não usar Vercel/Neon sem autorização específica.

**Estado:** #463 integrada (documentação); #476 cancelada no CI; #478 falha nos shards E2E; #447 e #456 divergidas/reprovadas; R1 Home de runtime ainda pendente. Próxima micro-rodada: recuperar CI de #476/#478 ou reconciliar seus deltas, sem perder a evolução paralela.


## Campanha permanente de suporte remoto e visita — R1
- **Código:** `OTI-CAMPANHA-SUPORTE-RMC-R1-20261201`
- **Base:** `a2837ea7deb22bc080de08299f9e438cb27b0198`
- **Branch:** `feat/oti-campanha-suporte-rmc-r1-politica-20261201`
- **Escopo R1:** consolidar a fonte comercial e propagar a política para preços, termos, Home, suporte remoto, triagem, ordem de serviço, banner e conteúdo gerado.
- **Política aprovada:**
  - Suporte remoto: R$ 99,99, cobrado somente se o problema compatível for resolvido em até 20 minutos do início da sessão autorizada; sem resolução, encerra sem cobrança; continuidade exige nova proposta e autorização.
  - Visita presencial: R$ 199,99 por até 2 horas de atendimento no endereço; não é promessa de solução universal; tempo adicional ou mudança de escopo exige nova proposta e autorização.
  - Deslocamento: até 15 km conforme modalidade; excedente de R$ 2,00/km, informado e aprovado antes do agendamento.
  - Peças, componentes, licenças e materiais não inclusos.
  - Coleta e entrega: mínimo pré-aprovado de R$ 299,99 preservado; diagnóstico e política de cancelamento mantidos.
- **Cobertura:** Curitiba e cidades metropolitanas já promovidas (São José dos Pinhais, Pinhais, Colombo, Araucária e Campo Largo); demais municípios da RMC mediante consulta de agenda e deslocamento. Sem alegar filial local.
- **R2 implementada na PR #479:** landing comercial `/oferta-suporte-curitiba`, CTA e atribuição WhatsApp, cobertura Curitiba/RMC, FAQ, metadados e interlinks; aguarda CI final e homologação.
- **Política comercial consolidada:** remoto R$ 99,99 somente se resolvido em até 20 minutos; presencial a partir de R$ 99,99 por até 20 minutos e opção estendida de até 2 horas por R$ 199,99; deslocamento excedente e adicionais aprovados previamente.
- **R3 pendente:** CI integral do HEAD final, QA responsivo/acessibilidade, smoke público, merge, publicação confirmada no Lovable e homologação. Nenhum disparo real antes da página publicada e aprovada.
- **Estado desta branch:** implementação R1 preparada; ainda sem CI concluído, merge, deployment ou publicação.

### Campanha R1 — microrrodada de reconciliação (01/12/2026)
- **PR única:** #479, draft. Base inicial a2837ea; HEAD anterior afeb995. Alterações estritamente comerciais e testes, sem mudanças de rotas, banco, credenciais ou DNS.
- **Feito:** correções residuais em UI/FAQ/termos, triagem/OS, conteúdo local e fontes de prerender; gate de política atualizado, sem desativação; testes de OS e expectativa de visita empresarial atualizados.
- **Validação:** 51/51 testes focados, gates comerciais aprovados, auditoria SEO 0 erros / 74 avisos, Biome e motion aprovados. Typecheck inicial aprovado. Verify integral interrompido quando tentou acesso externo não verificado; build bloqueado por Bun ausente. Nenhum envio real de WhatsApp.
- **Pendente/bloqueado:** CI integral e confirmação de build, deploy:check e QA visual antes da homologação. R2 e R3 não iniciadas. 0/3 macro-rodadas homologadas; R1 implementada em revisão.
- **Rollback:** manter main intocada; caso necessário, reverter apenas o commit de reconciliação desta PR.
- **Checkpoint:** OTI-CAMPANHA-SUPORTE-RMC-R1-PR479-RECONCILIACAO-20261201.
### R1 — correção dos gates de execução (01/12/2026)
- **Commits:** `88050eca` atualizou o inventário E-E-A-T após o copy; `3dc2ffe0` centralizou a política em `config/commercial-policy.mjs` e removeu imports Node diretos de módulos TypeScript; `d4cb5266` atualizou `cross-spawn` de 7.0.6 para 7.1.2 nos dois lockfiles.
- **Causa raiz confirmada:** build SSR falhava com `ERR_UNKNOWN_FILE_EXTENSION .ts` porque scripts Node importavam `src/lib/config/commercial.ts` diretamente. O adaptador TS e helper Node agora leem o mesmo JSON canônico.
- **Inventário de afirmações:** regenerado para 249 ocorrências (105 comprovadas, 21 institucionais, 123 condicionais, 0 removidas, 0 pendentes), substituindo registros das 42 fontes TS/TSX alteradas.
- **Segurança:** a auditoria identificou CVE crítico em `cross-spawn` 7.0.6; a versão 7.1.2 foi aplicada com integridade de tarball confirmada. CI precisa validar a instalação congelada e auditoria sem high/critical.
- **Estado:** PR #479 continua draft, sem conflitos, HEAD `d4cb5266842c0ec4e0714129049e473759b3ffba`. CI pós-correção pendente. Não fazer merge nem publicar antes dos gates completos, QA e aprovação.

### R1 — reconciliação final da fonte compartilhada (01/12/2026)
- Fonte única ajustada para `config/commercial-policy.mjs`, importável pelo Node e pelo frontend sem loader de JSON/TypeScript. A tipagem do frontend está em `config/commercial-policy.d.mts`.
- O build de produção passou no CI do commit `70021ee`; os testes unitários passaram e o Security audit ficou verde.
- O verify avançou até `check:trust-claims` e encontrou duas ocorrências de copy negativo sobre mensalidade/plano inexistente. A redação foi removida para não acionar falsos positivos nem sugerir oferta recorrente.
- O CI gerou …21826 tokens truncated…ack.
- Candidata HOLD/draft; não fechar histórico antes da integração definitiva, não publicar ou alterar a main. Evidência focal e consolidada vinculada ao SHA respectivo, sem dupla contagem.

- Handoffs R6: #660 F4 (4 guias Linux), #661 F3 (recuperação histórica/motion), #662 F5 (consistência comercial e contrato offline), #663 F2 (13 artigos, sete propostas, não promovidos automaticamente). Conciliação editorial F2/F4 por hunks de artigos não sobrepostos, registro central permanece F4, fonte comercial e snapshots preservados. Matriz histórica única atualizada conforme evidência, nenhuma issue/PR encerrada.

- Convergência R6: 17 blocos editoriais, 119 indexáveis, três regressões de parser e testes focais confirmados; F1 corrigiu prontidão local de hidratação do funil inline e sobreposição real do CTA flutuante em 768 px (preservação de fluxo e confirmação F2), [3/3 provas finais](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47483033124). 45/51 PRs contempladas e 27/39 issues equivalentes (R5 44/20); nenhum item fechado. Matriz contém evidência intermediária e limitações externas; CI do merge é autoridade do candidato final.

### OTI-FILA-ZERO-F1-R7-20261205 — candidata isolada #658 (draft)

- Bootstrap SSR sem ambiente Supabase corrigido, cliente público lazy e fail-closed nos usos reais; preview do artefato compilado substitui Vite dev para deploy:check. Gate remoto conserva VITE_SUPABASE_URL_MISSING; [prova focal](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47486361800) 15 unitários, 8 Node, TypeScript, SSR dev/preview e 3 gates pós-build verdes; 6 ocorrências LPs congeladas.
- Deltas #664 F2, #665 F4, #666 F3 e #667 F5 reconciliados por blocos; 9 qualificações F4 (128 no registro, 64 estáticos noindex), 14 artigos F2 e 39 F5 revisados sem aprovação automática. Parser de proveniência reconhece créditos/URLs de licenças declaradas, 90/90 assets; mantém gate 3O legado 78 intacto. Sem editar registro F4 em F1.
- Segurança checkpoint R6 e bloqueio externo único preservados, nenhum SQL remoto; matriz histórica única atualizada (45/51 PRs contempladas, 29/39 issues equivalentes) em [ledger F1 R3–R7](OTI-FILA-ZERO-F1-R3-20261204.md). Handoff F3 detalha requisitos residuais. Gate oficial no SHA efetivo, sem fechamento, publicação, deploy ou main.

- Checkpoint R7 `91335d45`: TypeScript, 1580 unit/scripts, 57 integração + 2 skips, 23 Node, Quality, Windows, SSR e serviços verdes. Verify percorreu todos 36 gates e descobriu quatro falhas encobertas, corrigidas no lote funcional/provas focais; 425/429 SEO, LP4–LP7 congeladas, Supabase remoto indisponível. Correção da anexação opcional diante de config inválida e prontidão local dos dois menus, guarda CTA parceiro e validadores fonte/identidade; [30/30 E2E](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47488730647), 6/6 scripts e copy verde, 25/25 cliente/privacidade e 66/66 scripts anteriores. Matriz 45/51 PRs e 30/39 issues após evidência #641. Bateria efetiva via PR #658; não repetir auditorias ou publicar.

- Checkpoint `99f1a426`: 1587 unit/scripts, 57 integração+2 skips, 23 Node, TS/Quality/Windows/SSR/serviços/Lighthouse global 78 relatórios e score verdes. Build apenas Supabase/SEO congelado; Firefox 39/40 e E2E geral fail-closed. Diagnóstico comprovou deslocamento de 48px durante clique físico do rodapé; estabilizado posicionamento do teste sem CSS/force. Captura CTA editorial agora usa prontidão local e da ponte, sem perda após hidratação raiz. [Prova 47491100063](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47491100063) 24/24 Firefox e 8/8 Chromium sem retries, TS/CTA/build. Matriz 45/51 e 30/39 mantida, gates oficiais no novo SHA. Sem main, publicação, migration ou fechamento.

## 05/12/2026 — OTI-FILA-ZERO-F1-R8: saneamento final na candidata isolada

- Base R7 `13000aacc29437b1abe08efcff8e357159e8aa39`. R7 final: 5/8 workflows verdes, 1.587 unit/scripts, 57 integração + 2 skips, 23 Node, 212 funcionais + 10 skips, 36 visual, TS/build/SSR/Lighthouse/serviços/Quality/Windows aprovados; remoto ausente e SEO LPs congeladas bloqueiam o gate agregado. [CI R7](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47491391166).
- F1 recupera apenas asserções faltantes da #668 (foco explícito e estado fechado) sobre o menu pronto da R7. #32: SQL editorial da #33 reaproveitado com nova identidade e guarda da versão inicial, sem DDL, alterações de visibilidade ou execução remota. Contrato público do loader de guias reusa validação de projeto/chave; teste mock e testes estáticos editoriais incluídos. Matriz [F1 R3–R8](OTI-FILA-ZERO-F1-R3-20261204.md): 45/51 PRs, 30/39 issues, sem promoção antecipada de equivalência. Segurança isolada intacta.
- Consolidar apenas handoffs R8 finais F2–F5; executar uma bateria automática no SHA comum. Sem merge/main/publicação nem mudança de LPs.


## 05/12/2026 — OTI-FILA-ZERO-F1-R9: integração definitiva R8

- #658 draft: cinco checkpoints finais F1–F5 integrados com parents explícitos e conciliação de 55 blocos disjuntos. Capas e arquivos exclusivos preservados, URL primária Grok Build alinhada no corpo e registro F4; inventários históricos F5 preservados. Registro/espelhos/sitemap F4 preservados: 40 qualificações novas, baseline 168 elegíveis, 24 restantes classificados, 169 entradas sitemap incluindo o pilar /blog. Não há promoção por volume.
- [Matriz histórica e evidências](OTI-FILA-ZERO-F1-R3-20261204.md): 45/51 PRs e 30/39 issues equivalentes; #49 ampliada e #32 depende de prova remota autorizada. Sem fechar itens. Gate 3O 78, Supabase fail-closed, LP4–LP7 e segurança isolada preservados; prova consolidada somente no HEAD efetivo, sem transportar resultados da R7. Sem main, deploy, publicação ou migrations em produção.


### Deltas pontuais R9 recebidos na consolidação

- F2 #669 `2e25f90c0790c14178eaf31a9d04181ad2e8d374`: hunks exatos e sem conflito em duas versões de formatação, preço mínimo via `VALOR_COLETA_MINIMO_LABEL`, modalidade/horários e ponte do curto-circuito para a fonte de alimentação, com prova de regressão preservada. Corrige dois apontamentos históricos do checker sem mudar seus critérios.
- F4 #672 `2da20aacf6391aa6d665cd52e47d07e0872367f1`: matriz R9 de 64/64, 22 retenções formalizadas e dois candidatos ainda dependentes de entrega F5. Zero novas aprovações nesta entrega. [Matriz F4 R9](seo/OTI-FILA-ZERO-F4-R9-20261205.md).


### R9 — recuperação efetiva posterior dos handoffs F3/F5

- F3 `e6416051eb905cc7b859369e2f42423b7cb9d3dd`: checker de intenção usa a precedência real dos módulos estáticos e links literais Link/to e a/href; 5/5 regressões focais na frente. Na árvore consolidada F1 o parser revelou 43 pontes efetivamente ausentes em 18 artigos suplementares (F2 já recuperou quatro das 47 ocorrências iniciais). Todos os 43 destinos foram recuperados em parágrafos contextuais, fora de FAQs/referências, sem remover declarações do mapa nem alterar critérios. Conciliação estática reproduz a lógica do checker: 76 URLs, 76 pares únicos, zero falhas; execução oficial ainda necessária.
- F5 `a8258ea910988b4023b95d1c32fc051b1fb48e6b`: duas fotografias Pexels licenciadas com 12 variantes e evidência de origem, hash, alt e crédito. Apenas duas inserções por artigo conforme handoff. Os três JSON históricos R8, inicialmente alinhados na integração à fonte Grok, retornaram aos blobs originais a fim de preservar a prova nova de integridade; a fonte oficial continua no corpo e no registro F4, com resolução exata documentada no teste R8, sem aceitar fonte não aprovada ou desativar as asserções. Dois candidatos mantêm noindex até a decisão F4. Não alegar 170 antes da aprovação real.


Prova focal [47555000055](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47555000055): formatador do lockfile (7 MJS, hashes de saída conferidos), Node checker 5/5, checker de intenção 76/76 sem falhas e Vitest F5 R8/R9 74/74. A correção responde ao Quality CI do SHA intermediário, não reduz critérios. O workflow de prova não integra a candidata. A bateria seguinte é necessária por mudanças materiais (conteúdo, parser, fotos e testes), sem rerun artificial.


Handoff F5 definitivo `3082d7dc302ebe4ee54d702dcef51a95f32b17ec` (PR de transporte #674): documentação e evidência de compatibilidade incorporadas; a alternativa de teste que admite a substituição histórica não foi necessária, pois o candidato restaura os blobs originais e exige os hashes exatos. [CI intermediário 47554465500](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47554465500) no SHA remoto `8374818633d5ca5f72981ee8f92a2852d5559726`: 1735 unit/scripts, 57 integração + 2 skips, 23 Node, TypeScript e build aprovados; 168/168 registro/espelho/corpo renderizável, 0 promoção fora da política (33 violações F4 isolada eliminadas), 469 curadas/465 aprovadas, seis ocorrências LP4–LP7. Sem reproduzir auditoria sintética, segurança falha no ambiente Supabase ausente (VITE_SUPABASE_URL_MISSING); SSR local, Windows e performance serviços verdes. Quality detectou formatação já corrigida por prova focal. A candidata alterada ainda requer CI própria.


Quality CI 47555435618 do SHA `b6346853453093e273e61ac90e3fbe2ba1055e56`: único achado JavaScript `no-regex-spaces` em checker novo. Quantificador literal `{2}` equivale aos dois espaços; prova focal [47555589909](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47555589909) aprovada pelo mesmo ESLint/regras do Quality, Prettier, Node 5/5 e checker 76 URLs. Nenhum gate modificado; workflow de prova não está na candidata.


### Encerramento editorial focal — 05/12/2026

Por autorização expressa, qualificados somente `como-economizar-bateria-celular` e `como-instalar-aplicativos-celular-com-seguranca` após evidência F5 R9 (12/12 variantes, licença Pexels e créditos confirmados por blob, fontes 2/6, FAQ 3/3 por artigo, links de entrada efetivos, profundidade >700 e similaridade <0,60). Registro, espelhos, hub, Atlas, mapa de intenção e sitemap conciliados; **170 elegíveis (167 estáticos + 3 programáticos), 22 estáticos noindex (11 úteis, 5 decisão comercial, 4 legados incompatíveis, 2 candidatos a consolidação), 171 entradas no sitemap com /blog**. 40 aprovações R8 preservadas, +2 R9; zero recuperáveis pendentes. [Matriz editorial F4](seo/OTI-FILA-ZERO-F4-R9-20261205.md). Matriz histórica 45/51 PRs e 30/39 issues, sem fechar #49 por equivalência integral (retenções justificadas, não defeitos). Teto 3O e LPs congeladas intactos; sem homologação remota Supabase ou publicação. CI do SHA efetivo é autoridade.


### R10 F4 — atualização autorizada da política por onda (05/12/2026)

Base `10204f953b25b6dcb97ad27e3e169e6ecea3704c` (#658). Teto histórico 78 até 11G e escopo 3O de dois artigos preservados; 170 elegíveis únicos em 57 coortes individualmente autorizadas (12 revisões não somam URLs). 22 estáticos noindex, sitemap e LPs congeladas intactos. Gate 3O, gate de governança e testes focais versionados. [Handoff R10](seo/OTI-FILA-ZERO-F4-R10-20261205.md). Segurança: checkpoint `dc7836ff6e681851078627b24d648a122f32e364` recuperável isoladamente; acesso ao catálogo correto negado, sem prova real de roles ou aplicação de migrations; F1/F3 devem validar antes de qualquer publicação. Sem merge/deploy independente.



### OTI Fila Zero — F4 R11: recuperação de dependências e compatibilidade financeira (05/12/2026)

Base main `29531fa7139449363c78d816612e47e4450ddc82`; branch `fix/fila-zero-r11-build-lockfiles`. Recuperadas 90 resoluções omitidas do npm lock, preservando manifesto, Bun, funcionalidades financeiras e versões existentes; fallback restrito na leitura de OS, operação antiga independente das novas colunas. Testes focais e handoff de conciliação com o painel server-side vencedor em [OTI-FILA-ZERO-F4-R11-20261206](OTI-FILA-ZERO-F4-R11-20261206.md). Aguardando checks do SHA versionado; sem execução de SQL, acesso ao banco, merge ou publicação independente.


### R11 F5 — contato oficial (06/12/2026)

Decisão `29531fa7139449363c78d816612e47e4450ddc82`: WhatsApp oficial `5541997452053`, anterior revogado. Branch `fix/fila-zero-r11-contact-release` sobre `17accf4f82bec2eff664986a97d437b32cff0f89`. Configuração, gates, E2E, fallback e consumidores compatibilizados; sem alteração do motor, LPs ou backend. [Handoff de contato e publicação](OTI-FILA-ZERO-F5-R11-CONTACT-20261206.md). O SHA efetivo integrado e os workflows oficiais são condições do GO; nenhuma publicação nesta branch.



### R12 F5 — segurança integral, OS e fila operacional (06/12/2026)

Base main `1190e9428da2769c7216ffdc85da513099540493`; draft #683, commits de código `869559bb757a8e6b293085ea74a09e2701efbea0` e `05909035629b290259952562ddc26d4cc259adab`. 125 achados de Security 47597184554 tratados sem reduzir regras; scan integral intermediário zero em 3.403 alvos, prova R11 isolada e 1.817 unit/scripts + 65 integrações verdes. Ajuste final usa mesma modalidade Semgrep CI integral da main, sem baseline de PR; homologação pelo log do HEAD efetivo. OS: custo/valor/lucro/margem e agrupamentos reais, leitura administrativa minimizada, compatibilidade de campos antigos. #590 substituída; #611/#614/#610 encerradas tecnicamente, #657/#615/#616/#559/#599 já encerradas; #421/#399 externas abertas. [Relatório e evidências](OTI-FILA-ZERO-F5-R12-SECURITY-OPERATIONAL-20261206.md). Handoff F1 #687, sem merge, operação comercial, publicação ou banco real.

### R12 — atualização F1 pós-consolidação

6 PRs, 8 issues, 329 branches na captura. Remoção individual comprovada de fix/npm-lock-sync-20261203, #597 integrada, REST 404; sem lote. F3/F5 HEADs seguintes conciliados depois de regressão real de formatação e ajuste do gate integral. [Registro e provas](OTI-FILA-ZERO-F1-R12-20261206.md). HOLD até gates do novo SHA. Main permanece R11.


- **F5-R12 — regressão visual encontrada no CI do SHA 474bcd8:** job 145929232030, CLS /blog 390px 0,07316 > 0,02; retry verde não equivale a homologação. Replay do artefato real reproduziu troca tipográfica; correção restrita ao masthead blog, novo teste de fontes atrasadas no gate existente, sem relaxar orçamento/snapshot. Novo SHA exige validação oficial antes de integração.

- **F5-R12 — CI 47601974122 / 145932011249:** race em teste de foco HomeChatTriagem após atualização assíncrona; F2 e F5 têm blobs idênticos. Teste agora aguarda a mesma asserção de foco via waitFor, sem alterar motor, timeout nem desabilitar gate. Novo HEAD requer CI integral.

### R12 — nova entrega F5 antes do merge

Candidato anterior f1799ab33dd0da1cb1f73c6b956148eb530ac3d9 7/7 verde; não promovido por delta F5 recebido depois, f9622fe0759783b9ffb9656d5f27dcfb39741eda. 3 branches individualmente removidas, 327 restantes; 6 PRs, 8 issues abertas na captura. [Registro](OTI-FILA-ZERO-F1-R12-20261206.md). Aguardar gates do SHA final; nenhum deploy.


- **F5-R12 — CI 47602249064 / 145935782941:** 38/39 visual; novo teste determinístico 390px identificou lead cinco→quatro linhas (28,046875px; trace 15968495645). Complemento CSS apenas blog mobile <=412px; mantém regressão, asserções e limite intactos. Novo HEAD requer revalidação.

## 06/12/2026 — F1 R13: consolidação definitiva da #687

Main R11 `1190e9428da2769c7216ffdc85da513099540493`; integradora anterior `5a8cf4cb30edc062e17139618ea822a1370823b5`, 6/7 workflows, CI 47603538535/job 145939790919 falhou em 390px com deslocamento 28,046875px (41 passaram, 1 falhou). F5 #683 HEAD final `79a0866d7959b3c02701f8ad1111d25c91ec9f6c` 7/7 workflows aprovados; CI 47603595486/job 145939606910, visual 39/39. Delta incremental de um commit: `src/components/editorial/f5-editorial.css` reserva cinco linhas do lead do blog até 412px, relatório F5 e STATUS_EXECUCAO. Preservado teste `e2e/blog-font-geometry.spec.ts` e limites byte a byte; não modificar workflows, F2 #685, F3 #684 ou F4 #686. Conciliação por merge multi-pai na mesma #687, sem reescrita. Validar exclusivamente o novo SHA integrado antes do merge; não transferir aprovação do SHA F5 isolado. Registro de gate/merge e fechamento na conversa da #687, evitando commit só para selo pós-validação. Sem Lovable, banco, infraestrutura externa ou publicação afirmada.

## OTI-FILA-ZERO-F1-R14 — checkpoint fix/ (06/12/2026)

- **Feito:** base `20a5f9d3a315eb7e3a93744aa3726688b4882091` (#687), 94 refs fix/ reais; 91 comparações, 53 ancestrais, 56 candidatas comprovadas (52 ancestrais + 4 PRs com HEAD exato e merge ancestral). Sem exclusão neste checkpoint; #688 intacta. Visual R12 preservada por workflow explícito; 22 exclusivas examinadas focalmente, 2 deltas recuperados, referências operacionais preservadas.
- **Em andamento:** `fix/oti-r14-recuperacao-fix`, política de imagens do blog + proteção preventiva de novos dotenv locais, testes e [registro R14](OTI-FILA-ZERO-F1-R14-FIX-20261206.md). CI obrigatório sobre o SHA publicado; sem merge independente.
- **Pendente/bloqueado:** execução de exclusões somente após confirmação do painel e nova conferência individual de HEAD, PRs, proteção e workflows; nenhum trabalho exclusivo descartado. Não confundir CI ou merge com publicação Lovable.


## 06/12/2026 — OTI-FILA-ZERO-F4-R14 (saneamento técnico)

- **Base oficial:** #687 integrada, `20a5f9d3a315eb7e3a93744aa3726688b4882091`. Frente F4 isolada em `fix/oti-r14-saneamento-tecnico`.
- **Feito:** 44/44 HEADs reconferidos; recuperação seletiva do gate de imports de #381, com sete controles focais (anterior 6/7, final 7/7 via Vitest isolado; inclui spread com/sem espaço, após revisão automática; Prettier e syntax check verdes); CI antiga reconciliada com os gates atuais, sem alterar workflows. Matriz, SHAs, histórico e decisão individual em [OTI-FILA-ZERO-F4-R14-20261206.md](OTI-FILA-ZERO-F4-R14-20261206.md).
- **Em andamento:** PR #692 aberta para F1, primeiro HEAD Security/recurring/SSR verdes, Quality CI apontou formatação (corrigida sem alterar lógica); aguardar checks do HEAD final; arquivos runtime, snapshots e baseline R13 intactos.
- **Preservado:** #533 ativa (head `e8232decb63a06b2d46cbb596367c203a237639b`); 42 referências não candidatas, inclusive provas e backups.
- **Feito:** duas referências ancestrais verificadas e excluídas após confirmação explícita e reconferência: `perf/defer-whatsapp-funnel-intent-20261116` (`d57b982c7a16c297084b65362586bd0b849555df`) e `f3-ci` (`997e25848acad892016a6dedfef777819dbbadbb`); GitHub exibiu `Deleted`, busca posterior 0 resultados; compare por SHA mantém 0 commits exclusivos, commits preservados na main. Inventário 44 → 42 refs. Sem publicar, merge independente ou acesso a banco.



### OTI-FILA-ZERO-F3-R14 — recuperação seletiva editorial (06/12/2026)
- **Feito:** base `20a5f9d3a315eb7e3a93744aa3726688b4882091` (#687 integrada), inventário R12/suplemento: 67 refs editoriais, análise individual. Recuperações seletivas em FAQ MFA, diagnóstico comercial de impressora e desligamento inesperado, com regressões. 8 arquivos de conteúdo/testes, zero sobreposição de caminhos com #688. [Relatório e matriz](OTI-FILA-ZERO-F3-R14-EDITORIAL-20261206.md).
- **Em andamento:** branch única `fix/oti-r14-editorial-recovery`, entregar PR draft com gates oficiais no SHA efetivo antes de integração por F1. Verificações estáticas focais 3/3, blobs locais/remotos iguais; suíte remota pendente.
- **Bloqueado:** DELETE da única referência redundante confirmada retornou HTTP 403 por restrição OAuth da organização, ambos os HEADs permanecem. 67→67 editoriais, nenhuma exclusão alegada. Demais refs preservadas; sem Lovable, banco, deploy ou merge independente.
- **Revisão do gate:** Quality CI 47613553427 reprovou exclusivamente por Prettier no novo teste mjs (links/sitemap passaram); reformatação focal, critérios mantidos, novo SHA a validar.

## 06/12/2026 — OTI-FILA-ZERO-F3-R15 (recuperação focal, HOLD para F1)

PR #693 preservada; parent R14 `10b30a9e04ccc9d0e03bc9a33f768be8213d50d8`. Adaptação de três deltas técnicos no módulo suplementar (SSD ausente no Setup, tela/cabo/sensores, fila compartilhada). [Relatório R15](OTI-FILA-ZERO-F3-R15-EDITORIAL-20261206.md) · [suplemento individual](oti-fila-zero-r15-editorial-supplement.json), sem repetir R14. Três refs redundantes provadas, Git dry-run exit 128 sem autenticação; recusa OAuth 403 anterior. Editorial 67→67, 0 exclusões; outras refs 216→214 por atividade concorrente. Sem sobreposição #688, sem indexação alterada. Aguardar gates do novo HEAD e integração F1; nenhuma publicação/merge independente.

## 06/12/2026 — F1 R15: candidata única

Conciliação exclusiva de #688–#693 e #533 sobre main `20a5f9d3a315eb7e3a93744aa3726688b4882091`. 51 caminhos únicos, conflito documental append-only; ver [matriz R15](OTI-FILA-ZERO-F1-R15-20261206.md). Gates de origem e integrado devem ser conferidos no SHA exato; a candidata não equivale à publicação. #689: 56 exclusões pós-checkpoint comprovadas na conversa da PR, recuperação editorial/dotenv e correção de CLS SSR. Nenhum teste ou orçamento relaxado; nenhuma atividade externa.

### OTI Diagnóstico 360° R6 — referência do laudo e roundtrip offline (06/12/2026)

Checkpoint `OTI-DIAGNOSTICO-360-R6-20261206` · issue #695 · base main `20a5f9d3a315eb7e3a93744aa3726688b4882091` · branch `feat/oti-diagnostico-360-r6-evidence`. #626 integrada; o pacote R2.1 congelado e seu SHA-256 `67941054fa907609c32a462817406f4d8dbbd2f2e28b3623e793a9f928633d46` continuam reproduzíveis. Corrigida a perda da referência de origem ao reabrir HTML exportado; JSON editado conserva a referência original, e o digest computado da nova entrada é apresentado separadamente como verificação local dos bytes, não assinatura/autenticação. Impressão mostra a mesma distinção. Metadados de fingerprint malformados são rejeitados antes de substituir o laudo. 10 verificações locais das funções JavaScript reais e sintaxe aprovadas; navegador local indisponível (executável Chromium ausente). Novo teste focal em `scripts/test-oti360-roundtrip.mjs` roda no próprio Windows CI após coleta da VM, sem publicar laudos/inventário: abre HTML, importa JSON, edita orçamento/conclusão, exporta/reabre HTML/JSON, verifica hash e imprime PDF offline. Aguardam execução remota e gates do HEAD; entregar à F1 para conciliação, sem merge independente, publicação ou nova indexação externa. Hardware físico/assinatura continuam pendências externas. Não altera Home, funil, versões portáteis congeladas ou infraestrutura.

- Primeira execução R6 no HEAD remoto `5cfbff26dd562d0f4c783b7e99d3c0ed638ab152`: [Windows 47653265353/job 146093859812](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47653265353) PASS do ciclo completo com JSON real da VM, HTML reaberto, PDF, SHA de origem e rejeição da referência inválida, zero requisições de rede. Quality CI apontou exclusivamente formatação Prettier do novo script. Revisão aplica formatação sem alteração semântica; ESLint/Prettier e parse5 locais passam. Gate remoto deve ser reexecutado no novo HEAD; não inferir aprovação da candidata final nem deploy.

- Revisão de homologação R6 (06/12/2026): no HEAD `4503cf14336fb72c4f176be2ab621773f74f8d55`, 6/8 workflows aprovados; CI 47653560254/job 146094770796 falhou no inventário Vitest (três suítes recortavam a assinatura antiga `function initialize(report)`); Lighthouse 47653560645/job 146094771521 falhou por Lighthouse canônico pulado, sem nova medição de desempenho. Corrigido o carregamento comum de funções reais do editor, com fronteiras independentes dos parâmetros, erro explícito de recorte e sem duplicar utilitários. O teste R3 distingue digest computado de metadado declarado válido e testa rejeição de referências malformadas, reabertura e normalização. As três suítes focais e seu inventário: 18/18 aprovados localmente. Sem alterações no HTML, ZIP, limites, gates ou outras frentes; repetir CI no novo HEAD antes do handoff.

### OTI-DIAGNOSTICO-360-R7-20261206 — diagnóstico avançado online

- R6.1 (`f6d02f275a14053700ad0f92c161fb608da3325d`): 8/8 workflows aprovados; a aprovação não se transfere ao novo HEAD. PR #696 permanece separado de #694 (F1).
- Acrescentadas verificações reais, acionadas pelo usuário, de memória JavaScript (64 KiB), Canvas 2D, WebGL e armazenamento de sessão sintético, além de informações limitadas que o navegador expõe. Medição opcional da resposta do portal usa somente GET do checksum público congelado, sem credenciais, dados de atendimento ou redirecionamento, com prazo de 5 segundos, limite de 128 bytes e validação do valor esperado. Não representa velocidade da internet nem diagnóstico físico do equipamento.
- Evidências datadas persistem em JSON, HTML offline e impressão/PDF; abertura de evidências importadas não as apresenta como testes recém-executados. Botão de limpeza preserva o restante do laudo. A página de apresentação oferece acesso direto ao painel. Sem alteração do ZIP ou das 17 áreas do coletor Windows, estruturas externas, Lovable, publicação ou indexação.
- Validação local da candidata: 12/12 testes Vitest focais; sintaxe do HTML/JS, TypeScript focal e Prettier dos arquivos abrangidos verificados. Exercício DOM simulado confirma interação, descarte da chave sintética, solicitação opcional simulada e limpeza sem perda da identificação. Sem Chromium executável local: testes E2E novos no navegador real e roundtrip Windows/HTML/PDF pendem dos workflows do GitHub. Revalidar os 8 workflows no novo HEAD antes de integração; respeitar a ordem F1. Nenhuma alegação de disponibilidade em produção.

- R7.1: o workflow Windows existente também exercitará o editor em Chromium com HTTP real via loopback isolado, usando o arquivo checksum real do repositório, sem rede externa. Verifica Canvas 2D, armazenamento temporário, ausência de consulta antes da ação, GET sem cookie/referrer, exportação, reimportação e limpeza. A matriz diária E2E não é pré-requisito para produzir essa evidência. Nenhum gate alterado. Sintaxe/Prettier verificados localmente; aguardar execução do novo HEAD.

### 07/12/2026 — OTI-FILA-ZERO-R19-F1: reconciliação do Diagnóstico 360°

- Base main `7715cffa9d2aa2ddb35775753b3384942ef447ee`, merge efetivo da #694, CI push 4/4 (47742986264, 47742986320, 47742986390, 47742986342). Única candidata #696, parent homologado `4a18827446dac82db317e62f986c1f6cb814a9cf` (8/8, Windows native + Chromium/roundtrip offline, job 146187203469); não reexecutar esse SHA.
- Conciliação multi-pai: único conflito em `docs/STATUS_EXECUCAO.md`, resolução append-only com os dois sufixos preservados byte a byte. Os dez caminhos funcionais e de testes da #696 mantêm os blobs homologados; nenhuma alteração adicional de fluxo, ZIP, laudo, limites ou gates. ZIP R2.1 de 97.520 bytes, SHA-256 `67941054fa907609c32a462817406f4d8dbbd2f2e28b3623e793a9f928633d46`; blobs Git ZIP `62b60ee3a34618723aea5575f1289068f0c0e911`, checksum `5335656024ee861f61127706118bc6d34627fc0f`, laudo `e06b8c6bf8ad3f91e3b7f082453629fd71a90166`. Main e parent original preservados como ancestrais.
- Validação exclusivamente dos gates do SHA reconciliado antes do merge #696 e encerramento #695. Prova em runner isolado não significa diagnóstico de hardware físico de cliente ou publicação Lovable; sem banco, credenciais ou publicação externa.
