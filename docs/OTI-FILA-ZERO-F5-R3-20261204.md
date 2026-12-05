# OTI-FILA-ZERO-F5-R3-20261204 — Administração, OS e Diagnóstico 360°

PR draft #657 / fix/fila-zero-f5-operational. Retomada: `fc4b980864bf551d2e862f05c2a8b398aceb13b5` (1.294 testes R2 aprovados). Exclusivamente GitHub. Sem publicação, merge na main, banco de produção, migrations, mensagens, cobrança, importação real ou conectores ativos.

## Delta operacional
- OS: leitura autenticada com papel administrativo e contagem exata; limite explícito de 10 mil, páginas estáveis, rejeição de amostras incompletas. Busca, filtro, 25 registros por página, seleção, histórico; dados antigos distintos de leitura atual. Rascunhos por ordem/campo preservados em navegação interna, confirmação explícita de alteração, proteção contra respostas obsoletas, recibo efetivamente persistido e concorrência por status/updated_at. Exportação de resumo agregado sem PII mediante nova autorização. Não altera preços, valores históricos, estados nem documentos fiscais.
- Conversão de lead: valida celular móvel nacional compatível com consulta, operador confirma antes de criar, equipamento/marca/relato do lead persistido; não duplica por reenvio; rejeita eventos de teste e vínculo conflitante. A jornada invalida leituras anteriores, bloqueia vínculos simultâneos na mesma interface, elimina sucesso falso em leitura incompleta.
- Etapas existentes: recebida → triagem → laboratório → aguardando aprovação → reparo → pronta → entregue/cancelada. A confirmação é declaração do operador, não assinatura/aceite independente do cliente. Sem inventar estados ou pagamentos. Recibo da escrita não equivale a recibo fiscal. Aprovação formal e orçamento monetário continuam pendentes do contrato canônico e evidência real; não simular.
- Laudo: leitura local com limite de 2 MiB, validação UTF-8/JSON/schema e orçamento estrutural de elementos; rejeição de chaves reservadas e metadados inválidos. SHA-256 calculado sobre bytes do arquivo, não autenticação da coleta/assinatura. Comparação reaberta não ganha selo de verificação; campos ausentes permanecem não verificados. Exportação HTML/JSON e editor preservados. Windows R2.1 congelado e intacto; homologação VM anterior, não física.
- Parceiros: envelope v2 estrito, teto de registros/municípios/chaves, rejeição de campos extras, duplicidade em quarentena inclusive quando a ocorrência tem dados inválidos; melhoria de custo da deduplicação. Resultado apenas contagem e pré-análise offline, não disponibilidade, aceitação ou importação. Conector compartilhado segue desativado, sem dependência externa; preservado fallback R2.

## Evidência e questões
| Issue | Estado R3 |
|---|---|
| #515 | Edição/consulta administrativa, versão persistida, confirmação do operador e resumo autorizado. CAS não substitui autorização/RLS; ver handoff. |
| #625 | Validação, comparação, integridade e arquivos locais reforçados; pacote congelado preservado; equipamento físico ainda não homologado. |
| #614 | Catálogo e busca/filtros já recuperados R1/R2; design sob F3, nenhum motor paralelo. |
| #611 | Política canônica preservada: entrada R$ 99,99 até 20 min, janela 10–17; emergencial 17–22 R$ 299/h; madrugada 22–08 R$ 499–599/h; montagem convencional a partir de R$ 199, gamer a partir de R$ 349. Sem atribuir condição 08–10. |
| #610 | Consumidores recuperados na candidata #617; nenhum novo preço fixo, nem alteração unilateral de campanhas/LPs. Conciliação global F1/F2/F3. |
| #599 | Contrato versionado e fallback R2 preservados; sincronização inativa. |
| #421 | Pré-análise offline mais robusta; nenhum acesso a cadastro real. |
| #399 | Modelo histórico de cobrança/rodízio permanece não autorizado; redes e cobertura não presumidas. |

Issues abertas: não encerrar por implementação parcial. Sem migração ou chamada externa. Testes sintéticos adicionados em OS, painel, laudos e parceiros; resultados do SHA desta rodada nos checks da #657, não presumidos. R2: job unit #145498553651 verde, Lighthouse geral #47464517116 falhou; não reduzir gates.

## Handoff F1
Retomar os deltas desta PR por ancestralidade ou cherry-pick exato; F1 #658 já contém partes R2 e hardening próprio de consulta, não sobrescrever. Verificar RLS e acesso direto às tabelas/RPCs (bloqueio de UI não é autorização), revogação de sessão, unicidade concorrente de `lead_id` entre criação e vínculo de ordens legadas (sem alterar histórico; migração isolada apenas se aprovada); política de auditoria obrigatória e autoria imutável no banco. A declaração em `etapas` não é assinatura de cliente. Paginação de múltiplas leituras não é snapshot transacional; somente aceita contagem e IDs coerentes. Validar gates globais em SHA integrado. F2 preserva funil/revisão e confirmação de lead; F3 preserva catálogo/estilos; F4 preserva SEO/LPs. Rollback: revert exclusivo dos commits R3 na candidata, mantendo R1/R2. Sem publicação.
