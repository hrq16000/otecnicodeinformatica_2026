# OTI-FILA-ZERO-F4-R8-20261205 — governança editorial, matriz residual e handoff F1

Base `13000aacc29437b1abe08efcff8e357159e8aa39`; branch `fix/fila-zero-r8-governanca-editorial`; PR #672 draft, destino exclusivamente #658. Primeiro commit `360dcad2759d4bfa8090f9b2bfb39eac8187a9da`.

## Resultado da candidata, não da produção

A matriz é a diferença entre os 189 slugs estáticos únicos do inventário R1 (reconferidos pelas 180 chaves do acervo base e 58 suplementares, com 49 sobreposições) e os 125 estáticos aprovados na base R7. São 64 slugs originais, cada qual classificado uma única vez. O registro R7 tem 128 aprovados incluindo 3 programáticos.

| Indicador | R7 | Candidata F4 R8 após lotes recebidos |
| --- | ---: | ---: |
| Estáticos aprovados | 125 | 143 |
| Programáticos aprovados | 3 | 3 |
| Elegíveis pela política declarativa | 128 | 146 |
| Estáticos noindex | 64 | 46 |
| Rotas curadas | 429 | 447 esperadas, SSR não reexecutado |
| Entrada de sitemap editorial incluindo /blog | 109 versionadas, 129 esperadas | 147 versionadas |

- Qualificado e aprovado na candidata: **18**
- Recuperável com pendência: **23**
- Útil; noindex legítimo: **7**
- Decisão comercial: **5**
- Candidato a consolidação: **7**
- Legado incompatível: **4**

Não confundir aprovação editorial na branch com aprovação de release ou indexação pelo Google. A candidata depende dos deltas de conteúdo e dos gates integrais de F1. Nenhum noindex legítimo foi tratado como defeito.

## Recepção de entregas (SHA exato, sem duplicar trabalho)

- F2 R8 `db99a8897fad3deca73ef18d6235a1f076257681`: dois relatórios de prioridades; seis aprovações R7 confirmadas, conteúdo já presente na base.
- F5 R8 `3191a311e2e9f852921ddf366e20107a418a8ac9`: lote 1, cinco revisões com corpo atualizado, links de entrada de owners aprovados, foto e fontes. F1 traz os hunks de conteúdo, preservando o restante; F4 traz somente os registros centralizados.
- F3 R8 `44c8fe64de87c7ef910a273304fb3718dc1cc51a`: sete artigos de redes com referências reais, FAQ e corpo de 704–729 palavras próprias; conferir hunks de conteúdo na candidata antes de executar gates. O lote de segurança ainda não constava do HEAD no instante desta matriz.
- O conteúdo de R8 F3 NÃO está copiado nesta branch central. **Ordem F1**: integrar os sete hunks de conteúdo F3 + o lote F5 e demais entregas recebidas; integrar este delta F4; rodar a bateria original. Não aplicar a aprovação F3 isolada sobre o corpo legado da base.

## Matriz individual (64/64)

| Slug | Decisão F4 | Evidência/ação residual |
| --- | --- | --- |
| `automatizar-tarefas-com-ia-n8n-make` | Qualificado e aprovado na candidata | Implantação de fluxo de automação controlado com revisão humana, custos e contingência; não fine-tuning nem uso geral de IA. (788 palavras úteis) |
| `como-bloquear-acesso-internet-criancas` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (395 palavras úteis) |
| `como-bloquear-numero-celular` | Útil; noindex legítimo | Conteúdo educacional útil recuperado na R7. Escopo curto, histórico ou comparativo volátil; não inflar por volume. Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (358 palavras úteis) |
| `como-cadastrar-preciso-de-um` | Decisão comercial | Confirmação de operador, consentimento, termos, elegibilidade e autorização de ativação; não promover. (196 palavras úteis) |
| `como-conectar-celular-tv` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (396 palavras úteis) |
| `como-configurar-rede-wifi-empresarial` | Qualificado e aprovado na candidata | Planejamento, implantação e aceite de Wi-Fi empresarial; não substitui guia de regras VLAN ou hardening específico. (729 palavras úteis) |
| `como-configurar-vlan-rede-corporativa` | Qualificado e aprovado na candidata | Implementação lógica de segmentação 802.1Q e regras inter-VLAN, sem repetir planejamento Wi-Fi ou gestão de segurança geral. (705 palavras úteis) |
| `como-criar-conta-usuario-windows-criancas` | Recuperável com pendência | F2 R8: conta padrão/família e proteção de privacidade, fontes, capa, FAQ e limite de intenção com controles parentais móveis. |
| `como-criar-imagens-com-stable-diffusion` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (404 palavras úteis) |
| `como-criar-prompts-eficazes-chatgpt` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (639 palavras úteis) |
| `como-crimpar-cabo-de-rede-rj45` | Qualificado e aprovado na candidata | Terminação física de cabo Ethernet de cobre e prova do mapa de fios, não diagnóstico de internet ou projeto de rack. (708 palavras úteis) |
| `como-deixar-computador-mais-rapido` | Qualificado e aprovado na candidata | Ensaio de melhoria de computador funcional, uma mudança por vez e medição antes/depois; defeitos e lentidão no Windows 11 têm owners separados. (789 palavras úteis) |
| `como-detectar-invasao-rede` | Recuperável com pendência | F3 R8: evidência de contenção defensiva autorizada, sinais/logs e preservação, fontes, foto e gate. |
| `como-economizar-bateria-celular` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (349 palavras úteis) |
| `como-escolher-melhor-kit-cameras-seguranca` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (372 palavras úteis) |
| `como-fazer-backup-celular-android` | Qualificado e aprovado na candidata | Backup contínuo, cobertura de aplicativos e prova de restauração em Android; distinto de migração pontual e backup exclusivo de fotografias. (759 palavras úteis) |
| `como-fazer-backup-completo-windows-11` | Candidato a consolidação | Conferir intenção com /blog/como-configurar-backup-automatizado e /blog/historico-de-arquivos-windows-como-configurar; F2 R8 deve distinguir imagem do sistema, dados e restauração. |
| `como-fazer-manutencao-nobreak` | Recuperável com pendência | Hosts oficiais classificados, 796 palavras e FAQ verificadas; falta fotografia específica de UPS com licença e blob. Foto de computadores/cargas não foi aceita como capa. |
| `como-fazer-pentest-basico-rede` | Recuperável com pendência | F3 R8: autorização/escopo e laboratório, instruções não invasivas, critérios de parada, capa e fontes. |
| `como-fazer-print-tela-celular` | Útil; noindex legítimo | Conteúdo educacional útil recuperado na R7. Escopo curto, histórico ou comparativo volátil; não inflar por volume. Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (341 palavras úteis) |
| `como-imprimir-pdf-windows` | Qualificado e aprovado na candidata | Saída de documento em PDF por impressão virtual ou exportação preservando estrutura e acessibilidade; não instalação de impressora física nem gestão de Microsoft 365. (707 palavras úteis) |
| `como-instalar-aplicativos-celular-com-seguranca` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (412 palavras úteis) |
| `como-montar-rack-de-rede` | Qualificado e aprovado na candidata | Infraestrutura física, fixação, organização e documentação; não configura lógico VLAN nem promete certificação. (704 palavras úteis) |
| `como-mudar-nome-rede-wifi` | Qualificado e aprovado na candidata | Renomeação controlada de SSID e reconexão de clientes; não troca de senha, reparo de sinal ou configuração inicial de roteador. (718 palavras úteis) |
| `como-recuperar-conta-google-bloqueada` | Candidato a consolidação | Comparar recuperação reativa específica Google com FAQ de /blog/como-configurar-2fa-em-tudo; F5 R8 deve provar owner autônomo. (410 palavras úteis) |
| `como-recuperar-dados-hd-defeituoso` | Candidato a consolidação | Comparar/juntar ao owner /blog/como-recuperar-dados-hd-com-defeito; preservar URL até análise de redirects e decisão. |
| `como-rodar-ia-localmente-no-pc` | Qualificado e aprovado na candidata | Dimensionamento do hardware, preparação e verificação offline da inferência local; não geração de imagem ou ajuste de parâmetros. (773 palavras úteis) |
| `como-transferir-dados-celular-novo` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (423 palavras úteis) |
| `como-treinar-ia-customizada-fine-tuning` | Qualificado e aprovado na candidata | Decidir, preparar e avaliar ajuste de parâmetros, em contraste com prompts e RAG; não ensinar download de modelos nem prometer disponibilidade. Rever cronograma após a data documentada. (767 palavras úteis) |
| `como-trocar-papel-de-parede-tela-bloqueio-windows` | Qualificado e aprovado na candidata | Personalização visual de fundo e bloqueio, ajuste de imagem, monitores e limites de política organizacional; não abordar configuração de autenticação ou recuperação de conta. (727 palavras úteis) |
| `como-usar-google-fotos-iniciantes` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (399 palavras úteis) |
| `como-usar-ia-no-dia-a-dia-dicas-praticas` | Útil; noindex legítimo | Conteúdo educacional útil recuperado na R7. Escopo curto, histórico ou comparativo volátil; não inflar por volume. Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (334 palavras úteis) |
| `como-usar-rede-wifi-para-visitas` | Qualificado e aprovado na candidata | Ativação e teste de isolamento de hóspedes em rede doméstica ou pequena recepção, não gestão corporativa de VLAN nem troca de senha principal. (705 palavras úteis) |
| `configurar-email-outlook-office-365` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (451 palavras úteis) |
| `diagnostico-tecnico-por-que-e-pago` | Qualificado e aprovado na candidata | Método de investigação e interpretação de evidências, o que pedir na conclusão e como validar resultados. Condições comerciais são exclusivas da página canônica. (753 palavras úteis) |
| `diferenca-camera-wifi-dvr-qual-escolher` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (362 palavras úteis) |
| `diferenca-llm-machine-learning-deep-learning` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (389 palavras úteis) |
| `distribuicoes-linux-qual-melhor-para-voce` | Recuperável com pendência | F2 R8: critérios verificáveis por finalidade, suporte e compatibilidade, sem ranking universal; evitar owner de migração. |
| `equipe-especializada-cftv-litoral-parana` | Decisão comercial | Confirmação comercial explícita de identidade, oferta e cobertura; manter noindex. Não anunciar equipe. (270 palavras úteis) |
| `ia-para-criacao-conteudo-profissional` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (355 palavras úteis) |
| `ia-para-pequenas-empresas-como-comecar` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (350 palavras úteis) |
| `ia-substituir-empregos-mitos-verdades` | Útil; noindex legítimo | Conteúdo educacional útil recuperado na R7. Escopo curto, histórico ou comparativo volátil; não inflar por volume. Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (322 palavras úteis) |
| `inteligencia-artificial-evolucao-historia` | Útil; noindex legítimo | Conteúdo educacional útil recuperado na R7. Escopo curto, histórico ou comparativo volátil; não inflar por volume. Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (470 palavras úteis) |
| `linux-para-pc-antigo-leve-rapido` | Recuperável com pendência | F2 R8: requisitos e teste live/compatibilidade real, não prometer performance, diferenciar de escolha geral de distribuição. |
| `linux-vs-windows-diferencas-qual-escolher` | Candidato a consolidação | Comparar com /blog/trocar-windows-por-linux-vale-a-pena; F2 R8 pode provar owner comparativo independente. |
| `melhores-antivirus-2026-comparativo` | Candidato a consolidação | Comparar com /blog/como-escolher-um-bom-antivirus; sem benchmark verificável não publicar ranking. |
| `melhores-ferramentas-ia-gratuitas-2026` | Útil; noindex legítimo | Conteúdo educacional útil recuperado na R7. Escopo curto, histórico ou comparativo volátil; não inflar por volume. Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (385 palavras úteis) |
| `melhores-ias-para-programacao-2026` | Útil; noindex legítimo | Conteúdo educacional útil recuperado na R7. Escopo curto, histórico ou comparativo volátil; não inflar por volume. Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (407 palavras úteis) |
| `monitoramento-24-horas-como-funciona` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (319 palavras úteis) |
| `office-365-guia-completo-empresas` | Qualificado e aprovado na candidata | Seleção de licença, implantação e aceitação empresarial de Microsoft 365; não configuração de uma conta Outlook nem comparação pessoal de assinatura. (805 palavras úteis) |
| `office-365-vs-office-tradicional` | Recuperável com pendência | Capa real específica licenciada não comprovada no acervo; Densidade inferior a 700 palavras úteis; não inflar por volume. Validação de owner, links de entrada e critérios de promoção F4 pendente. (444 palavras úteis) |
| `por-que-todo-prestador-deve-estar-preciso-de-um` | Candidato a consolidação | Consolidar apenas após confirmação da identidade/proprietário; destino provável /blog/preciso-de-um-plataforma-prestadores, sem redirect agora. (200 palavras úteis) |
| `preciso-de-um-para-eletricistas` | Legado incompatível | Identidade e escopo incompatíveis com a OTI; manter noindex, F4 decidir arquivo/consolidação sem exclusão unilateral. (124 palavras úteis) |
| `preciso-de-um-para-pintores-pedreiros` | Legado incompatível | Legado incompatível com identidade atual; F4 decidir consolidação/arquivo sem alterar URL nesta rodada. (147 palavras úteis) |
| `preciso-de-um-para-tecnicos-informatica` | Decisão comercial | Intenção útil e alinhada, mas slug histórico referencia projeto não confirmado; F4/F1 avaliar owner e identidade antes de promoção. (295 palavras úteis) |
| `preciso-de-um-plataforma-prestadores` | Legado incompatível | F4/F1: confirmar identidade, operação, titularidade e estratégia de URL; sem cadastro, link promocional ou intermediação. (205 palavras úteis) |
| `preciso-de-um-todos-os-ramos` | Legado incompatível | Obsoleto como catálogo comercial: categorias não verificadas, intenção incompatível; manter URL e noindex até decisão de consolidação/arquivo. (172 palavras úteis) |
| `preciso-de-um-vagas-oportunidades` | Decisão comercial | Necessita evidência comercial de oportunidades, termos e operação antes de qualquer anúncio. (203 palavras úteis) |
| `quando-trocar-computador-ou-reparar` | Qualificado e aprovado na candidata | Planejamento de ciclo de vida: custo total, compatibilidade, suporte e continuidade. A avaliação comercial de consertar ou não e o defeito isolado mantêm seus próprios owners. (755 palavras úteis) |
| `seguranca-casas-praia-itapoa-guaratuba` | Decisão comercial | F4 deve decidir se intenção geográfica constitui owner distinto sem cobertura local comprovada. (339 palavras úteis) |
| `seguranca-digital-empresas-guia-2024` | Recuperável com pendência | F3 R8: remover obsolescência do ano e provar escopo de governança de pequenas empresas vs ransomware, firewall e MFA. |
| `sinais-computador-com-virus` | Candidato a consolidação | Comparar com /blog/como-saber-se-pc-tem-virus-malware; F3 R8 deve demonstrar diferenciação ou propor consolidação. |
| `wifi-lento-como-melhorar` | Qualificado e aprovado na candidata | Diagnóstico de desempenho mensurável de conexão que permanece conectada; cobertura residencial, desconexões e configuração inicial têm owners distintos. (726 palavras úteis) |
| `windows-11-atualizacao-kb5074105-novidades` | Qualificado e aprovado na candidata | Arquivo técnico da KB5074105 opcional de 29/01/2026 e revisões documentadas, não recomendação de instalar pacote antigo nem guia genérico de Windows Update. (743 palavras úteis) |

JSON correspondente: [matriz individual](OTI-FILA-ZERO-F4-R8-20261205.json), com owner, capa, licença, blob, dependência e métricas.

## Governança, licenças e fontes

- Os seis candidatos F2 foram aceitos individualmente (inclui KB como arquivo histórico; não incentivo instalar pacote antigo). PDF e personalização usam fotografia contextual explicitamente descrita, não capturas de procedimento. Diagnóstico técnico preserva a página comercial canônica e usa a licença equivalente já suportada `Public Domain`, com crédito integral do órgão federal dos EUA.
- Os cinco F5 foram aceitos individualmente com a evidência R7 e lote 1 R8. As fontes LM Studio, n8n, Make e OpenAI entram por hostname exato; mantenha revalidação de disponibilidade de fine-tuning conforme cronograma oficial. Para n8n GitHub, consultei o documento exato e registrei o blob `4257881744a96f4e0cf7d7040dc33d5ff370b2f8` no ledger de origem documental. GitHub não entra na allowlist genérica.
- Os sete F3 têm fotos existentes verificadas por blob e licença, referências e links de saída reais. Fluke Networks é fabricante de instrumento de teste de cabeamento: classificar somente o hostname exato `www.flukenetworks.com` para as duas referências documentadas. Não aprovar por volume.
- Nobreak: Schneider Electric/APC nos três hosts oficiais classificados, 4 fontes inseridas no manifesto técnico; **noindex continua** até existir foto real específica de nobreak/UPS licenciada e versionada. Não usar a foto de computadores como se mostrasse UPS.
- Capa declarada em registry e espelho de build; registro de fonte/attribution, intenção, id de owner, resumo SSR, pilar e ida/volta pelo Atlas em cada candidato. Links comerciais só adicionados onde havia vaga (máximo 3 mantido). FAQ: corrigido o extrator para excluir parágrafo de crédito após as respostas; mantém FAQ visível intacta. Nenhuma URL comercial, preço ou funil modificado.
- Sitemap curado corrigido: o XML versionado estava atrasado (109 entradas; R7=129 esperadas); foi reconstruído com 147 entradas incluindo hub, sem lastmod artificial, mantendo geração declarativa. Não tocar ledger de submissão/IndexNow nem afirmar envio.

## Limite histórico 3O — decisão do proprietário necessária

O gate `scripts/check-editorial-wave-3o.mjs` nasceu na onda empresarial 3O, 06/08/2026, commit `3324dcb9c3e930b4922e8b3b1e9f05ce537167fc`: máximo dois novos conteúdos, estoque total de 7. Evoluiu a 66, 69, 72, 75 e 78 em commits posteriores da série; `4946ae240553413fc9bb7c3b0138f053c0527ec0` (03/09) fixou 78. Na R7 o parser foi reconciliado em `91335d45b0de42767d7ca2dcf7de02121f40aaf3` preservando explicitamente o número. No baseline R7 já há conflito 128 > 78; esta candidata 146 > 78. Não é defeito de corpo, licença ou sitemap. A onda original inclui somente organização de TI e workstation; limite cumulativo legado não acompanha expansões subsequentes.

**Proposta técnica (não aplicada):** preservar o máximo de 2 e os testes de conteúdo/pilar/anti-promessa da onda histórica 3O. Introduzir, somente após decisão do proprietário, uma política de expansão por ondas explícitas com ledger de aprovações e teto versionado, crescente apenas com aprovação individual justificada. Gate geral valida paridade registro × build × sitemap, provas técnicas, sem tolerância a duplicações ou novos slugs sem evidência. Não elevar um número por mera conveniência e não retirar o gate de execução.

## LP4–LP7 congeladas

Revisão textual do arquivo `docs/seo/recovery/lps-metadados-e-introducoes-requer-autorizacao.patch`: 6 arquivos, 10 hunks; todos os contextos e linhas removidas foram localizados exatamente nos blobs R7. Patch propõe adicionar BreadcrumbList/velha navegação visível com paridade nas 4 LPs e diferenciar introduções/H1 nas LP5/LP7. **Não aplicado.** Os H1 e as introduções mudariam a apresentação histórica, portanto exigem decisão explícita do proprietário, inclusive sobre a estratégia de manter indexáveis os quatro snapshots. Se permitido, reaplicar o patch sobre HEAD, rodar gate específico (não presumir que revisão de contexto substitui execução). Nenhuma mudança nos blobs congelados, nenhuma redução de tolerância.

## Validação realizada e limites

- Checagem estática direta do conteúdo recuperado, registros, espelho, XML: 146 = 146 = 146 slugs únicos, 0 noindex no XML; 64/64 slugs classificados.
- Pré-checagem de similaridade lexical pelo método do gate (corpos estáticos da base e lote F3): máxima dos candidatos sob 0,26 (teto 0,60); não equivale a demanda ou ranking. F5 R8 confirma palavras úteis 759–805 e links aprovados. Metadados/escopo confrontados individualmente. A matrícula final depende do gate executado sobre o SHA combinado.
- Teste focal acrescentado `src/__tests__/editorial-r8-qualification.test.tsx` para owner, fonte, licença, Atlas, FAQ e retenção nobreak. **Não declarar PASS sem CI.** Validação de SSR/FAQPage/BreadcrumbList/BlogPosting e gates `verify`, `build`, `deploy:check`, `check:editorial-assets`, `check:editorial-cannibalization`, `check:editorial-technical-review` deve ocorrer na integração F1 após recepção dos deltas reais.
- Sem merge na main, Lovable, deploy, publicação, GSC, solicitação de indexação, dados/comercial ou relaxamento de gate.

**Handoff ainda parcial:** lotes adicionais F2/F3/F5 podem mudar as classificações recuperáveis; não marcar fila zero editorial enquanto os HEADs correspondentes não forem recebidos e reconciliados.
