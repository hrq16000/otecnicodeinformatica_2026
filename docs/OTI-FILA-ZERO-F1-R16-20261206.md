# OTI-FILA-ZERO-F1-R16 — correção focal LCP

Base da integração: PR #694, SHA `578595f31de8de9d448bd047160850e55a393079`.
[CI](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47616485980/job/145978726910), artefato Lighthouse completo 15974306921. Baseline histórica e limites permanecem intactos.

## Evidência dos 6 LHRs originais

| Rota/perfil | LCP simulado nas 3 repetições (ms, arredondado) | Mediana e teto | Elemento LCP |
|---|---|---|---|
| Home desktop | 1090, 831, 1427 | 1090 > 1035 | Foto inicial do hero |
| Água Verde mobile | 1379, 2567, 4158 | 2567 > 1662 | Parágrafo inicial do hero |

- Home: imagem 1280×720 / 61.406 bytes, prioridade alta e descoberta no HTML, área de 627×396 CSS px. No LHR mediano, TTFB observado 209 ms, descoberta +64 ms, transferência 33 ms, renderização +370 ms. A escolha do original em 1x é desnecessária; o gargalo não é lazy-load. Novo derivado da mesma foto licenciada: 960×540, 36.892 bytes (40% menor), 56% dos pixels, WebP Lanczos, PSNR 37,48 dB no tamanho representativo 704×396. Preload e picture compartilham srcset/sizes, mantêm original para DPR alto, fallback e todas as demais rendições. Não altera composição, créditos, URLs de página, triagem ou carrossel.
- Água Verde: LCP observado 198/203/200 ms, distinto do LCP simulado. A variação não comprova atraso de rede de imagem; os três relatórios identificam o mesmo parágrafo. No LHR mediano, o stub nativo chega a 154 ms, enquanto AguaVerde, BairroLocalLayout e dependências são requisitados em 316–331 ms, após o primeiro paint e durante hidratação; o JS compartilhado tem 1.080.473 bytes descompactados (271.992 transferidos), avaliação de scripts 592 ms e style/layout 370 ms acumulados. A dupla fronteira de carregamento gera waterfall evitável. Reconciliamos apenas essa rota para o padrão nativo já usado na Home, com página e sink JSON-LD na mesma fronteira, sem restaurar o lazy client tardio; a entrada de compatibilidade permanece para inventário.
- As medições observadas e simuladas não são confundidas, não se afirma causalidade exclusiva da variação do simulador. A correção remove as duas fontes de trabalho evitável demonstradas nos LHRs; exige nova medição real de CI para comprovar o resultado.

## Regressão e escopo

Reforço de teste desktop DPR 1 e 2: imagem selecionada, apenas a rendição correspondente solicitada, prioridade alta, paridade do preload/picture sem JS; teste de recuperação existente agora força o erro da rendição realmente selecionada. Água Verde preserva texto, H1, canonical e JSON-LD FAQ/Breadcrumb no SSR sem JS, hidratação e CLS ≤ 0,02. Não alterar a baseline, gates, snapshots ou limites. Sem deploy, Lovable, credenciais ou banco. O resultado definitivo depende dos gates no novo SHA.

### Compatibilidade com o teste funcional preexistente

Na execução 47619758988, job 145988604190, 88/90 casos focais passaram; os dois casos de Home a 1440px falharam unicamente na asserção de `href` fixo do preload. A fixture `mobileDevice` continua com DPR 2,625 no Chromium (inclusive após mudar o viewport), e as asserções imediatamente anteriores comprovaram seleção do original de 1280px e exatamente uma requisição. O teste passa a exigir o `href` de fallback de 960px, a lista exata das duas rendições, paridade de `srcset`/`sizes` com o `picture`, prioridade alta e a rendição esperada para o DPR da fixture. Nenhum limite, retry, snapshot ou validação funcional foi reduzido. A matriz focal da Home nessa execução comprovou 63/63 (21 Chromium, 21 Firefox, 21 WebKit; zero skipped, flaky ou unexpected; artefato 15974894037).

### Resultado medido e bloqueio adicional da execução 47619758988

Resumo oficial 15975866921 (78 LHRs) e relatórios 15975243411: Home desktop 805/732/1467 ms, mediana **805 ≤ 1035**, com `hero-960.webp` (36.892 bytes) como única rendição nos três LHRs; Água Verde mobile 1530/1381/1530 ms, mediana **1530 ≤ 1662**, CLS 0 nos seis relatórios das duas rotas. Os demais gates de budget absoluto também passaram. A regressão histórica falhou exclusivamente em `/servicos/redes-e-wifi` desktop, CLS máximo 0,07626190321946852 > 0,02 (demais duas amostras 0).

- LHR `localhost-servicos_redes_e_wifi-2026_12_06_06_58_43.report.json`: fonte atribuída a `main#conteudo-principal > section.commercial-hero > div.container`, retângulo final 1280 × 1265, top 137. A primeira captura (375 ms) tem H1 e fundo parcial, terminando dentro da viewport; a segunda (750 ms) tem descrição, composer e fundo expandido. Documento 235.060 bytes (transferidos 37.449) concluído em 32 ms, fontes concluídas antes do primeiro paint observado (220 ms); portanto a evidência não aponta a uma imagem sem dimensões nem a font swap. É compatível com pintura durante parsing da árvore parcial. Reservamos a primeira tela no hero desktop da rota, sem alterar altura final determinada pelo conteúdo (cap de 1024 px abaixo dos 1265 px observados), conteúdo, composer, mobile ou outras rotas. Novo E2E interrompe localmente o parser após o H1, valida que o fundo cobre a viewport, libera o HTML original, conserva a posição do título, hidratação/composer e exige CLS ≤ 0,02. A origem exata do deslocamento interno do navegador não é demonstrável sem o trace bruto (não produzido nessa execução); a nova validação focal reproduz a condição observada. Novo SHA exige nova CI integral.

### Complemento focal: manutenção preventiva mobile

HEAD de origem: `c1d455fd3d4ce2c8ccf7e31f0a2820d4cbf1eb1f`. [CI 47621958674 / job 145995316103](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47621958674/job/145995316103), artefato bruto 15976896529. Os três LHRs mobile registram LCP simulado de 1378/3820/4458 ms (mediana 3820 > orçamento absoluto 3500); CLS 0 nos três. Nos dois LHRs lentos o candidato é o H1 textual, com paint observado de 347/346 ms, TTFB de 18/18 ms e atraso de renderização de 329/328 ms. A avaliação de JS (696/675 ms) e style/layout (758/794 ms) no modelo de trabalho da thread principal são substanciais. O documento tem aproximadamente 207 KB descompactados, e os bundles compartilhados também competem pelo processamento. Isso não constitui prova de causalidade única do LCP simulado.

O código confirmou trabalho evitável pós-mount: a sessão usada exclusivamente pela variação da barra fixa provocava nova renderização no componente raiz que produz o hero e todos os blocos de serviço. O estado foi localizado na barra, preservando copy de controle SSR, seleção determinística da sessão, mensagem, destino, tracking e CTA empresarial. Na preventiva mobile somente, as seções após o processo passam a usar `content-visibility: auto` com reserva de tamanho intrínseco e tamanho real lembrado; hero e seções iniciais permanecem eager, e seções ancoradas/focadas permanecem visíveis. Nada é removido do HTML e as rotas restantes continuam com sua geometria anterior.

Teste focal acrescentado à suíte visual: conteúdo completo sem JavaScript, mesmos H1, FAQ e mensagem após hidratação, variação de sessão conhecida, CLS ≤ 0,02, âncora e rolagem dos blocos técnicos, CTA fixo. Baselines, limite absoluto, gates e critérios de performance permanecem intactos. A nova CI é necessária para confirmar o resultado medido.
