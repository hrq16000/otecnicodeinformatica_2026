# Fila Zero — F3 R3 — estabilidade visual e hidratação

Código: OTI-FILA-ZERO-F3-R3-20261204 · PR #656 · branch `fix/fila-zero-f3-experience`
Base da rodada: `3999ea00197c2506ec4ad7086a63d471ea182880`. **HOLD/draft. Sem merge ou deploy.**

## Evidência e diagnóstico

- F3 [run 47463250753/job 145497080822](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47463250753/job/145497080822): 19 passaram, Blog loading falhou nas três tentativas. CLS 0,04867041015625 (limite 0,02). A seção seguinte subiu de y735 para y654 (81 px); conteúdo do masthead mudou de y217/422 px para y207/376 px; glow inferior deslocou-se e a onda reapareceu. Artefato 15907159107: trace do retry comprova CSS f5-editorial ausente do head inicial, solicitado ~1,80 s após o início do documento. Geometria coincide com regras de padding, título e lead do CSS lazy.
- F4 [run 47465111113/job 145503210967](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47465111113/job/145503210967): HEAD da PR #655 `fa6ae7c7871fb02988768820818dba58257501b3`, não #656. 19 passaram, Serviços loading flaky (reprovado pelo gate), CLS 0,020898931206597225 em 261 ms. Fonte anônima (DIV sem classe, id ou testid), retângulo [0,835,397,65] → [0,587,397,313]. Não atribuir causalidade exata a esse nó sem nova evidência. Artefato 15909905680: trace da repetição, HTML real contém conteúdo SSR, três CSS no head e CSS de Serviços pedido ~1,17 s após início do documento; filtros são ocultados no SSR e inseridos geometricamente na hidratação. São riscos concretos de layout tardio, não prova de que o DIV do primeiro erro seja um dos filtros.
- Não repetir auditorias R1/R2: identidade técnica, títulos com leitura estática, imagens licenciadas e motion opcional; manter composição da Home e LPs.

## Delta R3

1. Antecipar no chunk raiz os mesmos quatro stylesheets de apresentação opt-in (editorial, layouts comerciais, F3 e catálogo) já usados pelos consumidores lazy. Evitar segunda geometria no SSR → hidratação, sem duplicar regras ou alterar valores.
2. Serviços: preservar a indisponibilidade original dos filtros e busca FAQ (estado explícito `data-catalog-pending`, `aria-hidden` e `disabled`) até a hidratação; em navegador com scripting habilitado a caixa grid reserva o tamanho natural mesmo enquanto os controles estão indisponíveis. Com JS desligado, o fallback nativo sem controles permanece inalterado. Habilitação não insere/remove o bloco. Não alterar dados, filtros, consulta, textos ou regras comerciais. Aplicar equivalente à composição vencedora, incluindo select de equipamento e input de busca quando presentes.
3. Blog e PageHero: onda decorativa com dimensões intrínsecas 1440×60 e proporção responsiva explícita; sem deslocar conteúdo, alterar desenho ou ocultá-la.
4. RouteLoader: indicação semântica de carregamento, manter logo e reserva existentes; CSS da animação só quando a preferência permite, sem transição inline. Nenhum efeito novo.
5. Teste original permanece integral, CLS_MAX=0.02; registrar também medições verdes. Adicionar seis casos reais de módulos atrasados (Blog/Serviços × 390/768/1440), verificação de overflow/H1/hidratação, dois testes SSR sem JS (CSS efetivo e indisponibilidade de controles) e teste determinístico de geometria antes/depois de hidratação, segurando as respostas JS reais. Sem mock de resposta, alteração de snapshots, tolerância, delay original ou supressão do observador.

## Handoff obrigatório F1 (#658) e F4 (#655)

- Conciliar somente imports CSS no root existente (não substituir root, preservar bridge, scripts, consentimento, SEO e runtime). Manter os CSS da F3 e seletores sem aplicá-los a snapshots. Os arquivos de LP não são editados.
- Em `Servicos.tsx` da candidata #658/F5: manter **CatalogPhoto, preços, textos corrigidos, busca textual e ambos os filtros**, FAQ/schema/CTA contextual. Substituir `hidden={!hydrated}` somente nos wrappers `.oti-catalog__controls` por `data-catalog-pending={!hydrated ? "" : undefined}` e `aria-hidden={!hydrated || undefined}`; colocar `disabled={!hydrated}` nos inputs/selects dependentes de hidratação. Reaplicar a regra escopada em commercial-editorial.css (grid natural com visibility:hidden no estado previamente oculto; scripting:none mantém display:none), preservando a indisponibilidade sem JS. Não remover hidden de cards/perguntas filtrados. Importar CSS antecipado e conservar hunks de acabamento R1/R2 (relatório R2 § Conciliação). Nunca substituir arquivo pela versão F3.
- F4 mantém schemas regionais, textos comerciais e SEO; CSS e atributos geométricos separados. F2 segue dono da triagem. Não alterar motor ou fluxos.
- Não há alteração de snapshots congelados, Home, dados, dependências, workflows, orçamento, política comercial ou SEO.
- Estado: **implementação R3 em revisão; medições pós-correção pendentes dos checks no novo HEAD**. O gate visual original executa os casos focais no CI. Não chamar o CLS corrigido antes dos números; se surgir shift anônimo, conservar o artefato e obter identificação específica. F1 deve repetir no SHA consolidado, pois a segunda falha é de outra branch.
- Rollback seguro: revert do commit R3 na branch F3, sem reescrever histórico. Preservar PR draft.


## Correção do primeiro checkpoint R3

CI [47467458754](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47467458754), SHA `024188250de8d50fd8875fe37a475584723a098c`: unit 1.222 + integração 34 aprovados, Quality CI, Security, recurring e SSR real aprovados. E2E funcional falhou exclusivamente no contrato sem JS de filtros ocultos (Chromium e mobile, spec seo-sitemap-robots); o gate visual foi bloqueado por pré-requisito. Repor o atributo hidden e reservar a geometria SOMENTE com scripting habilitado, sem alterar teste funcional existente ou esconder qualquer conteúdo anteriormente visível. Matriz adicional testa caixa antes e depois da hidratação e preserva o fallback sem JavaScript. Revalidar SHA corrigido, sem atribuir as aprovações anteriores a ele.

## Evidência de execução e retificação do segundo checkpoint R3

HEAD `3f6e1ed95162b794249b682c46d9c4cbf7acd0a5`, [job visual 145512977617](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47468308480/job/145512977617). CLS **0,000** nas seis rotas originais em 1280 px, e Blog/Serviços em 390, 768, 1440 px: todas as oito medições alvo passaram (limite 0,02). 28/29 casos visuais passaram. O teste novo de reserva geométrica determinística falhou nas três tentativas: o wrapper permanecia display:none. Artefato 15911325253 confirma o CSS inicial contém a regra de reserva, mas o reset Tailwind em @layer base aplica `[hidden]:where(:not([hidden=until-found])){display:none!important}`; declarações importantes em camadas precedem as não-camadas. Não contornar com supressão do teste. Usar estado explícito de hidratação, sem atributo HTML hidden no wrapper (sem modificar hidden dos itens filtrados), e manter os controles naturalmente no grid com visibility:hidden apenas enquanto já estavam indisponíveis, sem JS display:none. Esta é a única retificação nova. Revalidar no HEAD seguinte.

No mesmo SHA: 1.222/1.222 unit + 34/34 integração; build com verify 36/36 e deploy:check 38/38; 408 rotas SSR sem falha, E2E funcional/axe 197 aprovados e 7 skips anteriores, Quality, Security, recurring, SSR real e performance-servicos verdes. Não atribuir essas execuções ao novo SHA. Sem deploy.
