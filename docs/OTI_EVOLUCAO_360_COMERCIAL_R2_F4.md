# OTI-EVOLUCAO-360-COMERCIAL-R2-F4 — catálogo interligado

**Base:** HEAD R1 `2935b45b39edaa3abef6c4595b08d3141d843962`, PR #717.
**Recorte:** dez serviços adicionais, sem retomar SSD/RAM, recuperação de dados
ou redes/Wi-Fi. Seleção feita no código, não em volume de busca, ranking ou GSC.

## Seleção e matriz de destinos

Os slugs abaixo são caminhos existentes do catálogo SSR. A coluna regional usa
`/servicos/<slug-regional>/<cidade>` (CWB = `curitiba`; SJP =
`sao-jose-dos-pinhais`). Os links de problema e decisão são rotas canônicas
existentes, com finalidade educativa distinta da página de contratação.
A matriz executável completa está em
`e2e/fixtures/servicos-descoberta-r2.ts`.

| Serviço (em `/servicos/`) | Lacuna concreta examinada / decisão de contratação | Problema (em `/problemas/`) | Guia (em `/decisoes/`) | Destino regional existente |
| --- | --- | --- | --- | --- |
| formatacao | A camada local sobrescrevia os blocos core e simplificava backup/restauração; diferenciar reparo do boot, reinstalação e instalação limpa, licenças, leitura do disco e aceite. | windows-nao-inicia | formatar-ou-reparar | formatacao-computador (CWB) |
| manutencao-de-notebook | A camada local citava marcas e defeitos, mas não discriminava informações de modelo, energia, tela/chassi, risco de líquido ou peça soldada para proposta. | notebook-nao-carrega | consertar-ou-substituir | conserto-notebook (CWB/SJP) |
| manutencao-de-computador | Links genéricos e diagnóstico amplo; separar desktop, monitor, fonte, compatibilidade, coleta do gabinete e teste de carga. | computador-nao-da-imagem | trocar-componente-ou-reparar | conserto-pc (CWB/SJP) |
| remocao-de-virus | Limpeza descrita com risco de promessa de não reincidência; distinguir adware, ransomware, contas comprometidas, contenção e cópias. | computador-lento | remoto-ou-presencial | remocao-virus (CWB) |
| suporte-tecnico-empresarial | A camada local confundia preventiva com promessa de evitar paradas; delimitar impacto, autorizações, restabelecimento, fornecedor e escopo avulso/recorrente. | impressora-nao-imprime | remoto-ou-presencial | suporte-tecnico-empresarial (CWB/SJP) |
| manutencao-preventiva-empresas | O pai não oferecia ligação direta às duas páginas municipais nem roteiro prévio por lote, riscos de garantia, janela e aceite. Diferenciar prevenção de reparo corretivo. | computador-esquentando | backup-antes-da-manutencao | manutencao-preventiva-empresas (CWB/SJP) |
| backup-para-empresas | A página já explicava sincronização, mas sem ponte regional explícita nem dimensionamento por perda tolerável, tempo de retorno, retenção e teste. Não é recuperação de dados perdidos. | arquivos-apagados | nuvem-ou-hd-externo | backup-para-empresas (CWB/SJP) |
| suporte-home-office | A página descrevia o posto de trabalho, mas sem roteiro de autorização, fronteira com TI corporativa e confirmação de modalidade, nem rotas municipais diretas. | wifi-instavel | remoto-ou-presencial | suporte-home-office (CWB/SJP) |
| montagem-de-pc | Serviço novo ou recém-montado: lista de modelos, cabos modulares, compatibilidade, teste e composição de mão de obra. A referência da montagem no hero/schema era inconsistente com a política canônica. | computador-nao-da-imagem | montar-ou-comprar-pronto | montagem-de-pc (CWB/SJP) |
| pc-gamer | Serviço de diagnóstico de máquina já em uso: condições comparáveis de jogo, energia, temperatura por modelo e upgrade só quando justificado. Não concorre com montagem nova. | computador-desliga-sozinho | trocar-componente-ou-reparar | pc-gamer (CWB/SJP) |

**Malha:** 38 pares serviço–destino (10 problemas, 10 guias, 18 regionais):
44 URLs únicas; 36 novas saídas e 11 novos retornos (47 links adicionados),
mais os vínculos já existentes. Retorno direto do conteúdo dos destinos ao respectivo serviço.
Preservam-se os retornos já existentes e acrescentam-se somente os faltantes;
nenhum link para alias, rota noindex, combinação artificial ou município não
confirmado. As seis páginas regionais da R1 permanecem intactas.

## Implementação e limites

- `servicosCore.ts` e `servicosLocal.ts`: dez blocos autorais efetivamente
  servidos (30 parágrafos específicos mais a regra de cobertura compartilhada
  por página); critérios de triagem, diferenças, risco, compatibilidade, modalidade,
  orçamento e aceite. Preserva-se o conteúdo existente que continua válido.
  Atualiza-se a data de revisão dos dez pais. Retiram-se garantias implícitas
  de backup sem risco, reincidência, prazo fixo de formatação e cobertura automática.
- `clusterProblemas.ts` e `guiasDecisao.ts`: retornos contextuais onde faltavam,
  sem alterar intenção, títulos, CTA, política comercial ou conteúdo técnico
  dos guias. O pilar computador-lento já apontava para remoção de vírus.
- `ServicoLandingLayout.tsx`: somente preço de montagem muda de apresentação:
  referência convencional de mão de obra derivada da política compartilhada
  no hero e Service/Offer; o bloco existente continua exibindo a referência gamer,
  sem preço fechado de computador ou inclusão de peças. Demais ofertas mantêm
  a referência canônica de diagnóstico (sem alterar valor).
- `localIndexPolicy.json`, `servicoCuritibaBlocos.json`,
  `servicoSjpBlocos.json`, demais municípios, manifesto de sitemap, robots e
  URLs não editados. A análise de `bairrosMalha.ts`, `bairrosLote2.ts` e
  `bairrosLote3.ts` mostrou vínculos já existentes dos bairros com serviços
  (p. ex. formatação, notebook e suporte empresarial); manter esses caminhos
  sem repetir textos regionais ou criar variantes. A operação própria em
  Curitiba/RMC e a consulta de parceiros nas demais localidades são condicionais
  a endereço, especialidade e agenda; não se anuncia disponibilidade automática.
- Não se edita motor de orçamento, funil, fotografias, LPs, monitor semanal ou
  arquivos das PRs #713/#706. Sem GSC, dados privados/externos ou publicação.

## Testes afetados e evidência

- `src/lib/__tests__/servicosDiscoveryR2.test.ts` + teste R1:
  contrato dos registros efetivos, vínculos únicos por destino na malha, retornos
  editoriais e regionais, indexabilidade, canonical e inclusão no manifesto.
- `e2e/servicos-descoberta-r2.spec.ts` + spec R1: HTTP SSR (sem hidratação),
  200 sem redirecionamento, canonical único, robots, H1/title/description,
  Service/Offer, BreadcrumbList e paridade de perguntas e respostas FAQ;
  links no conteúdo principal, retorno HTTP dos destinos, sitemap e robots.
  Sitemaps servidos localmente são gerados pelo script oficial do mesmo
  manifesto, sem commit dos artefatos gerados.
- Resultados locais: 14/14 Vitest (11 R2 + 3 R1), 14/14 Playwright
  (11 R2 + 3 R1). Seis registros core/local da R1 permanecem byte a byte
  iguais ao HEAD de referência.
- Gate de links internos/sitemap executado sobre 494 padrões de rotas,
  480 ocorrências de URLs dos sitemaps e 728 destinos internos: zero links
  quebrados e zero URLs de sitemap inválidas. Os 46 assets rastreados
  necessários foram restaurados da base somente para a verificação local,
  sem alteração na árvore da PR. Robots coerente com 472 URLs curadas.
- Gates focais executados: confiança editorial, qualidade dos interlinks,
  interlinks de problemas, canibalização P0 (nenhum bloqueio; avisos de
  similaridade preexistentes entre empresas e suporte e entre modalidades).
- O gate legado opcional `check-pc-assembly-service` ainda procura rotas em
  `src/App.tsx` e `src/LegacyApp.tsx`, ausentes na base TanStack; não se
  altera esse mecanismo fora da frente. A rota real e o schema são provados
  na spec R2. Build de produção/gates de CI são responsabilidade da execução
  remota da PR; não são declarados aprovados por prova de desenvolvimento.
  No HEAD R1, cinco dos sete workflows remotos passaram; os dois bloqueios
  observados eram de performance: CI (job 147233831567, delta LCP/CLS) e
  Lighthouse score gate (job 147232997717, espera de relatório). Nenhum
  budget ou baseline alterado nesta rodada; a frente de performance é F3.
