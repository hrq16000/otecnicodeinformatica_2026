# OTI-FILA-ZERO-F3-R12 — recuperação visual cirúrgica

Base main auditada: `1190e9428da2769c7216ffdc85da513099540493` (contém R11).
Branch: `fix/oti-r12-visual-premium`. PR candidata #684. A aprovação/integracão permanece com F1.
Nenhum merge, publicação ou mudança de backend.

## P0 — #682 / #681

Run 47595081617, job 145912462107: três testes falharam porque continuavam esperando
o atributo width=960 da foto anterior. O arquivo novo tem dimensões reais
1280×720 (61.406 bytes); a variante móvel 640×360 (22.352 bytes).
O quadro de oferta continua 16:9, a foto não concorre com o LCP da triagem.
A fonte de imagem é o acervo já versionado, Samsung Memory / Unsplash,
[original](https://unsplash.com/photos/a-man-is-working-on-a-laptop-with-a-screwdriver-BaYXhLMxkBI),
[licença](https://unsplash.com/license).

Teste SSR sem JS: formulário e CSS originais, atributos intrínsecos de cada
variante, alt e crédito; resposta de rede real retida e liberada, dimensão
decodificada, URL responsiva, geometria da moldura, imagem e seção seguinte
antes/depois (diferença máxima 0,5 CSS px), sem overflow. Teste com hidratação:
mesma prova e CLS acumulado exatamente zero, em 390/768/1440.
Não foram alterados limites dos gates existentes.

## Curadoria e direção de arte

Técnico, contemporâneo e direto. Mantém-se a identidade, contraste, funil,
ação principal acima da dobra e composição vigente da Home. Sem efeitos novos,
sem movimento que atrase uso; target de interação já existente preservado.
Catálogo com quadro panorâmico uniforme, títulos balanceados, respiro e
CTA legível; empresarial com cenários e tratamento tonal, sem novo CTA.
Escolha por intenção real da foto, não por moda ou data isolada; fotos de
acervo são ilustrativas, não representam bancada, cliente ou colaborador da OTI.

| Superfície | Antes | Depois / fonte |
| --- | --- | --- |
| Oferta Curitiba/RMC | gabinete antigo, luz azul e ferramenta; Bruce Guenter | notebook moderno em manutenção; Samsung Memory, 640×360 / 1280×720 |
| Catálogo formatação | estação antiga, monitor e cabos | Windows 11; Georgiy Lyamin, Unsplash |
| Catálogo notebook | stock remoto | diagnóstico de notebook; IT services EU, Pexels |
| Catálogo desktop | bancada histórica repetida | foto de desktop do acervo remoto previamente autorizado (sem novo download) |
| Catálogo montagem | mesma bancada antiga | PC atual RGB, líquido; Andrey Matveev, Pexels |
| Catálogo upgrade | stock remoto | M.2; Samsung Memory, Unsplash |
| Catálogo dados | mesma referência SSD | armazenamento portátil conectado; Arina Krasnikova, Pexels; não ilustra recuperação garantida |
| Catálogo empresarial | armário escuro, alt anterior dizia racks alinhados | switch Ethernet; Brett Sayles, Pexels |
| Catálogo monitor | estação antiga, temática imprecisa | conector HDMI, Kannan shanmugam, shanmugam studio, Kollam, [original](https://commons.wikimedia.org/wiki/File:HDMI_Cable.JPG), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), recorte WebP existente licenciado nos mesmos termos |
| Catálogo rede / placa | imagem pertinente ao objeto | mantidas, manifesto Flickr CC BY 2.0, dimensões reais |
| Water cooler Serviços | gabinete antigo com alt de notebook | M.2 de notebook, Samsung Memory |
| Water cooler Empresas | estação histórica | notebook Dell, Unsplash |

Os WebP de 768×432 já têm créditos, fonte e licença em
`src/components/home/homePhotography.ts`; a pequena variante blog HDMI
768×403 decorre de `scripts/fetch-editorial-cover-4x.mjs`, verificada na página
original Commons (28/02/2016, CC BY-SA 4.0). Não houve geração de imagens.
Mantidas as especialidades sem alternativa local aprovada pertinente
(evita substituição por foto que represente equipamento diferente).
As páginas de serviço individuais ainda usam o acervo remoto existente;
não houve revisão fotográfica conclusiva de todas as URLs de cauda longa.

## PRs e issues históricas

Com base na matriz F1 `docs/OTI-FILA-ZERO-F1-R3-20261204.md`, R1–R7
(`docs/FILA_ZERO_F3_R*.md`) e main pós-R11, CI 47597184522, job visual
145919624665 aprovado; não confundir com homologação do novo HEAD.

| PR / issue | Decisão e evidência |
| --- | --- |
| #682 / #681 | sucessora #684; manter aceite em aberto até prova e F1 |
| #585 / #582 | recuperação seletiva de Serviços/Empresas, stylesheet route-owned, catálogo SSR e testes históricos R4/R6; R12 refina a mesma direção |
| #583 / #580 | PageHero moldura opt-in, CTA contextual e layouts comerciais presentes; não importar a composição concorrente |
| #584 | masthead/cards e SSR estático integrados; preservar conteúdo F4 |
| #579 / #576 | AnimatedSection SSR, fallback/reduced-motion e 5/5 unitários R6; não novo motor |
| #578 | composição concorrente, substituída pela Home Local First/ContextosBento e R6 visual 36/36 |
| #577 | baseline rota/SSR/performance R4 78 relatórios/26 combinações, e R6; acompanhar orçamento no novo SHA |
| #568 / #567 | inventário histórico preservado; baseline R4/R6 CI 47483254194 + Lighthouse 47483254258. Não reivindicar INP de campo |
| #522 / #521 | progresso sem pulso, transição contextual 220/160/100 ms, R6 #661; não alterar motor |
| #512 | composição antiga/ornamental substituída pelo contrato atual; R12 recupera foto moderna sem voltar layout |
| #642 / #641 | alternativa Elite não equivale pixel a pixel. Ordem R12 preserva Home vencedora; composição concorrente não planejada. Funcionalidades contextualizadas atuais permanecem |
| #654 | consolidação visual R1, depois R6/R7; main e CI comprovados |
| #561 | tokens/controlador a11y integrados; teclado/disclosure/escape/foco verificados anteriormente; não alegar WCAG global |
| #383 | manter aberto até evidência quantitativa do orçamento LCP/TBT dos serviços no novo HEAD, não inferir desempenho de aprovação genérica |

## Verificação e evidências

- Build SSR local: sucesso da base e da candidata.
- Unitário focal: 16/16 em `portalEntryTemplates.test.tsx`.
- Prova remota em workflow dedicado (branch exclusiva). Primeiro run
  47599318961 interrompido antes dos testes por runner ubuntu-latest atualizado
  a Ubuntu 26.04 (Playwright 1.56.1 não suporta). Fix: usar Ubuntu 24.04 como
  job visual oficial, sem mudar versão, lockfile ou gate.
- `scripts/r12-visual-capture.mjs`: before/after em 390/768/1440 com builds dos
  respectivos SHAs, PNG do hero e regiões alteradas, metrics.json por fase com
  dimensões reais e CLS. Solicitações externas bloqueadas no navegador; fotos
  remotas preexistentes não são carregadas no artefato, não representa produção.
- Ambiente local não possui browser executável; não classificar prova Chromium
  como passou antes de consultar o run remoto.
- Baseline main: Security recurring aprovado (47597184562), prova isolada
  aprovada (job 145916818863), outro job Security falhou em Semgrep
  (145916907824). É dado da base, não autorização para mudar segurança na R12.

Sem alterações na main, nas LPs congeladas, nos preços, funil, homepage,
sitemap/registro central, lockfiles, banco, políticas ou deploy.

## Evidência executada (checkpoint d23773ea8c4d14a5c149d38adb99847744585fa9)

[Run 47599488547](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47599488547):
job 145924158380 **success**, 6/6 testes de fotografia em Chromium (5,4 s,
sem retry), medição focal de CLS exatamente 0 em 390, 768 e 1440; moldura
estável antes/depois do carregamento real em SSR e após hidratação.
[Artefato 15966083357](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47599488547/artifacts/15966083357),
18.981.795 bytes, PNGs e JSON da base e do candidato, SHA do workflow verificado.

| Rota / viewport | CLS agregado durante capturas antes → depois | Overflow |
| --- | --- | --- |
| Oferta 390 | 0 → 0 | 0 |
| Oferta 768 | 0 → 0 | 0 |
| Oferta 1440 | 0 → 0,001865738 | 0 |
| Serviços 390 | 0 → 0 | 0 |
| Serviços 768 | 0 → 0 | 0 |
| Serviços 1440 | 0 → 0,017608368 | 0 |
| Empresas 390/768/1440 | 0 → 0 em cada largura | 0 |

Todas as capturas ficaram dentro do orçamento oficial 0,02. Não confundir
o CLS agregado da navegação/captura completa com a prova focal de zero
CLS da foto retardada. Próximo run registra fontes estruturais de eventuais
layout shifts para diagnosticar variação entre execuções, sem excluir entradas.
Quality CI do checkpoint detectou formatação Prettier de CSS e script;
corrigida com formatter versionado e checagem local, sem alterar gates.

Conciliação administrativa efetuada no GitHub: 10 PRs fechadas sem merge
(#642 #585 #583 #584 #578 #579 #577 #568 #522 #512) e 8 issues fechadas
(#654 #582 #580 #576 #567 #561 #521 como concluídas; #641 como não planejada,
alternativa Elite, não equivalência pixel a pixel/publicação). Comentários
individuais apontam para a matriz F1 e CI main aprovada. #681/#682 e #383:
aceite de integração/medição ainda separado.
