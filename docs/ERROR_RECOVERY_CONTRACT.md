# Recuperação de páginas públicas com erro — 02/12/2026

Pedido do proprietário: a 404 anterior, sem cabeçalho e com três opções indistintas, não permitia recuperar a navegação adequadamente. A micro-rodada é independente da F2 de conversão e da F3 de pipeline.

## Contrato funcional
- Identidade oficial O Técnico de Informática; rotas existentes, sem inventar página, URL ou oferta. Cabeçalho mínimo, marca ligada à Home, navegação editorial/serviços/contato, explicação clara e quatro caminhos de recuperação (problemas, diagnóstico, catálogo e contato).
- Links HTML nativos são deliberados: funcionam antes da hidratação, sem JS e quando o roteador/bridge de atendimento falha. A página de erro não envia para WhatsApp, não infere dados, não faz redirecionamento automático. O contato é um destino público interno; eventual intenção comercial continua na página correspondente.
- Layout editorial em duas colunas no desktop/tablet, sequência linear no mobile, contraste e foco visível, alvos de pelo menos 44px; nenhum movimento ornamental ou dependência nova. A recuperação catastrófica usa fonte local do sistema se as fontes de marca não estiverem carregadas.
- React (NotFound, erro de rota, AppErrorBoundary, guias dinâmicos) e HTML independente (500 SSR e 404 estática da borda) compartilham conteúdo e estilo. 500 mantém distinção de erro temporário e retry nativo, sem expor o erro interno. 404 mantém semântica HTTP do host/roteador; sem canonical, schema ou links de WhatsApp no documento de erro; robots noindex/nofollow no HTML SSR, não apenas via efeito após hidratação. O coletor SSR não emite slots em uma página de erro, e o registro client-side suspende sua emissão enquanto o fallback estiver montado.
- Não modificar matriz de redirects, URLs canônicas válidas, thresholds, workflows, dependências, política comercial, dados ou funil global. Os códigos HTTP são testados separadamente da UI. 500 catastrófico não deve ser armazenado em cache.

## Evidência desta rodada
- HTML independente gerado diretamente pelo renderer de produção, verificado em Chromium headless com documentos interceptados (HTTP 404/500 simulados, não produção): 390, 768 e 1440 px × 2 estados, sem JS, reduced-motion, um H1/main, sem rolagem horizontal, targets >=44 px nas quatro opções, navegação Tab/Enter até Home simulada. Metadados sem schema/canonical e sem script. Capturas avaliadas de 390, 768 e 1440.
- Verificação Node dos dois documentos e retry nativo aprovada; sintaxe e git diff --check; check-security-regressions aprovado. Não se trata de execução integral de Vitest/E2E nem de build real. Testes SSR React, E2E HTTP bruto, navegação real sem JS e viewports no CI desta PR.
- Inventário E-E-A-T versionado da base estava anterior (249 vs 270 regeneradas, 476 URLs, 404 curadas); o job CI já regenera o inventário. Não versionar delta incidental nem inventar alegações.
- Rollback: reverter só o merge desta PR; preservar #496/#503, a evolução de F2/F3 e o último deploy saudável. Validar HEAD/base, CI obrigatório, QA do aplicativo e confirmação do SHA servido antes de integrar/publicar.
