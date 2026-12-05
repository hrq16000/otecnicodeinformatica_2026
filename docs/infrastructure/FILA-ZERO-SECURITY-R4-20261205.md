# R4 F1 — prova isolada de SQL e formatação

Base: 17bc4ad789cc3928fc192c357be4331a61282e05. Branch descartável de validação; não integrar automaticamente, não aplicar SQL em produção, não publicar. O workflow usa exclusivamente PostgreSQL 16 em contêiner efêmero, sem endpoint ou credenciais Supabase. A migration #590 é preservada byte a byte de d6b130608795e1d2de0f465300feb2cb17f5bc03; somente a migration de unicidade é nova. A fixture comprova permissões efetivas e RLS do esquema sintético, não é auditoria do banco real. A migration de unicidade rejeita dados duplicados sem remoção e mantém OS sem lead. A revogação persistente, rate limit atômico e prova de schema real continuam pendentes; não proclamar segurança remota verde.

A etapa de formatação focal produz o diff oficial dos quatro arquivos reprovados no Quality CI, sem push automático. A candidata F1 recebe apenas os hunks de formatação e passa novamente pelos gates. Nenhum workflow de publicação foi solicitado.
