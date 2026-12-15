# OTI Evolução 360 — Comercial R2/F3 (PR #719)

Base fotográfica comprovada: `a27b97862517be4ede7a6848911296897637843a`.
O piloto Batel não foi alterado nem repetido na prova focal. O inventário R1
(94 bairros âncora + 15 superfícies; [suplemento](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/719#issuecomment-7507103569))
já confirmou quais ativos são renderizados, não apenas presentes no repositório.

## Lote de 10 rotas

Todas são entradas comerciais locais já publicadas no portal (não novas URLs).
A prioridade resulta da intenção e da discrepância fotográfica, não de tráfego
ou ranking não medidos. O quadro 16:10 fica **após o hero comercial**, sem mudança
de texto, modal, CTA ou cabeçalho. A rota Batel continua com o seu acervo aprovado.

| Rota | Intenção prioritária | Ativo antigo / dimensão intrínseca / bytes em disco | Inadequação observada | Novo acervo / licença |
|---|---|---|---|---|
| /bairros/cabral | Suporte empresarial | infra-empresa.jpg · 683×1024 · 94.538 B | Armário com monitor e equipamentos; alt "racks alinhados" incorreto | computadores (Dell / Unsplash) |
| /bairros/afonso-pena | Suporte empresarial + rede | infra-empresa.jpg · 683×1024 · 94.538 B | Idem | redes (Brett Sayles / Pexels) |
| /bairros/aviacao | Suporte empresarial + rede | infra-empresa.jpg · 683×1024 · 94.538 B | Idem | redes (Brett Sayles / Pexels) |
| /bairros/cidade-jardim-sjp | Suporte empresarial + notebook | infra-empresa.jpg · 683×1024 · 94.538 B | Idem | computadores (Dell / Unsplash) |
| /bairros/merces | Backup empresarial | infra-empresa.jpg · 683×1024 · 94.538 B | Infraestrutura não representa armazenamento/backup | backup (Arina Krasnikova / Pexels) |
| /bairros/xaxim | Upgrade SSD/RAM | estacao-trabalho.jpg · 1024×765 · 173.009 B | Monitor e mesa datados; não demonstra upgrade | upgrades (Samsung Memory / Unsplash) |
| /bairros/agua-verde | Manutenção de notebook | bancada-tecnica.jpg · 1024×735 · 275.154 B | Gabinete desktop datado; notebook prioritário | bancada-notebook (Samsung Memory / Unsplash) |
| /bairros/portao | Manutenção de notebook | bancada-tecnica.jpg · 1024×735 · 275.154 B | Idem | diagnostico (IT services EU / Pexels) |
| /bairros/centro | Manutenção computador/notebook | bancada-tecnica.jpg · 1024×735 · 275.154 B | Cabeamento e componentes datados | diagnostico (IT services EU / Pexels) |
| /bairros/cic | Manutenção computador/notebook | bancada-tecnica.jpg · 1024×735 · 275.154 B | Idem | bancada-notebook (Samsung Memory / Unsplash) |

Os quatro últimos tinham WebP de 768×551 (40.658 B) como alternativa ao JPEG.
O ativo servido em cada viewport é conferido via `currentSrc` e
`PerformanceResourceTiming.transferSize` no artefato, não inferido do tamanho
do arquivo. As três fotografias históricas são CC BY 2.0, com autores DeclanTM,
Jon Rohan e Bruce Guenter respectivamente, no manifesto `fotosLicenciadas.ts`.
Não se afirma uma data de captura desconhecida; antiguidade visual foi
avaliada sobre os pixels dos ativos reais.

Comparação visual do próprio acervo (não são capturas da página):

| Antigo | Substitutos autorizados |
|---|---|
| ![Armário antigo](../public/fotos/infra-empresa.jpg) | ![Switch](../public/fotos/home-2026/redes.webp) ![Notebook](../public/fotos/home-2026/computadores.webp) ![Backup](../public/fotos/home-2026/backup.webp) |
| ![Estação antiga](../public/fotos/estacao-trabalho.jpg) | ![Upgrade SSD](../public/fotos/home-2026/upgrades.webp) |
| ![Gabinete antigo](../public/fotos/bancada-tecnica-mobile.webp) | ![Bancada moderna](../public/fotos/home-2026/hero-768.webp) ![Diagnóstico](../public/fotos/home-2026/diagnostico.webp) |

## Proveniência e variantes (bytes em disco)

A única fonte das fotografias é o acervo já aprovado em R12 e no
`homePhotography.ts`, de onde são consumidos autoria, texto alternativo,
URL original e licença. Nenhuma foto própria ou IA é inventada.
As variantes AVIF foram reencodificadas a partir dos originais WebP locais
(Pillow, quality 55, Lanczos para 480×270; sem upscaling ou IA);
o WebP de bancada 480 foi reencodificado quality 81 e os outros são
reutilizados. Todas as versões 768×432 têm a mesma proporção.

| Acervo | Origem | AVIF 480 | AVIF 768 | WebP 480 | WebP 768 |
|---|---|---:|---:|---:|---:|
| computadores | [Dell](https://unsplash.com/photos/a-laptop-with-a-blue-screen-LXI5kqCdEcE) | 6.677 | 12.999 | 9.114 | 24.048 |
| redes | [Brett Sayles](https://www.pexels.com/photo/cables-connected-to-ethernet-ports-2881232/) | 8.485 | 15.108 | 14.124 | 32.512 |
| backup | [Arina Krasnikova](https://www.pexels.com/photo/portable-drive-connected-to-laptop-5951759/) | 5.890 | 12.228 | 8.046 | 28.092 |
| upgrades | [Samsung Memory](https://unsplash.com/photos/a-person-working-on-a-laptop-with-a-screwdriver-qOuof8C6Cp0) | 11.918 | 24.563 | 18.014 | 34.668 |
| bancada-notebook | [Samsung Memory](https://unsplash.com/photos/a-man-is-working-on-a-laptop-with-a-screwdriver-BaYXhLMxkBI) | 12.843 | 26.372 | 19.260 | 28.546 |
| diagnostico (R1) | [IT services EU](https://www.pexels.com/photo/hand-with-screwdriver-fixing-motherboard-7639373/) | 13.611 | 25.465 | 24.256 | 34.418 |

[Licença Unsplash](https://unsplash.com/license) · [Licença Pexels](https://www.pexels.com/license/).
Crédito visível, URL da fonte e licença no ImageObject correspondem ao mesmo
ativo. A foto permanece uma ilustração do serviço, nunca prova de atendimento.
Galeria real autorizada prevalece incondicionalmente.

## Desempenho e primeira dobra

Problema comprovado no código anterior: `SmartImage priority` marcava a
fotografia posterior ao hero como eager e high fetch priority. Isso compete
por rede e decodificação com CSS, fontes e hidratação, sobretudo quando o
JPEG desktop antigo de 275 KB é selecionado (R1 mediu 275.454 B transferidos).
O lote reutiliza o quadro estável do Batel: picture AVIF + fallback WebP,
srcsets 480/768, sizes, width/height reais, loading lazy, async e prioridade
low. Não cria preload indevido, JS de imagem, fade ou novos scripts críticos.
Não se presume que a competição seja a causa de toda variação Lighthouse:
o relatório mede de fato CSS/fontes/scripts, preload, LCP/elemento, FCP,
long tasks (proxy local, NÃO TBT Lighthouse), hidratação observada, CLS,
transferência e geometria. Os limites oficiais permanecem intactos.

## Validação

- 11 testes unitários: política de rota/categoria, licença, dimensões,
  variantes e não expansão do lote; aprovados.
- Builds locais e gates `check:bairros-galeria`, `check:image-variants`,
  `check:ai-images`: aprovados.
- SSR compilado: HTTP 200 nas dez rotas, Batel e Bigorrilho (controle não
  selecionado); srcset e fallback corretos. A galeria real continua intacta.
- O workflow **existente** (arquivo oti360-batel-visual-proof.yml) é ampliado
  para uma comparação agrupada, baseline SHA R1 e candidato, mesma versão
  Chromium, cache frio por viewport 390/768/1440. Ele registra 60 cenários,
  imagens de hero/seção reais, requests, créditos, JSON-LD, CLS, overflow,
  metadados e texto/CTA iguais; durante a prova, o CTA real abre um único
  funil sem navegar, sem submeter lead, sem chamada externa. SSR sem JS
  também retém o AVIF deliberadamente e verifica a geometria antes/depois.
  O artefato é `oti360-commercial-r2-before-after-<SHA>`.
  Os resultados efetivos do runner serão registrados como comentário da PR.
- #713: análise anterior permanece, sem nova evidência ou concorrência.
- Nenhum ajuste em budgets, thresholds, snapshots, servicosLocal.ts, LPs,
  galeria, layout da Home, preços, regras comerciais ou funil.

## Saldo de inventário

Dos 83 bairros R1 com gabinete antigo, quatro entram nesta rodada (79
continuam pendentes), cinco de cinco com a infraestrutura antiga e
Xaxim são tratados. As quatro fotos de roteador foram preservadas.
Home contém uma foto decorativa antiga abaixo da dobra (opacidade 25%,
desktop), mas não entra neste lote por evitar alteração na superfície
principal já consolidada. Catálogo/serviços e outras referências remotas
não foram substituídos sem prova de inadequação e licença específica.
Ferramenta /diagnostico-360 permanece fora do lote comercial.
