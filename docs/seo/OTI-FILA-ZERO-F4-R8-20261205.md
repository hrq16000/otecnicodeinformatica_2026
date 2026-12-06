# OTI-FILA-ZERO-F4-R8-20261205 — governança editorial, matriz final e handoff F1

Base `13000aacc29437b1abe08efcff8e357159e8aa39`; branch `fix/fila-zero-r8-governanca-editorial`; PR #672 draft, destino exclusivamente #658. Commits intermediários: `360dcad2759d4bfa8090f9b2bfb39eac8187a9da`, `86dc5628ae0a29c5f86eedf7ac0271114a35da5c`, `bdad33f55c736aea1998f2c87dc7e266fdeb3a21`.

## Resultado da candidata, não da produção

A matriz classifica exatamente os 64 noindex estáticos originais (189 slugs únicos — 125 aprovados; 3 programáticos inalterados). Cada slug aparece uma vez.

| Indicador | R7 | Candidata F4 R8 |
| --- | ---: | ---: |
| Estáticos aprovados | 125 | 165 |
| Programáticos aprovados | 3 | 3 |
| Elegíveis pela política declarativa | 128 | 168 |
| Estáticos noindex | 64 | 24 |
| Rotas curadas | 429 | 469 esperadas; SSR não reexecutado |
| Rotas curadas aprovadas | 425 | 465 esperadas, 4 LPs congeladas preservadas |
| Entrada de sitemap editorial incluindo /blog | 109 versionadas, 129 esperadas | 169 versionadas |

- Qualificado e aprovado na candidata: **40**
- Recuperável com pendência: **2**
- Útil; noindex legítimo: **11**
- Decisão comercial: **5**
- Candidato à consolidação: **2**
- Legado incompatível: **4**

Aprovação editorial em branch não é aprovação de release nem indexação pelo Google. Não se força promoção por volume nem se considera noindex legítimo defeito.

## Recepção integral das entregas R8

- F2 `387b795534e3c605dae8560b2413ab8c5a132d13`: seis propostas prioritárias confirmadas; nobreak e quatro guias inicialmente retidos foram qualificados após aprofundamento real e recebimento de fotografias dedicadas. Total F2: 11. Hosts Linux classificados nominalmente. Nenhuma reescrita F4.
- F3 `ae5784a1021d78aa706a16e7ee295225b2b6000a`: 14 aprovações individuais (7 redes e 7 segurança/dados); fontes, FAQ e fotos verificadas, boundaries entre diagnósticos existentes, contenção de malware, comparação, recuperação e plano de backup.
- F5 `8cfdc56178ff7ee061f7079da366dc33364f1a36`: 15 aprovações individuais (5 prioridades + 10), incluindo ferramentas gratuitas e assistência à programação; 39 slugs classificados na entrega F5. Dois recuperáveis por falta de capa; não forçar os demais.
- F1 integra primeiro os hunks de conteúdo F2/F3/F5 na candidata #658, preservando sobreposições manual/suplementar e links aprovados; então este delta F4. Não aplicar aprovações isoladas sobre corpos legados. Incluir as 48 variantes de imagem F2 (8 capas × 6 formatos/tamanhos), conferidas no tree F2, incluindo APC Back-UPS ES525 JPEG `65d4dcff8a13a0a8fbc987078d0a0df6a82adf8e`.  Corrigir no artigo de programação a referência visível: substituir somente `https://forum.cursor.com/t/cursor-is-now-grok-build/179623/1` por `https://grok.com/news/cursor-is-now-grok-build`; comunicado oficial confirmado diretamente em 05/12, publicação datada de 30/11. O manifesto F4 já aponta à fonte oficial, não ao fórum.

## Matriz individual (64/64)

| Slug | Decisão F4 | Evidência/ação residual |
| --- | --- | --- |
| `automatizar-tarefas-com-ia-n8n-make` | Qualificado e aprovado na candidata | Implantação de fluxo de automação controlado com revisão humana, custos e contingência; não fine-tuning nem uso geral de IA. (812 palavras úteis) |
| `como-bloquear-acesso-internet-criancas` | Útil; noindex legítimo | Orientação de supervisão por dispositivo/rede distinta, não ampliar para falsa oferta de controle ou vigilância; sem capa contextual comprovada. (408 palavras úteis) |
| `como-bloquear-numero-celular` | Útil; noindex legítimo | Procedimento curto específico por canal; sem licença de capa adequada e sem necessidade técnica de alongar. (371 palavras úteis) |
| `como-cadastrar-preciso-de-um` | Decisão comercial | Cadastro não está confirmado, nem operador, termos ou consentimento; nenhum formulário, link de inscrição ou coleta. Proprietário precisa confirmar a oferta, identidade e cobertura aplicáveis antes de qualquer ativação. (205 palavras úteis) |
| `como-conectar-celular-tv` | Útil; noindex legítimo | Intenção própria de Cast/AirPlay/HDMI, porém tutorial conciso e sem fotografia móvel comprovada. Não duplicar por marca. (409 palavras úteis) |
| `como-configurar-rede-wifi-empresarial` | Qualificado e aprovado na candidata | Planejamento, implantação e aceite de Wi-Fi empresarial; não substitui guia de regras VLAN ou hardening específico. (729 palavras úteis) |
| `como-configurar-vlan-rede-corporativa` | Qualificado e aprovado na candidata | Implementação lógica de segmentação 802.1Q e regras inter-VLAN, sem repetir planejamento Wi-Fi ou gestão de segurança geral. (705 palavras úteis) |
| `como-criar-conta-usuario-windows-criancas` | Qualificado e aprovado na candidata | Separação de contas, perfil padrão, vínculo familiar e teste de limites; não personalização, antivírus ou proteção geral. (780 palavras úteis) |
| `como-criar-imagens-com-stable-diffusion` | Útil; noindex legítimo | Aprofundado teste reprodutível, origem e termos atualizados; ainda sem capa de modelo/hardware realmente adequada, não inflar. (573 palavras úteis) |
| `como-criar-prompts-eficazes-chatgpt` | Qualificado e aprovado na candidata | Especificar instruções, contexto, formato e teste de resposta; não ajustar parâmetros do modelo nem escolher ferramenta de programação. (780 palavras úteis) |
| `como-crimpar-cabo-de-rede-rj45` | Qualificado e aprovado na candidata | Terminação física de cabo Ethernet de cobre e prova do mapa de fios, não diagnóstico de internet ou projeto de rack. (708 palavras úteis) |
| `como-deixar-computador-mais-rapido` | Qualificado e aprovado na candidata | Ensaio de melhoria de computador funcional, uma mudança por vez e medição antes/depois; defeitos e lentidão no Windows 11 têm owners separados. (820 palavras úteis) |
| `como-detectar-invasao-rede` | Qualificado e aprovado na candidata | Detecção defensiva e correlação de eventos já disponíveis; não varredura ofensiva, pentest, bloqueio indiscriminado ou monitoramento de terceiros. (730 palavras úteis) |
| `como-economizar-bateria-celular` | Recuperável com pendência | Conteúdo aprofundado e entrada real; falta fotografia móvel real licenciada específica no acervo confirmado. Não promover. (743 palavras úteis) |
| `como-escolher-melhor-kit-cameras-seguranca` | Útil; noindex legítimo | Orientação de especificação e testes de aceitação, distinta da arquitetura; fotografia e escopo comercial não comprovados. (450 palavras úteis) |
| `como-fazer-backup-celular-android` | Qualificado e aprovado na candidata | Backup contínuo, cobertura de aplicativos e prova de restauração em Android; distinto de migração pontual e backup exclusivo de fotografias. (759 palavras úteis) |
| `como-fazer-backup-completo-windows-11` | Qualificado e aprovado na candidata | Plano combinado para recuperação após perda do Windows ou migração: dados, configurações, mídia e chaves; não tutorial exclusivo de Histórico de Arquivos nem backup de fotos. (773 palavras úteis) |
| `como-fazer-manutencao-nobreak` | Qualificado e aprovado na candidata | Inspeção externa, inventário de carga, luzes, alarmes e autoteste do modelo, sem abrir o equipamento. Fotografia dedicada de APC Back-UPS ES525 (CC0), com variantes e crédito; quatro fontes oficiais Schneider classificadas. (896 palavras úteis) |
| `como-fazer-pentest-basico-rede` | Qualificado e aprovado na candidata | Metodologia de avaliação em ambiente de laboratório próprio com escopo e evidência; não exploração de rede real, guia de ataque ou investigação de incidente. (731 palavras úteis) |
| `como-fazer-print-tela-celular` | Útil; noindex legítimo | Tutorial breve com privacidade e limite de captura, sem necessidade de 700 palavras. Não promover por preenchimento. (355 palavras úteis) |
| `como-imprimir-pdf-windows` | Qualificado e aprovado na candidata | Saída de documento em PDF por impressão virtual ou exportação preservando estrutura e acessibilidade; não instalação de impressora física nem gestão de Microsoft 365. (752 palavras úteis) |
| `como-instalar-aplicativos-celular-com-seguranca` | Recuperável com pendência | Conteúdo aprofundado e entrada real; falta fotografia móvel real licenciada específica no acervo confirmado. Não promover. (760 palavras úteis) |
| `como-montar-rack-de-rede` | Qualificado e aprovado na candidata | Infraestrutura física, fixação, organização e documentação; não configura lógico VLAN nem promete certificação. (704 palavras úteis) |
| `como-mudar-nome-rede-wifi` | Qualificado e aprovado na candidata | Renomeação controlada de SSID e reconexão de clientes; não troca de senha, reparo de sinal ou configuração inicial de roteador. (718 palavras úteis) |
| `como-recuperar-conta-google-bloqueada` | Qualificado e aprovado na candidata | Recuperação reativa e legítima do titular de Conta Google por meios oficiais; prevenção 2FA, incidente de invasão e desbloqueio de aparelhos são intenções distintas. (751 palavras úteis) |
| `como-recuperar-dados-hd-defeituoso` | Qualificado e aprovado na candidata | Fluxo técnico de preservação, imagem de resgate, mapa, cópia mestre e entrega verificável após triagem; o artigo aprovado mantém diagnóstico geral do HD defeituoso. (774 palavras úteis) |
| `como-rodar-ia-localmente-no-pc` | Qualificado e aprovado na candidata | Dimensionamento do hardware, preparação e verificação offline da inferência local; não geração de imagem ou ajuste de parâmetros. (773 palavras úteis) |
| `como-transferir-dados-celular-novo` | Qualificado e aprovado na candidata | Migração pontual entre dispositivos e aceite antes de apagar o aparelho anterior; backup contínuo e gerenciamento de biblioteca de fotos permanecem separados. (792 palavras úteis) |
| `como-treinar-ia-customizada-fine-tuning` | Qualificado e aprovado na candidata | Decidir, preparar e avaliar ajuste de parâmetros, em contraste com prompts e RAG; não ensinar download de modelos nem prometer disponibilidade. Rever cronograma após a data documentada. (767 palavras úteis) |
| `como-trocar-papel-de-parede-tela-bloqueio-windows` | Qualificado e aprovado na candidata | Personalização visual de fundo e bloqueio, ajuste de imagem, monitores e limites de política organizacional; não abordar configuração de autenticação ou recuperação de conta. Fotografia da tela de bloqueio e crédito também do autor da imagem de fundo. (757 palavras úteis) |
| `como-usar-google-fotos-iniciantes` | Qualificado e aprovado na candidata | Gerenciar a biblioteca de fotos/vídeos, exclusão, cópia e espaço local; não fazer backup completo do Android ou migrar telefone. (731 palavras úteis) |
| `como-usar-ia-no-dia-a-dia-dicas-praticas` | Candidato à consolidação | Intenção ampla sobre uso pessoal compartilha exemplos com prompts e comparação de ferramentas; avaliar incorporar exemplos em guia principal, preservando URL. (347 palavras úteis) |
| `como-usar-rede-wifi-para-visitas` | Qualificado e aprovado na candidata | Ativação e teste de isolamento de hóspedes em rede doméstica ou pequena recepção, não gestão corporativa de VLAN nem troca de senha principal. (705 palavras úteis) |
| `configurar-email-outlook-office-365` | Qualificado e aprovado na candidata | Configurar cliente Outlook em caixa postal existente e verificar conta/conexão; não decidir plano/licença ou executar migração geral de domínio. (789 palavras úteis) |
| `diagnostico-tecnico-por-que-e-pago` | Qualificado e aprovado na candidata | Método de investigação e interpretação de evidências, o que pedir na conclusão e como validar resultados. Condições comerciais são exclusivas da página canônica. (788 palavras úteis) |
| `diferenca-camera-wifi-dvr-qual-escolher` | Útil; noindex legítimo | Guia técnico de arquitetura e armazenamento ampliado; sem capa específica licenciada e sem presumir instalação ou serviço. (447 palavras úteis) |
| `diferenca-llm-machine-learning-deep-learning` | Qualificado e aprovado na candidata | Conceitos e taxonomia técnica com exemplos, sem orientar treinamento, instalação de modelos ou uso de ferramentas específicas. (723 palavras úteis) |
| `distribuicoes-linux-qual-melhor-para-voce` | Qualificado e aprovado na candidata | Escolha de distribuição pelo ciclo de suporte e manutenção; sem ensaio de hardware antigo. (771 palavras úteis) |
| `equipe-especializada-cftv-litoral-parana` | Decisão comercial | Slug anuncia equipe regional que não foi comprovada. Manter aviso de neutralização e noindex; arquivo lógico somente pela F4/proprietário. Proprietário precisa confirmar a oferta, identidade e cobertura aplicáveis antes de qualquer ativação. (284 palavras úteis) |
| `ia-para-criacao-conteudo-profissional` | Útil; noindex legítimo | Fluxo editorial com ficha de evidência, autoria/revisão distintos de técnica de prompt, mas estreito e sem capa específica; não forçar promoção. (434 palavras úteis) |
| `ia-para-pequenas-empresas-como-comecar` | Qualificado e aprovado na candidata | Governança e aceite de piloto empresarial de IA, com privacidade e responsável; não implantar automações n8n/Make nem promover contratação. (756 palavras úteis) |
| `ia-substituir-empregos-mitos-verdades` | Útil; noindex legítimo | Tema interpretativo de trabalho e exposição, não guia operacional de informática; preservar fontes OIT sem prometer emprego ou substituir pessoas. (336 palavras úteis) |
| `inteligencia-artificial-evolucao-historia` | Útil; noindex legítimo | História e cronologia próprias, mas não demandam ampliação artificial; mantém ponte para taxonomia LLM. (485 palavras úteis) |
| `linux-para-pc-antigo-leve-rapido` | Qualificado e aprovado na candidata | Teste de viabilidade de hardware antigo por arquitetura, saúde, live e tarefas reais; não decisão geral de migração nem ranking. (791 palavras úteis) |
| `linux-vs-windows-diferencas-qual-escolher` | Qualificado e aprovado na candidata | Comparação operacional de organização, pacotes, permissões e manutenção; não decisão de migração. (847 palavras úteis) |
| `melhores-antivirus-2026-comparativo` | Qualificado e aprovado na candidata | Comparação por perfis e recursos verificáveis, sem ranking numérico de eficácia; guia geral de escolha continua complementar. (706 palavras úteis) |
| `melhores-ferramentas-ia-gratuitas-2026` | Qualificado e aprovado na candidata | Comparação de ferramentas de IA por gratuidade, limites condicionais, licença e cobrança de API; não tutorial de prompt nem comparação de programação. (777 palavras úteis) |
| `melhores-ias-para-programacao-2026` | Qualificado e aprovado na candidata | Comparação de assistência à programação por contexto, permissões, privacidade, custos e validação humana; não é guia de prompts nem instalação local. Prova direta no comunicado oficial Grok de 30/11/2026; sem allowlist de fórum. (733 palavras úteis) |
| `monitoramento-24-horas-como-funciona` | Útil; noindex legítimo | Diferença útil entre gravação, alerta e resposta humana; guia neutro, sem oferta de monitoramento ou central. (391 palavras úteis) |
| `office-365-guia-completo-empresas` | Qualificado e aprovado na candidata | Seleção de licença, implantação e aceitação empresarial de Microsoft 365; não configuração de uma conta Outlook nem comparação pessoal de assinatura. (805 palavras úteis) |
| `office-365-vs-office-tradicional` | Qualificado e aprovado na candidata | Comparação de direito de uso entre assinatura e compra única, incluindo ciclo de suporte; não planejamento de migração empresarial ou configuração de e-mail. (773 palavras úteis) |
| `por-que-todo-prestador-deve-estar-preciso-de-um` | Candidato à consolidação | Advocacia comercial antiga e sobreposição ao registro da plataforma; preservar URL sem recomendar adesão. (209 palavras úteis) |
| `preciso-de-um-para-eletricistas` | Legado incompatível | Categoria elétrica não integra escopo OTI comprovado; manter registro curto sem oferta ou inscrição. (133 palavras úteis) |
| `preciso-de-um-para-pintores-pedreiros` | Legado incompatível | Obras e pintura incompatíveis com identidade OTI; manter aviso sem promessa de equipe, orçamento, trabalho. (156 palavras úteis) |
| `preciso-de-um-para-tecnicos-informatica` | Decisão comercial | Guia de aceite/privacidade tem valor técnico; slug/identidade legado exige decisão de owner. Nunca reativar recrutamento ou vínculo automaticamente. Proprietário precisa confirmar a oferta, identidade e cobertura aplicáveis antes de qualquer ativação. (312 palavras úteis) |
| `preciso-de-um-plataforma-prestadores` | Legado incompatível | Identidade/operação/titularidade não comprovadas; preservar registro histórico sem cadastro ou intermediação. (216 palavras úteis) |
| `preciso-de-um-todos-os-ramos` | Legado incompatível | Catálogo de categorias obsoleto e não verificado, fora do escopo OTI. Não resgatar como catálogo. (181 palavras úteis) |
| `preciso-de-um-vagas-oportunidades` | Decisão comercial | Nenhuma oportunidade, vaga ou renda confirmada; manter neutralização até documentação legítima de operação. Proprietário precisa confirmar a oferta, identidade e cobertura aplicáveis antes de qualquer ativação. (212 palavras úteis) |
| `quando-trocar-computador-ou-reparar` | Qualificado e aprovado na candidata | Planejamento de ciclo de vida: custo total, compatibilidade, suporte e continuidade. A avaliação comercial de consertar ou não e o defeito isolado mantêm seus próprios owners. (817 palavras úteis) |
| `seguranca-casas-praia-itapoa-guaratuba` | Decisão comercial | Questões ambientais são legítimas, mas a geografia do slug pode sugerir cobertura não comprovada; avaliar consolidação com guia de requisitos/kit, mantendo URL. Proprietário precisa confirmar a oferta, identidade e cobertura aplicáveis antes de qualquer ativação. (353 palavras úteis) |
| `seguranca-digital-empresas-guia-2024` | Qualificado e aprovado na candidata | Gestão e priorização de controles de segurança para PME; não configuração técnica de Wi-Fi/VLAN, pentest ou comparação de produtos. (733 palavras úteis) |
| `sinais-computador-com-virus` | Qualificado e aprovado na candidata | Classificação de urgência e primeiros passos de contenção antes de assistência, especialmente quando há contas, ransomware ou dados em risco; o owner aprovado de diagnóstico por sinais e testes permanece distinto. (741 palavras úteis) |
| `wifi-lento-como-melhorar` | Qualificado e aprovado na candidata | Diagnóstico de desempenho mensurável de conexão que permanece conectada; cobertura residencial, desconexões e configuração inicial têm owners distintos. (728 palavras úteis) |
| `windows-11-atualizacao-kb5074105-novidades` | Qualificado e aprovado na candidata | Arquivo técnico da KB5074105 opcional de 29/01/2026 e revisões documentadas, não recomendação de instalar pacote antigo nem guia genérico de Windows Update. Foto real de notebook de 2024 com Windows 11, não imagem da KB; elimina a pendência de imagem documental. (787 palavras úteis) |

## Governança, licenças e fontes

- F2: capas PDF, personalização e KB agora são fotografias dedicadas (KB: notebook de 2024, não representa o pacote). Atribuição integral, crédito do segundo autor na foto da tela de bloqueio e paridade na última versão da F2. Diagnóstico técnico preserva página comercial canônica e licença `Public Domain`. Quatro guias Linux/família com 771–847 palavras próprias, owners distintos e imagens próprias; classificar somente `linuxmint-installation-guide.readthedocs.io`, `www.debian.org`, `wiki.archlinux.org`, `www.fedoraproject.org`, `xubuntu.org`, `lubuntu.me` para fontes primárias oficiais.
- Nobreak: quatro fontes oficiais nos hosts `www.se.com`, `iportal.se.com`, `download.se.com`; foto APC Back-UPS ES525, MSDN.WhiteKnight, CC0 1.0 (normalizada para chave canônica `CC0`); 1200 × 630 com variantes 768, WebP e AVIF. Hash, blob, licença e atribuição no JSON. Nenhuma foto de cliente; manutenção externa e critérios de interrupção.
- F3: Fluke Networks e ESET classificados pelos hostnames exatos e fontes oficiais. ESET somente documentação de produto, nunca prova de superioridade. R2 manifestos pendentes de Wi-Fi empresarial e backup completo foram substituídos pelos revisados, sem entradas duplicadas.
- F5: hosts oficiais por hostname exato, incluindo OpenAI, LM Studio, n8n, Make, Google Developers, Apple Support, arXiv para pesquisa primária, documentação GitHub, Stability AI e Grok. A fonte n8n no repositório oficial tem blob `4257881744a96f4e0cf7d7040dc33d5ff370b2f8` no ledger documental, sem allowlist genérica de github.com. Não allowlist forum.cursor.com. Fonte de créditos condicionais da API registrada em automação.
- Todos os candidatos têm licença/credit/cover, manifesto de fontes, owner/intenção, resumo, pilar, Atlas (ida/volta), espelho de build e sitemap. Links de conteúdo dentro dos lotes recebidos e entradas dos owners aprovados foram conferidos; links centrais Atlas dão entrada aprovada aos satélites F3. Links comerciais adicionados apenas onde havia vaga, máximo 3 mantido. Sem alterar preço, oferta, funil, snapshots ou rotas comerciais.
- FAQ: o extrator exclui parágrafo de crédito posterior à última resposta, preservando FAQ visível. Sitemap versionado atrasado na R7 (109 entradas vs 129 esperadas) é reconciliado para 169 incluindo hub; sem lastmod artificial, envio IndexNow ou GSC.

## Limite histórico 3O — decisão do proprietário necessária

O gate `scripts/check-editorial-wave-3o.mjs` nasceu na onda empresarial 3O, 06/08/2026, commit `3324dcb9c3e930b4922e8b3b1e9f05ce537167fc`: máximo dois novos conteúdos, estoque total de 7. Evoluiu a 66, 69, 72, 75 e 78 em commits posteriores da série; `4946ae240553413fc9bb7c3b0138f053c0527ec0` (03/09) fixou 78. Na R7 o parser foi reconciliado em `91335d45b0de42767d7ca2dcf7de02121f40aaf3` preservando explicitamente o número. No baseline R7 já há conflito 128 > 78; esta candidata 168 > 78. Não é defeito de corpo, licença ou sitemap. A onda original inclui somente organização de TI e workstation; limite cumulativo legado não acompanha expansões subsequentes.

**Proposta técnica (não aplicada):** preservar o máximo de 2 e os testes de conteúdo/pilar/anti-promessa da onda histórica 3O. Introduzir, somente após decisão do proprietário, uma política de expansão por ondas explícitas com ledger de aprovações e teto versionado, crescente apenas com aprovação individual justificada. Gate geral valida paridade registro × build × sitemap, provas técnicas, sem tolerância a duplicações ou novos slugs sem evidência. Não elevar um número por mera conveniência e não retirar o gate de execução.

## LP4–LP7 congeladas

Revisão textual do arquivo `docs/seo/recovery/lps-metadados-e-introducoes-requer-autorizacao.patch`: 6 arquivos, 10 hunks; todos os contextos e linhas removidas foram localizados exatamente nos blobs R7. Patch propõe adicionar BreadcrumbList/velha navegação visível com paridade nas 4 LPs e diferenciar introduções/H1 nas LP5/LP7. **Não aplicado.** Os H1 e as introduções mudariam a apresentação histórica, portanto exigem decisão explícita do proprietário, inclusive sobre a estratégia de manter indexáveis os quatro snapshots. Se permitido, reaplicar o patch sobre HEAD, rodar gate específico (não presumir que revisão de contexto substitui execução). Nenhuma mudança nos blobs congelados, nenhuma redução de tolerância.

## Validação realizada e limites

- Comparação estática de conjunto: 168 slugs únicos, 168 no registro/espelho, 168 no XML de artigos, mais /blog; 0 noindex no XML. 64/64 slugs originais classificados, sem duplicatas e nenhum slug novo fora do inventário.
- Pré-checagem dos corpos pelos métodos de palavras e Jaccard do gate, sobre os blobs de conteúdo fornecidos e o estoque estático: mínimo 800 tokens de palavras (corpos candidatos), máxima similaridade 0.326 vs teto 0,60 (backup Android × migração para celular novo); fronteira de intenção distinta anotada. O cálculo não é teste de ranking. Quatro guias F2 inicialmente tinham 520–564 palavras úteis e foram retidos. A F2 entregou novo aprofundamento material (771–847 palavras próprias) e ativos reais; o último lote foi aprovado individualmente.
- Teste focal `src/__tests__/editorial-r8-qualification.test.tsx` valida owners, fontes, licenças, capas, paridade Atlas e FAQ; retém os dois casos F5 que não se qualificaram e evita hostname de fórum. Verificação de SSR/FAQPage/BreadcrumbList/BlogPosting e gates `verify`, `build`, `deploy:check`, `check:editorial-assets`, `check:editorial-cannibalization`, `check:editorial-technical-review` e histórico 3O ocorrerá sobre o SHA combinado pela F1. Não declarar PASS para a CI integrada sem execução real; o teto 3O e LPs permanecem decisão do proprietário.
- Sem Lovable, Max, deploy, publicação, GSC, merge na main ou relaxamento de gate. Nenhuma alegação de indexação efetiva.

**Handoff F1 final:** 40 aprovações de 64 noindex originais e 24 decisões de retenção/consolidação/comercial/legado. As entregas de conteúdo recebidas não são duplicadas nesta branch central. A F1 deve homologar o conjunto e manter os bloqueios de governança (3O e LPs) até autorização do proprietário.

### Evidências adicionais de execução

- CI da versão anterior de código F4 `bdad33f55c736aea1998f2c87dc7e266fdeb3a21`: `typecheck` PASS, `unit` PASS (1625 unitários, 57 integração, 2 ignorados, 23 Node; teste focal 38/38). Acessar [run CI 47501660072](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47501660072). O último delta de quatro guias exige nova CI; não confundir o PASS anterior com SSR integrado.
- Checker `check:content-intent` executado sobre blocos reais da base R7 e candidata intermediária: ambos apresentaram exatamente 6 falhas anteriores, não introduzidas pela F4: preço R$ 299,99 divergente no guia de formatação, ponte de curto-circuito de placa-mãe para teste de fonte ausente, e quatro slugs Linux cujo corpo suplementar não é lido pelo checker restrito ao arquivo manual. São distintas das seis ocorrências SSR das LP4–LP7. Preservar gate, encaminhar correção material/parser à F1, sem alteração comercial por F4.
