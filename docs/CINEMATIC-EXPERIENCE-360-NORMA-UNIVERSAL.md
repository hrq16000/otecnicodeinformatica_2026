# Cinematic Experience 360° — Norma mínima universal de experiência, conteúdo e conversão

**Protocolo:** OTI-CINEMATIC-EXPERIENCE-360-20261223-R2  
**Decisão do proprietário:** 23/12/2026. **Aplicação:** OTI, 0WEB, portfólios e demais portais do ecossistema, novas páginas e evolução das existentes. Este documento complementa PX360/Cinematic Motion 360°, não substitui regras comerciais, contratos, acessibilidade, GEO ou SEO próprios do portal. Nesta rodada: documentação e arquitetura; nenhuma alteração de produção.

## 1. Princípio obrigatório

Cada página deve funcionar como uma experiência premium própria, memorável e compartilhável, não como um template com troca de nome, cor, fotos ou título. Aplicar direção artística e narrativa proporcionais à finalidade: páginas comerciais/editoriais devem ter cenas, profundidade e movimento contextual; páginas utilitárias, checkout, formulários e administrativos devem preservar rapidez, foco, acessibilidade e identidade, sem efeitos que atrapalhem a tarefa. Reutilizar infraestrutura funcional (tokens, SEO, acessibilidade, funil, GEO, componentes de serviço) é desejável; reutilizar a composição visual e a narrativa de páginas irmãs não é.

A referência é o nível de acabamento, não copiar identidade, layout, material proprietário ou reproduzir promessas de terceiros:

- [Apple — MacBook Pro](https://www.apple.com/macbook-pro/): objeto protagonista, precisão, iluminação, escala, profundidade, detalhes e hierarquia editorial.
- [Awwwards](https://www.awwwards.com/): direção de arte autoral, composições singulares, qualidade de interação.
- [Igloo Inc — Awwwards](https://www.awwwards.com/sites/igloo-inc): imersão, transições conectando ambientes, 3D e narrativa contínua; não copiar estética.
- Publicidade premium da categoria: macrofotografia, textura física, iluminação controlada, materialidade real, direção de arte, enquadramento e edição profissional. Para comércio real, imagens do negócio e dos produtos quando disponíveis e reutilizáveis; confirmar origem, licença e contexto. Fotografia editorial identificada como tal; jamais apresentar foto gerada ou de terceiro como loja, cliente, técnico ou resultado real.

### 1.1 Direção artística dinâmica e repertório vivo — adendo de 23/12/2026

**Ambição de acabamento:** o exemplo [Lando Norris](https://landonorris.com/) e o [estudo do estúdio responsável](https://www.itsoffbrand.com/our-work/lando-norris) orientam a integração entre identidade, fotografia protagonista, hierarquia, ritmo de cenas, interação e continuidade em mobile. Não se trata de repetir esporte, paleta, tipografia, componentes, efeitos, marca ou conteúdo de terceiros. A exigência é uma experiência com assinatura própria, na intensidade apropriada ao propósito de cada página, não um conjunto fixo de efeitos.

| Repertório de referência | Gramática a investigar e reinterpretar |
| --- | --- |
| Lando Norris, Apple, [Awwwards](https://www.awwwards.com/) e [Igloo Inc](https://www.awwwards.com/sites/igloo-inc) | Direção de arte, abertura memorável, luz/materialidade, narrativa em capítulos, escala, profundidade e movimento ligado ao conteúdo. |
| [Astro Themes](https://astro.build/themes/), [ThemeForest](https://themeforest.net/category/site-templates), [Webflow](https://webflow.com/templates) e [Framer](https://www.framer.com/marketplace/templates/) | Repertório de composições, sistemas editoriais, navegação, interação responsiva, transições e padrões adequados a cada setor; não importar o esqueleto de um catálogo. |
| [Elias Rocha — Digital Universe](https://eliasrocha.com/#catalogo) | Ritmo cinematográfico de produtos e serviços: cada assunto como cena com contexto, escala, camadas e tipografia próprias; não reproduzir um template adquirido ou de prévia. |

Essas fontes ficam classificadas como **REFERENCE_ONLY** nesta norma, conforme o [método OTI de seleção de referências](agent-tools-selection-2026-11-21.md). Reconsultar na rodada, selecionar referências pelo objetivo da página e registrar o que será reinterpretado e o que será descartado. A observação de uma demonstração não prova licença de reutilização de código/mídia, segurança, desempenho ou acesso a plano pago. Não contratar, instalar bibliotecas, importar tema, clonar interface, reutilizar assets proprietários ou migrar stack por esta norma. Qualquer ADAPT/USE de código ou mídia depende de análise de direitos, custo, SSR, acessibilidade, segurança e rollback, respeitando `AGENTS.md`.

**A assinatura da página é verificável:** descrever em uma frase a metáfora/cena protagonista, a composição de abertura, a linguagem fotográfica, as transições entre capítulos e o comportamento próprio em mobile; comparar pelo menos duas páginas irmãs (ou portfólios de negócios diferentes). Remover mentalmente logos, nomes e cores: se continuam sendo o mesmo layout ou sequência, a direção deve ser refeita antes de publicação. Reusar infraestrutura e regras de negócio, não a composição narrativa. Para superfícies informativas, utilitárias e administrativas, a mesma exigência se traduz em clareza, foco e interação útil, sem cinematografia que esconda a tarefa ou viole a intenção editorial.

## 2. Padrão visual e de interação bloqueante

1. Brief autoral antes de implementar: público/intenção, promessa comprovada, história, ponto focal, referência, paleta, materiais, iluminação, tipografia, geometria, comportamento de scroll e direção mobile. Comparar a página com irmãs; a diferença deve existir mesmo retirando logo, títulos e cores.
2. Hero com objeto/serviço/negócio protagonista e CTA legível no primeiro viewport. Nada de hero genérico com cartão sobre degradê, ícones aleatórios e fotografia de banco repetida.
3. Cada cena precisa apresentar um novo detalhe ou decisão; alternar escala, perspectiva, composição e ritmo, não repetir uma sequência de cards iguais. Scroll 3D, paralaxe, transformações em camadas, transições e microinterações têm função narrativa. Usar 3D real ou uma composição 2.5D coerente; não chamar simples rotação de "experiência 3D". Textura, sombras, profundidade e luz devem ser convincentes.
4. Visualizações de produto, processo e transformação quando pertinentes: comparador antes/depois acessível e baseado em par real/comprovado; desmontagem/etapas progressivas no scroll; representação térmica e fluxo de ar explicitamente didáticos quando simulados; macro de peças e instrumentos; humanização mediante fotos reais e autorizadas do trabalho, sem depoimentos ou resultados inventados. Para outros setores, adaptar esses recursos ao processo real (produto, ambiente, textura, percurso, transformação, escolha).
5. Movimento deve ter fallback estático completo, respeitar prefers-reduced-motion e não prender scroll/foco; interação acessível pelo teclado e toque. Vídeo e áudio quando úteis, carregados sob demanda/desmutáveis; reprodução sujeita às políticas do navegador; não ocultar oferta/CTA atrás de intro. Sem bloqueio de leitura, CLS, contraste insuficiente ou sobreposição de avisos.
6. Três composições verificadas em 390/768/1440 px, com capturas do primeiro quadro e ao menos duas posições relevantes de scroll em cada resolução; teste do fallback, menu, teclado, contraste, botões, conteúdo e funil. Não confundir preview, build, merge e publicação.

## 3. SEO e conteúdo — enriquecimento exponencial com utilidade real

Cada página com intenção e papel definidos no mapa do portal. Reaproveitar e ampliar conteúdo existente, evitando criar URLs duplicadas/canibalização. Termos curtos e longos trazem clareza, não repetição artificial:

- Pesquisa de termos-curtos (serviço, categoria, produto, problema, cidade quando pertinente) e cauda longa em linguagem natural (sintoma + contexto + solução/decisão + localização quando cabível). Organizar grupos por intenção informacional, diagnóstica, comparativa, comercial e local. Escolher títulos, H2, FAQ e links conforme a intenção do visitante; não fazer listas invisíveis de palavras-chave ou páginas doorway.
- Conteúdo único e substantivo: resposta objetiva, o que acontece, causas plausíveis, sintomas, como distinguir, o que testar com segurança, o que evitar, riscos, quando procurar um profissional, processo, limites, resultado esperado realista, reparo versus troca, exemplos verificados, condições comerciais, CTA e FAQ. Não impor contagem artificial de palavras: completar todas as perguntas relevantes.
- Para páginas de produtos/negócios, catálogo contextual, diferenciais verificáveis, uso, fotos reais, localização/endereço de estabelecimento físico e mapa, atendimento, formas/condições confirmadas, perguntas de compra. Para serviços técnicos, descrever diagnóstico, escopo, limitações, insumos, segurança, componentes e decisões.
- Fotografia técnica e multimídia com função, texto alternativo descritivo, dimensões reservadas, formatos modernos e carregamento econômico. Não afirmar que uma foto ou uma simulação comprova resultado real.
- Metadata e SEO técnico: H1 único, title/description coerentes, canonical existente, index/follow conforme política do portal, conteúdo SSR, breadcrumbs, sitemap, imagem social original, interlinks contextuais bidirecionais, schema apropriado (FAQPage apenas para pergunta/resposta visível; Service/Product/LocalBusiness somente mediante fatos). Não ativar index em rota bloqueada só para ganhar volume. Monitorar Search Console após publicação, sem prometer ranking/indexação.
- Sem preços, qualificações, avaliações, números, benchmarks, testemunhos ou garantias inventados. Usar fontes primárias quando houver alegação técnica. A oferta e a localização não devem ficar subordinadas ao efeito visual.

### 3.1 Regras universais de publicação social, malha e indexação (decisão expressa adicional)

- Imagem social **obrigatória em toda página pública** de todos os projetos, portais e portfólios. Asset original da página, legível no compartilhamento (preferência 1200×630), identidade visual específica; `og:image`, dimensões/alt, `twitter:card` e imagem; URL HTTPS absoluta, resposta 200, MIME correto, teste de preview. Não usar genericamente a mesma imagem da Home em todo o portal nem imagens de produto como se fossem outro negócio.
- Nenhuma página pública indexável deve ficar órfã: entradas contextuais vindas do hub/categoria/serviços/problemas/equipamentos/artigos e links de saída relevantes, breadcrumbs e navegação acessível. Auditoria de grafo: toda URL pública elegível alcançável desde a Home ou hub por links HTML rastreáveis; sem links quebrados, auto-links artificiais ou nuvem de links. Entre portais, links e conectores contextuais somente quando o serviço/entidade é pertinente, sem trocar titularidade de catalogos, contatos ou regras comerciais.
- **Index ON por padrão nas páginas públicas elegíveis**, canonical correta, `index,follow`, inclusão no sitemap fonte/produção, robots permitindo rastreamento e verificação na URL oficial. Novas páginas públicas só concluem entrega com esse conjunto comprovado. Áreas privadas/admin, previews, páginas duplicadas/redirect, checkout e rotas técnicas não entram no index/sitemap. Para legado com exclusão SEO deliberada, inventariar motivo, resolver conteúdo/duplicidade e homologar a mudança antes de ativar; não publicar páginas vazias/doorway. Search Console e inspeção URL verificam descoberta; não confundir index ON com indexação efetiva.
- SEO agressivo significa cobrir intenções, termos curtos e perguntas/frases longas reais com alta utilidade, FAQ, imagens e estrutura semântica. Proibido keyword stuffing, texto escondido, claims fabricados ou clonagem de conteúdo; qualidade por URL vem antes de volume.

## 4. Conversão, operação e GEO

CTA contextual abre o funil existente do serviço/negócio, não página genérica de contato. Reutilizar dados selecionados (sintomas, produto, contexto, serviço/horário). Cidade/UF detectadas e preenchidas quando disponíveis, correção manual sempre possível, GPS opcional mediante consentimento; bairro aproximado não apresentado como exato. Revisão, permissão e ação explícita antes de enviar ao WhatsApp; não disparar testes externos. Preços, regras de horário, logística, consentimento e dados seguem fonte canônica do portal; preservar funis existentes. Para portfólios 0WEB, cumprir regras de marca, widget/pop-up, mensagem padronizada e endereço físico da empresa quando confirmado.

## 5. Scorecard mínimo (90/100 + gates obrigatórios)

Avaliar com evidência humana e técnica, registrar pontuação antes/depois:

| Dimensão | Pontos |
|---|---:|
| Direção artística autoral | 15 |
| Fotografia/multimídia | 15 |
| Motion e profundidade | 15 |
| Mobile individualizado | 15 |
| Storytelling | 10 |
| Interatividade | 10 |
| Conversão | 10 |
| SEO e GEO | 5 |
| Desempenho e acessibilidade | 5 |
| **Total** | **100** |

Aceite visual >=90/100, com justificativa e capturas por página. Não chamar critérios não avaliados de aprovados. Mesmo com 90+, são bloqueantes: página autoral (não clone), veracidade, direitos de mídia, ausência de quebra visual/funcional, acessibilidade e reduced-motion, links/funil testados sem envio, preços/condições/canonical/robots conforme fonte, SEO SSR, build/typecheck e gates CI pertinentes verdes. Performance mantém os limites existentes, sem enfraquecer gates. Não alterar produção antes de validação. QA de mudança com captura 390/768/1440, duas cenas, fallback estático, teste de navegação e conversão; verificar SHA publicado, URL oficial, vitrine/sitemap quando aplicável.

### 5.1 Evidência visual e rastreabilidade da rodada — adendo de 23/12/2026

A entrega concluída exige três resultados independentes: **nota visual humana fundamentada ≥90/100**, **gates técnicos pertinentes aprovados**, **publicação verificada no domínio oficial**. Os dois primeiros são exigidos na homologação da candidata, antes do merge; o terceiro só pode ser confirmado após o deploy. Uma nota técnica Lighthouse alta não comprova direção de arte; CI verde não aprova composição ou animação; merge não comprova deploy. Uma melhoria isolada ou evidência herdada de outro SHA não satisfaz o aceite completo.

- Comparar capturas reais do antes/depois em 390/768/1440, com identidade, oferta e CTA legíveis, pontos focais, duas ou mais cenas de scroll e ausência de oclusão. Para motion, registrar sequência antes/durante/depois ou vídeo curto/inspeção de estados de transformação e progresso durante scroll; uma imagem estática não prova animação nem 3D. Testar também reduced-motion, scroll/teclado/toque e fallback sem JS quando aplicável.
- Na PR ou roadmap existente, registrar rota, intenção, briefing e referência selecionada, SHA de base + HEAD candidato exatos, limites de escopo, comparações com páginas irmãs, direitos e procedência da mídia, capturas/trace e viewport, nota por dimensão com justificativa, gates/run IDs e evidência funcional sem envio real. Marcar `não verificado` ou `bloqueado` quando faltar prova; não elevar notas por intenção, usar imagens de outro candidato ou mascarar falhas.
- Continuar o trabalho por micro-rodadas reaproveitando PR/branch e documentação já existentes; separar responsável, dependências, próximo passo e bloqueios, sem abrir norma paralela nem duplicar trabalho concorrente. Estados distintos: planejada → candidata → homologada → integrada → publicação confirmada; atualizar SHA e estado após qualquer mudança material. A documentação não autoriza merge, alteração comercial, índice indevido, gasto ou intervenção em infraestrutura.

## 6. Primeiro lote piloto OTI: três experiências, três composições

Não abrir três URLs novas. As páginas de limpeza já existem e a landing PC Gamer também: `src/routes/servicos_.pc-gamer.tsx` aponta a `legacyRouteElements["/servicos/pc-gamer"]` → `ServicoCore slug="pc-gamer"`. Reaproveitar a rota canônica [PC Gamer](https://otecnicodeinformatica.com.br/servicos/pc-gamer), seu conteúdo e links, em vez de criar outra rota concorrente. A página [Montagem de PC](https://otecnicodeinformatica.com.br/servicos/montagem-pc) mantém sua intenção própria e recebe interlink pertinente; preservar política SEO atual. Migrar o bloco Gamer da limpeza convencional para CTA contextual com link ao hub, sem quebrar a âncora `#gamer` existente.

| Página | Identidade e sequência exclusiva | Oferta |
|---|---|---|
| /servicos/limpeza-interna-notebook | Precisão invisível: grafite/titânio/azul glacial, macro editorial lateral, abertura progressiva, dissipador, antes/depois verificado, procedimento e agendamento | R$189, pasta inclusa, no endereço; deslocamento confirmado |
| /servicos/limpeza-interna-computador | Engenharia do fluxo: gabinete convencional real, preto/cobre/laranja térmico, cortes e ventilação, filtros, limpeza/revisão, CTA para convencional; Gamer no hub independente | R$169 convencional, pasta inclusa, no endereço; deslocamento confirmado |
| /servicos/pc-gamer | Performance sob controle: visual esportivo técnico, mídia real de GPU, CPU, RAM, circuito e cabos, hero panorâmico com bancada/gabinete protagonista, laboratório de sintomas interativo, trajetória de inspeção em camadas e pontos de upgrade | Montagem gamer a partir de R$389 na fonte canônica; limpeza/manutenção gamer conforme oferta aprovada a partir de R$389, diagnóstico/atendimento inicial conforme tarifa canônica; peças e serviços adicionais sob orçamento aprovado |

### 6.1 PC Gamer não é apenas limpeza

Hub completo de construção, diagnóstico, manutenção, reparos e evolução de desempenho, com trilhas que carregam contexto para o funil:

- Montagem personalizada, orçamento e planejamento por uso (jogos, streaming, criação), compatibilidade CPU/GPU/placa-mãe/RAM/SSD/fonte/gabinete/refrigeração; configuração e testes reais se o serviço os inclui.
- Diagnóstico de queda de FPS, stutter, instabilidade, tela preta, artefatos, reinício/desligamento sob carga, temperatura/ruído, boot e memória; diferenciar limitações de software/hardware, refrigeração, alimentação, gargalo e armazenamento. Não prometer FPS, graus ou duração sem medição.
- Manutenção preventiva, limpeza de filtros, ventoinhas e gabinete, inspeção de dissipadores, revisão de fluxo de ar e refrigeração, pasta térmica premium, pads térmicos quando compatíveis; avaliar water cooler/fonte sem promessa de reparo universal.
- Reparos delicados: pinos tortos de processador ou soquete, contatos danificados, problemas de encaixe e inspeção de placa-mãe; não prometer recuperação de dano físico sem diagnóstico, riscos e aprovação. GPU, memória, armazenamento, fonte e outros componentes: avaliação, possibilidade de reparo ou substituição conforme diagnóstico, sem alegar capacidade especializada não confirmada.
- Upgrade/otimização: plano priorizado por orçamento e diagnóstico; avaliar CPU/GPU/RAM/SSD/fonte e refrigeração; separar atualização de drivers/configuração de correção física. Sem empurrar troca desnecessária nem overclock inseguro.
- Pasta térmica: proprietário solicita utilização de produto de alta qualidade e destaque a garantia de cinco anos. Antes da apresentação pública, comprovar qual produto, termo/fabricante ou garantia comercial assumida, cobertura e exclusões; separar garantia do insumo da garantia do serviço. Não declarar que pasta inferior sempre falha em três meses; explicar que durabilidade depende do composto, armazenamento, aplicação, temperatura e condições de uso. Não inventar marca nem medir temperaturas fictícias.

### 6.2 Storyboard Gamer (diferente dos dois pilotos)
1. Abertura panorâmica: gabinete aberto e iluminação técnica, chamada "Seu PC Gamer perdeu desempenho?" e escolhas montagem / diagnóstico / manutenção / upgrade / reparo.
2. Laboratório de sintomas: escolha do visitante (travando, desligando, aquecendo, sem vídeo, pino torto, projeto novo); mapa visual que destaca área pertinente e explica possíveis causas; sem diagnóstico definitivo automático.
3. Close macro: conectores, dissipação, pasta e encaixe CPU; camadas e vistas progressivas, com fallback e rótulos. Caso haja fotos antes/depois reais autorizadas, comparador com contexto e sem prometer resultado universal.
4. Decisão de hardware: percurso editorial dos componentes, gargalos/compatibilidade e prioridades de orçamento, gráficos explicativos sinalizados como exemplos.
5. Processo/humanização: ferramentas reais, bancada/atendimento e sequência de inspeção, condições e riscos; preço central, serviços cobertos e escopo antes de agendar.
6. FAQ forte por intenção, SEO local, interlinks, CTA com contexto já selecionado. A visita/agendamento se confirma no funil; sem enviar automaticamente.

Termos iniciais: PC gamer, manutenção PC gamer, montagem PC gamer, upgrade PC gamer, limpeza PC gamer, pasta térmica, reparo processador, diagnóstico gamer. Cauda longa a desenvolver sem repetição: "PC gamer desliga quando jogo", "computador gamer perdeu FPS depois de esquentar", "assistência para pinos tortos do processador em Curitiba", "trocar pasta térmica de CPU e GPU", "como saber qual peça trocar primeiro no PC gamer", "montagem de PC gamer em Curitiba com orçamento por componente", "PC gamer liga mas não dá vídeo", "ventoinhas no máximo durante partida". Incorporar perguntas e respostas úteis, sem criar URLs de baixa qualidade ou promessas de desempenho.

## 7. Implantação por ondas

R2 = norma e arquitetura, sem código de produção. R3 = inventário de mídia e brief/fingerprints de composições exclusivas, validação de direitos e condições comerciais. R4 = notebook, R5 = PC convencional, R6 = hub Gamer, todos em branches próprias, reaproveitando infra; cada rodada produz evidência, conteúdo SEO profundo e homologação. R7 = integração, links, mobile 390/768/1440, performance, accessibility, funis, SEO e publicação oficial confirmada. Depois priorizar páginas do restante do ecossistema por intenção e impacto comercial; revisar páginas existentes em lotes pequenos, sem coortes/SEO canibalizado, sem criar mais páginas frágeis. Até cinco frentes independentes quando compatíveis; GitHub fonte de verdade; Vercel/host oficial confirmado; sem Lovable Max, sem gastos adicionais, sem duplicar trabalho. 
