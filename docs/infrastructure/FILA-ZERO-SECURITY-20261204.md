# Fila Zero F1 — recuperação isolada de segurança (#590)

Checkpoint OTI-FILA-ZERO-F1-R1-20261204. Base integradora: `64b91008f9f6bf0917a44928853f239a0da60873`.
Todos os 16 blobs da base original da #590 foram comparados com a release #617: os arquivos existentes eram idênticos e os novos ainda não existiam. Os 10 arquivos de sanitização/telemetria e seus testes estão no integrador; os seis arquivos de gate e migração estão nesta branch isolada.

## Contrato
- A migration revoga grants públicos de leitura de colunas privadas de reviews e qualquer privilégio anônimo em og_validation_status. Mantém somente a allowlist de reviews verificadas/publicadas, view security_invoker e contratos autenticados/administrativos não alterados.
- Os testes de `scripts/lib/security-public-data.test.mjs` usam exclusivamente configurações e fetch mocks. Executar em GitHub Actions sem segredos: `node --test scripts/lib/security-public-data.test.mjs`.
- O gate de rede exige credencial pública e projeto correspondente ao config versionado; prova leitura pública antes de aceitar denegações 401/403; não imprime payloads, tokens ou respostas.
- **Não executar** a migration ou a sondagem POST contra produção; validar em projeto de teste isolado, confirmar project_id/URL/chave pública e revisar grants efetivos e políticas com autorização específica. O gate é fail-closed; configuração divergente, ausência de ambiente ou HTTP inesperado não constituem aprovação.
- Não alterar credenciais, DNS, main, deploy ou produção. Não abrir PR de merge desta migration para main nesta rodada.

## Evidência e decisão
O readout histórico de #590 reporta testes unitários locais (41 Vitest e 3 Node) mas falha de ambiente do gate remoto. Não equivale a validação do novo SHA. A migração e o gate ficam disponíveis para validação isolada; nenhuma execução SQL ou prova remota nesta operação. Após validação em ambiente autorizado, conciliar apenas o delta restante da #590 na integradora, sem reintegrar telemetria.
