# OTI — Segurança Eletrônica Comercial 360° — R1

**Protocolo:** `OTI-SEGURANCA-ELETRONICA-COMERCIAL-360-20261223-R1`

**Repositório:** `hrq16000/otecnicodeinformatica_2026`

**Branch desta rodada:** `hrq16000-a11y-jubilant-couscous`

**HEAD observado:** `8ea55152220848d891f55b58ab1601b76642ad0e`

**Base main/remota observada:** `8ea55152220848d891f55b58ab1601b76642ad0e`

**Tipo de entrega:** documental; nenhuma página, preço, rota, canonical, componente, schema ou funil foi alterado nesta rodada.

## 1. Decisão da rodada

Esta rodada registra oficialmente a expansão comercial de segurança eletrônica
para lojas e comércios, câmeras internas e externas, CFTV, prevenção de perdas,
controle de acesso e integração com redes e infraestrutura.

A missão é aditiva: aproveitar os recursos existentes, preservar PROJECTT e
não criar páginas duplicadas nem alterar produção nesta fase.

Itens desta entrega:

1. inventário das rotas e recursos existentes;
2. documentação oficial do protocolo;
3. mapeamento das ocorrências do preço antigo;
4. identificação das lacunas comerciais e de SEO;
5. plano de frentes independentes;
6. PR exclusivamente documental.

Não será implementada página nova nesta rodada.

## 2. Preservação da base existente

A base já contém uma vertical comercial de CFTV e uma campanha OTI × PROJECTT:

- `/cftv` — hub CFTV comercial;
- `/cftv/curitiba`;
- `/cftv/sao-jose-dos-pinhais`;
- `/cftv/litoral`;
- `/cftv/guaratuba`;
- `/cftv/araucaria`;
- `/cftv/campo-largo`;
- `/cftv/pinhais`;
- `/seguranca-eletronica` — campanha PROJECTT.

Essas URLs devem ser preservadas. Não renomear, remover, recanonicalizar ou
promover uma landing existente nesta rodada.

### Componentes e dados observados

- `src/pages/CFTV.tsx` implementa o hub atual.
- `src/pages/cftv/CFTVCityTemplate.tsx` concentra o template das páginas locais.
- `src/pages/cftv/*.tsx` fornece os parâmetros municipais.
- `src/pages/ProjecttSecurityCampaign.tsx` contém a apresentação cinematográfica
  da campanha PROJECTT.
- `src/pages/projectt/markup.html` contém o markup da campanha.
- `src/components/ProjecttFunnel.tsx` contém o funil próprio do PROJECTT.
- `src/lib/funnel/triageMachine.ts` oferece a máquina de triagem reutilizada.
- `src/assets/cftv-hero.jpg` é a imagem de apresentação local já usada pelas
  páginas CFTV.
- `src/lib/images.ts` associa `cameraSeguranca` a uma imagem externa Unsplash.
- `scripts/prerender-cities.mjs` espelha a metadata das oito rotas CFTV.
- `src/lib/localIndexPolicy.json` mantém `/cftv/` noindex.
- `src/routeTree.gen.ts` registra as rotas CFTV e PROJECTT.

## 3. Indexação e intenção observadas

Todas as rotas CFTV registradas no prerender estão declaradas `noindex,follow`
e fora do sitemap. O mesmo ocorre com `/seguranca-eletronica`, que é uma
campanha direcionada preservada como `noindex`.

`/cftv` é, portanto, uma base comercial existente, não uma página elegível ao
sitemap nesta configuração atual. `/seguranca-eletronica` possui uma identidade
comercial própria por meio de PROJECTT e não deve ser usada como página geral
de CFTV.

Consequência: futuro conteúdo sobre câmeras e CFTV precisa respeitar a
separação entre:

- intenção informativa;
- intenção comercial de CFTV;
- intenção comercial local;
- intenção de segurança eletrônica empresarial/PROJECTT.

Uma URL deve representar uma intenção única. Não criar lotes de bairro ou cidade
sem prova de demanda no Search Console.

## 4. Funil comercial observado

O hub CFTV atual usa links diretos para WhatsApp em CTAs do hero, oferta e
encerramento. O template local repete esse comportamento.

O funil PROJECTT já possui uma camada própria de qualificação e revisão:

- campos de empreendimento e contato;
- escopo de CFTV, controle de acesso e soluções relacionadas;
- localidade por componente oficial;
- resumo e revisão;
- registro antes da disponibilização do WhatsApp;
- contexto de origem e UTMs.

O funil CFTV não está integrado ao mesmo padrão e exige uma frente futura
isolada. Não transformar o WhatsApp genérico em primeiro destino desta expansão.

## 5. Referência comercial aprovada

Os seguintes valores iniciais foram aprovados para futuras implementações:

| Oferta | Valor inicial |
|---|---:|
| Câmera Wi-Fi interna | R$ 597,99 |
| Câmera Wi-Fi externa | R$ 797,99 |
| Kit 2 câmeras | R$ 1.297,99 |
| Kit 4 câmeras Full HD | R$ 1.897,99 |
| Kit 8 câmeras | R$ 3.297,99 |
| Kit 16 câmeras | R$ 5.997,99 |
| Diagnóstico CFTV | R$ 149,99 |
| Configuração de acesso remoto | R$ 149,99 |
| Instalação de câmera interna | R$ 199,99 |
| Instalação de câmera externa | R$ 299,99 |
| Revisão até 4 câmeras | R$ 297,99 |
| Revisão até 8 câmeras | R$ 497,99 |
| Revisão até 16 câmeras | R$ 897,99 |

Contratos desta rodada:

- são preços iniciais, não promessa de escopo fechado;
- viabilidade técnica e comercial deve ser confirmada;
- gravação contínua não significa monitoramento humano 24 horas;
- portaria, vigilância ou ronda não podem ser anunciadas sem confirmação
  operacional;
- nenhum valor poderá ser redigitado em componente, página ou schema;
- uma frente futura deve inserir os valores em `config/commercial-policy.mjs`
  ou em uma seção canônica aprovada antes de qualquer renderização.

## 6. Mapeamento do preço antigo

O preço antigo observado é `R$ 1.350` / `1350.00`, ainda associado ao Kit 4
no CFTV atual.

Ocorrências principais:

| Área | Exemplos |
|---|---|
| Hub CFTV | título, description, JSON-LD, hero, oferta e CTAs finais em `src/pages/CFTV.tsx` |
| Template local | JSON-LD, hero e CTA final em `src/pages/cftv/CFTVCityTemplate.tsx` |
| Páginas locais | Curitiba, São José dos Pinhais, Litoral, Guaratuba, Araucária, Campo Largo e Pinhais |
| SSR/prerender | títulos e descriptions espelhados em `scripts/prerender-cities.mjs` |

Exemplos não exaustivos:

- `src/pages/CFTV.tsx`
- `src/pages/cftv/CFTVCityTemplate.tsx`
- `src/pages/cftv/CFTVCuritiba.tsx`
- `src/pages/cftv/CFTVSaoJosePinhais.tsx`
- `src/pages/cftv/CFTVLitoral.tsx`
- `src/pages/cftv/CFTVGuaratuba.tsx`
- `src/pages/cftv/CFTVAraucaria.tsx`
- `src/pages/cftv/CFTVCampoLargo.tsx`
- `src/pages/cftv/CFTVPinhais.tsx`
- `scripts/prerender-cities.mjs`

O preço antigo permanece intacto nesta rodada e não deve ser considerado
revogado, substituído ou publicado até uma micro-PR comercial própria.

## 7. Lacunas comerciais

1. Não existe catálogo aprovado dos novos produtos/serviços na fonte comercial
   única.
2. O hub CFTV não oferece uma seleção clara entre câmera interna, externa,
   kits, diagnóstico, revisão e acesso remoto.
3. O CFTV atual não possui funil contextual equivalente ao PROJECTT.
4. Não há mensagem comercial separada para varejo, restaurantes, mercados,
   farmácias, escritórios, empresas e condomínios.
5. Não há CTA especial para prevenção de perdas no varejo.
6. Não há apresentação comercial própria para controle de acesso empresarial.
7. Não há integração explicitamente qualificada entre CFTV, rede, Wi-Fi e
   infraestrutura de informática.
8. O texto antigo afirma monitoramento 24h sem distinguir gravação contínua de
   vigilância humana; não deve ser reutilizado em nova copy comercial.

## 8. Lacunas de SEO e semântica

1. `/cftv` e suas páginas locais são noindex; uma expansão indexável precisa
   justificar intenção própria antes de mudar essa política.
2. Os templates locais podem produzir densidade superficial; não lançar lote
   adicional por variação geográfica.
3. Não há uma URL informativa confirmada para Wi-Fi 360°, DVR/NVR, gravação
   contínua, infraestrutura de rede ou controle de acesso.
4. Os artigos relacionados existentes devem ser revisados para profundidade,
   fontes primárias e links bidirecionais.
5. O schema atual contém valores antigos e precisa ser migrado pela fonte
   comercial única em uma frente própria.
6. Imagens externas e locais precisam ter proveniência/licença registradas antes
   de serem adotadas como novas capas.
7. A copy atual usa afirmações comerciais não verificadas em partes da página;
   claims proibidos devem passar pelo ledger e pelo gate correspondente.

## 9. Frentes independentes planejadas

Todas as frentes abaixo devem ser micro-PRs separadas e não esta entrega.

| Frente | Objetivo | Arquivos típicos | Dependência |
|---|---|---|---|
| F-S1 — Política comercial | Criar fonte canônica aprovada para os novos valores e condições | `config/commercial-policy.mjs`, fachadas e testes | autorização explícita já registrada nesta rodada |
| F-S2 — Catálogo CFTV | Seleção de câmera interna/externa, kits, diagnóstico e revisões | componentes CFTV e catálogo compartilhado | F-S1 |
| F-S3 — Funil CFTV | Triagem contextual e revisão antes do WhatsApp | CFTV, motor de triagem e analytics | F-S1 + contrato de CRM |
| F-S4 — Conteúdo informativo | Guia próprio sobre tipos de câmera, DVR/NVR e arquitetura | artigos, fontes, capas e hub | evidências/licenças |
| F-S5 — SEO local elegível | Apenas URLs com demanda comprovada e conteúdo próprio | sitemap, metadata, interlinks e testes | Search Console + F-S4 |
| F-S6 — Segmentos comerciais | Restaurantes, mercados, farmácias, escritórios, empresas e condomínios | landing ou blocos próprios conforme intenção | catálogo e funil validados |
| F-S7 — PROJECTT | Expandir a campanha sem misturar CFTV básico com segurança empresarial | campanha, funil e documentação PROJECTT | preservar noindex e separação |

## 10. Critérios de uma próxima implementação

Uma frente futura só pode avançar quando houver:

- uso exclusivo da configuração comercial aprovada;
- ausência de preço antigo em código/metadata/schema;
- distinção entre gravação, acesso remoto e monitoramento humano;
- funil acessível com retorno de foco e revisão explícita;
- dados pessoais fora de URL, analytics, logs e storage não autorizado;
- origem/UTMs sanitizadas;
- QA em 390/768/1440 e teclado;
- `prefers-reduced-motion`;
- imagens com licença, crédito e proveniência verificados;
- gates locais verdes;
- separação clara do escopo de PROJECTT;
- nenhuma alteração de canonical, slug ou sitemap sem aprovação.

## 11. Estado atual desta rodada

- **Feito:** inventário, documentação, mapeamento de preço antigo e plano por
  frentes independentes.
- **Em andamento:** PR exclusivamente documental desta rodada.
- **Pendente:** decisão humana sobre abertura de frentes, promoções de index,
  alteração comercial e integração funcional.
- **Bloqueado:** nenhuma implementação pode avançar sem micro-PR própria,
  fonte comercial aprovada e validação dos gates aplicáveis.
- **Não publicado:** esta rodada não altera a versão efetivamente servida.
