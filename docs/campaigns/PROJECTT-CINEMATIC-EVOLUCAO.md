# PROJECTT — Plano de estabilidade audiovisual e evolução Cinematic V3

**Protocolo:** `OTI-CHAT-20261213-PROJECTT-CINEMATIC-R4`  
**Rota:** `/seguranca-eletronica`  
**Repositório:** `hrq16000/otecnicodeinformatica_2026`  
**Base documental:** `main` em `f9b844759d5673ae39b813eef590a4e69a05f47b`  
**PR de origem da V3:** [#746](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/746) — integrada.

## 1. Objetivo e regra de preservação

Evoluir a campanha OTI × PROJECTT de uma landing com efeitos pontuais para uma experiência cinematográfica contínua, com narrativa, profundidade, audiovisual e acabamento consistente.

**Regra inegociável: melhorar sem remover.** Não excluir, encurtar ou substituir seções, cenas, textos, imagens reais, vídeos, CTAs, links do ecossistema ou o funil dedicado. A evolução deve ampliar a experiência existente e preservar:

- Marca oficial O Técnico de Informática e logo oficial PROJECTT.
- O conteúdo e as seções existentes, incluindo hero, jornada de três cenas, soluções, experiência digital, apresentação, público-alvo, próximos passos, FAQ, ecossistema e CTA final.
- Os oito CTAs e seus contextos próprios, o funil PROJECTT, registro, revisão, handoff, origem/UTMs e retorno ao ponto de abertura.
- SSR, `noindex, follow` deliberado, canonical, metadados, privacidade e gates atuais.
- Materiais reais fornecidos pelo parceiro. O contrato do repositório proíbe imagens geradas por IA; usar composições próprias somente com os assets aprovados/licenciados.
- `prefers-reduced-motion`, navegação por teclado, foco visível e alternativa funcional em dispositivos sem ponteiro fino.

## 2. Diagnóstico técnico — reprodução de vídeo

### 2.1 Estado observado

A leitura da página pública confirmou que a etapa **03 / Apresentação** contém dois acionadores:

- `data-video` abre o diálogo `#media`, com `projectt-presentation.mp4`.
- `data-motion-video` abre `#product-motion`, com `projectt-product-motion.mp4`.

Os diálogos estão dentro do markup da campanha. O código de abertura está em `src/pages/ProjecttSecurityCampaign.tsx`:

1. localiza o diálogo;
2. chama `showModal()` (ou fallback com atributo `open`);
3. zera `video.currentTime`;
4. chama `video.play()` e descarta silenciosamente uma rejeição da Promise.

O CSS em `src/pages/projectt/markup.html` usa backdrop escuro `#020615c9`, vídeo com fundo preto e diálogo modal. A camada modal escurece a landing inteira enquanto está aberta. Se o vídeo não iniciar/carregar, o visitante pode perceber uma tela escura/preta e interpretar que todo o conteúdo desapareceu.

Assets versionados na main:

| Asset | Tamanho registrado |
|---|---:|
| `projectt-presentation.mp4` | 116.690 bytes |
| `projectt-product-motion.mp4` | 190.363 bytes |
| `projectt-video-poster.webp` | 15.646 bytes |

A existência dos arquivos no Git não comprova resposta HTTP/MIME/decodificação no navegador de produção.

### 2.2 Hipótese e limite da evidência

**Hipótese prioritária:** o diálogo de mídia permanece aberto quando `play()` falha ou o arquivo não pode ser decodificado; o backdrop escuro encobre a página. Isso é compatível com o sintoma relatado, mas ainda não está comprovado como causa única.

O navegador conectado permitiu ler a estrutura e o texto da página, mas não concedeu controle para clicar no reprodutor. Portanto, não foi possível reproduzir o defeito real nesta rodada. Não declarar a falha resolvida nem alterar o modal por suposição.

### 2.3 Lacuna de testes confirmada

`e2e/projectt-campaign.spec.ts` cobre renderização SSR, logo, cenas, pausa de movimento, tabs, funil, CTAs, retorno de foco do funil e reduced-motion. Não há cobertura dedicada suficiente para:

- abrir e fechar cada diálogo audiovisual;
- verificar o estado do vídeo após abrir, reproduzir, pausar e fechar;
- validar evento `error`, `stalled`, `waiting` e rejeição de `play()`;
- confirmar retorno ao mesmo scroll/foco após fechar;
- testar falha de rede, arquivo indisponível ou codec não suportado;
- validar os dois reprodutores em desktop e mobile.

### 2.4 Critérios de correção futura

- O diálogo não pode desmontar, ocultar ou substituir a árvore da landing.
- O vídeo deve apresentar estado explícito de carregamento, reprodução, pausa e erro.
- Falha de carregamento/reprodução deve manter poster, mensagem legível e opção de tentar novamente/fechar; nunca deixar uma superfície preta sem explicação.
- Fechar deve pausar o vídeo, liberar recursos, fechar o diálogo, restaurar foco e preservar o scroll anterior.
- Fechamento por botão e Escape; backdrop e clique externo somente conforme comportamento acessível deliberado.
- `playsinline` e controles nativos preservados no mobile; não forçar fullscreen.
- Não iniciar áudio ambiente automaticamente. Qualquer som de experiência deve ser opcional, iniciado por gesto explícito e ter controle de pausa/mudo.
- Testar também a abertura de `#product-motion`, não apenas `#media`.

## 3. Diagnóstico da experiência e do conteúdo

A página atual contém cinco etapas numeradas, além do hero e de outras seções de apoio:

| Etapa | Seção existente | Evolução prevista |
|---|---|---|
| 01 | Soluções integradas | Mais demonstração visual e composição com profundidade, sem retirar cards |
| 02 | Experiência digital | Transições mais fortes entre moradores, administração e acesso |
| 03 | Apresentação | Estabilidade audiovisual e conexão do vídeo com a narrativa |
| 04 | Próximos passos | Progressão visual e ligação entre diagnóstico, infraestrutura e proposta |
| 05 | Perguntas frequentes | Integração estética e melhor ritmo de leitura |

Também preservar e aprimorar a jornada de três cenas (`Chegada`, `Rotina`, `Administração`), os cards de público-alvo, links do ecossistema OTI, CTA final e navegação.

A V3 atual já contém iluminação, órbitas, flutuação, parallax, cenas selecionáveis, tabs, ticker, cards e reveal curto. A lacuna não é simplesmente quantidade de animações: os efeitos aparecem em blocos relativamente isolados, sem uma narrativa visual suficientemente conectada do início ao fim.

## 4. Direção de arte — referências recebidas

As capturas fornecidas pelo proprietário resumem o padrão esperado:

1. **Abertura cinematográfica:** identidade animada, luz, partículas, tipografia e entrada progressiva; opção de pular e som desligado por padrão.
2. **Scroll storytelling:** imagens, telas, objetos e textos transformam-se e se conectam durante a rolagem.
3. **Profundidade e interação 3D:** camadas com movimento independente, perspectiva, inclinação controlada pelo ponteiro e luz reativa.
4. **Demonstração audiovisual:** vídeos integrados à história, telas de aplicativo ampliadas, controles próprios e transições entre demonstrações.
5. **Tipografia e transições:** palavras reveladas progressivamente, máscaras, profundidade e animações sequenciadas.
6. **Microinterações:** botões magnéticos, cartões com brilho direcional, menus animados, feedback e transições entre estados.

Referências identificadas nas capturas:
- **Andrade:** abertura cinematográfica, tipografia progressiva, partículas, luz que acompanha cursor, botões magnéticos, inclinação 3D, animações sincronizadas à rolagem, vídeos com controles e menu/contatos flutuantes.
- **Mabiê:** personalidade visual, objetos flutuantes, composição em profundidade, parallax, trilhos horizontais, brilho interativo, galeria em tela cheia, sacola funcional e transições.
- **Clicks Designer:** apresentação comercial, portfólio, demonstração de soluções, benefícios claros, processo de trabalho e seções comerciais bem organizadas.

Essas referências são princípios de movimento, narrativa e acabamento, não modelos para copiar. A campanha deve manter identidade própria OTI × PROJECTT e conteúdo factual.

A conversa compartilhada [Gerar demanda em segurança eletrônica](https://chatgpt.com/share/6b1ce03f-9f48-83e8-a8d8-2294e4365a0b) foi indicada como contexto adicional. A ferramenta de navegador bloqueou a leitura desse host nesta execução; não se afirma que o conteúdo integral do compartilhamento foi revisado. Este plano usa as capturas anexadas, o contrato existente da campanha e a implementação efetiva da main.

## 5. Imagem social para WhatsApp e redes

### Estado atual

A página **já emite metadados Open Graph e Twitter** por `PageSEO`, incluindo `og:image`, `og:image:secure_url`, largura/altura declaradas e `twitter:card=summary_large_image`.

Entretanto, `src/pages/ProjecttSecurityCampaign.tsx` aponta atualmente para:

`https://otecnicodeinformatica.com.br/campaigns/projectt/assets/projectt-video-poster.webp`

Esse arquivo é o poster do vídeo, não uma arte social exclusiva da campanha. Portanto, a pendência é produzir e validar uma **imagem de compartilhamento própria**, não simplesmente adicionar tags que já existem.

### Entrega planejada

- Criar asset social estático em proporção 1200×630 (1,91:1), otimizado para compartilhamento.
- Compor com materiais reais aprovados: marca OTI, logo PROJECTT e representação visual clara do aplicativo/painel/controle de acesso.
- Mensagem curta e legível em miniatura: segurança eletrônica inteligente para condomínios e empresas.
- Respeitar área segura, contraste, margens e legibilidade em prévias pequenas; evitar excesso de texto e detalhes de interface ilegíveis.
- Atualizar `ogImage` para URL absoluta do novo asset; garantir que Open Graph e Twitter usem o mesmo arquivo e que a imagem tenha resposta pública 200, MIME correto, dimensões reais e cache estável.
- Validar os metadados no HTML SSR e a URL da imagem sem autenticação. Confirmar a prévia em compartilhamento WhatsApp após considerar o cache de previews do próprio WhatsApp.
- Preservar o `noindex, follow` deliberado da campanha. Metadados sociais não autorizam mudar política de indexação.

## 6. Plano de evolução — rodadas pequenas e verificáveis

A execução deve ocorrer em PRs pequenas, sem combinar diagnóstico, implementação, testes e publicação numa única rodada.

### R1 — Estabilidade audiovisual (P0)

- Reproduzir o problema em Chromium desktop e mobile, registrar console, requests, status HTTP, MIME, eventos de mídia e estado do diálogo.
- Corrigir somente a camada dos dois reprodutores.
- Adicionar testes Playwright para abertura, erro de mídia, pausa, fechamento, Escape, retorno de foco e preservação de scroll.
- Revalidar os dois arquivos MP4 e o poster no servidor de preview.
- **Aceite:** clicar em qualquer play nunca faz a página desaparecer; fechar sempre devolve o visitante à mesma posição.

### R2 — Imagem social da campanha

- Produzir a arte 1200×630 usando assets reais aprovados.
- Conectar a arte ao `PageSEO`.
- Testar OG/Twitter no HTML SSR, acesso público e cache.
- **Aceite:** o link compartilhado apresenta imagem, título e descrição próprios da campanha, sem depender do poster de vídeo.

### R3 — Abertura cinematográfica e continuidade inicial

- Aprimorar a entrada do hero com identidade, luz, partículas e tipografia progressiva.
- Conectar a saída do hero à jornada de cenas e às primeiras soluções.
- Dar opção de pular a abertura; som opcional e desligado por padrão.
- **Aceite:** a abertura tem identidade própria, não atrasa o conteúdo principal nem prejudica LCP/CLS.

### R4 — Scroll storytelling, profundidade e demonstrações

- Integrar transições entre jornada, soluções, tabs e apresentação.
- Usar camadas 3D, parallax, luz reativa e movimento de objetos com intensidade controlada.
- Preservar a seleção manual das cenas e tabs; não transformar a rolagem em navegação obrigatória nem prender o usuário.
- **Aceite:** a página passa a ter progressão visual contínua, sem efeitos isolados ou perda de controle.

### R5 — Tipografia, microinterações e acabamento global

- Evoluir máscaras, revelação de palavras, botões, cards, menus, FAQ e feedback.
- Revisar a hierarquia e o ritmo de todas as seções, mantendo textos e CTAs existentes.
- Refinar o comportamento responsivo e reduced-motion.
- **Aceite:** acabamento consistente do hero ao CTA final, sem seções visualmente abandonadas.

### R6 — Homologação e release

- QA em 390, 768 e 1440 px; teclado, foco, leitor de tela e reduced-motion.
- Regressão de todos os CTAs, funil, origem/UTMs, navegação e links.
- Validar SSR, noindex, canonical, OG, imagens, mídia, LCP, CLS, INP, acessibilidade e segurança nos gates existentes.
- Publicar somente após aprovação e confirmação do SHA servido.
- **Aceite:** nenhum conteúdo removido, nenhuma regressão funcional e evidência da versão publicada.

## 7. Critérios globais de não regressão

- Zero remoção de conteúdo, imagens, vídeos, seções, cenas, CTAs ou links atuais.
- Os oito CTAs continuam abrindo o funil PROJECTT contextual correto; WhatsApp somente após revisão e registro.
- Nenhuma navegação inesperada, perda de scroll ou conteúdo oculto permanentemente.
- Nenhum áudio automático, scroll-jacking ou animação obrigatória para acessar conteúdo.
- Reduced-motion apresenta conteúdo completo, não apenas pausa a animação.
- Nenhuma piora nos limites oficiais de performance, acessibilidade, SEO aplicável, SSR ou segurança.
- Sem claims, avaliações, funcionalidades ou capacidades da PROJECTT não comprovadas pelo material do parceiro.
- Sem imagem gerada por IA; composições devem usar materiais reais e aprovados.

## 8. Estado desta rodada

**Feito:**
- Página pública lida pelo navegador conectado; estrutura das seções e os dois diálogos identificados.
- Código da página, markup/CSS, PageSEO, E2E e inventário dos assets conferidos na main.
- Causa provável do sintoma de play registrada como hipótese, sem alegar reprodução.
- Lacuna de testes de mídia e estado atual da imagem social identificados.
- Plano de evolução organizado em seis rodadas de implementação.

**Não feito nesta rodada:**
- Nenhuma alteração de runtime, CSS, assets, vídeo, CTA, funil ou SEO.
- Nenhum clique de reprodução real; o navegador não concedeu controle da página.
- Nenhuma criação da imagem social.
- Nenhum merge ou publicação.

**Próxima ação recomendada:** R1 — reproduzir e corrigir a camada audiovisual antes de iniciar a evolução estética. A imagem social fica como R2, seguida da evolução cinematográfica.


## 9. Conciliação com a V3 original e o briefing mestre (recuperados em 13/12)

A biblioteca de arquivos do projeto contém o HTML original `landing-projectt-cinematic-v3(1).html` (825.991 bytes) e o briefing `MASTER-CAMPANHA-PROJECTT-2027.md`. Eles foram consultados nesta continuidade, além do código atual da main.

- **Confirmação de herança do padrão de vídeo:** no HTML original, o player `#media` já usava `media.showModal()` seguido de `video.play().catch(()=>{})`; o diálogo `#product-motion` também chamava `showModal()` e descartava a rejeição de `play()`. O runtime React atual preserva o mesmo padrão conceitual. Portanto, a falha de tratamento de erro não foi criada pela integração do funil/PR #748; ela já existia na V3 original e foi carregada para a implementação atual. Isso fortalece a prioridade de R1, mas não prova sozinho que esse seja o único gatilho do desaparecimento relatado.
- **Preservação do original:** a extração dos vídeos para arquivos MP4 estáticos em `public/campaigns/projectt/assets/` é mantida. Não voltar a embutir vídeos Base64 no HTML; manter cache independente, carregamento sob demanda e poster.
- **Briefing visual mestre:** atmosfera de tecnologia, segurança, modernidade e confiança; fundo azul-marinho/noturno; acentos ciano e verde-limão; condomínio contemporâneo iluminado; smartphone/interface, câmera, leitor/QR Code, portão e fachada; headline “SEU CONDOMÍNIO ESTÁ PRONTO PARA 2027?”; parceria OTI + PROJECTT equilibrada; CTA “Solicite uma avaliação personalizada”.
- **Regra de marca:** usar a logo OTI original `logo-oti-muse-original.jpg` como fonte oficial, sem redesenho ou reinterpretação; a logo PROJECTT também não pode ser deformada. A campanha não deve usar URL escrita dentro da arte.
- **Duas entregas sociais distintas:** manter a peça vertical para grupos/status do WhatsApp prevista no briefing mestre e criar também uma imagem horizontal 1200×630 específica para Open Graph/Twitter/preview do link. A imagem OG não substitui a peça vertical; ambas devem preservar a mesma identidade e usar logos oficiais.
- **Acesso ao primeiro chat:** o host da conversa compartilhada não permitiu leitura pelo navegador conectado. O HTML V3 original e o briefing mestre foram recuperados pela biblioteca, permitindo conferir o comportamento original e a direção visual sem alegar acesso integral à conversa compartilhada.

