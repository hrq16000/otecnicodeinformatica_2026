# Notebook — mídia real e derivativos
Diretório: public/fotos/cinematic-notebook. Fotos editoriais de terceiros, não são caso de cliente ou técnico OTI. Todas as imagens têm recorte/otimização, sem IA. Sem par antes/depois verificado.
| Arquivo | Fonte/autor/licença | Alt |
|---|---|---|
| hero.webp 1000×1150, hero-mobile.webp 704×336, social.jpg 1200×630 | [Alexey Demidov](https://www.pexels.com/photo/opened-laptop-motherboard-close-up-view-32602486/) · [Pexels](https://www.pexels.com/license/), recorte/compressão/composição social | Detalhe real de placa de notebook aberto sobre bancada |
| dust.webp 800×960 | [Nodin Cutfeet](https://commons.wikimedia.org/wiki/File:Macbook_Pro_Fan_Dust.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recorte/compressão | Ventoinha de notebook aberta com poeira visível |
| heatsink.webp 1000×680 | [Saud](https://commons.wikimedia.org/wiki/File:Laptop_Heatsink.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); derivativo sob CC BY-SA 4.0 | Módulo de refrigeração de notebook com ventoinha e aletas |
| process.webp 1050×700 | [Elias Gamez](https://www.pexels.com/photo/a-hand-fixing-the-internal-parts-of-a-laptop-10558598/) · Pexels | Mãos trabalhando na parte interna de notebook aberto |
OG/Twitter social é composição própria, com fotografia licenciada, sem preço estático. 


## R2 — QA 23/12/2026 — OTI-CINEMATIC-EXPERIENCE-360-20261223-R3-R4-QA-R2

- Prettier 3.9.6 (package-lock instalado), configuração por arquivo + EditorConfig; `--check` e parser PostCSS dos CSS finais aprovados. Commit de formatação separado da evolução visual. Base reconciliada com main e66ca1af5daf010feec9fe1b49d3e66b2993252c (#767).
- Chromium real, fixture SSR local com domínio canônico/flag de indexação ativa e requisições externas bloqueadas. 390/768/1440: HTTP 200, 1 H1, 15 FAQ, sem overflow horizontal, CTA integralmente no viewport e sem interseção geométrica com aviso aberto, preço sem interseção. Recusa salva analytics=false, ads=false; aviso fecha. Teclado (Enter) ativa componente didático, reduced-motion desativa animações. Axe WCAG A/AA 2.0/2.1 em `main` a 390: 0 violações detectadas; não equivale a auditoria integral.
- SSR: canonical HTTPS da rota, index/follow no ambiente de fixture, FAQPage e Service no HTML, imagem social própria. Sitemap regenerado localmente (474 URLs), ambas presentes em sitemap-servicos.xml. Entrada pelas seções existentes da Home, links contextuais entre as landings e hub Gamer mantidos.
- Sem novo serviço, sem novo rastreamento nem mudança na política de consentimento. CSS do aviso é condicionado pela presença do main desta página; não altera componente global. Testes de abertura do funil e passagem do sintoma no CTA sem envio real. SEO/GEO e funil não homologados em produção; endpoint externo foi bloqueado.
- Ativos licenciados R1 reutilizados; ilustração nova é HTML/CSS didática, não uma foto de equipamento real, resultado ou benchmark. Não há evidência antes/depois autorizada.
- Métricas locais dev antes da interação não são gate Lighthouse; CLS observado 0 nas três tomadas. Gates CI do HEAD novo e revisão do Ponto necessários, sem merge/publicação.
- Cenas verificadas: hero macro frio, foto de ventoinha/dissipador, laboratório térmico com três planos CSS em perspectiva e separação interativa real em eixo Z. Composição mobile reorganizada para manter o objeto visível e oferta acima da camada LGPD. LCP local frio 5.28s a 390px, aquecido 92ms a 768/1440; não confundir ambiente dev com performance de produção.
- Scorecard visual provisório (observação das capturas anteriores → novas): arte 10→12/15; fotografia 10→10/15; motion 5→10/15; mobile 8→13/15; storytelling 7→8/10; interação 6→8/10; conversão 5→6/10; SEO/GEO 4→4/5; desempenho/acessibilidade 3→3/5. Total 58→74/100. Falta macro própria da pasta, comparativo autorizado, experiência tridimensional de maior fidelidade e homologação funcional/CI/GEO. Sem aceite ≥90.

## OTI-CINEMATIC-EXPERIENCE-360-20261223-R3-R4-PREMIUM-R3 · 24/12

Base 79be6b40330c06830a62536d6bbc3a416b17dfe0. Notebook em grafite com corte didático por scroll e controle manual, refrigeração, interface e remontagem. Recorte mobile 704×336 (27.978 bytes). LCP local dev frio a 390 px 5012 ms, TTFB 4512 ms, descoberta 4524 ms, transferência 28278 bytes e atraso de renderização 472 ms. Mesmas fontes e licenças do manifesto. Foto process.webp também no fundo editorial da manutenção, sem atribuição à OTI. Guia por sintomas e acesso à limpeza preservam o atendimento existente. Metas alt ficam a cargo do gerador social.

Candidato combinado em fixture local, TypeScript aprovado. Limpeza em 390/768/1440 com 15 FAQ, teclado, movimento reduzido, revisão sintética em 390 sem envio. Pendente CI novo, GEO real e homologação visual. Sem par autorizado ou fotografia exclusiva nova. Manter em draft. Reversão por revert do commit desta rodada.

## R4 — correção de publicação e evolução focal (24/12/2026)

- Evidência do HEAD `546102171b3302af31efe7981fd7eb2292f04c1e`: CI 51502330529, job build 159164863038, `deploy:check` parou no gate de paridade: rótulo visível “Limpeza de notebook” divergia de “Limpeza interna de notebook em domicílio” no BreadcrumbList; corrigido por referência única à constante do título. Lighthouse 159164863004 aprovou 84 budgets absolutos, mas bloqueou Home mobile LCP 3479ms > 3437ms. Falha global permanece fora desta frente; não alterar baseline ou gate.
- Storyboard: inspeção externa → acesso interno → remontagem, sequência com layout responsivo previsto para desktop, tablet e celular; controle de abertura com texto de estado e contorno didático por scroll, fallback aberto estático com reduced-motion. Não representa medição nem procedimento de desmontagem de modelo específico. Guia de manutenção ampliado de 3 para 6 sintomas e três interlinks existentes; mantidos 15 FAQ da limpeza, preço/configuração e CTA canônico. Sem novas fotografias nem alegação de atendimento real.
- Validação local: Prettier do projeto via stdin, transpilação TypeScript sem erros sintáticos, parsing PostCSS, SSR isolado dos dois componentes com React (dependências de SEO/configuração simuladas): breadcrumb/JSON-LD consistente, 15 FAQ, cena e atributo do funil; seis sintomas e interlinks. Não equivale a typecheck/build SSR do portal, navegador real, GEO, captura 390/768/1440 ou novo scorecard. Sandbox somente leitura impedindo build/preview desta revisão; CI e avaliação visual ainda obrigatórios. Sem alteração do motor compartilhado, workflow, snapshot, preço ou produção.


## R5 — manutenção Notebook · 24/12/2026

- Direção glacial autoral: cena de inspeção com foto real licenciada existente, moldura em perspectiva, grade técnica, scanner por transform e escala progressiva em scroll-timeline nomeada. Trilha Sintoma → Inspeção → Diagnóstico e seis sintomas por controle nativo. Rótulo de serviço contrastante, introdução completa. Não altera preços, funil, SEO, consentimento ou páginas alheias.
- QA Vite dev, Chromium 390/768/1440 normal e reduced-motion: 6/6 HTTP200, H1 único, canonical, FAQPage, sem overflow e sem pageerror, Enter abre sintoma. Scale observado no scroll 0→330: 1.02817→1.06366, 1.05333→1.07643, 1.06326→1.08104; reduced-motion sem animações. Fotos não representam atendimento OTI. Sem envio de lead. CI oficial, publicação e score ≥90 pendentes.
