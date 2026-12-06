# Política e decisões de segurança

Este documento registra as decisões de segurança em vigor no projeto **O Técnico
de Informática**. Ele é curto de propósito: descreve apenas o que precisa ser
respeitado por qualquer alteração futura, com os gates automáticos que impedem
regressão.

## 1. Códigos de verificação de O.S. nunca em texto puro

**Decisão.** A coluna `code_plain` da tabela `os_verification_codes` foi
removida. O código de 6 dígitos:

- é gerado **sob demanda**, por administrador autenticado, na ação
  `action=issue` da função `os-codigo`;
- é devolvido **uma única vez** na resposta HTTP dessa chamada e exibido apenas
  em memória no painel `/admin/os-audit`;
- é persistido somente como hash SHA-256 salgado com o `id` da linha
  (`code:<id>:<codigo>`) na coluna `code_hash`;
- é apagado (`code_hash = null`) assim que consumido na verificação.

**Proibido.** Reintroduzir qualquer coluna/campo/log/estado que guarde o código
legível (`code_plain`, `codigo_texto`, `plainCode`, etc.), inclusive em
`console.log`.

**Gates.**
- `npm run check:security-regressions` — varredura estática do repositório.
- `src/__tests__/security-os-codigo.test.ts` — testes automatizados do fluxo.

## 2. Funções `SECURITY DEFINER` administrativas só no contexto de servidor

**Decisão.** Funções `SECURITY DEFINER` de escrita administrativa (hoje
`public.admin_link_os_lead`) tiveram o `EXECUTE` revogado de `public`, `anon` e
`authenticated`. Só `service_role` executa, ou seja, apenas código de servidor
com a chave de serviço (funções internas do backend), nunca o navegador de um
usuário logado.

**Proibido.** `GRANT EXECUTE ... TO authenticated` (ou `anon`/`public`) em
funções definer que escrevem dados ou decidem privilégio. Verificações de papel
legíveis pelo usuário (`public.has_role`) continuam disponíveis para
`authenticated` — elas são somente leitura e escopadas.

**Gates.**
- `src/__tests__/security-definer-privileges.integration.test.ts` — executa as
  migrations versionadas em PostgreSQL descartável e exige SQLSTATE 42501 para
  anon e authenticated, inclusive para um administrador no papel de navegador.
  Exige também execução positiva no papel servidor sintético.
- `.github/workflows/security-recurring.yml` — reexecução periódica e a cada
  merge; o build falha se qualquer um dos `internal_id` já corrigidos reaparecer.

## 3. Registro de auditoria administrativa

Toda emissão de código sob demanda grava uma linha em `public.admin_audit_log`
com área `os_verification`, ação `issue_code`, alvo (id da linha), carimbo de
tempo e identificador do administrador que agiu (`actor_id` e `actor_email`).
O código em si **não** entra no log.

## 4. Achados corrigidos e monitorados

| internal_id | decisão |
| --- | --- |
| `os_verification_codes_plaintext_code` | corrigido — seção 1 |
| `SUPA_authenticated_security_definer_function_executable` | corrigido — seção 2 |

Reaparecimento de qualquer um destes bloqueia o pipeline.

## 5. Como reportar uma vulnerabilidade

Contato exclusivo pelo WhatsApp comercial publicado no site. Não abra issue
pública com detalhes exploráveis.

## 6. Arquitetura e evidência CI (R11)

O backend do portal é gerenciado pelo Lovable Cloud. Gates obrigatórios não
pedem credenciais externas, não usam o projeto real nem executam migrations nele.
A referência metodológica é o run [47480706923](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47480706923),
checkpoint `dc7836ff6e681851078627b24d648a122f32e364`. Os patches de schema/Edge
propostos naquele checkpoint não são presumidos implantados nem integrados
ao SHA-base R11.

| Camada | Evidência |
| --- | --- |
| Código/estática | Gitleaks, Semgrep, auditoria de dependências, RLS estática, headers, relatórios e testes de código continuam bloqueantes conforme seus workflows. |
| Prova isolada obrigatória | `npm run check:security:isolated`: PostgreSQL 16 descartável, migrations reais selecionadas (manifesto), ACL/RLS por papel, dados sintéticos não vazios, PostgREST local com JWT assinado no runner, controles positivos e mutações negativas, código criptográfico de O.S. |
| Homologação externa | Não executada pela CI R11. A F2 é proprietária dos validadores de origem pública; scripts de diagnóstico externo não integram o gate obrigatório. Não pode ser inferida da prova isolada. |

O setup em `tests/security` modela apenas pré-requisitos gerenciados ausentes do
histórico Git (identidades, auth.uid/has_role, tabelas antigas e policies admin
de reviews/OG). Não reproduz o projeto hospedado, GoTrue, storage ou ACLs
históricas desconhecidas. Não é uma migration aplicável ao portal.
O manifesto usa o SQL original e incorpora migrations posteriores que toquem os
contratos monitorados; erro de schema, Docker, REST, JWT ou asserção falha o gate.

Os controles negativos injetam permissões indevidas e desabilitação de RLS
somente em transações no banco descartável; cada um precisa falhar pelo motivo
esperado. O papel servidor sintético é usado exclusivamente para verificar a
execução positiva do RPC, nunca como identidade do cliente REST. O teste HTTP
é de PostgREST isolado, não de login Lovable Cloud. O segredo JWT aleatório não
é publicado e os containers/rede são descartados.

O gate E2E de segurança usa `playwright.security.config.ts` em runner nativo
(com Docker), não depende de browser/SSR nem das variáveis
`SUPABASE_TEST_USER_ACCESS_TOKEN`, `E2E_NONADMIN_EMAIL` ou
`E2E_NONADMIN_PASSWORD`. O gate funcional/visual permanece separado; a CI exige
também o sucesso da prova de segurança.
