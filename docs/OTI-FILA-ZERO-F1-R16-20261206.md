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
