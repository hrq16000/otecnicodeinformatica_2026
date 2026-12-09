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

## OTI-DOMINANCIA-LOCAL-R6-F4 — autoridade das páginas internas (#409)

Base de comparação: #717 `48baa07da9e24f067ee4f41527f4b7615bc148f0`;
main `c882629c8354d781381865a58a75ffec83f6fcda` (inclui #722).
A reconciliação é de história, sem conflito nas 11 alterações anteriores da
#717. Nenhum delta próprio em Home, Hero, campanha, LP congelada, motor de
orçamento, páginas regionais ou imagens. #721/F2 mantém a propriedade da
landing de impressoras; esta rodada corrige exclusivamente a fronteira do
serviço nacional de redes com essa rota existente.

### Matriz comparativa de maturidade editorial e comercial

Amostra das ofertas públicas próprias dos concorrentes:
[A: TCG Link — serviços](https://www.tcglink.com.br/servicos-de-informatica-em-curitiba/),
[B: A52 — serviços](https://tecnicoinformaticacuritiba.tec.br/),
[C: A72 — serviços](https://a72.tec.br/). TCG também apresenta cabeamento,
rede e atendimento em domicílio; A72 apresenta páginas por fabricante e
upgrade. Referências são evidência do conteúdo comercial publicado, não de
qualidade do atendimento, resultados, avaliações, cobertura efetiva ou posição
orgânica. “Não detalhado” significa somente que o aspecto não foi constatado
na amostra, não inexistência do serviço. Sem estimativas de demanda.

Critérios: D = diagnóstico diferencial; E = escopo/procedimento; M =
modalidade; C = compatibilidade; O = orçamento; R = limites, riscos e
responsabilidade; V = validação pós-serviço. A avaliação da OTI é sobre
conteúdo efetivo (core + override local). “Forte” = critérios explícitos,
não desempenho ou competência comprovados externamente. Toda linha enumera
a lacuna ou razão para preservar; não são páginas novas.

| Especialidade | OTI R2: maturidade e lacuna | TCG Link (A) | A52 (B) | A72 (C) | R6: ação e diferenciação objetiva |
|---|---|---|---|---|---|
| Formatação e sistemas | D/E/M/C/O/R fortes; V insuficiente e FAQ de licença contraditória | Formatação, backup e clonagem | Formatação e Windows | Windows/macOS/Linux, drivers e backup | V: iniciar, ativar com licença válida, conferir programas, periféricos e arquivos de amostra; D/R: parar diante de falha de leitura. Protocolo de dados. |
| Notebooks | D/E/M/C/O/R fortes; V genérico | Reparos e manutenção | Manutenção e upgrades | Páginas por modelo/marca (ex. Dell), hardware | Compatibilidade de tela e carga, bateria estufada, testes específicos (imagem, carga, dobradiça, teclas), limite registrado. Equipamento e protocolo hardware. |
| Computadores | D/E/M/C/O fortes; R/V com generalização de falha física | Diagnóstico/reparo e artigo de sintomas | Manutenção, peças, upgrades | Hardware e suporte | Separar driver, software, disco, temperatura e alimentação; repetir cenário e inicialização a frio, sem carga em máquina sob risco. Equipamento desktop + protocolo hardware. |
| SSD/RAM | D/E/C/M/O/R/V fortes; FAQ superestima ganho | Upgrade e clonagem | SSD/RAM, recomendações de capacidade | Upgrade SSD e benefícios | Corrige FAQ: benefício condicionado ao gargalo e à compatibilidade, não à simples compra; remete ao protocolo existente. |
| Remoção de vírus | D/E/M/O/R fortes; V e limite de proteção imprecisos | Remoção de vírus | Antivírus/remoção | Limpeza e sistemas | Verificar navegador e proteções, troca de credenciais em dispositivo confiável quando suspeita, sem promessa de imunidade. |
| Recuperação de dados | D/E/M/C/O/R/V fortes; elo direto de autoridade ausente | Backup/clonagem | Backup na oferta de formatação, recuperação especializada não detalhada | Recuperação quando possível | Preserva texto e limites R1; vínculo direto ao protocolo de preservação, teste e autorização; reciprocidade. |
| Redes/Wi-Fi e fronteira com impressoras | D/E/M/C/O/R/V fortes; contradição no escopo da assistência | Cabeamento, switches, mesh, compartilhamento e impressoras | Roteadores/internet e impressoras | Rede e impressoras USB/Wi-Fi/rede | Autoteste, fila/IP/driver, impressão a partir da estação; delimita reparo físico fora do serviço de rede (não fora da OTI). Link recíproco para assistência de impressoras + fichas de equipamentos + protocolo rede. |
| Suporte empresarial | D/E/M/C/O/R fortes; V e prevenção com promessa implícita | Residências/empresas, rede e manutenção | Atendimento e manutenção | Empresas de pequeno porte e residências | Processo afetado, aceite pelo responsável, causa raiz/terceiros, nova autorização; sem prometer resolução imediata. Protocolo rede. |
| Preventiva empresarial | D/E/M/C/O/R fortes; V e janela com promessa de continuidade | Manutenção e empresas | Preventiva | Manutenção e suporte | Planejamento de janela, dependências, retorno, SMART não exclui falha, laudo por ativo com pendência e reteste em tarefa pertinente. Protocolo hardware. |
| Backup empresarial | D/E/M/C/O/R fortes; V existe, generalizações imprecisas | Backup/clonagem | Backup/formatação | Backup/recuperação | Cópias local/externa condicionadas à integridade, isolamento e retenção; restauração amostral isolada, permissões, tempo efetivamente medido, lacunas e responsável. Protocolo dados. |
| Home office | D/E/M/C/O/R/V já explícitos no bloco R2, com decisão remoto/presencial | Visitas e rede | Atendimento a domicílio e rede | Atendimento residencial e pequenas empresas | Preservar: conectividade, VPN/periféricos, privacidade, distinção provedor/equipamento, teste da tarefa, malha R2. |
| Montagem de PC | D/E/M/C/O/R/V fortes; orçamento separado de peças, montagem e testes | Manutenção/hardware; montagem detalhada não constatada na amostra | Montagem gamer | Consultoria gamer por orçamento | Preservar: inventário de peças, compatibilidade, configuração/POST e testes; preço canônico R3 e diferença entre montagem e manutenção gamer. |
| PC gamer | D/E/M/C/O/R/V fortes no bloco inicial; outros trechos tratavam hipóteses como certeza | Hardware/manutenção; página gamer especializada não constatada na amostra | Montagem gamer | Gamer e orientação de configuração | Investigar por jogo/carga, frequência e driver, não condenar GPU/fonte pelo sintoma; repetir cenário com limite seguro e sem promessa de FPS. Protocolo hardware. |

Impressoras são especialidade transversal na matriz de 13 serviços da #717,
mas têm landing independente `/conserto-impressora-curitiba` e ficha
`/equipamentos/impressora`. Nenhuma edição dessas páginas pela F4.
Diferenciar a conectividade de falha física preserva a intenção em cada rota.
Não se afirma reparo de qualquer modelo, cabeçote, plotter, consumível ou
cobertura automática.

### Delta e validação focal

- Dez serviços com ajustes de conteúdo, um adicional apenas de descoberta;
  duas páginas comerciais maduras (home office e montagem) preservadas.
- 10 links diretos para as três âncoras de autoridade integradas pela #722
  e cinco links contextuais para equipamentos/assistência existentes.
  As três ligações de volta do protocolo para notebook, redes e recuperação já
  existem; o retorno impressoras → redes foi verificado em HTTP SSR.
  Links regionais R2, 16 destinos da autoridade e fonte comercial canônica
  não alterados. Não foram criadas URLs ou hubs.
- 17/17 Vitest (descoberta R1/R2 e autoridade R1); 29/29 Playwright com
  SSR local real (14 descoberta R1/R2, 12 novos R6 e 3 autoridade).
  Novo teste confere conteúdo visível, canonical/robots, FAQPage, unicidade
  de âncoras nos serviços, IDs reais e HTTP 200 dos equipamentos/assistência.
  Os testes anteriores preservam sitemap/robots, Offer/preço BRL, Service,
  BreadcrumbList, reciprocidade de problemas/guias/regiões e proveniência.
- Gates locais: confiança, casos técnicos (0 casos publicáveis, como esperado),
  links internos e sitemap (729 destinos, 480 URLs; zero quebrados),
  qualidade de interlinks (75 links, zero avisos) e inventário de afirmações
  (246 ocorrências, atualizado). Sem alteração dos gates.
- #717 no HEAD anterior: 5/7 workflows, verify 36/36 e deploy:check 39/39.
  [CI 48004201039 / job 147268204442](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48004201039/job/147268204442):
  budgets absolutos aprovados (78 medições), gate relativo desktop da Home:
  LCP 1049 ms, limite 1035 ms, baseline 683 ms. Não há prova de causalidade
  com os serviços; handoff à frente de performance/F1 no comentário
  [#717](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/717#issuecomment-7536175052).
  A atualização não modifica Home, baseline, tolerâncias ou workflows.
  Homologação remota e publicação não são inferidas dos testes locais.
