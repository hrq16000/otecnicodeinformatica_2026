# OTI-FILA-ZERO-F3-R9 — saneamento focal do checker de intenção

Data: 05/12/2026. PR #671 (draft); branch `fix/fila-zero-r8-editorial-redes-seguranca`. Pai R8 preservado: `ae5784a1021d78aa706a16e7ee295225b2b6000a`. Handoff à F1/#658; não constitui homologação ou autorização de publicação.

## Causa e delta

- O auxiliar `scripts/check-content-intent.mjs` lia somente `src/data/blogPostsContent.tsx` e buscava apenas `to="..."`. Quatro artigos Linux existem exclusivamente em `src/data/blogSupplementalPosts.tsx`; suas pontes literais usam `<a href="...">`.
- Leitura das duas fontes com separação dos blocos por entrada. Quando o slug coincide, prevalece o suplementar, conforme a composição real em `src/pages/BlogPost.tsx`: base, suplementar, programático. Não mesclar links de versões substituídas. Nenhum nó do mapa R8 corresponde a artigo programático.
- O auxiliar valida o destino literal exato do `<Link to>` e do `<a href>`. Ausência real continua falhando; não aceitar prefixo, atributo não navegável nem ponte de artigo vizinho. A lógica remanescente (registro, unicidade, doorway, preço, tutorial comercial, título) não mudou. Sem exceção por slug. Não se alterou o mapa, registro, sitemap, relatórios auxiliares, regras oficiais ou conteúdo.
- Teste focal independente, usando Node nativo e fixtures isoladas: `node --test scripts/lib/content-intent.test.mjs`. Não se altera a configuração dos gates existentes.

## Evidência executada

Arquivos reais do HEAD R8 recuperados e conferidos por hash Git: checker, conteúdo principal, suplementar, mapa, registro e preços. Node v24.22.3.

| Caso | Resultado |
| --- | --- |
| Regressão focal com checker anterior | 1/5 PASS, 4/5 FAIL (exit 1) |
| Regressão focal com checker corrigido | 5/5 PASS (exit 0) |
| `node scripts/check-content-intent.mjs` no HEAD R8, antes | 36 URLs / 36 pares únicos; 6 falhas; exit 1 |
| Mesmo mapa/conteúdo R8, parser corrigido | 36 URLs / 36 pares únicos; 47 falhas reais de ponte em 20 artigos; exit 1 |

A primeira execução reproduziu exatamente as seis ocorrências relatadas pela F4: quatro falsos "artigo não existe", preço literal R$ 299,99 na versão manual do guia de formatação e ponte placa-mãe → teste de fonte. A correção elimina somente os falsos diagnósticos de inexistência. O preço literal histórico não está no corpo suplementar efetivamente renderizado (usa configuração de preços); não se modificou o conteúdo, o preço nem a regra: o teste negativo confirma que divergências de preço continuam bloqueadas em qualquer módulo. A ponte placa-mãe continua ausente. As demais pontes anteriormente consideradas presentes por pertencerem à variante manual substituída agora são checadas no corpo efetivo.

## Resultado por artigo Linux

| Slug | Localizado | Pontes presentes/declaradas | Resultado |
| --- | --- | --- | --- |
| `como-usar-rsync-backup-linux` | Sim, suplementar | 3/3 | PASS — nenhuma falha deste artigo |
| `como-configurar-ssh-seguro-linux` | Sim, suplementar | 1/3 | FAIL — 2 ausente(s) |
| `como-gerenciar-pacotes-apt-dnf-linux` | Sim, suplementar | 0/3 | FAIL — 3 ausente(s) |
| `comandos-linux-essenciais-iniciantes` | Sim, suplementar | 1/3 | FAIL — 2 ausente(s) |

## Pendências reais de pontes (R8 isolado)

- `como-formatar-pc-sem-perder-arquivos`: `/blog/quanto-custa-formatar-um-computador`, `/diagnostico-tecnico`, `/servicos/formatacao`.
- `quanto-custa-formatar-um-computador`: `/servicos/formatacao`, `/precos-e-politicas`, `/diagnostico-tecnico`.
- `o-que-e-informatica`: `/blog`.
- `informatica-basica`: `/blog`.
- `como-aprender-informatica`: `/blog/o-que-e-informatica`, `/blog/informatica-basica`, `/blog`.
- `memoria-ram-insuficiente-sintomas`: `/blog/quando-trocar-hd-por-ssd`, `/servicos/upgrade-ssd-ram`.
- `testar-memoria-ram-memtest86`: `/blog/codigos-de-erro-tela-azul-windows`, `/servicos/upgrade-ssd-ram`.
- `computador-entra-direto-na-bios`: `/diagnostico-tecnico`, `/servicos/manutencao-de-computador`.
- `erro-no-bootable-device-como-resolver`: `/blog/computador-entra-direto-na-bios`, `/blog/como-instalar-windows-11-do-zero`, `/blog/como-clonar-hd-para-ssd`, `/diagnostico-tecnico`.
- `troquei-o-ssd-e-o-pc-so-abre-a-bios`: `/blog/computador-entra-direto-na-bios`, `/blog/como-instalar-windows-11-do-zero`, `/servicos/upgrade-ssd-ram`.
- `botao-power-nao-funciona-jump-start-placa-mae`: `/servicos/manutencao-de-computador`.
- `curto-circuito-placa-mae-como-identificar`: `/blog/como-testar-fonte-de-alimentacao-pc`.
- `bios-corrompida-reset-cmos-atualizacao`: `/blog/computador-entra-direto-na-bios`, `/blog/curto-circuito-placa-mae-como-identificar`, `/diagnostico-tecnico`.
- `dispositivo-usb-nao-reconhecido-o-que-fazer`: `/blog/como-testar-fonte-de-alimentacao-pc`, `/diagnostico-tecnico`.
- `pendrive-somente-leitura-protegido-contra-gravacao`: `/blog/dispositivo-usb-nao-reconhecido-o-que-fazer`, `/blog/como-testar-restauracao-de-backup`, `/diagnostico-tecnico`.
- `historico-de-arquivos-windows-como-configurar`: `/blog/como-testar-restauracao-de-backup`, `/decisoes/backup-antes-da-manutencao`, `/servicos/backup-para-empresas`.
- `arquivo-corrompido-nao-abre-o-que-fazer`: `/blog/como-recuperar-dados-hd-com-defeito`, `/blog/historico-de-arquivos-windows-como-configurar`, `/servicos/recuperacao-de-dados`.
- `como-configurar-ssh-seguro-linux`: `/blog/comandos-linux-essenciais-iniciantes`, `/diagnostico-tecnico`.
- `como-gerenciar-pacotes-apt-dnf-linux`: `/blog/comandos-linux-essenciais-iniciantes`, `/blog/como-configurar-ssh-seguro-linux`, `/blog/como-instalar-ubuntu-do-zero`.
- `comandos-linux-essenciais-iniciantes`: `/blog/informatica-basica`, `/blog/como-configurar-ssh-seguro-linux`.

São 7 pontes Linux ausentes e 40 ocorrências fora desses quatro slugs. Não se deve reduzir `bridgesTo`, ignorar falhas nem usar a variante manual como fallback para declarar uma ponte presente. Validar as ocorrências na candidata integral F1 (o mapa F4 final contém 76 nós, distinto do mapa de 36 nós do HEAD R8), conciliar as pontes editoriais com os owners e, quando realmente faltantes, corrigi-las materialmente no corpo publicado/candidato. Não se afirma que os 47 achados correspondem ao estado final da integração.

## Preservação / limites

Os 14 guias recuperados na R8 permanecem byte a byte; nenhum arquivo em `src/` foi alterado. Os gates oficiais, R8, main, produção, funil, Home, motion, navegação, preços e banco não foram alterados. Build, deploy e validação integral da candidata F1 não foram executados nesta micro-rodada. Status F1: parser focal PASS, checker textual integral ainda FAIL; não tratar como liberação editorial.
