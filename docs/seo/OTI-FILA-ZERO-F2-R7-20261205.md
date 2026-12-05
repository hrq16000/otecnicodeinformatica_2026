# OTI FILA ZERO R7 F2 — Windows, hardware e manutenção

Código: OTI-FILA-ZERO-F2-R7-20261205 · data: 2026-12-05.

Base fixa da candidata #658: `51fe201645ee2bf2c84ab101372ae2d8217c94f1`, com #663 incorporada. Branch: `fix/fila-zero-r7-editorial-windows-hardware`. PR draft #664. Primeira entrega imediata à F4: `3114145999bda5fc24bc9406e7997d529a065e12`.

## Resultado e decisão

- 7 candidatos R6: requisitos editoriais complementados, referências e créditos visíveis, fontes primárias, ativos reais e links de entrada. Nenhum reaproveitamento fictício ou teste físico alegado.
- 6 artigos R6 antes retidos: todos receberam recuperação material adicional. Cinco são propostos à decisão F4; nobreak é condicionado à classificação das fontes oficiais e adequação da capa.
- 1 artigo adicional no inventário residual: diagnóstico técnico, com método, limites e validação de evidências. Removida a promessa comercial não sustentada; a página canônica continua sendo fonte comercial.
- 14 slugs existentes trabalhados, 13 propostas de promoção e 1 condicionado. Zero slugs novos, zero promoções automáticas, zero alterações em preços, funil, snapshots, workflow ou registros compartilhados.
- Inventário da base: 189 estáticos, 116 estáticos aprovados, 73 noindex, mais 3 programáticos aprovados (119 indexáveis). Se as 13 propostas forem aprovadas pela F4: 129/189 estáticos, 60 noindex e 132 indexáveis incluindo programáticos. Se o condicionado também for aprovado: 130/189, 59 noindex e 133 indexáveis. São projeções, não estado da produção.

## Sete candidatos R6 — entrega prioritária

| Slug                                   | Escopo e requisito residual resolvido                                           |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| como-instalar-windows-11-pc-antigo     | Compatibilidade suportada, capa real, link de migração; sem bypass              |
| dicas-manter-notebook-funcionando-bem  | Bateria/transporte/ventilação; fonte Dell equivalente e crédito                 |
| manutencao-preventiva-computador-guia  | Ficha individual de inspeção e registro de mudanças; diferenciado do guia geral |
| como-montar-pc-do-zero-guia-completo   | Montagem física e POST; fontes e crédito; vínculo com planejamento              |
| como-montar-pc-gamer-2026              | Planejamento por carga de trabalho/compatibilidade; sem configuração presumida  |
| como-fazer-manutencao-impressora       | Qualidade, alimentação de papel e cuidados autorizados; crédito HP/foto         |
| como-fazer-overclock-cpu-com-seguranca | Compatibilidade, medição, limites e garantia; sem tensão universal              |

[Handoff prioritário](OTI-FILA-ZERO-F2-R7-PRIORIDADE.json): fontes, owner exclusivo, limite de intenção, consultas-alvo, capa (hash SHA-256, dimensões e licença), manifesto técnico proposto, autoria institucional, aprovação sem data fictícia, onda, Atlas, hub e pontes. Entradas efetivas no corpo de artigos existentes; mapa de pontes comerciais ainda sujeito à F4.

## Seis retenções e uma recuperação adicional

| Slug                                              | Resolução material                                                                                                 | Proposta     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------ |
| como-deixar-computador-mais-rapido                | Protocolo comparável antes/depois, uma alteração por vez, repetição/rollback                                       | F4           |
| quando-trocar-computador-ou-reparar               | Ciclo de vida, suporte, continuidade, custo total sem valores paralelos, aceitação                                 | F4           |
| como-fazer-manutencao-nobreak                     | Carga VA/W, inventário, autoteste conforme modelo, sinais de parada e limites elétricos                            | Condicionado |
| como-imprimir-pdf-windows                         | Páginas, impressão virtual vs exportação acessível, escala e validação de saída                                    | F4           |
| como-trocar-papel-de-parede-tela-bloqueio-windows | Monitores, enquadramento, tela de bloqueio, políticas gerenciadas, sem bypass                                      | F4           |
| windows-11-atualizacao-kb5074105-novidades        | Registro histórico da prévia, builds, correções documentadas e investigação; não instalar pacote antigo como regra | F4           |
| diagnostico-tecnico-por-que-e-pago                | Separação de indício/hipótese/evidência, escopo autorizado e validação; sem promessa de preço                      | F4           |

[Handoff residual](OTI-FILA-ZERO-F2-R7-RESIDUAL.json): 7 registros completos, 22 fontes com afirmações sustentadas, procedência/licença e hash da capa, links de entrada existentes nos artigos renderizáveis. Fontes primárias incluem Microsoft Support (desempenho, início automático, espaço, ciclo de vida, impressão, personalização, KB), Intel (compatibilidade), Dell (pré-boot e categorias de falhas) e APC/Schneider Electric (autoteste e segurança).

## Pendências reais e limites

- F4: registrar as capas e créditos no registro canônico (inclusive precedência sobre capa padrão), referências e revisão, materializar ponte no hub/pilar, owner e paridade. As fotos de PDF/personalização ilustram uso de notebook, não capturas das configurações. As fotos são do acervo real, com licença e autoria verificadas; não há download de ativo novo.
- Nobreak: os hosts oficiais `www.se.com`, `iportal.se.com` e `download.se.com` não estão na allowlist canônica. A capa disponível ilustra cargas, não UPS. A foto dedicada _UPS - uninterruptible power supply.JPG_, Work With Sounds, CC BY-SA 4.0, tem origem/licença verificadas, mas o download não foi obtido; F4 pode adquirir e registrar ou aceitar a capa ilustrativa explicitamente identificada. Não aprovar por presunção.
- KB5074105: o conteúdo é arquivo histórico de intenção específica, não notícia vigente nem recomendação. Não foi demonstrada demanda em Search Console. F4 decide se exige evidência adicional de demanda.
- O validador técnico legado já rejeita hosts aceitos pela lista canônica (Dell, Intel, HP e outros) na base #658; falha não foi ocultada nem alterada. F4/F1 devem reconciliar classificações preservando o gate. Não confundir isso com a nova classificação de Schneider.
- Segurança/controle parental (`como-criar-conta-usuario-windows-criancas`) permanece com F4; Linux, rede, backup, recuperação avançada e segurança ficam com F4; produtividade, IA, móveis ficam com F5.
- Handoff F1: integrar por blocos de slug com as demais frentes se houver alteração concorrente no arquivo monolítico. Não fazer merge na main; gates pós-build e release pertencem à candidata integradora.

## Evidências desta rodada

- Vitest focal R6 + R7: **37/37 aprovados**, 2 arquivos. Preserva todos os 21 testes R6; 16 testes R7 cobrem 14 artigos, links efetivos, fontes/hosts, hash/licença, densidade (≥ 700 palavras próprias), owner e similaridade de tokens (≤ 0,60). Similaridade lexical não prova intenção de busca; revisão F4 usa os limites explícitos.
- `check:promocao-index`: OK, 119 indexáveis, nenhuma promoção indevida.
- `check:editorial-governance`: OK, 207 artigos únicos e 119 aprovados em paridade; verificações pós-build adiadas como previsto.
- `check:brand-isolation`: OK, 2369 arquivos.
- `git diff --check`: OK.
- `check:editorial-technical-review`: falha pré-existente na classificação legada; nenhuma alteração no validador/manifesto compartilhados.
- Sem build integral por artigo, testes físicos, solicitação de indexação ou publicação. A homologação integrada segue com F1/F4.

**Continuidade: OTI-FILA-ZERO-F2-R7-20261205 — PR #664 draft.**
