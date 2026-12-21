# OTI — Conector do Núcleo de Serviços

Protocolo: `ECOSSISTEMA-CORE-PLUGIN-20261215-R1`.

O adaptador existente de catálogo de cabeamento passa a aceitar os nomes comuns de configuração do núcleo, preservando compatibilidade com os nomes legados.

Variáveis server-side:
- `OTI_SHARED_CABLING_ENABLED=true` — flag específica do serviço; manter desligada até homologação.
- `CORE_API_ORIGIN=https://ecosistema-servicos-core.vercel.app`.
- `CORE_PORTAL_TOKEN` — credencial individual já provisionada para o slug `o-tecnico-de-informatica`; pode-se manter `OTI_SHARED_CATALOG_CREDENTIAL` durante a transição.
- `CORE_API_BYPASS` — bypass Vercel server-to-server, separado da credencial do portal.

O catálogo central responde somente ao serviço de cabeamento habilitado para o OTI. O adaptador não envia dados do atendimento e mantém o fluxo local quando desativado, inválido ou indisponível.

A integração de localização e a consolidação do motor de triagem são módulos separados e não são ativados por esta alteração.
