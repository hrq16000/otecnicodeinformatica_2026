# OTI-FILA-ZERO-F5-R9 — finalização mobile (05/12/2026)

Base R8 `8cfdc56178ff7ee061f7079da366dc33364f1a36`, PR #670. Dois candidatos incrementais, 15 R8 preservados, total **17** propostas F5; 39/39 artigos do inventário preservado. **Zero aprovação automática**. F4 recebe as evidências; F1 integra o delta.

## Capas e provas

| Artigo | Fotografia/autor | Licença |
|---|---|---|
| como-economizar-bateria-celular | [Smartphone Charging with Portable Power Bank](https://www.pexels.com/photo/smartphone-charging-with-portable-power-bank-37475677/) — Eleonora Vokueva | [Licença Pexels](https://www.pexels.com/license/) |
| como-instalar-aplicativos-celular-com-seguranca | [Hand Holding Smartphone with App Store Interface](https://www.pexels.com/photo/hand-holding-smartphone-with-app-store-interface-40898194/) — Andrey Matveev | [Licença Pexels](https://www.pexels.com/license/) |

- Páginas de origem e links oficiais de download conferidos; dimensões originais e hash SHA-256 calculados nos bytes baixados. Licença permite uso em blog e modificações, sem endosso; créditos voluntários foram registrados.
- Cada foto tem 6 variantes em `public/blog/`: JPEG, WebP, AVIF em 1200 × 630 e 768 × 403. Arquivos decodificados, redimensionados de pixels reais e sem EXIF/IPTC/XMP; nenhum preenchimento generativo. Original não versionado por privacidade e tamanho. A foto da loja de aplicativos mostra interface de referência de fabricante em outro idioma, não tutorial de uma loja específica.
- `OTI-FILA-ZERO-F5-R9-CAPAS.json`: dados de origem e licença, hashes de cada arquivo, dimensões, alt e créditos.
- `OTI-FILA-ZERO-F5-R9-CANDIDATOS.json`: delta F4 (2 candidatos somente), campos de governança propostos, referências R8 preservadas, links de ingresso, comparação lexical e hashes-base de todos os 39 artigos.

## Escopo e validação

- Os dois blocos de artigo receberam apenas caminho JPEG e parágrafo de crédito **antes do FAQ**, sem modificar texto anterior, título, data, fontes, lead, FAQ ou links; ao remover essas duas inserções o bloco é idêntico byte a byte ao R8.
- Comparação focal de todos os blocos do módulo comprova apenas os 2 slugs modificados. Outros 37 artigos R8, inventário e 15 candidatos R8 preservados. Os 13 legados CFTV/Preciso de Um não foram tocados.
- Teste focal `scripts/__tests__/fila-zero-r9-f5-mobile.test.mjs`: conteúdo histórico/hash, licença, links, 12 variantes, decodificação e metadados. Executar no SHA final e informar status real no PR.
- Não alterados: registro central, catálogo, preços, administração, Supabase, conectores, LPs congeladas, operação comercial. Nenhum deploy, publicação ou merge na main. Validação SSR/indexabilidade após promoção é responsabilidade da F4/F1; alt e atribuição propostos no handoff, não registrados centralmente nesta frente.

## Compatibilidade de integração F1

CI 47554927085 do HEAD anterior: 15/16 focais R9 passaram, incluindo os 12 binários e os dois blocos de conteúdo; TypeScript passou. O único erro foi a igualdade literal do hash histórico R8 após conciliação F4/F1 (substituição da URL antiga do anúncio Grok Build pela oficial). A comparação dos dois JSONs identificou exatamente 1 e 2 ocorrências, respectivamente, e nenhuma outra alteração. O teste atualizado aceita somente os hashes integrados observados e exige que a reversão dessa única URL produza os hashes históricos exatos; sobre a branch F5, os inventários R8 seguem idênticos. Nova CI necessária.
