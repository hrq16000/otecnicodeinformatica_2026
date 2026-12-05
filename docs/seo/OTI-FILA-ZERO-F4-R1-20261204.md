# OTI FILA ZERO F4 R1 — handoff

Código: OTI-FILA-ZERO-F4-R1-20261204. PR #655. Branch `fix/fila-zero-f4-seo-editorial`, empilhada sobre #617 `4e00078a42b9914fff0713b84acf82ccabd46f52`, sem integração à main/publicação.

## Recuperação

- #589 e #362: ancestralidade confirmada na candidata (merge-base igual ao HEAD de cada PR, zero commits atrás). Não reaplicadas.
- #523: checkpoint `ca2a1cd93acc6c0e0098c82d93a94fc94a06807d`; recuperados os deltas focais do validador SSR, JSON-LD, FAQ e fixtures. Sem recuperar os deltas comerciais concorrentes.
- #429: hunks de cinco revisões recuperados por correspondência exata no conteúdo da candidata. Boot sem dispositivo, recorrência de malware, teclado notebook, Ethernet e arquivo corrompido. Preservadas fontes primárias registradas, FAQ, intenção, responsabilidade editorial e slugs.
- #523/#509: parser estrutural reconhece transporte explícito React sem executar JS; ignora navegação, footer, header, hidden e scripts, deduplica destinos e exclui a própria rota. Exige mínimo de 3 destinos do universo curado, main único, H1 e introdução, IDs HTML únicos, slots e IDs JSON-LD, breadcrumbs canônicos. Verifica title/description (unicidade, presença e limites vigentes), canonical, robots e og:url no head real. Consome harness SSR atual; indisponibilidade falha, não aprova. A issue permanece aberta até executar integralmente.
- #516: candidata corrige a fonte central; removidos os tipos legados nos emissores identificados fora dos LPs congelados; detector focal para tipos legados. Não altera NAP, cobertura, provas ou preços. Não é validação exaustiva de todo vocabulário Schema.org.
- /oferta-suporte-curitiba: três links contextuais reais em texto sobre modalidade e processo; navegação não é contabilizada. Sem mudança comercial.
- #518: smoke/coverage usam fonte canônica no SSR remoto e manifesto legado só para servidor legado; redirects 301/308 devem ser de salto único, mesma origem, sem query/hash. Rank, inspeção de indexação e relatório 3C distinguem indisponibilidade GSC (UNKNOWN/PARTIAL) dos problemas HTTP. `--base=` sem configuração não recai no servidor legado: resolve domínio configurado ou reporta UNKNOWN. Baseline e espelho público não sobrescritos quando GSC incompleto; nenhuma medição de produção fabricada. Health-check e execução semanal ainda precisam comprovação.
- #361: incorpora delta ancestral de #362; não reaplicar. Verificação de paridade e duplicidade ainda depende dos gates.
- #209: missão histórica de #210 recuperada em `docs/missao-descoberta-google-ia.md`; métricas antigas explicitamente históricas.
- #397: recuperada a revisão focal de #398 (PR não ancestral): Windows 11, suporte Windows 10, compatibilidade, backup/BitLocker e retorno. Seis fontes Microsoft registradas e cinco FAQs próprias. Continua noindex, sem novo owner/capa declarados, promoção pendente.
- #104: revisão de métodos, recuperação e MFA da #352 (não ancestral) reconciliada com as quatro FAQs e fluxo oficial Google da #432 (ancestral). A quinta FAQ sobre SMS vem da #352; schema derivado do mesmo conteúdo visível, aprovação e data original preservadas.
- #32: #33 não ancestral; pendente conciliar Markdown/schema do guia dinâmico e revisão de bateria com dados autorizados. Nenhuma migração nesta frente.
- #49, #97, #397, #104 e #32: inventário atualizado em [FILA-ZERO-F4-R1-INVENTARIO.md](FILA-ZERO-F4-R1-INVENTARIO.md), próxima onda preservada sem promoção automática.

## Checklist para F1 e F5

- F1: conciliar AGENTS/STATUS e documentação de #514, #508, #497, #460 sem perder histórico. Executar no mesmo servidor/build SSR os gates oficiais e `check:seo:curated` auxiliar sobre o universo corrente. Não adicionar workflow ou refazer build redundante para mascarar indisponibilidade.
- F5: revisar fonte de dados comerciais e cobertura própria versus parcerias; manter LPs congeladas (#AGENTS). Nenhuma alegação nova.
- Evidências do CI vinculadas aos commits da PR. Testes históricos de #429/#523 não comprovam o HEAD atual. Não declarar gate integral aprovado sem run e logs verificáveis.
- Manter #509 aberta, assim como #518, #516, #361 e pendências editoriais não comprovadas. A auditoria integral de sitemap, robots, OG, pares title/description, links quebrados/órfãos, páginas locais e paridade deve ocorrer sobre SSR real. Não reduzir critérios, alterar política ou alegar indexação efetiva.

## Estado de validação

Alterações por GitHub; execução pelo CI existente. Primeiro commit c2e07d82: unit 1271/1271 e integration 38/38 (run 47458613606); gates locais SSR aprovados (run 47458613652), sitemap gerado confirmou 409 URLs. Jobs restantes do primeiro CI cancelados quando novo HEAD foi enviado. Segundo commit c820aa8a: 1274 testes e 38 integração; gates locais SSR aprovados (47459165270). Terceiro commit 5e21d68e: 1278 testes e 38 integração (47459605482), incluindo Windows 11 e 2FA. As evidências desses checkpoints não equivalem à aprovação do HEAD final. Gates que não dispõem de job ou SSR real registrado permanecem **não homologados**. Sem deploy, DNS, Search Console ou indexação.
