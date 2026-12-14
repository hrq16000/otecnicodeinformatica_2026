# R17-F4 — Conhecimento aplicado, Fix & Solve

Base e3ffa30f393d8cf7ff74bf3d09b1c8a02bcb00fd. #732, #736 e #737 preservadas; F1/F5 mantêm sequência anterior. #739 possui os owners React de notebook/lentidão e suas rotas, portanto este piloto atua somente na fonte compartilhada de enriquecimento já consumida pelas quatro páginas e no componente existente. Nenhuma URL, FAQ, política, Home, Hero, LP, preço, sitemap ou banco alterado.

## Inventário e decisão editorial

- blogEditorialRegistry / blogEditorialSources / editorialHubSummaries: notebook-nao-liga-o-que-fazer, computador-lento-causas-solucoes, impressora-offline-como-resolver aprovados com autoria institucional e revisão registrada; não republicar textos históricos. Reutilizar referências de fabricante e fotografias aprovadas, não importar o acervo inteiro no bundle.
- enriquecimentoConteudo: notebook/lentidão/Wi-Fi já têm resposta, tabela e blocos; inserir fotografia contextual e decisão focal nos blocos existentes. Impressora tem diagnóstico e FAQ no cluster; acrescentar somente sequência comunicação–tarefa.
- atlasInformatica, guiasDecisao, technicalDecisionProtocols: manter trilhas, protocolos e decisões; #732/#736 ainda candidatas. diagnosticoChecklists, ferramentas e glossário: preservar IDs e passos; link direto ao instrumento no ponto da decisão. Equipamentos e problemas preservados.
- Fotos: revisão visual dos quatro WebP no GitHub, correspondência com blogEditorialRegistry e blogEditorialCovers; variantes já versionadas 768w e 1200w. Atribuição específica a autor, origem e licença. Não usar creditFor para local de terceiro (fallback atual classifica local como próprio). RealImageSection mantém consumidores existentes; extensão inline sem cropping adicional, descrição equivalente e crédito. Não criar nova galeria.
- Lacunas: foto contemporânea de LED/porta de carga de notebook, conectores traseiros de roteador moderno e conector de rede da impressora claramente visível; não fabricar. HDMI mostra plugue, não porta do notebook; modem histórico ilustra LEDs apenas; recorte da impressora não prova encaixe de rede. SSD ilustra recortes, não compatibilidade automática. A revisão visual não prova operação própria. Legendas antigas de topo de notebook/lentidão devem ser conciliadas com F2 após integração, sem sobrescrever #739.
- Fontes: referências já registradas HP/Dell (no power/POST), Microsoft desempenho, Wi-Fi e impressoras; Seagate para risco de mídia instável. Revisão editorial de código não equivale a teste físico. Nenhuma autoria técnica pessoal criada.

## Aceite

Captura antes/depois 390/768/1440 em preview SSR com SHA exato, verificando texto e figura no corpo, dimensões, fonte/crédito, presença sem JS, ausência de overflow no bloco, FAQ e canonical preservados. Não publicar sem gates. F1 coordenar com F2 e dependências anteriores; sem alterar campanha.

## R18 — composição das candidatas

Owner único: #741 (fonte enriquecimentoConteudo, BlocosEnriquecimento e variante RealImageInstrutiva). Não importar AppliedKnowledge, ContextualRealImage ou alterações de páginas da #742. #742 HEAD 58a506b8 é evidência e fonte de seleção, não candidata adicional para merge. HDMI, SSD M.2 e Ethernet preservados; modem histórico e foto de impressora não entram no bloco novo. Dimensões binárias comprovadas no R17 (9 arquivos; 1200×630 e 768×403). Material novo exige aceite editorial; não prova operação própria. Preservar demais materiais antigos e links; expansão hardware HOLD até homologação.

#741 30db88a1 CI 6/6; prova sem JS 48486300551/job 148945923125/artifact 16371974200 falhou em notebook/lentidão 390: elemento desanexado/oculto. O mesmo teste de baseline também teve timeouts; JS estava desabilitado, portanto não atribuir à hidratação executada. #739 f40b723f remove segunda fronteira lazy nessas rotas e resolve owners no chunk route-local. Hipótese: streaming SSR com conteúdo em segmento oculto/reveal não executado; provar com HTML cru e comparação no mesmo viewport, sem aumentar timeouts. Não alterar renderer editorial nesta etapa. #742 58a506b8 prova com JS 48489211950, 12+16 aprovados, artefatos 16373942081/16374730504; não transfere aceite à composição.

Main observada 9f44b4be (#732 integrada); #736 HEAD 29f2a227 revalidando; #737 HOLD campanha e conciliação F1/F5. Não esperar expansão para integrar a cadeia anterior. #739 permanece sob F2; usar composição QA isolada sem merge de branch de prova. Lacunas: LED/porta de notebook moderno, portas WAN/LAN atuais, conexões de impressora e componentes ainda sem foto instrutiva. Nenhuma foto gerada.
