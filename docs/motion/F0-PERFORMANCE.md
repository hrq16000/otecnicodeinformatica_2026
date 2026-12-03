# F0 — recuperação de performance (02/12/2026, BRT)

Operação: `OTI-MOTION-F0-PERFORMANCE-RECOVERY-20261202`.
Branch: `fix/motion-f0-performance-recovery`.
Base: `f0a1225780df0a121f50f69a1bfc5013d087b4d6` (main). Referências: [issue #567](https://github.com/hrq16000/otecnicodeinformatica_2026/issues/567), [inventário PR #568](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/568) e seu `docs/MOTION_INVENTARIO.md`. **NO-GO para F0/F6 até validação do candidato. Não publicar isoladamente.**

## Diagnóstico e intervenções

- A imagem de Curitiba já é eager, tem `fetchPriority="high"` e aparece no HTML SSR. O Lighthouse anterior indica que o gargalo não se resume à descoberta da imagem; o JS de entrada compartilhado tem aproximadamente 1,2 MB descomprimido e ~311 KB transferidos na amostra. A Home era importada estaticamente por `legacyRouteElements.tsx`, tornando a cadeia da Home disponível em rotas que não precisam dela.
- A rota Home passa a declarar o seu próprio componente no TanStack Router, permitindo o code splitting da rota. O mapa legado usa import dinâmico também para `/`. O sink JSON-LD permanece depois de `IndexPage`, dentro do componente resolvido; sem alteração de metadados, consentimento ou configuração comercial. A efetividade do split e a paridade SSR/hidratação dependem do build e dos testes do candidato.
- Curitiba: mesmos `picture`, fotografia, overlay, posição central, textos, condições e CTAs. Adicionadas variantes locais WebP derivadas de `public/fotos/bancada-tecnica.jpg`: portrait 364×551 (recorte central do mesmo enquadramento, destinado ao hero alto até 480px), e 1024×735 para telas maiores que 640px; variante existente entre 481 e 640px e fallback JPG preservados. Decodificação síncrona no LCP crítico, seguindo o padrão `SmartImage` para imagens prioritárias. A nitidez/enquadramento final requer conferência visual em 390/768/1440px.
- Nenhuma primitiva, animação, lógica de atendimento, preço, fluxo de consentimento, dependência, workflow ou threshold alterado.

### Cache de documentos públicos e SSR

O host público apresentou TTFB muito superior ao preview SSR loopback. O `public/_headers` já separa assets imutáveis de documentos revalidáveis; os cabeçalhos do arquivo não garantem o comportamento do host Lovable. `src/server.ts` trata redirects e falhas com resposta sem armazenamento; PRs concorrentes #539/#548/#540 abrangem esse caminho. Não há evidência suficiente para atribuir os ~3,1 s ao render SSR, em vez de origem, rede, cold start ou cache da implantação. Não introduzimos cache de HTML/edge nem alteramos cabeçalhos sem homologação de versões e privacidade. Para F6: medir respostas frias/quentes, região, headers Age/Cache-Control/Vary e SHA do deploy; se houver proposta de cache, admitir apenas GET/HEAD públicos allowlisted (sem query de campanha, sessão/auth/cookies personalizados, Set-Cookie, API, redirects ou erros), cache key por host/caminho/versão, invalidação no deploy e teste de isolamento. Não cachear páginas privadas nem sacrificar indexação/SEO.

## Evidências antes/depois

Baseline investigativa local do inventário #568: build de `7b1a9cd`, Lighthouse 13.6, Chromium isolado, 3 navegações em cada perfil. LCP, TBT e TTFB = mediana; CLS = máximo. Simulação mobile 150 ms RTT, 1638,4 Kbps, CPU 4×; desktop preset. Valores em ms, exceto CLS.

| Rota/perfil | LCP | CLS | TBT | TTFB | Candidato |
| --- | ---: | ---: | ---: | ---: | --- |
| Home 390 | 1216 | 0 | 27 | 23 | pendente build |
| Home 768 | — | — | — | — | não medido |
| Home 1440 | 1179 | 0,002 | 0 | 17 | pendente build |
| Curitiba 390 | 4669 | 0 | 0 | 17 | pendente build |
| Curitiba 768 | — | — | — | — | não medido |
| Curitiba 1440 | 1117 | 0 | 0 | 17 | pendente build |
| Serviços 390 | 1216 | 0 | 40 | 12 | referência inventário |
| Serviços 1440 | 298 | 0 | 0 | 13 | referência inventário |
| Empresas 390 | 1215 | 0 | 3 | 13 | referência inventário |
| Empresas 1440 | 294 | 0,012 | 0 | 12 | referência inventário |

Separadamente, execução pública [47014950490](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47014950490): Home mobile TTFB ~3132 ms, LCP ~3800 ms, TBT ~1411 ms (SHA efetivo do host não comprovado). Não comparar diretamente com loopback. JavaScript não utilizado na amostra Home: ~146 KB; na Curitiba: ~161 KB. Pós-intervenção não medido. INP de campo não disponível. O harness mede Event Timing de interações de busca no laboratório, sem reportar essas medições como INP de campo.

| Asset | Antes (bytes) | Depois (bytes) | Redução real em disco |
| --- | ---: | ---: | ---: |
| Curitiba até 480px, WebP | 40658 | 27918 | 31,3% |
| Curitiba acima de 640px, JPG → WebP | 275154 | 95578 | 65,3% |

Não são estimativas de LCP, nem transferência efetiva de rede. As imagens foram produzidas a partir da foto existente com Pillow/WebP, qualidade 74/79, método 6. A foto original e arquivos existentes não foram removidos.

## Recuperação do gate oficial

`perf-baseline.json` restaurado a partir do [run aprovado 47010752062](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47010752062) da PR #557, HEAD `57ab814d2c86555b80f0acc0c7426a0c8187433b`, artefato [15676056741](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47010752062/artifacts/15676056741), `lighthouse-summary.md` de 2026-12-03T01:38:55.754Z. São **78 amostras reais, 26 combinações de rota/perfil, 3 amostras cada**. Agrupamento pelo pathname e form factor, mediana do LCP inteiro, máximo do CLS arredondado a três casas — exatamente como o gate existente. Verificação independente por parsing do ZIP confirmou igualdade dos 26 resultados. A origem é anterior ao patch F0; não foi gerada a partir do próprio candidato. O run histórico não substitui a homologação atual nem a matriz 390/768/1440.

## Reproduzir e validar

Usar checkout separado para cada SHA, as mesmas versões do lockfile, Node compatível, build SSR e preview loopback apontando apenas para backend de QA sintético. Isolar rede externa, não enviar leads. Usar o mesmo hardware, browser e metodologia; guardar JSON bruto e resumo em artefato CI (não commitar saídas temporárias).

```bash
npm ci
npm run verify
npm run build
# Com preview SSR gerado em execução em http://127.0.0.1:4173:
# CHROME_PATH deve apontar para Chromium compatível instalado.
node scripts/measure-motion-f0.mjs http://127.0.0.1:4173 /tmp/f0-candidate
npm run lh:desktop
npm run lh:mobile
npm run perf:budgets
npm run perf:regression
```

A coleta F0 usa Home e Curitiba nos tamanhos 390×844, 768×1024 (mesma simulação mobile), 1440×900; 3 relatórios por navegação, mesma UTM sintética da matriz original. Preview local, Chromium com tráfego externo bloqueado; Playwright usa contexto novo, bloqueia POST e origem externa, abre a busca real pelo cabeçalho, digita texto, fecha por Escape, coleta Event Timing (limiar 16ms; sem observações = null), erros de hidratação/JS e overflow. O proxy de latência de interação não substitui p75 de INP real. Repita em ambos os SHAs. Conferir foto e acessibilidade da Home/Curitiba; abrir funil contextual sem enviar; comparar HTML SSR/JSON-LD e ausência de warnings. Para métricas públicas, F6 deve observar região e versão do host, não misturar com o loopback.

### Gates executados nesta rodada

| Validação | Resultado |
| --- | --- |
| Recuperação independente da baseline histórica | PASS (78/78; 26/26) |
| `node --check scripts/measure-motion-f0.mjs` | PASS |
| Biome do conjunto alvo e lint Biome do verify | PASS (lint global: 1 warning e 1 info preexistentes, sem falha) |
| `git diff --check` | PASS |
| `npm run verify` | BLOQUEADO: etapa 2/37, lint:motion encerrado com exit 137 |
| `npm run build` | BLOQUEADO: prebuild ok; Vite client transform encerrado com exit 137; nova tentativa com heap limitado e threadpool 2 também |
| Medição do candidato, regressão e budgets | NÃO EXECUTADOS: sem build válido, não há LHR atual |
| Interações do baseline local | BLOQUEADAS: preview Wrangler tentou obter Request.cf externo, bloqueado pelo isolamento de rede; sem amostras |
| CI oficial/SHA, SSR/hidratação e matriz visual | PENDENTES nesta branch |

Ambiente local compartilhado tinha ~1,4 GiB de memória disponível, dois encerramentos por SIGKILL; não é evidência de defeito de código nem aprovação do build. Nenhum gate silenciado ou ajustado. CI deve decidir.

## Conciliação e decisão

PRs #520 (root), #522 (CSS motion), #539/#548/#540 (server) não recebem alterações compartilhadas. PRs #573/#501/#537/#540/#489 têm mudanças de CTA/conteúdo na landing Curitiba, não nas linhas dos sources da imagem; #512 toca classe do picture e Home, classe mantida. Rota index e registro legado sem sobreposição identificada nas PRs abertas inspecionadas. Arquivos de status/inventário das demais frentes não tocados; este registro é exclusivo de F0. Reconciliar novamente a main no merge, sem merge forçado e sem reescrever histórico. Rollback por revert do commit desta frente via PR, não publicar isoladamente.

**NO-GO** até CI verde no SHA candidato, confirmação da entrega SSR, redução efetiva do JS/caminho crítico, medição 390/768/1440 e ausência de regressão de LCP/CLS/TBT/hidratação. F6 coordena a publicação após autorização e integração das demais frentes.
