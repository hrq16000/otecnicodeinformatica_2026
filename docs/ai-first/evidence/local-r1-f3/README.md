# OTI-DOMINANCIA-LOCAL-R1-F3 — evidência e handoff (#409)

**Base:** `9df563132b1130b4521981d9db17bdbcab8d0a66`. Referência conceitual: mock3 e mko4 documentados em #720. Mudanças apenas nas três rotas prioritárias, com opt-in em São José dos Pinhais; sem alterações no catálogo, LPs, motor, funil, integradora ou política comercial.

## Captura comparável

Build de produção SSR de ambos os commits (mesmo lockfile), Chromium 141.0.7390.37, viewport de altura 900 px, larguras 390/768/1440, movimento reduzido, origem sintética `http://oti.test`, recursos do build servidos pelo handler compilado em processo, recursos externos e escritas bloqueados. Captura da página hidratada, topo da viewport; não é medição Lighthouse/CDN. Imagens JPEG derivadas das capturas de navegador; dados integrais em [before](before/geometry.json) e [after](after/geometry.json). Não há dados de clientes reais.

| Rota | Largura | Campo antes (y px) | Campo depois (y px) | Submit: fim depois (y px) |
|---|---:|---:|---:|---:|
| Curitiba | 390 | 1403 | 644 | 835 |
| Curitiba | 768 | 1234 | 603 | 764 |
| Curitiba | 1440 | 1246 | 371 | 531 |
| São José dos Pinhais | 390 | 1699 | 681 | 873 |
| São José dos Pinhais | 768 | 1334 | 574 | 735 |
| São José dos Pinhais | 1440 | 1372 | 371 | 531 |
| Domicílio | 390 | 659 | 618 | 809 |
| Domicílio | 768 | 638 | 574 | 735 |
| Domicílio | 1440 | 740 | 371 | 531 |

9/9 HTTP 200 e hidratadas, 1 composer, zero overflow horizontal antes/depois. O botão de análise deixa de competir com um CTA anterior ao formulário. Imagens nas pastas `before/` e `after/` (nove por versão). A 390 px, o fundo do botão em SJP está na viewport de 900 px, mas pode exigir pequena rolagem em telas mais baixas; não se promete primeira dobra universal.

## Contrato local

- Um formulário canônico, seis exemplos editáveis, mesmos dados de origem, sem novo motor, modal ou rota. O contexto de cidade é sugestão e nunca confirmação fictícia.
- CTAs locais são links reais para `/funil-indisponivel` no SSR/sem JS, com a ponte existente `data-wa-editorial-ready` e `wa-funnel:open`. Oito CTAs localizados, ativados por teclado, abriram exatamente um modal com foco interno, sem chamadas ao WhatsApp. Com atraso artificial de 1,2 s por resposta JavaScript, os três CTAs principais foram acionados com readiness 0 e também abriram um único modal após hidratação. O consumidor padrão do layout de cidade permanece no ramo original.
- Preço e janela normal provenientes da política compartilhada; peças, deslocamento e adicionais requerem aprovação. Copy domiciliar removendo promessa universal, disponibilidade garantida e orientação de procurar WhatsApp primeiro.
- Sem imagens novas de página, dependências novas, chamadas de IA adicionais ou alterações de budgets/thresholds.

## Seis jornadas — execução local isolada

Relatos sintéticos, PF, localidade explícita (`Estou em Batel, Curitiba, PR.` / `Estou em São José dos Pinhais, PR.`), urgência esta semana; entrada por URL com `utm_source=qa-f3&utm_medium=e2e&utm_campaign=local`. RPC indisponível de propósito; o resolver local foi exercitado, não o provedor remoto. Toda escrita/external bloqueada e `window.open` capturado em memória, sem disparar WhatsApp real. Foram preenchidos somente dados pendentes, com correções onde indicado.

| Caso | Sequência observada (etapas do modal) | Modalidade e valor na revisão | Observação |
|---|---|---|---|
| Computador lento | 3 → 4 → 6 → 7 | Visita, R$ 99,99/20 min normal | equipamento, sintoma, urgência e localidade reaproveitados |
| Notebook não liga | 3 → 4 → 6 → 7 | Coleta, mínimo R$ 299,99 | dados técnicos e SJP reaproveitados |
| Impressora offline | 3 → 6 → 7 | Visita, R$ 99,99/20 min normal | sintoma correto |
| Wi-Fi | 3 → 4 → 6 → 7 | Visita, R$ 99,99/20 min normal | equipamento PC sem sintoma selecionado; escolher manualmente tipo, liga e Outro |
| Montagem | 3 → 6 → 7 | Coleta, mínimo R$ 299,99 | reconhece trocar componente, pede estado de energia; revisar contrato específico de montagem com #718 |
| Visita | 2 → 3 → 6 → 7 | Visita, R$ 99,99/20 min normal | pede equipamento mesmo no relato com desktop, exige completar seleção |

6/6 chegaram à etapa de aceite, revisão e exatamente uma tentativa de abertura simulada após o clique final; origem, UTMs, descrição e localidade preservados no resumo/link. As imagens `journeys/` registram a resposta simulada do popup bloqueado, anterior à troca exclusivamente visual/contratual dos CTAs locais. Não equivalem a homologação integral: etapa 5 ausente nos seis casos.

## Bloqueios compartilhados para F1 / #718 / #713 / #716

1. **Modalidade pulada**. Reproduzida também na base para lentidão e notebook, com as mesmas descrições e sequência acima. Em `src/components/WhatsAppFunnel.tsx`, `advance` percorre etapas válidas enquanto `chatSessionRef.current`, parando apenas em `terms`; `modality` é informativa e `validateStep` a considera válida. Resultado 4→6 ou 3→6, sem tela de modalidade. Preservar a etapa informativa mesmo quando dados prévios tornam etapas de coleta dispensáveis; não repetir os dados preenchidos. O teste E2E testa o requisito com asserção soft para registrar também o resultado completo do handoff; permanece bloqueante até correção. Nenhuma edição nesses arquivos.
2. **Extração e modalidade específicas**. Wi-Fi sem categoria precisa e visita explicitamente com computador pede equipamento; montagem extrai intenção de montagem mas revisão observada oferece coleta em vez de apresentar condição de montagem. Reproduções em tabela; revisar com os proprietários do motor comercial (#718) e continuidade (#716). Não adotar novos valores localmente nem promover essas observações a diagnóstico definitivo da causa.
3. **HTML estático**. `scripts/curated-static-body.mjs:staticBodyFor` emite `data-cta-location="noscript_static"` com link direto WA nas três rotas; não contém composer nem `/funil-indisponivel`. O SSR compilado contém ambos. A divergência é estrutural e existia antes desta mudança. F1/#713/#720 devem alinhar a alternativa neutra e a oferta/FAQ estáticas em coordenação; não modificar esses geradores nesta frente.

## Performance e gates

Comparação estática equivalente no SSR (bytes brutos, não transferidos/gzip, contagem e soma de arquivos referenciados nos links iniciais do HTML):

| Rota | HTML base → candidato | CSS inicial: 3 arquivos | JS preload: 14 arquivos |
|---|---:|---:|---:|
| Curitiba | 125463 → 126047 | 281670 → 281820 | 1232718 → 1232776 |
| SJP | 138956 → 138539 | 281670 → 281820 | 1232726 → 1232784 |
| Domicílio | 197532 → 196566 | 281670 → 281820 | 1232711 → 1232769 |

Esses dados não provam ausência de regressão temporal. O build local e `tsc --noEmit` concluíram; `check:cta-funnel` passou. `verify` passou Biome e motion; teste de segurança exige Docker ausente e foi interrompido após a falha. `deploy:check` não iniciou Wrangler (uv_interface_addresses: operação não permitida). Chromium normal não inicia por socket local; o headless shell de processo único permitiu as capturas e jornadas, mas não substitui o gate oficial. CI Lighthouse, acessibilidade integral e deploy:check oficiais são obrigatórios antes da integração. Sem alterar budgets, thresholds, baselines ou amostras.

Comando de reprodução no runner oficial (SSR compilado):
```sh
npm ci
npm run build
node scripts/with-ssr-server.mjs --preview env E2E_BASE_URL=http://127.0.0.1:8080 E2E_MANAGED_SERVER=1 npx playwright test --config=playwright.ci.config.ts e2e/local-priority-journey.spec.ts
```

O teste verifica geometria, teclado, foco, exemplos, CTAs, SSR sem JS, seis relatos e continuidade. Não liberar publicação a partir da evidência parcial; integrar após resolução compartilhada, paridade e workflows verdes.
