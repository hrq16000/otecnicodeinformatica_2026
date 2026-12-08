# OTI-DOMINANCIA-LOCAL-R2-F4 — autoridade, prova e estabilidade

Mandato #409 · PR #722 · base `9df563132b1130b4521981d9db17bdbcab8d0a66` · candidato de referência `781f330955748b377e32ff3a0f7388ae34f4c2b0`. A frente F4 não altera componentes de campanha, CSS compartilhado, política comercial, LPs congeladas ou a Home. #713 e F5 permanecem sob seus proprietários.

## 1. Evidência oficial: campanha Curitiba, não o protocolo editorial

- [CI 48009233639, job 147288357447](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233639/job/147288357447): 52 testes aprovados, 1 flaky (falha na primeira tentativa e retry aprovado, corretamente bloqueado por fail-on-flaky). `e2e/visual-reduced-motion.spec.ts:486`, assert na linha 502: CLS **0.04327874948269343** aos **175.30000000001746 ms**, fonte estrutural DIV `oti-campaign-radar` com retângulos arredondados/clipped iguais `[207,137,561,231]`. O retângulo igual não prova ausência de deslocamento no elemento não recortado.
- [Artefato visual-reduced-motion 16145827544](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/48009233639/artifacts/16145827544), SHA-256 `b42336082bce4118219b9b8d202be798997e0769dbc054d3b9d27b0e954660f9`, baixado e conferido: arquivo `test-failed-1.png`, `error-context.md` da falha (captura após scroll para a foto) e `retry1/trace.zip` da tentativa que passou. **Não existe trace da primeira tentativa no ZIP**. Capturas do retry mostram o hero antes do scroll; não representam o instante da falha. A foto decodifica normalmente.
- No trace do retry, CSS cinematográfico e fontes Figtree/Outfit são carregados com HTTP 200; as folhas CSS chegam no head. A foto `hero-640.webp` foi liberada após a barreira, decodificada em 640×360. A execução confirmou frame 518×291,375 em y=2546,796875 sem movimento antes/depois da decodificação. As fontes são self-hosted, `font-display: swap`, preloads no head; CSS de tokens/acessibilidade foi observado posteriormente no retry. Não sabemos o timing exato desses recursos na primeira tentativa.
- Comparação Git real: os blobs de `src/pages/OfertaSuporteCuritiba.tsx` (`edfb26bc…`), `src/components/cinematic/cinematic.css` (`12e2e32f…`) e `src/styles.css` (`3d237d01…`) são idênticos na base, no HEAD #722 e no HEAD #713 `76053e14…`. O root SSR (`29ac91c4…`) e a spec visual (`d411166e…`) são também idênticos entre base e #722. O root e a spec têm outros deltas na #713; não se atribui a introdução da falha à #713 apenas por compartilhar a campanha. Nenhum dos 17 arquivos da R1 altera diretamente essas superfícies, imagens, fontes ou lockfile. Mudanças indiretas de build/ordem de chunks não são excluídas por identidade de fonte.

## 2. Reprodução A/B sem alteração de gate

Checkouts independentes de cada SHA; Vite SSR dev, Node 24.22.3, Playwright 1.56.1, Chromium headless-shell 141, 768×844, reduced-motion, mesmos assets, mesmos argumentos Chromium e mesma porta local 8084, 1 worker, 0 retries, 3 execuções por SHA. Sem acesso a backend externo: resolução do navegador restrita a localhost/127.0.0.1. Teste oficial sem modificar assertions/barreira da foto:

```sh
SSR_PORT=8084 node scripts/with-ssr-server.mjs env E2E_MANAGED_SERVER=1 E2E_BASE_URL=http://127.0.0.1:8084 node node_modules/@playwright/test/cli.js test --config=.r2-pw.config.ts e2e/visual-reduced-motion.spec.ts --project=chromium --grep 'R12: campaign photo loads without layout shift at 768px' --workers=1 --repeat-each=3 --retries=0
```

`.r2-pw.config.ts` é configuração local não versionada estendendo a original com mesmo device Desktop Chrome, `webServer: undefined`, `workers: 1`, `retries: 0`, `launchOptions.executablePath` do headless shell local e argumento `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1`. Nenhuma tolerância ou algoritmo do teste foi alterado. Local dev SSR não é o preview compilado em Wrangler da CI; os números não substituem a CI.

| Amostra normal | CLS 1 | CLS 2 | CLS 3 | Foto/frame estável |
| --- | ---: | ---: | ---: | --- |
| base 9df5631 | 0 | 0 | 0 | 3/3 |
| #722 781f3309 | 0 | 0 | 0 | 3/3 |
| delta editorial R2 | 0 | 0 | 0 | 3/3 |

As duas primeiras tentativas de infraestrutura (wrapper Chromium sem binário; Chrome com socket bloqueado) não mediram a página e não são amostras. O headless shell oficial do Playwright funcionou.

### Estresse causal separado (não é benchmark oficial)

Retardar somente os dois pedidos de fontes locais em 450 ms, sem atraso de imagem, e registrar a sequência de frames com `getBoundingClientRect()` e CSS computado do hero, radar, H1 e picture. Registrar `document.fonts.status`, `document.fonts.check("500 16px Figtree")`, `document.fonts.check("700 48px Outfit")`, `data-hydrated` e entradas `layout-shift` sem `hadRecentInput`. Navegar para a URL do teste, viewport 768×844, reduced-motion. Exatamente o mesmo estresse em cada SHA; 3 repetições.

```ts
// Em uma spec de diagnóstico local independente, sem tocar o gate:
await page.route("**/fonts/*.woff2", async (r) => {
  await new Promise((ok) => setTimeout(ok, 450));
  await r.continue();
});
// addInitScript: PerformanceObserver layout-shift buffered + requestAnimationFrame
// registra as medidas somente quando mudam, sem texto/dados de cliente.
await page.goto("/oferta-suporte-curitiba?campanha=notebook&utm_source=qa&utm_medium=ci&utm_campaign=campaign_ssr_geometry", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1400);
```

| Estresse de fonte | CLS 1 | CLS 2 | CLS 3 | Radar identificado |
| --- | ---: | ---: | ---: | --- |
| base | 0.019742385 | 0.019742385 | 0.022589760 | 3/3 |
| #722 original | 0.022589760 | 0.019742385 | 0.022589760 | 3/3 |
| #722 original, ancoragem experimental isolada | 0.016752047 | 0.016752047 | 0.012813640 | 0/3 |

Em todas as 6 amostras sem ancoragem experimental, na transição de carregamento das fontes (incluindo Figtree), a altura do hero passa de **2839.421875 → 2810.171875 px** (−29.25). O radar, `position:absolute; top:-15%; width:min(85vw,45rem); aspect-ratio:1`, depende da altura do hero: y **−288.90625 → −284.515625 px** (+4.390625), CSS top **−425.906 → −421.516 px**, antes da hidratação; o H1 continua com altura 160.625 e line-height 50.88 px. O frame da foto muda y=2576.046875 →2546.796875 com a altura dos conteúdos anteriores, não por decodificação ou mudança intrínseca de dimensão. O radar não usa animação ativa nessa regra e a transição ocorre sob reduced-motion. Há outras fontes no layout shift (badge, formulário e opções da triagem); portanto estabilizar radar não garante CLS zero.

**Conclusão de causalidade:** demonstrada vulnerabilidade compartilhada e anterior à #722, sensível à troca de fonte/altura responsiva; o cenário de estresse reproduz a fonte apontada no log nas duas referências. Não é reconstrução exata do evento de 0.0432787 (trace inicial ausente). A F4 não tem evidência de regressão causada pelo seu delta. Não relaxar o gate; encaminhar ao proprietário da campanha/F1.

### Delta mínimo experimental para proprietário da campanha

Somente em cópia descartável do HEAD original (não no GitHub) foi adicionada esta regra:

```css
@media (min-width: 640px) and (max-width: 1023px) {
  .oti-campaign-radar { top: -26.375rem; }
}
```

Em 768px, y ficou −285 → −285, radar deixou de ser fonte 3/3 no mesmo estresse; CLS residual acima de zero. É **prova de isolamento de uma contribuição**, não correção pronta e não commit. O proprietário deve decidir ancoragem decorativa compatível com os demais breakpoints, enfrentar a mudança de altura das caixas de triagem na troca Figtree (métricas da fonte fallback/wrapping, geometria SSR/CSR e line-height), reproduzir com preview compilado e repetir 390/768/1440 sem alterar tolerância zero, reduced-motion, imagens/licenças ou LP congelada. Artefato oficial e reprodução acima disponíveis ao integrador; #713 não foi modificada. LCP desktop Home é F5.

## 3. Valor comercial da autoridade (sem prova fabricada)

Cada protocolo agora contém checklist objetivo para cotação, critério explícito de autorizar/rejeitar/reavaliar e evidência de conclusão que o cliente pode conferir. Nenhuma tarifa, promessa de recuperação, disponibilidade automática, avaliação ou contador introduzida.

| Protocolo | Objeção e decisão | Informações mínimas de cotação | Evidência verificável |
| --- | --- | --- | --- |
| Hardware/desempenho | Formatar ou comprar peça não é decisão automática; distinguir gargalo, incompatibilidade, risco e custo. Bancada/coleta quando teste físico ou desmontagem exigir. | Modelo, tarefa/erro, histórico, peças, preservação de dados e interrupção tolerada. | Tarefa de referência, condições de teste, peça reconhecida e resultado/limitação registrada. |
| Rede/Wi-Fi | Não aprovar mesh/repetidor por velocidade isolada; distinguir provedor de enlace local, confirmar materiais, percurso, configuração de retorno. | Dispositivos/cômodos/horários, plano, equipamentos, obstáculos/janela; sem enviar senhas. | Meio, local, horário e destino; comparar sintoma, perda e latência, limites. |
| Backup/recuperação | Separar avaliação, tentativa e restauração. Não gravar no original; encaminhamento se mídia exigir técnica fora do escopo. | Tipo/estado da mídia, tentativas, última cópia, classes prioritárias, criptografia e autorização; sem arquivos/chaves. | Amostra utilizável em outro suporte, versões, ilegíveis/perdas; restauração testada, não lista de nomes. |

Preservados os 16 destinos em HTML SSR e as três âncoras. Reciprocidade comprovada dentro do main: computador lento → manutenção notebook; Wi-Fi instável → redes/Wi-Fi; solução backup → recuperação de dados; cada serviço → cenários educativos → as três âncoras de autoridade. Hub → problemas, serviços e cenários. Não há necessidade de novas páginas nem de editar o catálogo #717. O modelo de casos/EEAT permanece fail-closed (12 categorias, zero casos aprovados); fotografias e casos reais somente com proveniência e autorização, nos termos R1. Garantia segue `GARANTIA.servicoLabel`, fonte canônica inalterada.

## 4. Validação e fronteiras

- 7/7 Vitest focais, 2/2 ReviewsGrid; 3/3 SSR dev, incluindo canonical/robots, as três novas seções em cada protocolo, reciprocidade e os 16 HTTP 200. Sem schema de review inventada.
- `check:technical-cases`, `check:trust-claims`, `check:afirmacoes` (246 ocorrências), `check:internal-links` (nenhum link quebrado), `check:interlinks-quality` (75 links, 0 avisos) aprovados localmente; lint focal e diff check. CI compilada do novo HEAD deve ser lida no GitHub. Não executar testes de backend nem afirmar homologação global sem resultado oficial.
- Somente dados e componente dos protocolos, testes focais e este documento são alterados. Não há alteração de campanha, Home, catálogo, política, LPs, workflows, registros de casos ou fotos. #409 segue aberto para aceite F1, campanha e F5.
