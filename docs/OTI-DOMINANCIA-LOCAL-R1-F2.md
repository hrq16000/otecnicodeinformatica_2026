# OTI Dominância local — R1/F2 (#409)

Base verificada: `9df563132b1130b4521981d9db17bdbcab8d0a66` (main, 08/12/2026).
Delta não concorrente às #706, #713, #715–720. Complementa o benchmark da #720
e o fechamento técnico R26/R29 da #409; não reinicia auditorias de campo.

## Evidência competitiva (páginas públicas)

Leitura em 08/12/2026, das páginas indicadas pelo proprietário, sem autenticação,
contratação, interação com perfis ou importação de dados da captura do Google.

| Fonte | Posicionamento e título observado | Oferta, profundidade e entrada |
| --- | --- | --- |
| [TCG Link](https://www.tcglink.com.br/) | Técnico de informática em Curitiba; título local direto, telefonia e busca comercial imediatas. | Visitas PF/PJ, hardware/software e estrutura de rede; texto curto por serviço e botões WhatsApp; depoimentos declarados pelo próprio site. |
| [A52](https://tecnicoinformaticacuritiba.tec.br/) | Técnico domiciliar; H1 explicita Curitiba e região; título enfatiza solução em casa. | Formatação, software, manutenção, montagem gamer, roteador e impressora; links de interesse e lista de bairros. |
| [A72](https://a72.tec.br/) | Técnico de informática em Curitiba no domicílio; título/H1 coerentes. | Seções dedicadas a gamer, backup, upgrades, Wi-Fi, impressora e atendimento residencial/PJ; navegação por serviço e CTA final. |

Os concorrentes descrevem ofertas próprias, não evidência independente de
qualidade, cobertura, prazo ou reputação. A leitura pública da landing
[OTI Curitiba](https://otecnicodeinformatica.com.br/tecnico-informatica-curitiba)
mostrou H1, descrição, triagem, FAQs, modalidades e links regionais. Não foi
identificado o SHA servido nem obtido status HTTP bruto de cada domínio externo.
Não confundir título recuperado e descrição de página com snippet efetivamente
selecionado por Google/Bing. Nenhuma medição de SERP geolocalizada, Maps, Ads,
tráfego ou posição orgânica consolidada nesta rodada.

## Matriz consulta → destino e intenção

Dados de título, H1, robots, canonical e corpo extraídos por HTTP do worker SSR
compilado da base Git; todos os destinos abaixo retornaram 200. TCG, A52 e A72
indicam relevância temática pela oferta publicada, não posição na SERP. Metadescrição
é resumo do conteúdo candidato ao snippet, não reprodução de resultado do Google.

| Intenção | Destino OTI | Title / H1 (caracteres title/descrição) | Oferta / snippet; entrada e links | Risco / concorrentes |
| --- | --- | --- | --- | --- |
| Técnico de informática Curitiba | `/tecnico-informatica-curitiba` | Técnico de Informática em Curitiba &#124; PC e Notebook / Técnico de informática em Curitiba para computador e notebook (50/165) | Diagnóstico, manutenção, SSD, redes, remoto e presencial; triagem contextual, bairros, serviços e políticas. | TCG, A52, A72. Home é marca/portal; Curitiba é aquisição local. Descrição longa não prova truncamento. |
| Assistência técnica de informática Curitiba | `/tecnico-informatica-curitiba` | Mesmo destino previsto acima. | Modalidades e critérios antes de contratação. Assistência multieletrônicos é outra intenção. | TCG, A52, A72. `/assistencia-tecnica-curitiba` responde 200, canonical próprio, **noindex** e fora do sitemap por política; não promover para termo genérico. |
| Técnico de informática São José dos Pinhais | `/tecnico-informatica-sao-jose-pinhais` | Técnico em São José dos Pinhais para Notebook e PC / Técnico em São José dos Pinhais para notebook, PC e informática para casa e empresa (50/130) | Formatação, conserto, SSD, redes e suporte PJ; triagem e bairros com logística sob confirmação. | A52/A72 anunciam região; não se comprovou operação específica em SJP. A landing não é clone de Curitiba. |
| Atendimento de informática em domicílio | `/atendimento-domicilio` | Técnico de Informática em Domicílio em Curitiba &#124; Atendimento / Atendimento técnico de informática em domicílio em Curitiba (61/131) | Avaliação no endereço, rede e equipamento, limites de bancada; CTA e ligações às políticas. | A52/A72 (ênfase principal), TCG (visita). Intenção de modalidade, não hub geográfico. |
| Manutenção/conserto de computadores Curitiba | `/servicos/conserto-pc/curitiba` | Conserto de PC em Curitiba &#124; Atendimento no Endereço / Conserto de PC de mesa em Curitiba (52/140) | Visita/coleta do gabinete, diagnóstico e orçamento; pai `/servicos/manutencao-de-computador` para escopo geral. | TCG, A52, A72. Local é logística; pai é escopo. CTA contextual corrigido. |
| Manutenção/conserto de notebook Curitiba | `/servicos/conserto-notebook/curitiba` | Conserto de Notebook em Curitiba &#124; Coleta ou Visita / Conserto de notebook em Curitiba (51/158) | Triagem, coleta combinada, bancada ou visita conforme diagnóstico; pai `/servicos/manutencao-de-notebook`. | A52/A72, TCG. CTA contextual corrigido. |
| Montagem PC gamer Curitiba | `/servicos/montagem-de-pc/curitiba` | Montagem de PC em Curitiba &#124; Compatibilidade, BIOS, fonte e testes / Montagem de PC em Curitiba (66/140) | Compatibilidade, peças, testes e garantia; pai `/servicos/montagem-de-pc`; acesso direto acrescentado na cidade. | A52/A72 (montagem destacada). Title técnico, não repetir montagem no destino de diagnóstico gamer. |
| Reparo / revisão PC gamer Curitiba | `/servicos/pc-gamer/curitiba` | PC gamer em Curitiba &#124; Travamentos, temperatura e upgrade / PC gamer em Curitiba: diagnóstico, revisão e upgrade (57/152) | Sintomas, temperatura, GPU, fonte e bancada; pai `/servicos/pc-gamer`. | A72, A52. Distinto de montar equipamento novo; ambos agora alcançáveis pelo hub. |
| Empresa de TI / suporte empresarial | `/empresa-de-ti-curitiba` (descoberta PJ); `/servicos/suporte-tecnico-empresarial/curitiba` (chamado/visita) | Empresa de TI em Curitiba &#124; Soluções para Pequenas Empresas / Soluções de TI para empresas em Curitiba (59/141); Suporte Técnico Empresarial em Curitiba &#124; Chamado e Visita / Suporte técnico empresarial em Curitiba (58/155) | Diagnóstico do ambiente, suporte, rede e manutenção; hub PJ remete a serviço geral e temas empresariais; serviço local explica chamados e visita. | TCG, A72/A52. Também há `/servicos/suporte-empresas/curitiba` (61/147; H1 Suporte de TI para empresas em Curitiba), indexável, triagem por impacto: potencial competição com chamado/visita. Ver encaminhamento abaixo. |
| Redes e Wi-Fi Curitiba | `/servicos/redes-wifi/curitiba` | Redes e Wi-Fi em Curitiba &#124; Atendimento no Local / Redes e Wi-Fi em Curitiba (48/141) | Instalação/ajuste, medição no imóvel; pai `/servicos/redes-e-wifi`. | TCG (infra/cabeamento), A72/A52. CTA e atalho no hub corrigidos. |
| Conserto/instalação de impressora Curitiba | `/conserto-impressora-curitiba` | Assistência Técnica e Conserto de Impressora em Curitiba / mesmo (56/153) | Marcas sob avaliação, papel, driver, Wi-Fi, independente, FAQ; links a sintoma, equipamento e rede. | A52/A72 (instalação forte), TCG (rede). Não confundir com impressora 3D ou guia de driver. CTA e atalho contextual corrigidos. |
| Montagem PC São José dos Pinhais | `/servicos/montagem-de-pc/sao-jose-dos-pinhais` | Montagem de PC em São José dos Pinhais &#124; Compatibilidade e testes / Montagem de PC em São José dos Pinhais (65/142) | Compatibilidade, BIOS, teste e logística local; link novo no hub SJP. | A52/A72 (oferta regional de montagem; operação SJP não provada). Não reutilizar copy Curitiba. |

### Expansão RMC conservadora

Hubs indexáveis já existentes, HTTP 200, canonical self, robots index/follow:

- Pinhais: `/tecnico-informatica-pinhais` (56/148; PC/notebook/Wi-Fi).
- Colombo: `/tecnico-informatica-colombo` (50/136; PC/notebook, redes e suporte empresarial).
- Araucária: `/tecnico-informatica-araucaria` (49/120; PC/notebook e empresas).
- Campo Largo: `/tecnico-informatica-campo-largo` (48/140; PC/notebook, rede e valor claro).

A área própria é Curitiba/RMC conforme triagem, agenda, modalidade e deslocamento.
O pacote GBP é mais conservador (Curitiba/SJP, demais dependem de atendimento
comprovado). Não promover municípios/bairros noindex nem assumir filial, loja,
equipes fixas, SLA ou parceiro disponível. As páginas não provam atendimento
concluído em cada localidade.

## Três correções demonstráveis

1. **Descoberta:** no corpo SSR da landing Curitiba, 0 → 6 links diretos para os
   destinos locais de PC, notebook, montagem, gamer, redes e impressora; em SJP,
   0 → 5 para PC, notebook, montagem, redes e chamado PJ. Mantidos links globais
   de escopo, bairros e modalidades. São 11 links para rotas já canônicas,
   sem promoção nem criação de slug.
2. **Entrada serviço×cidade:** o template `ServicoCidadePage.tsx` tinha dois
   botões com `window.open(wa.me)`, sem href, sem contrato de triagem no HTML
   e capazes de pular a revisão se o bridge já estivesse carregado. Agora usa âncoras `portalCta` com intenção, origem exata,
   identificador de serviço, município como sugestão, UF e posição única do CTA.
   Mensagem não pede disponibilidade "hoje". 0 → 2 entradas por página amostrada.
3. **Impressoras:** 4 botões com chamada direta a window.open foram substituídos pelas quatro
   entradas contextuais existentes (descrição e consulta de atendimento, hero
   e final). 0 → 4 âncoras SSR. Sem presunção de visita, preço, confirmação ou
   credenciamento. A rota alimenta a regra de equipamento da triagem existente.

Nenhum motor, preço, canonical, política de indexação, página congelada, fluxo
de confirmação, contrato comercial, workflow ou configuração de entidade
alterado. Links de fallback usam `whatsappLink` da configuração canônica, não
novo número literal no frontend.

## Entidade digital e fontes externas

| Campo | Fonte/determinação |
| --- | --- |
| Nome | `config/brand.ts` (via siteConfig): O Técnico de Informática; pacote GBP antigo ainda diz Técnico em Curitiba. Divergência documental, não importar automaticamente. #720/F1 detém identidade compartilhada. |
| Telefone | `config/contact-policy.mjs` e `config/contact.ts` aprovam 5541997452053 no deep link e E.164 JSON-LD. O número visto na captura do Google não foi validado como atual. |
| Endereço | SAB: somente endereço administrativo privado para verificação quando necessário. JSON-LD declara localidade/UF/país, não rua nem recepção. Nunca afirmar loja ou atendimento com balcão. |
| Área | `config/geography.ts`: Curitiba, SJP, RMC; pacote GBP conserva Curitiba/SJP até prova operacional nas demais cidades. |
| Categorias | Pacote `docs/gbp-pacote-canonico.md`: reparo de computadores como principal, secundárias aderentes conforme catálogo. Não confundir categoria GBP com Schema.org LocalBusiness/Service. |
| Horários | Pacote GBP 4I: seg–sex 08:30–18:00, sáb 09:00–13:00, dom fechado; emissão de schema depende de `VITE_BUSINESS_HOURS` válido, sem default. Não houve confirmação externa do perfil nem dos horários efetivamente publicados. |
| Instagram e Facebook | #720 documenta autorização para [Instagram](https://www.instagram.com/otecnicoinformatica) e [Facebook](https://www.facebook.com/OtecnicoDaInformatica/). Main base `sameAs: []`; pendência já tratada na #720, não duplicada. |

### Dados GSC / Bing e aquisição

`public/gsc-local-status.json` da base contém amostra histórica de 24/08/2026:
Boqueirão e Pinheirinho INDEXED; Cajuru e Cidade Jardim/SJP NO_DATA. Não prova
indexação atual. `gsc-local-status.mjs` executado isoladamente sem credenciais
produziu 4 UNKNOWN, disponivel=false; sem acesso ao gateway, sem sobrescrever
snapshot histórico. Não há export autenticado atual de GSC/Bing disponível nesta
execução GitHub. Nenhum número de impressão, clique, CTR, posição, Maps, anúncio
ou lead inferido. Para aceite #409, comparar 28 dias equivalentes por query/URL,
device, país, mesma regra de amostra, separar orgânico de Maps e Ads; cruzar
clique qualificado com etapas reais (não confundir WhatsApp com venda).

## Validação e fronteiras

- `npm run build` antes e depois: OK. Worker SSR executado localmente via
  adaptador HTTP de teste; nenhuma credencial/serviço externo.
- 19 destinos amostrados HTTP 200, H1 único, titles/descriptions, canonical self
  e meta robots conforme política (18 index/follow + 1 noindex/follow).
  Rota inventada de controle: HTTP 404, não soft 404. Não é uma medição da produção.
- `check-local-service-intent.mjs`: OK, 69 rotas, 614 pares, Jaccard máximo 0,286;
  avisos de H1 por topônimo já previstos pelo gate, sem relaxamento.
- `check-local-neighborhood-intent.mjs`: OK, 94 âncoras.
- `check-local-interlinking.mjs`: OK, mãe ⇄ cidade/bairro e serviços.
- `check-local-doorway.mjs`: OK, HOME×Curitiba intro 0,000 e corpo 0,020.
- `check-local-index-policy.mjs`: OK, 84 rotas (robots/canonical/sitemap).
- `check:internal-links`: OK; `check:orphan-ratchet`: 0/0; `check:cannibalization`: OK
  para 19 páginas P0 (avisos de proximidade PJ e modalidades não são ranking).
- `check:trust-claims`: OK. ESLint sem regra de formatação: zero erros; ESLint completo
  indicou dívida de formatação dos arquivos legados, não reformatados em massa.
- `check:cta-funnel`: OK (tracking, política e proteção do CTA).
- Spec `e2e/local-commercial-entry-r1.spec.ts`: 16/16 aprovados em Chromium desktop e mobile (12 verificações HTTP SSR + 4
  verificações de abertura hidratada da triagem sem popup, saída externa ou
  geração de lead). A primeira execução esperou incorretamente o bridge lazy
  antes do clique; corrigida a espera para a prontidão do listener de intenção e
  reexecutada integralmente sem relaxar as asserções. QA com UTMs e rede externa bloqueada.

## Handoff e residual

- **F1/#717 (catálogo):** duas rotas indexáveis PJ do mesmo pai
  (`/servicos/suporte-tecnico-empresarial/curitiba`, `/servicos/suporte-empresas/curitiba`)
  têm H1 e promessa de triagem/visita próximos, embora introduções e escopos
  distintos. Risco semântico, sem comprovação GSC de alternância por query.
  Delimitar chamado continuado versus incidente pontual no mapa de intenção,
  comparar a distribuição real por query e só então decidir se uma consolidação
  autorizada é necessária. Não modificar registro central, URLs, sitemap ou
  arquivos reservados; não direcionar indiscriminadamente ambas pelo mesmo rótulo.
- **F1/#720:** nome antigo no pacote GBP e ausência do sameAs na base já estão
  na frente de identidade. Preservar a fonte aprovada e revisar publicação,
  horário, categoria e telefone no ambiente operacional pelo titular.
- **F1/#713–719:** preservar a homologação focal e verificar regressões visuais na integração
  das candidatas; o delta usa o mesmo contrato `portalCta`. Não redesenhar
  páginas F3 e catálogo #717, nem duplicar revisões do motor #716/#718.
- **#483/#518:** status da versão servida, indexação atual, métricas operacionais
  e ranking seguem pendentes. Não fechar #409 por CI verde, não publicar.
