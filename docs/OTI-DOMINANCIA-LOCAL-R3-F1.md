# OTI-DOMINANCIA-LOCAL-R3-F1 — conciliação incremental (2026-12-08)

Main observada: `9df563132b1130b4521981d9db17bdbcab8d0a66`. O mandato #409 permanece aberto. A homologação desta revisão depende dos workflows oficiais; não representa merge, publicação ou resultado comercial.

## Correções desta revisão (#720)
- F5, handoff #723 comentário 7524687497: exclusivamente exclusão de CSS cinematográfico não usado em Água Verde (blob `f534c6e8f97eec13cb0482f38a84f4827c0921a5`). Mediana local A/B 1803,9 → 1653,7 ms; budget 1662 ms preservado, baseline 1228 ms preservada. Teste E2E verifica CSS ausente antes/depois da hidratação e retorno na Home, mantendo asserções existentes.
- Paridade SSR das três entradas locais prioritárias: CTA neutro /funil-indisponivel, contexto, intenção, superfície e triagem/revisão antes de WhatsApp. Não altera identidade Instagram/Facebook, nem outras rotas. Teste focal 2/2 em harness Node com módulos reais; 205 rotas comparadas, 202 HTML idênticos, 205 JSON-LD idênticos. Não equivale ao CI completo.
- Conciliação de três vias estática com #713 (76053e14): blob `7d779f25d2d41e707d9bd8d29fe70ecf03c3a448`; raiz com campanha nacional `af1c04c20756af58d63460de4df1bed0f3a6e7df`. Handoff ao proprietário; não atualiza a branch nacional.

## Conciliação #721 × #724
Revalidação dos HEADs invalida a candidata anterior 2a6a684c. Nova candidata Git destacada `b3a75036e0e96062152998306b3a7aa790eb10e1`, árvore `2cece15d8042927c835524edd51e5c5f02603a40`, pais `153b638a7e86b9a64aa17cbfa336a2efe9ac804d e 38f245b56a6c47532ede4a9b59a1e52c80ad60e6`: 78 caminhos verificados; merge de três vias sem conflito nos três arquivos compartilhados, os blobs F3 atuais já preservam os 11 interlinks F2. Sem refs movidas, sem homologação. A documentação R2 foi reaproveitada com checkpoint R3, não a candidata antiga.

| PR | HEAD observado | Gates anteriores | Bloqueio primário / responsável |
|---|---|---|---|
| #720 | ed947da9 | 5/7 | Água Verde LCP; delta F5 nesta revisão / F1 |
| #721 | 38f245b5 | 5/7 | CLS preventiva 0,025 > 0,02; 68 curadas sem links contextuais em deploy:check / F2, F5 |
| #722 | fcecb20c | 5/6 | CLS Água Verde 0,075655989 > 0,02 e fonts.ready/SSR preventiva / F4, F5 |
| #723 | d47c3201 | 4/6 | Home LCP 1211 > 1035 ms / F5 |
| #724 | 153b638a | 5/6 | Radar 768px CLS 0,030668581 > 0; modalidade/revisão e SSR focal / F3, dono nacional |

Score dependente de artefato ausente não constitui outra regressão. #718 6/6 e #719 8/8 (Draft) podem ser avaliadas independentemente pelos responsáveis comerciais/fotográficos, sem mover suas refs por F1. Radar: relatório F4 docs/OTI-DOMINANCIA-LOCAL-R2-F4-20261208.md em #722, artefato 16145827544, reproduz deslocamento vertical sob fonte tardia, ajuste parcial não aprovado. 
Nenhuma redução de gates, baseline, LP congelada, banco ou publicação externa. Integração incremental somente com CI integral no SHA correto e verificação pós-merge. 
