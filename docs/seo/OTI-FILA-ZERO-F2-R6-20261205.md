# OTI FILA ZERO — F2 R6 | Recuperação editorial Windows, hardware e manutenção

Código: `OTI-FILA-ZERO-F2-R6-20261205`.

Base exata: candidata #658, `85a07397bb037228fbd04f8d9235fd226dd0b9b5`.
Branch exclusiva: `fix/fila-zero-r6-editorial-windows-hardware`.
Destino: candidata integradora, PR draft. Sem merge, publicação ou solicitação de indexação.

## Resultado

- 189 artigos estáticos únicos antes e depois; 112 aprovados, 77 noindex. Três programáticos aprovados; 115 indexáveis no gate.
- 13 artigos existentes materialmente reescritos na fonte efetiva (não simples alteração de metadados).
- 7 propostas para promoção após consolidação F4; 6 recuperados mas retidos em noindex.
- 2 itens limítrofes não editados. Nenhum slug, URL, data de publicação original ou rota criado/renomeado.
- Contagem focal exclui créditos, referências e CTA, ignora tokens de um único caractere, conforme mínimo de 700 do gate de promoção. O dado por slug e a lista estruturada completa estão no JSON de handoff.
- Nenhuma alteração no registro central, lista de aprovação, sitemap, manifestos, validadores compartilhados, política comercial, funil, snapshots ou dependências.

## Artigos propostos à F4

| Slug                                   | Palavras no corpo | Intenção                                                      |
| -------------------------------------- | ----------------: | ------------------------------------------------------------- |
| como-instalar-windows-11-pc-antigo     |               741 | Elegibilidade suportada, não instalação limpa                 |
| dicas-manter-notebook-funcionando-bem  |               704 | Cuidados cotidianos, bateria e transporte                     |
| manutencao-preventiva-computador-guia  |               746 | Rotina preventiva de desktop                                  |
| como-montar-pc-do-zero-guia-completo   |               701 | Montagem física e primeiro POST                               |
| como-montar-pc-gamer-2026              |               727 | Planejamento de configuração pela carga real                  |
| como-fazer-manutencao-impressora       |               741 | Qualidade da impressão, papel e manutenção física             |
| como-fazer-overclock-cpu-com-seguranca |               723 | Decisão, compatibilidade e limites de alteração de frequência |

Esses sete passaram a verificação focal de densidade e similaridade de conjunto de tokens (Jaccard ≤ 0,60 contra artigos aprovados e entre os candidatos). Não foram promovidos automaticamente; similaridade lexical não substitui revisão de owner/intenção, especialmente montagem física versus planejamento gamer. A F4 registra data da aprovação e fontes no momento da revisão final.

## Recuperados, ainda retidos

| Slug                                              | Motivo                                                                                                                  |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| como-deixar-computador-mais-rapido                | Sobreposição com diagnóstico de lentidão e Windows 11 lento; preservar otimização reversível e decidir owner.           |
| quando-trocar-computador-ou-reparar               | Sobreposição com /quando-nao-compensa; sem política de custos paralela.                                                 |
| como-fazer-manutencao-nobreak                     | Risco elétrico mitigado; abaixo da densidade, sem capa específica licenciada comprovada e fontes Schneider a registrar. |
| windows-11-atualizacao-kb5074105-novidades        | Referência histórica, não notícia atual ou pacote recomendado; demanda específica não demonstrada.                      |
| como-trocar-papel-de-parede-tela-bloqueio-windows | Tarefa estreita; sem capa específica, sem expansão artificial.                                                          |
| como-imprimir-pdf-windows                         | Tarefa estreita; sem capa específica, sem expansão artificial.                                                          |

Sem alteração: `diagnostico-tecnico-por-que-e-pago` (intenção comercial, política fora da fronteira), `como-criar-conta-usuario-windows-criancas` (controle parental e segurança, F4). Demais temas do backlog fora da fronteira F2 não foram reabertos.

## Correções materiais e segurança

- Windows: remove orientação de burlar requisitos ou proteções; diferencia TPM, UEFI, CPU elegível, armazenamento, suporte regular do Windows 10 e programa ESU; protege dados e chaves de recuperação antes de mudanças de firmware. KB5074105 tem data/build e natureza de prévia opcional, com ressalva de implantação e revisão documental.
- Hardware: montagem segue manual específico, prevenção ESD, compatibilidade de soquete/memória, cabos modulares, POST e critérios de parada. Planejamento gamer sem configuração universal, benchmark, preço ou gargalo percentual fictício.
- Preventiva: elimina alegação quantitativa não fundamentada; distingue cuidados externos, ruídos, temperatura, bateria inchada, transporte, sinais de falha e serviço habilitado.
- Impressora: teste próprio, separação entre driver, papel, tinta, toner, fusor e limpeza permitida pelo fabricante; não prescreve desmontagem.
- Nobreak: retira manipulação de circuito energizado e procedimentos de calibração; somente inspeção externa, autoteste conforme modelo e encaminhamento.
- Overclock: retira tensão/temperatura/multiplicador universais e falsa segurança; prioriza funcionamento padrão, limites, garantia e reversão; sem desativar proteções.
- Fontes primárias consultadas: Microsoft Support, Dell Support e manual Dell, Intel, HP Support e manuais APC/Schneider Electric; URLs, títulos, data e afirmações sustentadas por artigo no JSON. Referências visíveis no conteúdo; sem copiar texto dos fabricantes.

## Handoff F4/F1

O arquivo `docs/seo/OTI-FILA-ZERO-F2-R6-20261205.json` contém por slug: owner proposto, decisão, contagem, fontes com evidência, caminhos de entrada candidatos, links de saída efetivos, mudanças, critérios e capa candidata com licença, atribuição, dimensões e origem herdada do acervo. As fotografias reaproveitadas são do catálogo já licenciado; não foram geradas novas imagens, e a atribuição está visível nos artigos com capa candidata. A F4 deve validar adequação visual/atribuição, registrar a capa específica no registro central (a capa de categoria do Windows ainda tem prioridade em slugs não aprovados) e materializar links de entrada nos hubs/pilares que controla. Os paths propostos de entrada e links efetivos de saída foram resolvidos contra o inventário de rotas/artigos. Relações editoriais entre candidatos estão no corpo, mas inclusão no Atlas e hubs centrais permanece decisão F4.

F4: selecionar as sete propostas que aprovarem ownership, fontes (incluindo allowlist quando aplicável), capa e ponte de entrada; manter noindex os demais. Se todas forem aprovadas, a nova contagem teórica é 119/189 estáticos aprovados e 70 noindex, sem alteração dos três programáticos. F1: incorporar o delta desta PR à candidata, coordenar a colisão de edição com o lote F4 que trabalha no mesmo arquivo de conteúdo (conservar exatamente os blocos por slug), rodar gates integrados antes de qualquer lançamento. Não repetir motor de triagem #659.

## Evidências locais

- 21/21 testes focais em `scripts/__tests__/fila-zero-r6-editorial.test.mjs`: parser TSX, colisões, lead, datas, FAQ, referências, links internos propostos/efetivos, ausência de WhatsApp direto, densidade de corpo, ativos e similaridade.
- `npm run check:promocao-index`: 115 indexáveis, zero promoção fora da política, zero dívida herdada.
- `npm run check:editorial-governance`: OK, 207 artigos únicos de todas as origens, 49 overrides aprovados, 115/115 owners aprovadas com corpo renderizável; HTML/sitemap pós-build pertencem ao gate integrador.
- Comparação por bloco contra SHA-base: 180 chaves manuais idênticas em cardinalidade e nome, somente 13 blocos alterados (além da remoção do import da antiga imagem KB que ficou sem uso); 189 estáticos após deduplicação. `git diff --check`: OK.
- Sem contato real, registro real, publicação, disparo de indexação ou alterações em main. Não foi executada homologação global/build pós-integração.
