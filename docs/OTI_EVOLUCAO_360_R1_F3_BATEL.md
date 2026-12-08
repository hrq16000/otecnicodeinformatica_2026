# Evolução 360 comercial — R1/F3: Batel

Base: `9df563132b1130b4521981d9db17bdbcab8d0a66` (main).
Escopo: uma fotografia editorial em `/bairros/batel`, sem alterações de campanha,
LPs congeladas, conteúdo comercial, funil, regras de atendimento ou budgets.

## Diagnóstico não concorrente da #713

Job Lighthouse 147213831738, artefato 16136667957, candidato
`76053e14a3492ae51dd9b05edb526759be1fdad1`.
FCP mobile simulado de /problemas/tela-azul: 1222/2766/1223 ms (limite 2200).
FCP observado: 188/183/153 ms; TBT: 5/1/1 ms; TTFB: 16/12/11 ms;
CLS zero nas três amostras. Mesmo elemento textual, mesmos scripts e CSS.
FCP desktop: 304/301/303 ms. A discrepância isolada da simulação não comprova
regressão de código. [Encaminhamento F1 na #713](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/713#issuecomment-7506840264).
Nenhuma mudança ou rerun na integradora.

## Inventário de fotografias — escopo verificado

| Superfície | Evidência | Estado |
| --- | --- | --- |
| /bairros/batel | LHR desktop/mobile: bancada-tecnica-mobile.webp; inspeção visual do arquivo (gabinete aberto antigo, cabos e iluminação azul). Copy prioriza notebook, home office e bancada. | Piloto prioritário; novo acervo moderno. |
| /bairros/agua-verde | Mesmo arquivo presente nos LHRs. | Pendente de curadoria individual, não alterado. |
| Bairros com fallback licenciado | galeriaBairro.ts: bancada técnica, estação de trabalho antiga e fotografia infra-empresa (armário com monitor e equipamentos, não racks alinhados). A estação antiga e a sala incompatível foram inspecionadas no acervo. | Pendência por serviço e rota; não presumir que todas as imagens sejam exibidas em todas as páginas. |
| /diagnostico360 | Código usa bancada-tecnica.jpg/webp. | Ferramenta educativa; fora da entrega. |
| Home, /oferta-suporte-curitiba, /empresas | Fotos atuais no LHR; acervo moderno curado e mudanças anteriores R12. | Preservar. |
| /servicos | Catálogo usa fotos revisadas na R12. | Preservar seleção existente. |
| /como-funciona, /coleta-e-entrega, /equipamentos-atendidos e serviço individual | Referências remotas em images.ts e servicoImagens.ts; relevância visual e licença devem ser confirmadas por ativo. | Não classificar automaticamente como inadequadas; não alterar neste piloto. |
| Rede-cabeamento.jpg | Acervo histórico: cabeamento improvisado; vínculo com páginas em uso não confirmado. | Não substituir sem confirmar consumidor ativo. |
| Roteador Wi-Fi e macro da placa | Inspeção visual: motivo técnico pertinente. | Manter. |
| LPs congeladas | Ativos históricos próprios da versão congelada. | Intocadas. |

## Comparação dos ativos reais (não é captura de página)

| Antes | Depois |
| --- | --- |
| ![Gabinete antigo](../public/fotos/bancada-tecnica-mobile.webp) | ![Diagnóstico atual em notebook](../public/fotos/home-2026/diagnostico.webp) |

A fotografia moderna reutiliza o ativo local já auditado da Home/R12 (não IA).
Origem: [IT services EU / Pexels](https://www.pexels.com/photo/hand-with-screwdriver-fixing-motherboard-7639373/).
[Licença Pexels](https://www.pexels.com/license/); registro versionado em
`src/components/home/homePhotography.ts` e `docs/FILA_ZERO_F3_R12.md`.
Crédito e link visíveis; a imagem permanece ilustrativa, não é registro próprio
de atendimento. Se uma galeria real autorizada for adicionada no futuro,
ela continua tendo precedência sobre a fotografia ilustrativa.

## Medidas dos arquivos (bytes reais, não métricas Lighthouse simuladas)

| Variante | Dimensão | Bytes | Redução vs WebP anterior (40.658 B) |
| --- | ---: | ---: | ---: |
| JPEG anterior (fallback) | 1024×735 | 275154 | — |
| WebP anterior | 768×551 | 40658 | — |
| AVIF novo | 480×270 | 13611 | 66,5% |
| WebP novo | 480×270 | 24256 | 40,3% |
| AVIF novo | 768×432 | 25465 | 37,4% |
| WebP reutilizado | 768×432 | 34418 | 15,3% |

AVIF quality 55 e WebP quality 81, variantes locais produzidas por reencodificação
da foto autorizada (Pillow/Lanczos), sem upscaling, sem manipulação generativa.
Não alterar o quadro 16:10; dimensões intrínsecas verdadeiras 768×432;
`picture` reserva o quadro independentemente do download; lazy, async e
fetchpriority low por ser foto posterior ao hero. Crédito, schema ImageObject e
alt correspondem ao mesmo ativo.

## Validação e evidências

- Build main e candidato: aprovados localmente.
- `check:bairros-galeria`: aprovado (manifesto vazio, fail-closed).
- `check:image-variants`: aprovado (218 arquivos inspecionados).
- SSR compilado, HTTP 200: comparados HTML antes/depois via harness Node do
  handler compilado e arquivos locais (não é teste no backend externo).
  H1, title, description, canonical e quatro CTAs de atendimento iguais.
  ImageObject atualizado com URL, dimensões e crédito corretos; Água Verde
  segue com o fallback histórico. Nenhum gate/baseline alterado.
- O Chromium local não iniciou: socket() retornou EPERM. A prova de navegador
  fica no workflow dedicado **OTI360 Batel — visual evidence**, com dois builds
  reais do mesmo ambiente: antes no SHA base acima, depois no SHA candidato.
  Captura do hero e seção fotográfica em 390/768/1440, métricas de transferência,
  FCP, TTFB, CLS por sessão, largura e altura renderizadas e fonte escolhida.
  Capturas e JSON em `oti360-batel-before-after-<SHA>` nos artefatos do Actions.
  Teste focal verifica quadro SSR sem JavaScript, AVIF atrasado e geometria
  antes/depois, preservando limite de CLS de 0,02 no relatório de navegador.
- Capturas e Web Vitals pós-patch requerem aprovação efetiva do runner; não
  declarar homologação antecipada nem inferir CLS do tamanho de arquivo.
