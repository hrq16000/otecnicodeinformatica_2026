# OTI R2 F5 — consistência comercial global

**Rastreio:** OTI-R2-F5-COMMERCIAL-CONSISTENCY-20261203
**Issue:** #610 · **Dependência:** #612 (R2 F2) · **Branch:** `feat/r2-commercial-consistency`
**Base original:** main `e6b6d711e998702198ea2c36b4087176d6498a0d`.
**Contrato:** [R2 F2](OTI-R2-F2-COMMERCIAL-POLICY-20261203.md). Nenhuma alteração da política comercial pela F5.

## Feito

- Campanha `/oferta-suporte-curitiba`: preços de entrada e duração/horário normal derivados da fachada canônica. Retirada da apresentação do pacote estendido revogado; regras de cobrança por modalidade e horário na própria campanha. FAQ alinhada ao gerador atual, inclusive ressalva e limites. Preservados rota, canonical, H1, slots SSR, CTAs, atribuição e entrada conversacional.
- FAQ geral, áreas atendidas, como funciona, sobre, assistência especializada, campanha antiga de anúncios e atendimento remoto nacional: sem preços fixos de reparo, prazo artificial, cobrança indevida ou confusão entre triagem e envio ao WhatsApp. Diferenciar operação própria em Curitiba/RMC da possibilidade de suporte remoto compatível ou encaminhamento a parceiros em outras localidades, sempre sob consulta. Não presumir disponibilidade nacional presencial própria.
- Páginas serviço × bairro/cidade e seus dados: remover âncoras ultrapassadas, preços incompatíveis em descrições e condições que embutiam peças sem autorização. Exibir referência inicial não ambígua por modalidade; montagem convencional/gamer usam os campos canônicos. Service sem Offer fixa quando o preço final depende de avaliação. Manter H1, FAQ, URL, política de indexação e interlinks. Dados autorais da família serviço × cidade consumidos pelo SSR e pelo gerador estático alinhados sem redigitar preços.
- Família conserto de TV, som, videogame e celular × local: valor mínimo pré-aprovado de coleta, não preço fechado do reparo. Paridade do FAQ e do Offer/PriceSpecification (minPrice) entre gerador estático/runtime, cobertura e disponibilidade condicionais, sem InStock fictício nem horário de abertura não demonstrado. Janela logística e orçamento confirmados. Sem editar catálogos de serviço de outras frentes.

## Em andamento / coordenação obrigatória

- F5 é estritamente um delta sobre F2. O PR fica empilhado na branch F2 para não incluir seus arquivos no diff exclusivo. A integração responsável deve reunir os deltas no candidato final da main e executar gates completos (não publicar F2 isoladamente).
- **F1/F2 — bloqueio confirmado em testes compartilhados:** precosConfig.test.ts (2 casos), triageMachine.test.ts e triageMigration.test.ts (1 cada), modalidadeOs.test.ts (2 casos de exclusão textual do preço legado, agora colide com diagnóstico). Alinhar ao contrato novo e manter verificações de cobrança/persistência, sem recalcular OS antigas nem enfraquecer asserções.
- **F1/F2 — fontes compartilhadas a corrigir:** `scripts/check-politica-atendimento.mjs` exige contrato anterior; `scripts/curated-routes-meta.mjs` contém meta de contato “Atendimento hoje”, referência sem contexto à faixa inicial em /precos-e-politicas, /areas-atendidas, bairros âncora, além de antiga regra de desistência em /coleta-e-entrega. Harmonizar apenas entradas pertinentes; validar paridade SSR e metadados. `src/lib/precosConfig.ts`, configuração principal de LocalBusiness, schema institucional, termos/preços, lógica de funil e OS pertencem aos responsáveis, não à F5.
- **F3 — catálogo:** conferir `src/pages/hubs/categories.ts` (reparo mínimo R$ 300 e prazo de retorno 30 minutos), páginas e ofertas CFTV (kit fixo R$ 1.350), e demais preços de serviços avulsos que precisem de aprovação comercial específica. F5 não inventa preço de produto, kit ou reparo nem altera o catálogo de F3.
- **F1 — derivados:** regenerar `npm run report:afirmacoes`, artefatos de build, llms e inventários pelos scripts oficiais no candidato integrado, sem editar manualmente nem comitar artefatos de outras frentes. O inventário foi regenerado localmente pelo fluxo de build; não foi incluído no delta F5 porque a integração precisa consolidar todos os consumidores. Atualizar o ledger compartilhado no ato de integração.
- **F1/F4 — ativos de campanha/contato:** manter revisão antes do WhatsApp. CTAs antigos na landing Ads e na assistência de eletrodomésticos usam mecanismos legados; não foram alterados nesta revisão comercial. Auditar/normalizar com o responsável pelo funil, sem enviar mensagem real.

## Evidência de validação local

- Política canônica F2 consultada diretamente no GitHub.
- Primeira execução de verify: lint Biome e motion aprovados; 1203/1209 testes passaram, 6 falharam nos quatro arquivos compartilhados acima (fora da fronteira F5).
- Build SSR aprovado após correção de descrições regionais que ultrapassavam o limite. Sem relaxar limites. Brand isolation aprovado; inventário de afirmações conferido localmente após regeneração.
- Deploy:check identificou nomes de Offer sem correspondência visível; corrigidos para título já exibido, descrição explícita da coleta e PriceSpecification com mínimo canônico. A nova passagem aprovou paridade JSON-LD e identificou preço institucional ausente na página de áreas; corrigida referência visível com faixa e duração canônicas. Resultado final e SHA serão registrados no PR.
- Gates oficiais completos, versão final integrada e confirmação de publicação ainda são obrigatórios. Não equivale a publicação.

## Replicação futura, sem modificar outros portais

1. Confirmar operação, moeda, horários, zonas, tarifa e modalidade aprovados por cada marca; não copiar automaticamente valores ou evidências OTI.
2. Usar uma política canônica versionada com tipagem e fachada; consumir labels, unidades, condições e ressalvas em FAQ, página, metadados e JSON-LD. Não inferir valor em faixa sem definição.
3. Distinguir cobertura própria de atendimento remoto e encaminhamento por parceiro, sem declarar filiais ou demanda não comprovadas.
4. Não transformar preço inicial/estimativa em Offer de reparo fixo. Preço no schema deve corresponder ao preço visível e ter alcance/condição explícitos.
5. Conservar funil contextual, rotas, sitemap curado, robots, canonical, SSR, acessibilidade, marca e regras de privacidade do portal em questão. Validar gates sem liberar exceções antes da publicação, confirmar SHA efetivo e registrar rollback.
