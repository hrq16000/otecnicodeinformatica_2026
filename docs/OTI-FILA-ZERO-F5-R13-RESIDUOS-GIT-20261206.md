# OTI-FILA-ZERO-F5-R13 — resíduos solucionáveis pelo Git

Escopo: #32, #518, #409, #399 e #421. Somente delta interno. Sem publicação, acesso ao backend gerenciado, credenciais, migrações, importação de pessoas, tarifas, ativação de integração ou disparo manual do workflow semanal.

## Evidência de base e integração

Na preparação, a main permanecia em `1190e9428da2769c7216ffdc85da513099540493` e a integração R12 era o rascunho #687. Os testes locais utilizaram a candidata `5a8cf4cb30edc062e17139618ea822a1370823b5`; a candidata posterior `5c86f51bee3e55350b13357f018bda558fa7d40c` alterou documentação e CSS editorial (sem sobreposição com este delta). A entrega é independente de F1: não autoriza merge da #687 nem publicação. A PR R13 deve ser reconciliada com a main integrada antes de merge.

## Resíduos internos efetivamente corrigidos

| Issue | Evidência anterior | Delta |
|---|---|---|
| #32 | A administração permitia publicar/sair de rascunho sem meta description; a API pública convertia dados por cast, inclusive flags e palavras-chave malformadas, que poderiam produzir erro ou indexabilidade indevida. | Contrato publicado verificado em runtime: slug solicitado, status publicado, tipo, flags booleanas, palavras-chave e campos essenciais. Ausência real continua distinta de consulta/payload inválido. Ambas as ações de publicação no admin exigem os campos que o guia público já exigia. Markdown, schema, URLs e SQL versionado preservados. |
| #518 | Build SSR não materializava HTML para os gates estáticos; upload referenciava relatórios inexistentes. O notificador lia `urls` em vez de `results`, perdia a URL de rank (`url`) e confundia dados ausentes com saúde. PSI podia fabricar score 0. | Reuso do preview/snapshot existentes, JSON-LD com evidência obrigatória e artefatos reais (semanal, 3C, soft-404, NAP). Notificador distingue PARTIAL/UNKNOWN de regressão observada, sem habilitar novos canais ou envio automático por ausência. Score ausente é null. |
| #518 | Ao rodar os gates com HTML SSR, Atlas esperava o H1 histórico; Home era tratada como um serviço único; Service empresarial tinha provider LocalBusiness da mesma rota, subordinado à Organization; auditoria NAP não recebia confirmação e podia omitir páginas. | H1 exato da revisão editorial F5. Home exige ItemList válido e LocalBusiness da marca; nas demais P0/preços mantém Service obrigatório, provider real e vínculo/NAP da Organization; rating fictício segue proibido. Auditoria semanal exige as páginas e identidade/NAP presentes, usando confirmação expressa da política versionada do proprietário (não inferida da env). |
| #399 | Falha de consulta de perfil ou recorte local era tratada como ausência real. Fotos de consulta anterior podiam chegar depois de mudar de slug. | Leitura de perfil propaga erro genérico; recortes usam modo estrito já existente. Estados carregando/erro/ausência distintos, retry explícito, noindex nos estados desconhecidos e cancelamento lógico de resposta antiga. Sem alterar cadastro, contato, oferta ou elegibilidade. |
| #409 | R7 já corrigiu os claims incompatíveis, e F4/R12 preservou contratos e interlinks locais. | Sem UI adicional nem convite externo. A PR histórica #408 está fechada sem merge; isso não homologa o convite. |
| #421 | Dry-run v1/v2/v3 existente já faz conciliação de IDs opacos, geografia, revogação, autorização vinculada à origem/destino e consentimento separado. | Reexecutados testes existentes. Não foi criado segundo importador, nem executado import ou scraping. |

## Evidência local (sem produção)

- Instalação pelo lockfile com scripts de instalação desativados; build TanStack/Nitro com variáveis de backend desabilitadas.
- Preview Wrangler compilado, apenas loopback, sem bindings remotos: 553 snapshots HTML; guard de 182 URLs prioritárias aprovado (sitemap, robots e canonical). A limitação de enumeração de interfaces do ambiente local foi tratada apenas com fixture loopback fora do repositório; não há alteração no runtime/gates.
- Atlas: 9 temas, 119 links, 9 vereditos, 11 guias, 9 fontes; gate aprovado. Relatório pós-deploy sobre **HTML local**: 5 rotas P0/preços, Home com catálogo de 8 itens, Service nas outras 4, FAQ e NAP consistentes, zero falhas.
- NAP: 6/6 páginas, zero violações. Relatório semanal **local**: 13/13 gates aprovados. Isso não é execução agendada nem prova de monitoramento de produção.
- TypeScript (tsc --noEmit): aprovado. Vitest unit/scripts: 166 arquivos, 1.854/1.854 testes. Integração local: 64/65; o teste de PostgreSQL descartável não iniciou porque Docker não está instalado (spawnSync docker ENOENT). Ele foi preservado integralmente para o CI, sem alternativa remota.
- Testes sintéticos para notificação ausente/parcial, score null, contrato de artefatos, vínculo de provedor/catálogo, confirmação NAP, payload editorial, perfil/recorte indisponível e retry/resposta atrasada. Incluem os dry-runs históricos de consentimento e os testes do inventário HTTP/GSC. Nenhum contato ou métrica real foi inventado.
- Os relatórios gerados durante build e verificação não integram o delta (não constituem novas evidências comerciais).

## Fila externa residual — não encerrar por equivalência de código

| Issue | Requisito ainda necessário |
|---|---|
| #32 | Comprovar, por execução autorizada do ambiente gerenciado, a linha publicada do guia `bateria-do-notebook-dura-pouco`, seu conteúdo revisto e SSR real (canonical, robots, FAQ visível). SQL e testes no Git não aplicam a alteração à base nem provam a exposição pública. |
| #518 | Aguardar a próxima execução **agendada real** após integração; conferir build, guard, Atlas, artefatos, HTTP de produção, redirects e estados GSC/PSI. Sem fonte autorizada, rank e indexação permanecem UNKNOWN/PARTIAL. Nenhum rerun manual nem habilitação de integrações foi solicitado. |
| #409 | Evidência atual de HTML HTTP/canonical/robots em produção e GSC/Bing; cliques/funil e LCP/CLS reais; benchmark não patrocinado; convite da comunidade confirmado pelo responsável antes de ativação; avaliações, fotos, casos e GBP autorizados. Sem garantia de posições, volume ou comunidade ativa. |
| #399 | Decisão expressa do modelo comercial e divergências de tarifas vigentes/propostas, faixas de deslocamento/repasse, regras jurídicas/concorrenciais e fiscais, pagamento/reembolso/reconciliação, antifraude e limites; evidência de membros com duplo cadastro, consentimento, elegibilidade e disponibilidade por cidade/UF, política de rodízio auditável. Sem isso, não ativar contratação direta transacional, checkout, pagamentos ou cobertura alegada. |
| #421 | Identificar fonte administrativa autorizada da origem Encontrey e inventário real filtrado por informática/status/município; comprovar qualidade, duplicidade e base legal, titularidade e consentimento específico para OTI; reconciliar revogações/banimentos. Só depois de dry-run real com dados apropriados e autorização separada seria lícito importar registros pendentes sem contatos públicos. |

Nenhuma das cinco issues tem aceite integral demonstrado por código isolado; manter abertas com rastreabilidade deste delta e condições externas acima.
