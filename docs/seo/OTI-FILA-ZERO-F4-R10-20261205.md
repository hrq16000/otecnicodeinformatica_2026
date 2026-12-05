# OTI-FILA-ZERO-F4-R10 — governança por onda e segurança

Base integradora: `10204f953b25b6dcb97ad27e3e169e6ecea3704c` (#658). Autorização: Ordem Executiva R10 do proprietário, 05/12/2026. Branch: `fix/fila-zero-r10-security-governance`.

## Governança 3O

A origem é o gate `scripts/check-editorial-wave-3o.mjs` introduzido em `3324dcb9c3e930b4922e8b3b1e9f05ce537167fc` (7 elegíveis) e atualizado sucessivamente para 8, 10, 12 etc.; `4946ae240553413fc9bb7c3b0138f053c0527ec0` fixou 78 após 11G (precedido por 75, 72, 69 e 66). A ampliação editorial posterior, com aprovações individuais versionadas, não é aumento arbitrário de capacidade. A regra antiga confundia a fronteira de um lote com um teto perpétuo.

- Preservados os dois artigos 3O, todos os seus checks específicos e o teto histórico 78 até 11G.
- `config/editorial-wave-authorizations.json`: autorização independente por coorte, com evidência de origem e slugs exatos (57 coortes, 182 registros de participação, incluindo 12 revisões de slugs já aprovados, 170 elegíveis únicos). R9: 40 qualificações R8 + 2 mobile no lote F4. Sem vagas numéricas ou autorização automática por data/volume; adicionar uma onda exige autorização explícita, referência de evidência e membros exatos, além dos gates individuais.
- Validação no gate 3O e no gate oficial `check:editorial-governance` (pré/pós-build). Rejeita coorte não autorizada, repetição dentro da mesma coorte, falta ou troca de membro, coorte órfã, duplicação do build e divergência histórica. Revisão explícita de um slug em outra coorte autorizada não cria uma URL adicional.
- Conteúdo, fontes, autoria, licença, densidade, intenção, interlinks, sitemap, runtime, SEO das LP4–LP7 e snapshots não foram alterados. Mantidos 170 elegíveis (167 estáticos e 3 programáticos), 22 estáticos noindex e 171 entradas no sitemap editorial com hub, conforme matriz R9. Não é indexação efetiva no Google.

### Validação focal

Leitura dos blobs da base e execução da função de política (JS) com 170 slugs do espelho: 170 autorizados, histórico 78, sem erros; cenário de promoção sem autorização falhou. Execução do corpo do gate 3O com filesystem simulado sobre os blobs e árvore Git exatos: 170/78, dois artigos 3O e zero rotas novas, sem falhas. Testes positivos/negativos versionados em `scripts/__tests__/editorial-wave-policy.test.mjs` para CI; não equivale a CI integral nem ao ambiente de build.

## Segurança — fronteira de publicação

Referência isolada: `dc7836ff6e681851078627b24d648a122f32e364`, originada em `17bc4ad789cc3928fc192c357be4331a61282e05`. Projeto declarado em `supabase/config.toml`: `bwyskhzxvgyvyzshxkbf`. Consulta read-only à identidade do projeto negada nas duas conexões Supabase genéricas disponíveis: sem acesso ao catálogo real, staging, roles reais ou credenciais. Nenhuma consulta SQL, sondagem REST, dado de cliente, migration, deploy ou alteração de segredo foi executada. As provas descartáveis existentes R4–R6 não serão repetidas.

| Superfície | Evidência focal na base / checkpoint | Estado |
| --- | --- | --- |
| #590 gates públicos | Dois scripts de gate idênticos a #590; helper e testes evoluídos e fail-closed. Configuração de projeto validada; CI remoto não homologado. | implementado; precisa ambiente |
| #590 analytics/UTM/WhatsApp | Helpers e consumidores sanitizam sinks; 10 arquivos já conciliados, sem reaplicar o PR antigo. | implementado; preservar |
| #590 reviews e OG | DDL versionado 20260811125508, 20260814193805/41, 20260823042113/216/257: grants/policies evoluíram; view invoker e allowlist anon no histórico, revogação OG anon. Migration de reforço 20261203013000 ausente da base. ACL herdadas e RLS efetivas do remoto não inferíveis dos tipos. | needs_validation |
| Código e definer históricos | 20260827034541 remove plaintext e reserva admin_link_os_lead a service_role. SECURITY.md preservado. | contrato versionado; remoto needs_validation |
| OS unicidade lead | índice parcial proposto em 20261205030000; bloqueia se duplicatas e não remove dados. | needs_validation |
| OS sessão/token e stream | checkpoint exige sessão persistente, revogação e TTL; atualização de três funções e UI coordenada. Sete arquivos modificados do checkpoint têm blobs-base iguais aos do ancestral; oitavo (os-stream) inclui no-store e erros saneados já preservados pelo checkpoint. | candidato compatível em fonte; não homologado |
| OS rate limit / código e auditoria | RPCs invoker, execução restrita a service_role, locks e transações; fixtures de R4–R6 e contratos tipados já provados no checkpoint. | needs_validation |

O snapshot de tipos versionado confirma campos e nulabilidade relevantes de reviews, reviews_public, OG, ordens_servico, os_lookup_attempts, os_verification_codes, admin_audit_log e has_role; não substitui introspecção. As migrations de origem não são uma reconstrução integral do banco. Não declarar nenhum achado remoto #590 reproduzido ou resolvido sem o ambiente correto.

### Handoff segurança F1/F3

Recuperar o conjunto acoplado em ramo separado, sem transportar workflow de prova, não integrá-lo à candidata publicável antes de verificar DDL real, grants por coluna/tabela, herança, RLS e políticas, view, funções e dependências; verificar em staging com fixtures:
- anon: leitura da projeção de reviews publicadas/verificadas e inserção legítima, negativa de campos privados, OG e RPCs/tabelas internas OS;
- autenticado comum: negativa de leitura privada não autorizada por RLS e escrita administrativa, negativa de emissão de código e execução de RPCs internas; confirmar permissões reais, não trocar papel por suposição;
- administrador: fluxo legítimo de emissão, papel real verificado no servidor e auditoria; leitura/admin conforme contratos existentes; código não persistido em claro; regressão de consumo e revogação; service_role somente no backend.
- Confirmar duplicidade agregada de lead (sem exportar registros), compatibilidade das migrations com DDL e grants, janela de lock, dados históricos e dependências, snapshot de ACL/RLS/políticas/schema e restauração em staging. Implantar migrações antes das Edge dependentes, token/UI coordenados, com janela de comunicação sobre nova verificação para sessões antigas. Rollback coordenado código/Edge primeiro, DDL aditivo depois só se comprovadamente sem dependências; não reabrir leitura privada nem reintroduzir plaintext. Em falha, manter versão segura anterior e bloquear fluxo afetado, não baixar controles. Nenhuma autorização específica de aplicação de SQL produtivo foi recebida.

R10 é handoff à F1, não publicação independente. F3 deve confirmar projeto, ambiente de teste e gates remotos; a trilha editorial não depende da inclusão cega de migrations, mas publicação final só com critérios obrigatórios e evidência de produção.
