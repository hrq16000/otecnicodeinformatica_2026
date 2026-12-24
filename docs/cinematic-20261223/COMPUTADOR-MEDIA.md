# PC convencional — mídia real e derivativos
Diretório: public/fotos/cinematic-computador. Fotos editoriais de terceiros, não são caso de cliente ou técnico OTI. Sem IA.
| Arquivos | Fonte/autor/licença | Alt |
|---|---|---|
| hero.webp 1280×900, hero-mobile.webp 700×350, social.jpg 1200×630 | [RUDOLFCLAUSELELFO](https://commons.wikimedia.org/wiki/File:Torre_abierta.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), recorte/compressão; derivados inclusive social sob CC BY-SA 4.0 | Gabinete convencional aberto, placa-mãe e cooler, sem iluminação gamer |
| dust.webp 1200×680 | [Luciamarflo](https://commons.wikimedia.org/wiki/File:Dust_Hardware_of_a_Desktop_Computer.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recorte/compressão | Poeira em placas e componentes internos de computador |
| paste.webp 780×720 | [Ashley Pomeroy](https://commons.wikimedia.org/wiki/File:Thermal_Paste_9648.jpg) · CC BY 4.0; recorte/compressão | Base de cooler com material térmico pré-aplicado |
| process.webp 1050×700 | [Tima Miroshnichenko](https://www.pexels.com/photo/man-fixing-a-computer-6754846/) · [Pexels](https://www.pexels.com/license/), recorte/compressão | Profissional em bancada examinando componentes de computador (foto editorial) |
Imagem social original, sem preço gravado. Crédito e licença incluídos no site; sem associação a resultado real da OTI.


## R2 — QA 23/12/2026 — OTI-CINEMATIC-EXPERIENCE-360-20261223-R3-R4-QA-R2

- Prettier 3.9.6 (package-lock instalado), configuração por arquivo + EditorConfig; `--check` e parser PostCSS dos CSS finais aprovados. Commit de formatação separado da evolução visual. Base reconciliada com main e66ca1af5daf010feec9fe1b49d3e66b2993252c (#767).
- Chromium real, fixture SSR local com domínio canônico/flag de indexação ativa e requisições externas bloqueadas. 390/768/1440: HTTP 200, 1 H1, 15 FAQ, sem overflow horizontal, CTA integralmente no viewport e sem interseção geométrica com aviso aberto, preço sem interseção. Recusa salva analytics=false, ads=false; aviso fecha. Teclado (Enter) ativa componente didático, reduced-motion desativa animações. Axe WCAG A/AA 2.0/2.1 em `main` a 390: 0 violações detectadas; não equivale a auditoria integral.
- SSR: canonical HTTPS da rota, index/follow no ambiente de fixture, FAQPage e Service no HTML, imagem social própria. Sitemap regenerado localmente (474 URLs), ambas presentes em sitemap-servicos.xml. Entrada pelas seções existentes da Home, links contextuais entre as landings e hub Gamer mantidos.
- Sem novo serviço, sem novo rastreamento nem mudança na política de consentimento. CSS do aviso é condicionado pela presença do main desta página; não altera componente global. Testes de abertura do funil e passagem do sintoma no CTA sem envio real. SEO/GEO e funil não homologados em produção; endpoint externo foi bloqueado.
- Ativos licenciados R1 reutilizados; ilustração nova é HTML/CSS didática, não uma foto de equipamento real, resultado ou benchmark. Não há evidência antes/depois autorizada.
- Métricas locais dev antes da interação não são gate Lighthouse; CLS observado 0 nas três tomadas. Gates CI do HEAD novo e revisão do Ponto necessários, sem merge/publicação.
- Cenas verificadas: gabinete real + oferta em composição industrial, foto interna e corte de fluxo didático (entrada, dissipação, saída), macro real da pasta e sequência de manutenção. Perspectiva com planos CSS e controles interativos, sem misturar imagens Gamer. LCP local aquecido 136/80/96ms a 390/768/1440; não confundir ambiente dev com gate Lighthouse.
- Scorecard visual provisório (observação das capturas anteriores → novas): arte 9→12/15; fotografia 8→8/15; motion 5→10/15; mobile 8→13/15; storytelling 7→8/10; interação 6→8/10; conversão 5→6/10; SEO/GEO 4→4/5; desempenho/acessibilidade 3→3/5. Total 55→72/100. Falta foto premium própria de gabinete/filtros/procedimento, comparativo autorizado e homologação funcional/CI/GEO. Sem aceite ≥90.

## OTI-CINEMATIC-EXPERIENCE-360-20261223-R3-R4-PREMIUM-R3 · 24/12

Base fd1b503cf976b90af766346bb4b5beef0fde8353. PC convencional em cobre e preto, entrada, dissipação, saída e filtro obstruído. Recorte mobile 700×350 (35.608 bytes). Gate anterior da Home 3479 > 3437 ms, sem alteração na Home ou no baseline. Mesmas fontes e licenças do manifesto. Foto process.webp também no fundo editorial da manutenção, sem atribuição à OTI. Guia por sintomas e acesso à limpeza preservam o atendimento existente. Metas alt ficam a cargo do gerador social.

Candidato combinado em fixture local, TypeScript aprovado. Limpeza em 390/768/1440 com 15 FAQ, teclado, movimento reduzido, revisão sintética em 390 sem envio. Pendente CI novo, GEO real e homologação visual. Sem par autorizado ou fotografia exclusiva nova. Manter em draft. Reversão por revert do commit desta rodada.

## R4 — revisão focal PC convencional · 24/12

- Assinatura: gabinete aberto como objeto técnico; plano editorial escuro com moldura cobre e índice de inspeção, depois corte didático de placa/dissipador/filtro e sequência de decisão. Não reutiliza composição do notebook ou Gamer. Sem foto nova nem mídia IA; os arquivos e as licenças acima permanecem intactos. Não há comparação antes/depois comprovada.
- O gate deploy:check do HEAD b08db2249e8cba610f5bf6953365ef4c8a41f9d4 falhou em breadcrumb da rota limpeza: o título integral do BreadcrumbList divergia do texto visível. Agora ambos utilizam a mesma constante title. Sem alteração de metadados, canonical ou regras globais.
- Planos CSS independentes (placa e aletas) dão profundidade ao diagrama; o estado de dissipação desloca o plano e evidencia a etapa. Legenda das quatro etapas permanece no HTML sem JavaScript; controles e reduced-motion preservados. É representação didática, não medição. Guia de manutenção amplia a triagem para lentidão de partida, calor/ruído e odor de queimado, com indicação prudente de parar o uso quando necessário. Não muda preço ou funil.
- Prettier com configuração do projeto + parser TypeScript e PostCSS aprovados. SSR isolado com React e dependências externas mockadas: breadcrumb visível igual ao último item do schema, H1 único, 15 FAQ/15 entidades, quatro CTAs obrigatórios, quatro etapas, dois planos e guia adicional. Isso não equivale a SSR real de rota, navegador, axe, pontuação Lighthouse nem integração do funil. Sem requisição comercial.
- No CI anterior verify 36/36, unit/typecheck/e2e verdes; 474 rotas SSR e 3487 blocos JSON-LD válidos. Budgets absolutos Lighthouse passaram, mas /empresas mobile LCP relativo 2455 > 1667 ms, fora do escopo PC. Nenhum ajuste em workflow, baseline, consentimento compartilhado, ServicoCore, outras páginas ou produção. Aguardar gates do novo SHA, capturas 390/768/1440 e scorecard verificável; não atribuir ≥90 sem evidência. Reversão: revert deste commit.
