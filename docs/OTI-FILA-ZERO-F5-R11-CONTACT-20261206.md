# OTI-FILA-ZERO-F5-R11 — contato oficial e release

- Base consolidada: `17accf4f82bec2eff664986a97d437b32cff0f89`.
- Decisão recuperada: `29531fa7139449363c78d816612e47e4450ddc82` (06/12/2026).
- Contato oficial aprovado pelo proprietário: `5541997452053` (41) 99745-2053. O anterior está revogado, inclusive em configuração injetada.
- A configuração continua em `VITE_WHATSAPP_NUMBER`. A política compartilhada valida a decisão e não fornece fallback. A ausência ou divergência desativa o canal; a rota de indisponibilidade não cria link sem número. O contato da ponte de rede já coincide com o autorizado; a ponte e o motor do funil não foram reescritos.
- Gates: isolamento de marca preserva todos os domínios, IDs de analytics e demais identificadores; contato canônico verifica fontes e artefatos, incluindo o destino revogado. As suítes E2E usam expectativa independente do env, e verificam a rota de fallback, schemas, serviço e mensagens finais sem abrir WhatsApp real.
- CI diário deixa de sobrescrever o contato público versionado por segredo anterior. Nenhuma credencial, backend ou infraestrutura alterados. O exemplo genérico vazio continua fail-closed, e o exemplo local usa o contato confirmado.
- Relatórios históricos permanecem históricos, não instruções de atendimento. Checklist operacional/GBP atualizado. Não realizar qualquer submissão externa de perfil.

## Liberação

A F1 integra o SHA desta branch e a decisão da main por conciliação, sem reexecutar o delta. Requer workflows oficiais do SHA efetivo, `verify`, `build` e `deploy:check` aprovados. Sem merge concorrente, banco, Lovable editor ou publicação nesta branch. O proprietário usa exclusivamente Publish → Update do projeto existente após GO; manifesto público deve corresponder ao SHA integrado. Rollback: versão anterior publicada no histórico do projeto; preservar o SHA anterior e reverter o merge aprovado em Git somente se necessário e autorizado, sem reescrever histórico.
