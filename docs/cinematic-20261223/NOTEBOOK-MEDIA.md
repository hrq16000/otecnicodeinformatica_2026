# Notebook — mídia real e derivativos
Diretório: public/fotos/cinematic-notebook. Fotos editoriais de terceiros, não são caso de cliente ou técnico OTI. Todas as imagens têm recorte/otimização, sem IA. Sem par antes/depois verificado.
| Arquivo | Fonte/autor/licença | Alt |
|---|---|---|
| hero.webp 1000×1150, hero-mobile.webp 640×580, social.jpg 1200×630 | [Alexey Demidov](https://www.pexels.com/photo/opened-laptop-motherboard-close-up-view-32602486/) · [Pexels](https://www.pexels.com/license/), recorte/compressão/composição social | Detalhe real de placa de notebook aberto sobre bancada |
| dust.webp 800×960 | [Nodin Cutfeet](https://commons.wikimedia.org/wiki/File:Macbook_Pro_Fan_Dust.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recorte/compressão | Ventoinha de notebook aberta com poeira visível |
| heatsink.webp 1000×680 | [Saud](https://commons.wikimedia.org/wiki/File:Laptop_Heatsink.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); derivativo sob CC BY-SA 4.0 | Módulo de refrigeração de notebook com ventoinha e aletas |
| process.webp 1050×700 | [Elias Gamez](https://www.pexels.com/photo/a-hand-fixing-the-internal-parts-of-a-laptop-10558598/) · Pexels | Mãos trabalhando na parte interna de notebook aberto |
OG/Twitter social é composição própria, com fotografia licenciada, sem preço estático. 

## QA preliminar (candidato combinado R3/R4)
- Navegador Chromium local, requisições externas bloqueadas, fixture de ambiente local; três larguras reais 390, 768 e 1440, 3 tomadas por largura após ajustes mobile. HTTP 200, H1 único, 13 FAQ, overflow horizontal 0, sem erros de página capturados; conteúdo responsivo e animações desligadas em reduced-motion.
- TypeScript `tsc --noEmit` passou antes do ajuste CSS mobile; teste unitário contextual 8/8 passou. A auditoria de Lighthouse, contraste, CLS, SSR/JSON-LD completo, sitemap, links de entrada e GEO não está homologada.
- Na primeira abertura mobile, a camada LGPD global pode cobrir parte da oferta; não foi modificada nesta frente. Após hidratação e opção de recusa já registrada na fixture, o contexto de sintoma chegou ao atributo da CTA. Abertura do diálogo testada sem envio ou comunicação externa.
- Fotos de fontes licenciadas, não de atendimento OTI; comparação real antes/depois e animação 3D de alta fidelidade permanecem pendentes. Motion atual é 2.5D em CSS. Sem pontuação inventada, sem merge/publicação; CI exigido no HEAD final.
