# OTI-DOMINANCIA-LOCAL-R1-F4 — autoridade e confiança (#409)

Base inspecionada: main `9df563132b1130b4521981d9db17bdbcab8d0a66`, em 08/12/2026.
Amostra de páginas públicas consultada nesta data; não é auditoria de posicionamento, avaliações,
inventário de bancada ou comparação de qualidade de atendimentos. O mérito da entrega é a
informação que o cliente consegue verificar e usar para decidir.

## 1. Comparação competitiva por conteúdo efetivamente acessível

| Referência | Oferta, explicação e sinais visíveis | Oportunidade demonstrada na OTI |
|---|---|---|
| [TCG Link — início](https://www.tcglink.com.br/) e [serviços](https://www.tcglink.com.br/servicos-de-informatica-em-curitiba/) | Enumera procedimentos concretos: manutenção, formatação/backup/clonagem, upgrades, visitas a residências e empresas, redes (cabeamento, switches, roteadores, pontos de acesso/mesh). Comunica experiência e inclui depoimentos; não verificados independentemente. Na amostra, a escolha de configuração versus troca, sequência de isolamento LAN/provedor/rádio e critérios de conclusão por medição são pouco desenvolvidos. | `/autoridade-tecnica#cluster-redes-wifi`, `/problemas/wifi-instavel`, `/servicos/redes-e-wifi`: já há sintomas, verificação segura, fontes e serviços. Acrescentar sequência de isolamento, condições de comparação, segurança, limites e critérios de aceitação. |
| [A52 — informática em Curitiba](https://tecnicoinformaticacuritiba.tec.br/) | Informa visita, formatação, vírus, manutenção preventiva, roteadores, impressoras, SSD/RAM, montagem gamer e venda de equipamentos. Aborda benefícios de upgrade e recomenda capacidade de RAM; não diferencia na amostra a necessidade por tarefa, compatibilidade, falha térmica/disco, condições de parada e validação após reparo. | `/autoridade-tecnica#cluster-hardware-desempenho`, `/problemas/computador-lento`, `/servicos/manutencao-de-notebook`: há orientação sobre gargalo e fontes; agregar critérios para separar falha de componente, software, temperatura, compatibilidade e decisão econômica. |
| [A72 — assistência em Curitiba](https://a72.tec.br/) | Explicita atendimento a domicílio, sistemas Windows/macOS/Linux, peças, instalação de drivers, escolha de PC gamer por orçamento, backup/recuperação quando possível, rede e impressoras. Mostra fotografias; origem e autorização não verificadas nesta inspeção. O texto consultado não detalha validação de restauração, parada quando há mídia instável ou fronteira entre recuperação lógica e falha física. | `/autoridade-tecnica#cluster-produtividade-empresas`, `/decisoes/backup-antes-da-manutencao`, `/servicos/recuperacao-de-dados`, `/solucoes/backup`: diferenciar cópia, sincronização, restauração, recuperação e encaminhamento; incluir validação, privacidade e proposta de escopo. |

As três ofertas possuem informação comercial útil. A comparação não permite validar competência,
autorizações, disponibilidade, garantias ou reputação real dos concorrentes; não se afirma que
essas práticas sejam inexistentes nos atendimentos deles. Não há estimativas de buscas, mercado,
leads ou superioridade comprovada em ranking. Referências primárias para cada protocolo: as
fontes oficiais já vinculadas ao cluster correspondente da OTI (Microsoft Learn, NVM Express,
Wi-Fi Alliance, Anatel, NIST e CERT.br). O novo texto é original.

## 2. Intervenção e matriz de navegação

Três protocolos no hub existente, cada um com sintomas, hipóteses concorrentes, investigação,
ferramentas, parada, decisão reparar/substituir, modalidade, conclusão, privacidade e proposta.
São critérios editoriais, não um inventário de ferramentas possuídas, laudos ou relatos.

| Âncora em /autoridade-tecnica | Referência ao cluster e links contextuais existentes | Critério central |
|---|---|---|
| `#protocolo-hardware-desempenho` | Hardware e desempenho; computador lento; decisão trocar componente ou reparar; manutenção de notebook | Reproduzir tarefa, identificar gargalo e confirmar compatibilidade; repetir teste em condições comparáveis. |
| `#protocolo-redes-wifi` | Redes e Wi-Fi; Wi-Fi instável; roteiro de Wi-Fi instável; serviço redes e Wi-Fi | Comparar cabo, rádio, gateway, destino externo e aplicação, sem atribuir automaticamente ao provedor. |
| `#protocolo-dados-backup-recuperacao` | Produtividade e manutenção empresarial; backup antes da manutenção; verificador de backup; recuperação de dados; solução backup | Preservar original, validar restauração em destino independente e registrar perdas/limites. |

Os cenários educativos na rota legada remetem às três âncoras do hub, que também aponta de volta.
A autoridade remete a segurança dos dados, política comercial, atendimento remoto e páginas
existentes de Curitiba e São José dos Pinhais. Mantida a área própria Curitiba/RMC; fora dela,
eventual parceiro depende de confirmação. Nenhuma rota ou página municipal adicionada, nenhum
link de retorno imposto às páginas da F3/#717. `CollectionPage`/ItemList continuam representando
os cinco clusters existentes; os protocolos não recebem schema de caso, FAQ, Review ou oferta.

## 3. Cadeia de confiança — achados e limites

| Fonte no Git | Evidência/achado | Tratamento |
|---|---|---|
| `technicalCases.ts` e `TechnicalCaseBlocks.tsx` | Registro estático vazio: zero casos publicáveis. Renderização de sumário/processo depende de aprovação, autorização, OS opaca, revisão, anonimização e dados. | Não criar casos; alinhar validação pública ao mínimo já exigido pela auditoria interna (duas verificações e três fotos distintas do atendimento). |
| `technicalCaseProofBlocks.ts`, `technicalCaseAudit.ts`, `technicalCaseDraftStore.ts` | Blocos internos recomendam publicação somente após análise de pendências, revisão, PII e deduplicação; localStorage não é evidência de atendimento. | Manter estação interna e mínimos alinhados; nenhum bloco montado publicamente. |
| `ProblemasReaisCasos.tsx` legado | Seis narrativas com modelos, valores, achados e resultados específicos não vinculados ao registro; imagem de Unsplash rotulada como diagnóstico. | Preservar rota/noindex e lições técnicas, reescrever como hipóteses didáticas sem preços, clientes ou resultados. Retirar foto sem proveniência de atendimento. Histórico no Git. Links legados agora dizem cenários educativos. |
| `eeatProofs.ts`, `EeatProofsSection.tsx` | Equipe, instrumentos e casos vazios; havia cadastro de casos separado do registro oficial. Modalidades e área são declarações operacionais, não prova de execução; garantia é política, não desfecho. | Derivar caso exclusivamente do registro aprovado; garantia da fonte canônica. Não preencher inventário, certificações, nomes ou ano. Ano depende do ambiente, não conferido aqui. |
| `Depoimentos.tsx`, `ReviewsGrid.tsx`, `social-proof.tsx`, `HeroTrustBanner.tsx` | A vitrine prevista no SQL versionado filtra verified/published; fonte pública não contém autorização documental. No Git não há confirmação do conteúdo/consentimento ambiental. | Preservar leitura pública, sem acesso ao banco; distinguir vazio de falha de consulta, descartar registros incompletos e não emitir prova SSR sem registros. Não alterar filtros de nota, não coletar ou republicar avaliações externas. |
| `SocialProofProvider.tsx`, `SocialProofNotification.tsx`, `ScarcityIndicator.tsx` | Os dois primeiros já retornam null; o último gerava disponibilidade/espera aleatoriamente, sem consumidor JSX na árvore não congelada. | Desativar o último por fail-closed, preservar export e preferências. |
| `AnimatedCounter.tsx`, `CoverageMapSection.tsx`, `HomeDeferredSections.tsx` | Componente genérico anima valor recebido. Mapa legado possui 8/30+/30 min fixos, e estimativas de trânsito por fallback; não há consumidor de HomeDeferredSections no código não congelado. Não são medições auditadas. | Não reativar essa superfície sem evidência. Nenhuma alteração em home congelada, catálogo ou páginas F3. Se F1 reativar mapa, remover contagens e prazos não sustentados primeiro. |
| `ExperienciaBadge.tsx`, `gestorResponsavel.ts`, `config/trust-claims-ledger.json` | Ano condicionado à configuração; responsável pessoal/certificações vazios. | Não transformar declaração institucional em certificação nem afirmar anos novos. Conferência documental é dependência operacional. |

Gate existente de confiança é uma varredura de padrões, não auditoria de documentos ou do
banco; o relatório gerado é inventário de claims, não validação externa. A revisão só confirma
o contrato do código. Origem de fotos e autorização de casos aprovados continuam condicionadas
à coleta prevista em [coleta-casos-tecnicos-reais.md](coleta-casos-tecnicos-reais.md).

## 4. Estratégia reputacional (operação futura, não executada)

Usar a [rotina de avaliações reais](processo-reviews-google.md) e o processo de coleta, sem
alterar os perfis, GBP, publicar post ou enviar solicitação a clientes nesta PR.

- **Google/GBP:** publicar orientação objetiva (por exemplo, como comparar cabo/Wi-Fi, quando
  parar de usar disco instável) com link ao protocolo existente. Após atendimento real concluído,
  solicitar avaliação voluntária de TODOS os clientes elegíveis, uma única vez, sem incentivo,
  roteiro de nota ou seleção de clientes satisfeitos. Responder avaliações sem revelar OS ou
  dados; acompanhar o status real, não declarar melhora de ranking.
- **Instagram:** séries curtas com demonstrações controladas em equipamento próprio ou imagens
  de atendimento autorizado, distinguindo demonstração de caso real. Ex.: comparação de tarefa
  antes/depois apenas com método, condições e autorização documentados; legenda explicando limite.
- **Facebook:** orientação para comunidades, com perguntas frequentes e decisões concretas, não
  anúncio repetido por bairro. Identidade e região coerentes; responder sem dados pessoais e
  direcionar para a rota existente.
- Cadência proposta, não compromisso: escolher um protocolo por semana, adaptar formato para
  cada canal, registrar fonte primária, autor institucional, revisão, autorização do material,
  eventual OS opaca, data e URL após publicação; nenhum resultado ou volume simulado.
- Critérios de aceite operacional: material próprio/autorizado, EXIF e tela revisados,
  fonte e contexto, consentimento específico, solicitação após atendimento efetivo,
  resposta sem exposição. Na ausência de prova, publicar apenas método ou orientação.

## 5. Validação

A spec focal verifica HTML SSR sem hidratação, canônica única, robots, três protocolos,
destinos HTTP, reciprocidade e ausência de prova social estática na rota de depoimentos.
O unitário usa somente fixture sintética em memória (não entra no registro de produção)
para provar rejeição de ausência de autorização, revisão, OS, privacidade, fotos ou verificações.
Os gates de casos e claims existentes permanecem inalterados. A issue #409 segue aberta
para integração da F1 e aceite ambiental; não há prova de publicação/indexação nesta rodada.
