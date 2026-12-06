# OTI FILA ZERO — F1 R2 — candidata isolada

Código: `OTI-FILA-ZERO-F1-R2-20261204`.
Main de referência: `9aaa2cf8ee7fc1325ba5d7664771ad93beab614e`. Não publicar, não mesclar main, não aplicar migrations. #658 é a PR integradora draft.

## Pais explícitos e reconciliação

| Frente | PR | SHA verificado na integração |
| --- | --- | --- |
| F1 | #658 | `1597aa37952dd68280b3a0e4c4a146801ac6e1cd` |
| F2 | #659 | `1f01467a3206a7d7940335b88d4070ded94567ee` |
| F3 | #656 | `3999ea00197c2506ec4ad7086a63d471ea182880` |
| F4 | #655 | `d862d3ed7acf55c5e070e0b810a56a0e84c73697` |
| F5 | #657 | `efe49ba9909037591e974f7e09bd030d4971f133` |

F2, F3 e F5 também avançaram durante a rodada. CI unit R2 F2 (47463840716), F3 (47463250753), F5 (47463691561) aprovado; F3 build, E2E funcional, Quality, Security e SSR aprovados. R2 F2 e F5 foram incorporadas com os testes próprios e a CI consolidada obrigatória. As três sobreposições adicionais F3/F4/F1 em CidadeLandingLayout, BairroMalhaLayout e FAQ foram conciliadas por hunks disjuntos (schema/copy + CSS/JSX).

F4 avançou da referência R1 para o HEAD acima. Os sete arquivos do delta posterior incluem harness SSR, teste, paridade FAQ, SEO e pipeline; a nova execução 47462825997 já aprovou unit antes da integração. E2E funcional/visual aprovado; build/verify FALHOU no novo gate curated SEO (276 falhas em 409 rotas, job 145492996186), incluindo contratos de snapshots congelados e gaps reais de conteúdo/estrutura/schema. Preservar o gate, não excluir rotas/budgets para obter falso verde; classificar e corrigir na F4 em coordenação com F1. Não substituir código pela referência antiga.

Deltas R1 conciliados: oito sobreposições — ledger (F1/F2/F5), seis módulos analytics/analyticsContract/attribution/funnelAnalytics/funnelSubmission/utmCapture (F1/F2), Servicos.tsx (F3/F5). Catálogo e regras comerciais da #617, busca/filtros/fotos F5, classes/layout F3, SEO/FAQ/schema F4 e funil F2 preservados. O menu mobile e teste de fallback usam a correção homologada focalmente nas R2 F3/F2 (sem duplicar).
- Um sanitizador de UTM, rejeição de chaves arbitrárias/duplicadas/PII, first-touch, canonical path ou /unknown, normalização de storage e eventos, sem log de payload.
- Fix estrutural tipado da configuração Cloudflare/Wrangler (sem cast, data 2026-12-04 mantida). Job independente de tsc para não suprimir os demais gates.
- Performance: mediana TBT backup 309ms (amostra isolada 494ms), LCP 1531ms; Home mediana LCP 3649ms (teto 3500) no run 47459646649/job 145482590989. Redução de imports síncronos do transportador de pageview; captura de touchpoint permanece imediata, carga opcional de observabilidade posterior à primeira pintura. Rotação F3 só após foto inicial pintada. Não atribuir causalidade nem afirmar budget resolvido sem nova medição. Nenhuma LP/snapshot editado.
- OS: estado concorrente de consumo/attempts do código agora compare-and-set no servidor; só emite token após confirmação de update, gera código via CSPRNG, valida formato de token/expiração, falha fechada se contadores indisponíveis, respostas no-store, sem logs de payload, F5 R2 é mais forte: resposta indistinguível sem ordens antes da verificação, SSE opaco v2 apenas após validação, sessão expirada rejeitada, protocolo operacional sem campos livres. F1 fixa caminho de auditoria e remove erros do provedor nos logs. Revogação persistente/limiter atômico continuam pendentes de contrato e homologação. Homologação de integração com banco de teste ainda necessária.
- PWA: tests estáticos Node mocked da R1 preservados; sem mudança de SW. #559/#560 ancestral. Sem cache de HTML, sessão, rotas privadas, fallback 503.
- Segurança #590: quatro arquivos gate já na R1, sanitização reconciliada, documentação de staging integrada; migration continua na branch `integration/oti-fila-zero-security-20261204` @ `d6b130608795e1d2de0f465300feb2cb17f5bc03`, não mesclar sem grants/RLS homologados. O gate de rede já valida as credenciais/origem, e falha fechada; não transferir o prebuild dependente de ambiente para tornar builds locais impossíveis. Não alterar credenciais.

## Matriz de equivalência verificável

| PR | Estado na candidata | Evidência |
| --- | --- | --- |
| #617 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=5, referência 4e00078a42b9914fff0713b84acf82ccabd46f52 |
| #590 | Parcialmente recuperada; bloqueio externo RLS | R1 64b91008 + gate no integrador; migration isolada |
| #649 | Incorporada em main por ancestralidade | compare HEAD/merge SHA: ahead, behind=0, ahead=43, referência 9aaa2cf8ee7fc1325ba5d7664771ad93beab614e |
| #651 | Incorporada em main por ancestralidade | compare HEAD/merge SHA: ahead, behind=0, ahead=46, referência 5cb59f96967c78779131b6643b48c1b884db8f9f |
| #647 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=47, referência dfabe201b0de60be6a6f73756e5668e3ec65b106 |
| #517 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=48, referência 1e9d1ac1bf17f3e2aa05ab099106062ac53918ad |
| #589 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=46, referência a615b9913f8cc23b5fbd84f4a621e4bdc314adb1 |
| #605 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=48, referência 787a03b7584ac3c544d0485b929e9e86b56156fc |
| #624 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=45, referência 9d66c5cd66f24cbd1ede9f3e8c9bc64bb9eeba24 |
| #626 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=48, referência 0c19520ad887e18e4bedfda9cba84bd443d1f2c3 |
| #362 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=39, referência a35ae440dd199bf994073202ebd5b2cd460957f3 |
| #612 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=112, referência 2f1a11df8906d8820f397569e2747f1830d5afe7 |
| #615 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=111, referência bc79bef7cd025a053e6c143a9efbf581d1244e5c |
| #616 | Incorporada por ancestralidade (aguarda main) | compare HEAD/merge SHA: ahead, behind=0, ahead=111, referência a245de0eb0cc63a15957329e1256297d1a806076 |
| #577 | Parcialmente recuperada; split/perf evoluíram, budget pendente | Ledger R1 #568 run 47010752062; split SSR #658 e rotação F3 |
| #497 | Recuperada seletivamente | R1 64b91008, 3 arquivos de auditoria |
| #460 | Substituída funcionalmente (curadoria OTI) | Ledger R1: curadoria e AGENTS seletivos; histórico não sobrescrito |
| #514 | Recuperada seletivamente (curadoria OTI) | Ledger R1: curadoria e AGENTS seletivos; histórico não sobrescrito |
| #508 | Parcialmente recuperada; metadados F4 e governança antiga não importada | Ledger R1: curadoria e AGENTS seletivos; histórico não sobrescrito |

Todas as PRs ainda abertas permanecem abertas. Não confundir ancestralidade com aprovação dos gates do candidato.

## Validação e continuidade
- R1 integradora: Quality 47459646566, Windows 47459646589, SSR 47459646515, perf serviços 47459646651 PASS; CI unit/E2E funcional/visual PASS. Build verify e Security reprovados na configuração pública Supabase; Lighthouse Home acima do teto.
- F2 CI 47459814014: 1232 pass, 1 falha expectativa antiga fallback (corrigida nesta candidata); SSR 47459814002 PASS.
- F3 CI 47459042281: unit/build/LH PASS, axe E2E reprovado no locator aria-controls do menu fechado (corrigido nesta candidata).
- F5 CI 47459354965: unit/build/E2E SSR/serviços PASS, Lighthouse mobile reprovado.
- Confirmar gates novos (typecheck, unit/integration/Node, build, Quality, SSR, e2e, LH, Windows, segurança/SEO). Sem relaxar budgets e sem publicar.
- #383: medição consolidada, corrigir causas de qualquer regressão. #590: validar staging autorizado sem aplicar em prod. #561/#567 interfaces visuais coordenadas com F3; #483 bloqueio externo Lovable fora desta operação.

### Validação da primeira árvore consolidada e reparos

- SHA `ec5defea7c3226c1d676e9d4ee61ec429b5cf3ea`: unit/integration/Node aprovados no job 145497815279. Typecheck job 145497815007 apontou somente a opção compatibilityDate (wrapper estreito). Corrigir todo objeto Nitro por assignment estrutural preservando runtime/data. Quality job 145497814363: 15 arquivos exclusivamente Prettier; diff exato fornecido pelo runner isolado 47464614010/job 145498209282, sem reduzir qualquer critério.
- Windows job 145497814362: ZIP R2.1 stale por editor web R2 atualizado. Preservar ZIP e checksum originais; congelar a fonte R2.1 exata de #617 (blob bcc28d95a12c903c946982dde36d144940167973) em tools/oti-diagnostico360/laudo-r2.1.source.html e manter o check de reprodução integral (sem ler o ZIP como fonte). Editor web continua na versão F5.
- Security job 145497814975: scanner legado 1.36.0 abortou com invalid rule severity MEDIUM sem falhar seu passo; substituir pelo release oficial 1.187.0 (GitHub semgrep/semgrep tag v1.187.0), mesmos quatro rulesets, diff-aware ci, --no-suppress-errors. Gate público Supabase e Security Recurring 145497852990 permanecem bloqueados por configuração externa ausente; testes de OS 8/8 e mocks de gate 3/3 aprovados. Nenhum ajuste de credencial/migration.
- Durante a operação, main avançou externamente para 0d8395a20746197a917fbae81b9693d70c44c4ae (duas alterações social-proof, ambos blobs da candidata idênticos à base antiga). Integrar somente de main para a candidata, não para main. Nenhum workflow de publicação por push foi disparado pela branch integradora.
- A branch de formatação isolada não é parte da candidata e não tem PR/deploy; foi utilizada só para ler o resultado do Prettier.

### Segunda árvore: evidência e último delta

SHA `017c3e094d93fb5dfe1ba641fa2dfd8811072e20`, árvore `9a03f0a43863e31e0394b5db7469c91717741537`:
- Quality 47464968065 PASS; Windows 47464967930 PASS (ZIP e checksum originais reproduzidos); typecheck 145499472399 PASS; unit/integration/Node 145499471826 PASS.
- Security 47464967897/job 145499369245: Semgrep 1.187.0 executou 563 regras, 455 alvos, ~99.9% linhas parseadas, 2 findings bloqueantes de tags mutáveis no job typecheck. Fixar checkout e setup-node exatamente aos SHAs que o próprio runner resolveu: 11d5960a326750d5838078e36cf38b85af677262 e 49933ea5288caeca8642d1e84afbd3f7d6820020. Sem exclusões ou supressões.
- Recurring Security continua bloqueado por ambiente Supabase (sem credenciais no job); resolver apenas com ambiente sintético autorizado e sem alterar produção.
- #561/#562: evidência R1 preservada: controller 3fba544f, accessibility CSS 6817ea4f, tokens 6b7df712 e instalação idênticos ao HEAD #562. Substituída funcionalmente na candidata, homologação visual/teclado consolidada ainda não concluída.
- Nenhuma mudança no código runtime em relação à segunda árvore; somente pin das duas ações de typecheck e documentação. Os gates do novo SHA seguem obrigatórios.

### Retomada consolidada — deltas finais F4/F5

- Pais adicionais: F4 `fa6ae7c7871fb02988768820818dba58257501b3`, F5 `fc4b980864bf551d2e862f05c2a8b398aceb13b5`; F2 e F3 permanecem nos SHAs R2 acima. Comparações Git confirmaram somente 47 arquivos F4 e 3 F5, nove sobreposições de blobs, conciliadas por hunks (CSS e markup F3 preservados; SEO F4; emissão CAS e auditoria fail-closed F5 sem mensagem do provedor no log F1). Não reaplicar #617.
- Evidência fonte F4: 405/409 rotas aprovadas, 168 recuperadas, 10 ocorrências nas quatro LPs congeladas; correção posterior de três frases de cobertura em `fa6ae7c7871fb02988768820818dba58257501b3`. Não declarar a candidata verde antes de medir; nenhum snapshot alterado. Fonte F5: 1.294 testes aprovados e token criptográfico sintético; não equivale a prova RLS remota.
- Candidata anterior `a0e60236395aa5b14d370d7021ed57ddcf0e9155`: bateria 47465371231 e demais gates iniciados; security recurring 47465371311 reprovado; configuração externa continua pendente. Novo SHA requer bateria consolidada, sem publicação. Próximos: corrigir falhas executáveis de build/quality/Lighthouse, validar RLS em ambiente sintético autorizado; congelamento das LPs impede correções locais nelas sem autorização específica.
