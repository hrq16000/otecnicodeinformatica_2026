# AGENTS.md — O Técnico de Informática

Contrato operacional para qualquer agente (humano ou automatizado) que
trabalhe neste repositório. Vale para todas as rodadas.

- SEO journey reporting uses authenticated, role-checked reads and explicit lead-to-order links; never infer an order from a WhatsApp click or match personal text.
- Native milestone events are emitted in successful existing handlers without identifiers or personal data; internal telemetry remains a separate, bounded reporting source.
- Browser analytics tests must mark their navigation with QA UTMs so administrative commercial counts exclude automated test traffic without deleting history.
- Order progress metrics use persisted transition timestamps and separate started from completed; status writes compare the previous state to avoid counting stale concurrent edits.
- Administrative order creation copies journey and origin only from the confirmed lead after role validation; QA leads cannot create commercial orders, and dashboards refresh while visible.
- Daily completion and duration metrics use the first valid persisted milestone per order in São Paulo time; recent activity uses existing events, not heartbeats or claims of online presence.
- Order replies are public order updates persisted in the existing timeline through an admin-checked server function; first-response metrics use replies, not status changes, and timeline writes compare updated_at to prevent lost replies.
- Journey page views and WhatsApp clicks use separate bounded reads so click bursts cannot displace the visit denominator; report truncation explicitly.
- Per-visit paths use ordered existing events and first-entry attribution; name a search provider only from recorded evidence, deduplicate event IDs, and strip query/hash from displayed paths to avoid leaking personal parameters.
- Persist acquisition source and medium separately from CTA location; preserve explicit QA and do not repair ambiguous legacy attribution by guessing. Completion rates count distinct eligible visits with confirmed lead links and valid persisted completion milestones; suppress rates on partial or small samples.

## 1. Identidade do projeto

| Item | Valor |
| --- | --- |
| Marca oficial | **O Técnico de Informática** |
| Domínio principal | **https://otecnicodeinformatica.com.br** |
| Branch principal | **main** |
| Fonte única de marca/domínio | `src/lib/siteConfig.ts` + `src/lib/config/*` + `scripts/lib/site-env.mjs` |
| Contato | WhatsApp oficial `5541997452053`, confirmado pelo proprietário em 06/12/2026; configuração canônica via `VITE_WHATSAPP_NUMBER`, nunca em texto visível |

Domínios de outras marcas do ecossistema (`tecnico.curitiba.br`,
`tecnicocuritiba.com.br`, `precisodeumtecnico.com`, `mestredosservicos.com.br`)
são **proibidos** em código, conteúdo ou documentação operacional. O gate
`npm run check:brand-isolation` bloqueia reincidência.

## 2. Fluxo de trabalho obrigatório

```
issue → branch → PR → validação (build + gates) → merge em main
```

- Nada entra em `main` sem PR validado.
- Para adotar ferramentas abertas de mídia, voz, pesquisa ou agentes, consultar `docs/integrations/open-source-editorial-workflow-2026-11-18.md` antes de instalar ou integrar; a curadoria não aprova execução automática.
- Para seleção de referências externas não triviais, consultar o método específico OTI em `docs/agent-tools-selection-2026-11-21.md`. Classificar USE/ADAPT/REFERENCE_ONLY/REJECT/NOT_APPLICABLE com licença, risco e evidência; contratos locais prevalecem, sem instalação ou execução automática.
- Commit apenas das alterações da rodada em curso.
- Build verde **não** é deploy público (ver seção 7).
- Em triagem de segurança, autenticação, RLS, segredos ou achados de PR, aplicar `.agents/skills/security-evidence-triage/SKILL.md` como método complementar, sem substituir `SECURITY.md` nem os gates.

## 3. Proibições permanentes

- Alterar, renomear ou remover URLs, slugs, rotas ou canonicals existentes sem aprovação explícita.
- Apagar conteúdo publicado.
- Criar páginas locais superficiais, duplicadas ou geradas em massa (bairro × serviço).
- Inventar avaliações, estrelas, `aggregateRating`, número de clientes, percentuais de sucesso, depoimentos, certificações ou credenciais.
- Copiar conteúdo de outros portais.
- Usar imagens geradas por IA (gate `npm run check:ai-images`).
- Inserir CTA comercial dentro de conteúdo puramente educativo.
- Alterar preços, prazos ou garantia sem a fonte oficial (`config/commercial-policy.mjs` (consumida por `src/lib/config/commercial.ts` e `scripts/lib/commercial-policy.mjs`), além de `src/lib/politicaComercial.ts`).

## 4. Regras editoriais

- Para SEO editorial e descoberta por mecanismos de busca e IA, seguir a missão permanente em `docs/missao-descoberta-google-ia.md` e o contrato `docs/CONTRATO_SEO_CONHECIMENTO_IA.md`. Distinguir elegibilidade técnica, indexação observada, ranking e citação; não inferir resultado externo do build, de schema ou do sitemap.

- **Autoria e revisão**: responsabilidade técnica declarada em `src/lib/gestorResponsavel.ts`. Autoria/revisão só aparecem quando o conteúdo realmente as sustenta.
- **Fontes primárias**: Microsoft Learn/Support, CISA, CERT.br, NIST, documentação de fabricante. Referenciar, nunca copiar.
- **Provas**: só entram em `src/lib/eeatProofs.ts` com origem verificável (ver `docs/eeat-governance.md`). Sem prova, o bloco não renderiza — placeholder é proibido.
- **Linguagem factual e condicional** quando não houver prova:
  - "atendimento local mediante disponibilidade";
  - "garantia conforme o serviço executado";
  - "prazo informado após avaliação";
  - "tentativa de recuperação, sem garantia de resultado".
- Nunca recomendar desativação permanente de proteções (Secure Boot, antivírus, UAC).

### Estrutura de conteúdo (obrigatória em página informativa)

```
fundamento → problema → verificação segura → limite → decisão → ferramenta → serviço
```

O bloco de serviço é o último e é opcional; o valor da página precisa existir
sem ele.

### Informativo × comercial

| Tipo | Objetivo | CTA |
| --- | --- | --- |
| Informativo (blog, glossário, ferramentas, guias de decisão, Atlas) | ensinar e permitir decisão autônoma | ponte contextual discreta, no fim |
| Comercial (serviços, cidades, bairros, landing) | qualificar e converter | CTA abre o funil contextual da página; WhatsApp somente na etapa final, após triagem e revisão |

Uma página = uma intenção principal. Não misturar.

## 5. Indexação

- `index` apenas para páginas com conteúdo próprio e intenção única.
- `noindex` para variações locais fracas, shells, painéis `/admin/*` e páginas sem densidade.
- Sitemap é **curado e fail-closed** (`scripts/lib/curated-urls.mjs` + `scripts/sitemap-dynamic.mjs`); nada entra manualmente.
- Canonical sempre absoluto no domínio principal, derivado de `src/lib/config/domain.ts`.
- Sem env configurada, o recurso fica desligado (noindex, sitemap vazio) — nunca fallback herdado.

## 6. Validação antes de publicar

Obrigatório e bloqueante — três comandos oficiais, nesta ordem:

```sh
npm run verify        # lint, testes, rotas, links, órfãs, marca, E-E-A-T, segurança
npm run build         # prebuild + vite build (SSR) + postbuild
npm run deploy:check  # robots, GEO, schema.org, JSON-LD, imagens, indexação
npm run test:a11y     # quando o ambiente de browser estiver disponível
```

Detalhes, flags e lista de passos: `docs/comandos-oficiais.md`.
Os passos ficam em `scripts/pipelines.config.mjs` (fonte única). Todos os
scripts individuais (`check:*`, `report:*`) continuam disponíveis para
diagnóstico pontual.


## 7. Publicação

- O portal é hospedado no **Lovable Cloud**, que também gerencia internamente o backend. Não existe Supabase dedicado administrável pelo proprietário neste projeto; as APIs/variáveis públicas existentes não conferem acesso administrativo.
- **Toda intervenção de engenharia ocorre exclusivamente pelo GitHub** (issues, branches, PRs, código, testes e Actions). Não solicitar acesso ao banco, tokens, credenciais ou chaves administrativas, não contratar ou substituir infraestrutura, não usar Lovable para desenvolvimento/prompts/Max Mode e não executar migrations/deploy de backend por conta própria.
- A fonte de verdade de código é `main`; integrar por PR após aprovação dos gates aplicáveis, preservando história e sem contornar regras de segurança. Validar localmente/no runner com fixtures sintéticas e controles reais de autorização; qualquer prova específica do ambiente gerenciado que não possa ser executada deve ser registrada como não verificada, nunca simulada como aprovada.
- A confirmação de publicação deve identificar o SHA disponibilizado e a versão efetivamente servida no domínio; sincronização automática ou CI não certificam publicação. Handoff de release à frente responsável, sem intervir em serviços externos.
- **Build verde ≠ site publicado.**
- Indexação pelo Google **não pode ser garantida**: IndexNow e submissão ao Search Console são pedidos, não promessas.

## 8. Preços, garantia e promessas (fonte única)

Fonte canônica: `config/commercial-policy.mjs`. O frontend consome a fachada `src/lib/config/commercial.ts`; scripts Node usam `scripts/lib/commercial-policy.mjs`. `src/lib/politicaComercial.ts` mantém as regras complementares/compatíveis.
Nenhum valor, prazo ou condição pode ser redigitado em página, PDF ou schema.

| Item | Valor oficial |
| --- | --- |
| Valor mínimo / diagnóstico | R$ 99,99 |
| Diária profissional (rede) | não incentivar abaixo de R$ 200 (não é preço de serviço pontual) |
| Anuidade de parceiro | R$ 49,99/ano (configurável) |
| Garantia | mão de obra do serviço executado, registrada no orçamento aprovado; peças seguem a garantia do fornecedor |
| Prazos | informados no diagnóstico, conforme peça e complexidade |
| Pagamentos | PIX, crédito, débito, dinheiro |
| Deslocamento | até 15 km conforme modalidade; R$ 2,00 por km excedente, informado antes |

Ressalva obrigatória em qualquer preço exibido: o valor final varia conforme
equipamento, urgência, deslocamento, complexidade, peças e condição real.

**Proibido**: avaliação, estrela, `aggregateRating`, depoimento, número de
clientes, percentual de sucesso, certificação ou parceria sem evidência
verificável. Gate: `npm run check:trust-claims`.

## 9. Governança de afirmações (E-E-A-T)

- Ledger: `config/trust-claims-ledger.json` — fonte única da classificação
  (COMPROVADA · INSTITUCIONAL · CONDICIONAL · REMOVIDA · PENDENTE).
- Inventário: `npm run report:afirmacoes` → `src/data/trustClaimsAudit.json`,
  com o cruzamento afirmação × URL do sitemap curado.
- Painel: `/admin/afirmacoes` (leitura/acompanhamento; classifica-se no ledger).
- Gates: `check:trust-claims` (bloqueia claim proibido) e `check:afirmacoes`
  (bloqueia inventário desatualizado). Ambos rodam em `npm run verify`.
- Depoimentos reais entram apenas por `/admin/reviews`, com autorização do
  cliente e aprovação editorial antes de qualquer publicação.

## 10. Critérios de publicação editorial

Uma página só é publicada como `index` quando cumpre **todos** os itens:

1. Intenção única e declarada; não canibaliza URL existente.
2. Conteúdo próprio e verificável, na estrutura
   fundamento → problema → verificação segura → limite → decisão → ferramenta → serviço.
3. Fontes primárias citadas (Microsoft Learn/Support, CISA, CERT.br, NIST,
   fabricante) — referenciadas, nunca copiadas.
4. Autoria/revisão coerentes com `src/lib/gestorResponsavel.ts`.
5. Capa real licenciada (sem IA) com crédito quando exigido.
6. Interlinks bidirecionais com entidade, problema, ferramenta, serviço e cidade
   correspondentes; zero órfãs.
7. JSON-LD válido no HTML SSR e URL entrando pelo sitemap curado (fail-closed).
8. `npm run verify` + `npm run build` + `npm run deploy:check` em verde.

Página local (bairro/cidade) só existe com conteúdo próprio e demanda real
comprovada no Search Console. Variação superficial permanece `noindex` e fora
do sitemap.

## Adoção visual de referências externas (17/11/2026)

- Norma canônica de direção artística e homologação por SHA: [Cinematic Experience 360°](docs/CINEMATIC-EXPERIENCE-360-NORMA-UNIVERSAL.md), incluindo repertório vivo, assinatura visual própria, movimento comprovado e aceite visual independente dos gates técnicos.
- **TasteSkill** (https://www.tasteskill.dev/): usar como referência crítica de direção de arte, identidade, hierarquia e layout; preservar a marca e criar composição original.
- **Transitions.dev** (https://transitions.dev/): adotar microtransições CSS pontuais em menus, filtros, modais e feedback; respeitar teclado, foco, contraste e `prefers-reduced-motion`. Evitar `transition: all`.
- **React Bits** (https://reactbits.dev/): avaliar componentes React gratuitos individualmente e verificar licença MIT + Commons Clause, dependências e custo de hidratação. Sem instalação em massa ou uso de Pro não licenciado.
- **RiseClub** (https://riseclub.tech/): somente benchmark de comunidade, trilhas, notícias e engajamento; nunca copiar conteúdo, interface, imagens ou dados.
- Aplicação específica: Home, /servicos, /empresas e seções de contexto. Priorizar imagens reais licenciadas; não usar IA, prova social fictícia nem animação que retarde LCP ou indexação. Preservar a separação editorial/comercial e os gates visuais existentes.
- Implementar em micro-PR própria, medir 390/1440 e preservar SEO, SSR (se houver), LCP, segurança, privacidade, funis e conteúdo factual. Nenhuma regra aqui autoriza mexer em produção, banco, RLS, DNS ou pagamentos.

## Padrão universal de contato e seleção contextual (27/11/2026)

- **Privacidade e identidade:** não publicar faixas decorativas de “Informações de contato” com e-mail operacional, cidade/endereço da operação, nome institucional antigo (Ping Soluções) ou cartões redundantes. Usar a marca própria do projeto e o canal/funil oficial existente. Não substituir a razão social por um nome inventado: aguardar a nova identidade confirmada. Distinguir informação promocional de identificação legal obrigatória, requisitos do comércio, privacidade/LGPD, endereço de cliente/loja autorizado e área geográfica de atendimento/SEO; preservar contratos e dados privados, sem alterar CNPJ, termos, integrações ou dados de terceiros por inferência.
- **Funil contextual por página (obrigatório):** cada CTA comercial/primário deve abrir o funil canônico correspondente à intenção e ao contexto da página de origem — nunca um WhatsApp genérico que pule a triagem. O motor pode ser compartilhado, mas o contexto é específico da página e do CTA: origem/rota, serviço, problema, objetivo, cidade/UF/bairro e modalidade/urgência somente quando inequívocos ou escolhidos pelo visitante. Preservar rota e scroll; manter data-cta-location único, data-wa-funnel="required" e mensagem/contexto da página em data-wa-message/preset. O WhatsApp é apenas a etapa final, depois da triagem, resumo e revisão explícita. Reaproveitar contexto confirmado; não perguntar novamente nem inferir dados desconhecidos. Link externo direto só como fallback SSR/sem JavaScript, nunca como comportamento primário após hidratação. Dialog/modal acessível (sheet no mobile quando adequado), foco inicial/retorno, Escape, scroll interno, teclado e reduced-motion. Contrato verificável em docs/CONTRATO_CTA_FUNIL_POR_PAGINA.md.
- **Seleção inteligente universal:** para campos de escolha pesquisáveis (objetivo, especialidade, categoria, município, UF/bairro, serviço/produto, filtros e seletores administrativos compatíveis), permitir digitação + sugestões/autocomplete + seleção; não exigir percorrer catálogos extensos. Preferir componente combobox acessível já existente ou nativo comprovado; busca tolerante a caixa/acentos e sinônimos do catálogo, resultados priorizados e limitados, grupos quando úteis, estados vazio/loading/erro, navegação ↑/↓/Enter/Escape, toque e foco. Escolha automática somente quando correspondência inequívoca e confirmável, sem fingir decisão do visitante; guardar IDs canônicos, texto livre apenas onde permitido, e opção “Outro”/manual. Para escolhas pequenas, priorizar clareza e interação simples; quando compatível, permitir digitar. Preservar validação no servidor, catálogos, permissões, consentimento e contratos de checkout.
- **Contexto e dados:** prioridade = escolha explícita do visitante > contexto inequívoco da página/gatilho > defaults seguros; nunca sobrescrever edição ou inferir cidade/especialidade desconhecida. Origem imutável da abertura, UTM/atribuição sanitizadas; não incluir respostas, endereço, e-mail, telefone, dados privados, tokens ou texto livre em URL, analytics ou logs. Não armazenar ou enviar automaticamente; preservar as regras locais existentes de persistência autorizada, preços, revisão, consentimento e canal oficial.
- **QA/GO:** 390/768/1440 + teclado, reduced-motion, texto longo, lista de 100+ itens, pesquisa com/sem acento, vazio, seleção/auto-preenchimento explícito, edição/retorno, abrir/fechar na origem, contexto de serviço/cidade/problema e quatro intenções aplicáveis; nenhum envio real em QA. Preservar SSR, canonical, sitemap, SEO, LCP, acessibilidade, segurança, regras comerciais e isolamento por marca.
- **Execução:** norma permanente, não implementação estrutural automática. Inventariar os seletores/CTAs existentes, reutilizar a triagem/modal/combobox realmente compatível, integrar em micro-PR própria por projeto na futura rodada dedicada e publicar só com gates locais e confirmação. Não instalar dependências nem rodar agente/fila/Max do Lovable para esta documentação.

## Contrato de evolução do motor de atendimento e CRM (28/11/2026)

- Norma permanente e plano pós-ciclo visual: [docs/CONTRATO_MOTOR_ATENDIMENTO_E_CRM.md](docs/CONTRATO_MOTOR_ATENDIMENTO_E_CRM.md). Regras de cidade/bairro/UF contextual, classificação de modalidade, evidência necessária, persistência privada antes do WhatsApp, Google Sheets/CRM e CTA acessível. Respeitar o perfil local e os contratos vigentes. Registro documental; execução somente após concluir o ciclo visual atual.

## Contrato de SEO, descoberta por IA e inteligência comercial — Rodadas 21–30 (28/11/2026)

- Norma permanente: [docs/CONTRATO_SEO_CONHECIMENTO_IA.md](docs/CONTRATO_SEO_CONHECIMENTO_IA.md). Executar em micro-rodadas, começando por imagens sociais/metadata; depois Schema.org com auditoria, SEO técnico, conhecimento, preços reais, recomendações, simulador, analytics, autoridade temática e consolidação. Respeitar a aderência local, privacidade, dados reais, gates atuais e autorização específica de custos. Documentação não equivale a alteração funcional, merge, deploy, indexação ou recomendação por IA.

## Continuidade operacional — feito, em andamento e pendente (29/11/2026)

- Regra permanente: antes de cada intervenção, conferir AGENTS.md, documentação/roadmap local, HEAD da branch oficial, PRs/commits/checks e estado de publicação, conciliando as frentes paralelas. Respeitar escopo reservado, particularidades e infraestrutura deste projeto; não misturar dados, código ou credenciais de outros projetos.
- Atualizar o registro de evolução existente ao iniciar, durante mudanças de estado, ao pausar e ao finalizar cada micro-rodada: **feito** (evidências), **em andamento** (frente/responsável quando identificado, base/branch/PR, escopo/arquivos e próxima validação), **pendente** (prioridade e próxima ação), **bloqueado** (causa e pré-requisito). Se não houver registro equivalente, adotar `docs/STATUS_EXECUCAO.md`. Preservar histórico e decisões; não duplicar roadmaps ou criar painéis paralelos.
- Separar planejado, implementado, validado, integrado à branch oficial, sincronizado quando aplicável, publicado e homologado. Registrar SHA/PR, gates e resultados, evidência de produção, rollback seguro, pendências e contagem real de rodadas; não presumir sucesso nem inventar evidência. Ao retomar, usar esse checkpoint e atualizar somente o delta.
- Não repetir auditorias/implementações homologadas, não interromper trabalho alheio nem sobrescrever arquivos de outra frente; reconciliar diffs e contratos antes de merge. Micro-rodadas e QA proporcional; publication gate vigente e host autorizado de cada projeto. Documentação não equivale a release; sem credenciais/PII e sem fila/Max Mode Lovable ou gasto adicional presumido.

## Design engineering premium — Emil Kowalski (27/11/2026)

- Para qualquer trabalho visual autorizado, ler `docs/skills/EMIL_DESIGN_ENGINEERING.md` antes de editar runtime. Aplicar diagnóstico, direção de arte autoral, decisão de motion por frequência/propósito, performance, reduced motion e QA 390/768/1440; reaproveitar tokens e bibliotecas existentes.
- Referência oficial: https://github.com/emilkowalski/skills. As regras específicas deste repositório permanecem prioritárias. Esta documentação não autoriza execução automática de scripts, instalações, mudanças de código ou deploy.

## Padrão anti-site genérico — R8/10
- Para trabalho visual autorizado, ler `docs/skills/ANTI_GENERIC_EXPERIENCE.md` antes do código. A diretriz integra TasteSkill, Transitions.dev, React Bits e Emil Kowalski; não substitui as regras específicas deste repositório.


- Status operacional e conciliação de PRs: consultar [docs/STATUS_EXECUCAO.md](docs/STATUS_EXECUCAO.md) antes de retomar #476/#478/#447 ou iniciar nova frente R1.

## Concorrência isolada — Frentes 1 a 4 (02/12/2026)

As frentes são unidades independentes; nenhuma absorve alterações de outra sem PR,
diff revisado e gates relevantes aprovados. Registrar base/HEAD SHAs em cada PR.

| Frente | Responsabilidade | Limites desta operação |
| --- | --- | --- |
| F1 — Build/Infra | Hidratação, SSR, lógica de OS e tipos de rotas | Não alterar `.github/workflows/` ou dependências globais |
| F2 — Produto/UX | CTAs, modais, funil contextual e landing de Curitiba | Não alterar CI, lockfiles ou política estrutural de SEO |
| F3 — Performance/CI | Workflows, Playwright/Lighthouse e scripts de pipeline | Não alterar lógica, copy ou componentes de `src/` |
| F4 — Governança/SEO | `docs/`, `AGENTS.md`, `README.md`, `src/lib/seo/` e auditoria SEO | Não alterar OS, funil, workflows, dependências ou thresholds |

A F4 não deve integrar PRs antigas por idade ou por ausência de conflito textual.
PRs que misturem escopos precisam ser desmembradas; documentos duplicados só
podem ser encerrados após substituição confirmada em `main` com SHA e evidência.
Consultar [protocolo de saneamento](docs/GITHUB_QUEUE_SAFETY.md) e
[relatório F4 de 02/12/2026](docs/OTI-F4-GOV-SEO-20261202.md).

**Contrato universal de CTA** (complementa a seção anterior): cada CTA comercial
abre primeiro o funil **específico da rota e da intenção**, preservando
`data-cta-location`, `data-wa-funnel="required"`,
`data-wa-message`, rota, UTMs e origem autorizada. Nunca transformar o
WhatsApp genérico em destino primário; após triagem, resumo e revisão explícita
é permitido prosseguir ao canal. O link direto só serve como fallback SSR/sem
JavaScript ou exceção deliberada e documentada. As frentes de SEO devem auditar
este contrato sem modificar os componentes da F2.

**Gates editoriais**: `npm run report:afirmacoes` gera o inventário
`src/data/trustClaimsAudit.json`; `npm run check:afirmacoes` confere
desatualização. O conteúdo precisa continuar coerente com
`config/commercial-policy.mjs`. Não editar à mão `public/robots.txt` nem
sitemaps gerados; a publicação é condicionada a
`npm run verify && npm run build && npm run deploy:check` e à confirmação
efetiva em produção. Um gate não executado não é um gate verde.

## Entrada conversacional universal de IA — 03/12/2026

- Norma permanente do proprietário: [docs/CONTRATO_ENTRADA_CONVERSACIONAL_IA.md](docs/CONTRATO_ENTRADA_CONVERSACIONAL_IA.md) (issue #591). Entrada central em linguagem natural nas páginas comerciais/de atendimento, com marca oficial, acabamento autoral à altura da 404 e CTA flutuante contextual inclusive na recuperação saudável; preservar intenção educativa, SSR, links de recuperação e status HTTP.
- Reutilizar o único motor/funil existente: texto → extração validada → campos editáveis com procedência → primeira pendência/revisão. Não perguntar dados já válidos, máximo uma pergunta por turno e duas complementares no chat, não inventar respostas nem saltar requisitos legais/comerciais ou revisão. Seleção explícita > relato validado > sugestão técnica > preset; localidade não é extraída por IA. Cidade/UF/bairro explicitamente informados entram por validador e LocalidadeInput; sugestão de área revisável, endereço preciso só necessário e fornecido/autorizado, sem solicitação automática de GPS. Sem PII em URLs/logs/analytics/storage não autorizado; WhatsApp apenas depois da revisão e ação explícita.
- Aplicar o contrato em micro-PRs dedicadas, primeiro conciliar o motor existente e frentes concorrentes. Replicação por projeto requer identidade, catálogos, regras e dados isolados; não copiar interfaces externas. Documentação não ativa recursos, não autoriza mudanças no banco/CI nem substitui gates ou confirmação de deploy.

### Homologação e replicação da entrada conversacional — F4 (03/12/2026)

- A F4 de integração IA First coordena o candidato único e o runbook de publicação. Receber SHAs exatos aprovados pelas frentes proprietárias, conciliar dependências uma vez, auditar diffs e registrar deltas rejeitados/adiados. Não absorver uma PR por ausência de conflito, nem fechar PR substituída antes de provar incorporação na main.
- Critérios de UX e disponibilidade: SSR e recuperação HTTP independentes (404 real/noindex sem schema comercial; erros 5xx preservam status e caminho HTML), um modal canônico, CTA contextual estável, foco de entrada/retorno, ausência de sobreposições e movimentos que escondam texto/controles. Em falha de runtime/IA, manter alternativa manual sem perder dados válidos; nenhuma solicitação de GPS precisa automática.
- A privacidade e a revisão são contratos de integração: não restaurar texto livre/PII em storage para satisfazer regressões antigas; corrigir o consumidor e testar continuidade em memória, origem/UTM sanitizada, localidade sugerida versus confirmada e envio exclusivo após ação explícita. QA não gera lead ou WhatsApp reais.
- Homologar o SHA combinado em 390/768/1440, teclado, contraste, reduced-motion, hidratação, PF/PJ, edição/localidade e falhas de IA; rodar verify, build, deploy:check, isolamento de marca, inventário de afirmações, E2E, axe e Lighthouse com limites e snapshots oficiais. Falha, skip ou ausência de evidência bloqueiam aprovação; alterações visuais deliberadas requerem evidência e revisão, nunca ajuste de snapshot para esconder regressão.
- Ao replicar, transportar apenas comportamento e metodologia: inventariar o motor, catálogo, tokens, rotas, canal, privacidade, regras comerciais e publicação de cada projeto; não copiar identidade, domínio, assets, configurações, credenciais, dados ou preço. O contrato [entrada conversacional universal](docs/CONTRATO_ENTRADA_CONVERSACIONAL_IA.md) é a norma local adaptável, não autorização para alterar outros ambientes.

## Arquivo visual congelado da Home — LP4 e LP5 (03/12/2026)

- A pedido do proprietário, `/lp4` preserva a Home em `44251b73` e `/lp5` preserva a Home em `52ce6332`. São páginas independentes, públicas, indexáveis e com canonical próprio. Não promover nenhuma delas a Home automaticamente.
- `src/frozen-home/lp4/**`, `src/frozen-home/lp5/**` e `public/frozen-home/**` são snapshots: não sincronizar layouts, CSS, componentes de apresentação, imagens, fontes, textos históricos ou efeitos com a Home ativa. Não regenerar os estilos congelados no build. Alterações visuais somente com nova autorização explícita do proprietário.
- Manter apenas integrações funcionais e de segurança/acessibilidade, navegação, contatos, política comercial, revisão obrigatória, analytics e motor/funil canônico em conformidade com as regras atuais. Não criar motor, funil ou precificação paralelos. Consulte `docs/FROZEN-HOME.md` antes de qualquer alteração.

### LP6 — arquivo visual da Home Premium (03/12/2026)

- A pedido do proprietário, `/lp6` preserva a Home publicada no SHA `78526b6e56981f8cfe450ec83e6f6684c0fdaea3`. Aplicar à LP6 as mesmas regras de congelamento visual e integração canônica das LP4/LP5. Não sincronizar `src/frozen-home/lp6/**` ou `public/frozen-home/lp6/**` com a Home ativa.

- LP7 (issue #639) preserva a Home publicada em `2e6c3b8`; `src/frozen-home/lp7/**` e `public/frozen-home/lp7/**` seguem o mesmo contrato de isolamento. LP6, LP7 e versões anteriores são independentes; nunca sincronizar suas apresentações com a Home ativa.

## OTI Conhecimento Vivo 360° — Fix & Solve (R17, 10/12/2026)

- Diretriz permanente do proprietário (#409/#728/#483/#518): conhecimento técnico distribuído nas superfícies existentes; blog e guias continuam ativos como fontes e destinos, não como eixo exclusivo. Não criar marca, portal, CMS, banco, Atlas ou motor paralelo.
- Aprender, investigar, resolver autonomamente e contratar são intenções válidas e independentes. Preservar intenção principal, verificação segura, limites e escolha explícita; nenhuma obrigação de conversão. Serviço contextual é opcional no conteúdo informativo e respeita o contrato do funil canônico.
- Vincular conceitos, sintomas, condições, tecnologias e decisões por relações úteis e curadas, não por densidade de palavras-chave. Usar fotografias reais próprias ou licenciadas com finalidade instrutiva, crédito, alt e dimensões; nunca simular atendimento ou capacidade.
- Preservar todas as URLs históricas, conteúdo, canonicals, index/noindex e sitemap fail-closed. Reusar as fontes e componentes existentes; ver mapa de responsabilidades e aceites incrementais em [docs/CONTRATO_SEO_CONHECIMENTO_IA.md](docs/CONTRATO_SEO_CONHECIMENTO_IA.md). F2 malha semântica, F4 conhecimento/visual, F3 continuidade, F5 qualidade transversal, F1 integração e #483 publicação. Nenhum lote novo bloqueia a homologação de entrega anterior independente.
- Esta norma não autoriza mudar Home, Hero, LPs congeladas, preços, banco, DNS, segurança ou thresholds; engenharia exclusivamente GitHub. Não declarar implantação, indexação, ranking ou conversão sem evidência correspondente.

## Norma constitucional — localização automática do visitante (14/12/2026)

- Aplicação obrigatória em páginas, portais, cadastros, formulários, funis, assistentes, buscas e checkouts do ecossistema. Contrato canônico: [Contrato Universal de Localização Automática](https://github.com/hrq16000-a11y/encontreumtecnico/blob/main/docs/CONTRATO_UNIVERSAL_LOCALIZACAO_AUTOMATICA.md). Inventário e rollout: [STATUS_LOCALIZACAO_UNIVERSAL_20261214.md](https://github.com/hrq16000/zeroweb-2026/blob/main/docs/STATUS_LOCALIZACAO_UNIVERSAL_20261214.md).
- Resolver **município + UF como um único par geográfico**, preferencialmente com ID oficial IBGE. É proibido manter cidade e UF como campos livres independentes sem validação de correspondência. A seleção manual também deve escolher o par no mesmo catálogo pesquisável.
- Precedência: escolha explícita/correção do visitante > contexto inequívoco da página ou fluxo > localidade previamente confirmada > sugestão silenciosa GeoIP/rede. GeoIP é aproximado: só auto-selecionar quando país, município e UF forem coerentes e validados; VPN, rede móvel/NAT, IP corporativo ou resultado ambíguo não autorizam inventar uma cidade.
- A detecção IP/rede deve acontecer em segundo plano, sem bloquear SSR/renderização e sem acrescentar etapa, modal ou pergunta. Preencher automaticamente quando houver confiança; manter correção simples e discreta. Se não houver confiança, oferecer um único seletor pesquisável como fallback. Nunca usar cidade aleatória, DDD ou prefixo telefônico para inferir município.
- GPS é último recurso: não solicitar permissão no carregamento, ao rolar a página ou por componente invisível. Reutilizar permissão já concedida somente quando permitido pelo contrato; pedir nova autorização apenas após ação explícita e explicação breve. Se negado/indisponível, permitir seleção manual sem bloquear o fluxo.
- Distinguir a região do visitante do território da empresa, área real de atendimento e endereço de entrega. Em formulários empresariais (incluindo GEO Intelligence 360°), a região do visitante pode ser o preenchimento inicial sugerido, mas deve ser corrigível e não pode ser gravada como sede/área da empresa sem confirmação. Em checkout, pode sugerir município/UF; nunca inferir rua, número, bairro ou endereço de entrega.
- Reaproveitar a mesma resolução durante a sessão/fluxo; nunca repetir a pergunta se a localidade já foi confirmada. Uma alteração manual explícita não pode ser sobrescrita por uma resposta GeoIP tardia.
- Minimização: não persistir nem enviar IP bruto, coordenadas GPS, identificadores da operadora ou endereço preciso em lead, URL, analytics ou logs. Quando necessário, manter somente município, UF, ID IBGE e procedência mínima; coordenadas usadas para reverse geocoding devem ser descartadas imediatamente. Município/UF não é dado sensível por si só; associado a pessoa identificável pode ser dado pessoal comum e continua sujeito à finalidade e minimização da LGPD.
- Validar o par também no servidor. Falha/indisponibilidade do provedor não pode bloquear o funil, alterar a cobertura comercial ou gerar uma localidade fictícia. Não introduzir provedor pago, banco novo ou custo recorrente sem autorização.
- QA obrigatório: Curitiba/PR e Palmas/TO; pares incompatíveis rejeitados; cidade homônima; VPN/rede móvel; GeoIP indisponível; país diferente; correção manual antes/depois da resposta assíncrona; permissão GPS negada; navegação por teclado; 390/768/1440; SSR/sem JS. Não realizar submissão real em QA.
