# OTI — Benchmark competitivo e direção visual

**Referência:** OTI-COMPETITIVIDADE-LOCAL-R1-20261208. Inspeção de 08/12/2026 (BRT), base Git `9df563132b1130b4521981d9db17bdbcab8d0a66`. Complementa #409 (competitividade local) e #483 (prova de publicação); não fecha nem substitui entregas em andamento de #713 e #715–#719.

## 1. Referências de design fornecidas pelo proprietário

| Ativo | O que aproveitar | Destino prioritário |
| --- | --- | --- |
| `mock3.html` | Hero técnico; triagem por equipamento e sintoma; matriz problema → investigação → procedimento → condições; bloco de cobertura e empresa; FAQ | `/tecnico-informatica-curitiba`, `/atendimento-domicilio` e catálogo de serviços; depois páginas empresariais |
| `mko4.html` | Hero orientado à dor, cartões por sintoma, três passos simples, bloco PJ, hierarquia de CTAs e confiança | Home ativa, oferta Curitiba/RMC e páginas de problemas, mantendo a jornada canônica |
| `{6A35B51F-C80A-4BD6-A854-13011F83AB7E}.webp` | Captura da busca de marca, resultados locais e painel do Perfil da Empresa | Baseline qualitativa de descoberta; não é prova de posição orgânica ou estado atual do GBP |

Os originais foram fornecidos como anexos do projeto e ficam como referência de design, não como páginas executáveis do portal. SHA-256 dos HTML: mko4 `470bfd012160027a007834fd289eea0155c45ccf6a63b4cb53d2d2205a7e062e`; mock3 `080f1df391dc1ba6204cd9861eefeaff8568cb6a241c826e2c51b80262892f94`. Não importar os contatos fictícios, contadores, notas, testemunhos, garantias absolutas, prazos universais, disponibilidade instantânea ou promessas de desempenho presentes nos mockups. Usar fotos próprias/autorizadas, prova de atendimento verificável, política comercial e CTAs contextuais existentes. Sem alterar LPs congeladas ou criar páginas duplicadas.

## 2. Benchmark das páginas públicas

Inspeção textual das páginas e resultados de busca em 08/12/2026. As alegações dos concorrentes são o que anunciam, não verificação independente da qualidade do serviço. Não foram realizadas contratações, testes privados, comparação de tráfego ou medição de ranking geolocalizado.

| Concorrente | Oferta observada | Oportunidade OTI |
| --- | --- | --- |
| [TCG Link](https://www.tcglink.com.br/) | Visita residencial/PJ, diagnóstico, hardware/software, cabeamento e Wi-Fi; CTAs diretos e depoimentos publicados. [Página regional de serviços](https://www.tcglink.com.br/servicos-de-informatica-em-curitiba/) | Ganhar clareza na primeira dobra, mostrar fluxo real de avaliação e orçamento, critérios de rede e atendimento empresarial; casos verificados |
| [A52 Informática](https://tecnicoinformaticacuritiba.tec.br/) | Posicionamento domiciliar, formatação, software, manutenção preventiva, redes e montagem; cobertura Curitiba e região declarada | Superar apresentação por serviço com critérios técnicos, modalidade indicada, condições de preço e triagem curta |
| [A72 Informática](https://a72.tec.br/) | Domicílio, PC gamer, backup, antivírus, upgrades, Wi-Fi e impressoras, com páginas/tópicos próprios e fotografias | Melhorar rotas existentes de maior intenção, prova de processo e imagens modernas; integrar serviço → problema → guia → cidade sem duplicar URLs |

A [landing local da OTI](https://otecnicodeinformatica.com.br/tecnico-informatica-curitiba) já apresenta modalidades, FAQ, serviços, bairros e responsabilidade técnica. O diferencial é transformar esse conteúdo em decisão e contratação contextual imediata, não simplesmente aumentar texto ou copiar o layout dos concorrentes.

## 3. Prioridade P0 — identidade e Perfil da Empresa

- Captura enviada: parece exibir telefone com DDD 11 e endereço público em São José dos Pinhais; comparar manualmente com o canal oficial `5541997452053` e com a política de operação por área atendida (endereço oculto quando não se recebe público). Não importar o endereço da captura nem afirmar que permanece atual.
- Verificar titularidade/status do perfil, nome, site, categoria, telefone, horários efetivos, área realmente atendida e ausência de endereço visitável indevido. Não confundir horário de funcionamento com faixa de preço.
- Redes sociais autorizadas pelo titular nesta conversa: [Instagram](https://www.instagram.com/otecnicoinformatica) e [Facebook](https://www.facebook.com/OtecnicoDaInformatica/). São os únicos perfis sociais do portal; WhatsApp continua canal oficial de atendimento.
- Fonte canônica em `config/social-profiles.mjs`; identidade Organization/LocalBusiness e rodapé ativo com paridade estática. Não adicionar outras redes, embeds externos, pixels ou coleta de dados.
- Atualização no Google Business Profile é operação externa separada; não foi realizada nesta entrega. [Orientação Google para links sociais](https://support.google.com/business/answer/13580646?hl=pt-BR). [Fatores de classificação local](https://support.google.com/business/answer/7091?hl=pt-BR): relevância, distância e destaque; não há garantia de posição.

## 4. Plano de superação — cinco frentes após homologação das PRs ativas

| Frente | Intervenção | Aceite verificável |
| --- | --- | --- |
| F1 — Aquisição e SERP | Mapear intenção para rotas já canônicas: técnico de informática Curitiba, assistência São José dos Pinhais, atendimento domiciliar, notebook/PC gamer, redes/Wi-Fi, impressoras, empresas. Corrigir discrepâncias title/H1/snippet e páginas órfãs, não criar clones. | SSR 200, canonical e indexabilidade corretos, links bidirecionais; revisão de impressões/CTR/posição com dados reais quando disponíveis |
| F2 — Conversão | Usar a hierarquia dos dois mockups na landing local e atendimento domiciliar: dor → triagem → modalidade → escopo/estimativa → revisão → WhatsApp. Matriz de problemas com caminhos concretos. | Jornada completa em 390/768/1440, sem repetição de perguntas, sem saída prematura; preservar motor comercial #718 e funil #716 |
| F3 — Prova visual e velocidade | Reutilizar acervo moderno #719; curar fotos autorizadas de bancada, rede e serviço; reduzir bytes e reservar geometria; corrigir problemas reproduzidos. | Antes/depois com mesmas condições, gates oficiais intactos, evidência visual e Core Web Vitals quando mensuráveis |
| F4 — Conteúdo e autoridade | Aprofundar catálogo #717, cruzar sintomas/guias/áreas, publicar casos reais consentidos, FAQs e evidências de autoria; evitar citações de concorrentes nas páginas comerciais. | Dados estruturados e texto em paridade, nenhuma promessa não comprovada, ausência de links quebrados ou canibalização |
| F5 — Operação e reputação | Aproveitar funil #715–#718 e central operacional para medir triagem, atendimento e OS; solicitar avaliações honestas após atendimento, sem incentivo/coerção; alimentar Instagram/Facebook com bastidores e serviços autorizados. | Métricas de etapas e conversão sem PII, feedback rastreável, zero avaliações fabricadas, sem confundir clique com lead confirmado |

## 5. Medição e governança

- Medir separadamente: busca de marca, busca genérica, Google Maps/Perfil da Empresa e conversão orgânica. Foto de SERP é observação pontual dependente de contexto.
- Baseline verificável antes de alterar indexação: Search Console por consulta/página, impressões, cliques, CTR, posição (quando disponível); no perfil, ligações/acessos ao site e solicitações relevantes. Se a fonte estiver indisponível, registrar como indisponível, nunca zero.
- Metas operacionais: reduzir abandono da triagem, aumentar contatos qualificados, preservar carregamento e clareza. Não estabelecer números absolutos antes da baseline nem prometer superar posição em prazo fixo.
- Prioridade de integração: #713 e ciclo comercial #715–#719 continuam sob responsáveis atuais. Esta mudança é independente e toca apenas identidade social, rodapé, espelho estático, testes e documentação. `scripts/curated-static-body.mjs` tem alterações concomitantes na #713 em trechos diferentes; reconciliar ambas sem perder conteúdo nacional.
- Homologar o SHA final no GitHub antes de sincronizar a produção; não presumir publicação pelo merge. Sem Lovable, banco, credenciais ou implantação externa nesta entrega.
