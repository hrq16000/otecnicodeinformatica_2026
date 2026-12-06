# OTI-FILA-ZERO-F1-R15 — candidata única (06/12/2026)

Base main `20a5f9d3a315eb7e3a93744aa3726688b4882091` (#687). Nenhum merge independente; este checkpoint não afirma aprovação ou publicação. Inventário inicial da rodada: 214 branches remotas, sete PRs, sete issues abertas. As frentes R14 removeram refs apenas mediante suas respectivas evidências; nenhuma nova exclusão por esta candidata.

| PR | HEAD incorporado | Delta |
|---|---|---|
| #688 | `4a882b8236dac9f623dd60d748c071efac322c9e` | 18 caminhos |
| #689 | `d289a4f47875bd53674473bd63ef73cafd4dceda` | 8 caminhos |
| #690 | `777cc936bc85be15b8edad56ee629bcee5238a7c` | 3 caminhos |
| #691 | `5f13741013e52032f1d3dc698513cbd097a22d70` | 2 caminhos |
| #692 | `b3d1307d280a447060b3446cc88909e3186c3c78` | 5 caminhos |
| #693 | `5b68a3094a5d26caa1b23a3bfb3bb4686f4499e9` | 15 caminhos |
| #533 | `9f7759095e6801ffa45024e58bb14fff9d5f309c` | 2 caminhos |

Todos os blobs dos caminhos alterados foram obtidos dos HEADs exatos; a única sobreposição é STATUS_EXECUCAO.md, anexada em ordem #689, #692 e #693, preservando integralmente a base. Os pais adicionais registram a ancestralidade de cada origem, sem transplantar árvores antigas. #533 reconciliada na main e com gate focal bloqueante 390/768/1440 em três engines; não restaurar o RPC ou o funil antigo. #692 restaura baseline histórica de #577, sem elevar limites.

## CLS da #689
A primeira falha em 47613100265 registrou um DIV sem classe/id com largura visual 397, x=0 e fim y=900: 65→313 de altura (/empresas), 199→313 (/blog, 768px). A repetição focal do job anterior passou, mas não demonstra eliminação da corrida. A evidência SSR e trace é compatível com expansão do diálogo fixo de consentimento (340px + sombra); a correção no HEAD acima impede só a pintura de shell incompleto durante SSR, preservando controles e decisão LGPD. Novo teste reproduz entrega tardia do conteúdo em três viewports, mantendo CLS máximo 0,02 e todos os testes e snapshots anteriores. Atribuição estrutural ampliada, sem conteúdo do usuário.

## Gates e HOLD
A candidata só pode ser integrada após aprovação do próprio SHA e conferência dos resultados dos HEADs de origem, sem reduzir orçamentos. Antes de fechamento, confirmar efetiva integração dos deltas, proteção e referências de workflows/PRs/execuções. Issues #518, #32, #399, #409, #421 contêm critérios externos ainda não comprovados; #527 depende da homologação da triagem e preview histórico; #483 depende de Lovable e fica fora do escopo. Não fechar automaticamente. Status posterior será registrado na conversa da candidata, sem novo commit que invalide a CI. Sem banco, credenciais, Lovable ou publicação externa.

### Atualização da homologação #533

A primeira rodada, 18/63, acusou uma única chamada bloqueada de `suggestHomeLocality`, não a RPC de diagnóstico. O novo HEAD resolve o endpoint exato pelo manifesto SSR, distingue apenas POST same-origin sem corpo nem query, mantém todas as RPCs bloqueadas e exige zero RPCs inesperadas, PII e WhatsApp real. Permanece necessária a aprovação integral do novo SHA nas três engines; nenhum resultado transferido.
