# OTI Fila Zero F4 — R2 — SEO integral

PR #655 · base R1 `cd06db18e3eb73def82b463898ce889d4ef4adc1`. Branch exclusiva, sem publicação/merge, sem alteração da política de indexabilidade ou dos snapshots LP4–LP7.

## Inventário confirmado

- 409 rotas curadas (fonte canônica `scripts/lib/curated-urls.mjs`; SSR real confirmou 409).
- 180 artigos do arquivo base + 58 suplementares, com sobreposição de 49: 189 slugs estáticos únicos. A comparação das chaves após as quatro revisões não encontrou remoção ou criação de slug.
- 105 estáticos aprovados pela política R1, 84 noindex. Nenhuma promoção nesta rodada.
- Sete revisões históricas R1 preservadas.

## Matriz de referência, antes das correções comuns

GitHub Actions [CI 47462825997, job build 145492996186](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47462825997/job/145492996186), SHA `d862d3ed7acf55c5e070e0b810a56a0e84c73697`. Gate bloqueante; 409/409 HTML SSR verificados, 237 rotas aprovadas, 172 com ao menos uma falha; 276 ocorrências. Categorias podem sobrepor rotas:

| Categoria | Rotas com falha |
| --- | ---: |
| H1 | 9 |
| Introdução | 3 |
| Main | 1 |
| Links contextuais | 5 |
| Canonical | 0 |
| Robots | 0 |
| Breadcrumbs | 21 |
| IDs | 72 |
| Slots | 147 |
| JSON-LD | 2 |
| FAQ | 0 |
| Metadados | 9 |
| Status HTTP | 0 |

A matriz integral por rota fica no artefato `pipeline-reports` (`reports/pipeline-seo-curated-matrix.json`). Não é evidência de indexação, dados de GSC ou ranking. O gate permanece bloqueante até aprovação integral; #509 aberta.

## Mudanças implementadas para nova validação

- Slots reais para FAQ local e geográfica, serviço × bairro, serviço × cidade e páginas institucionais; identidade Service e BreadcrumbList estável; remover duplicação de provedor e sinal de filial regional; conservar preços e contatos da configuração existente. #516 em progresso.
- Corrigir breadcrumbs com aliases e fragmentos; sem alterar slugs; páginas sem mãe curada ligam ao hub legítimo.
- H1 de oito heróis dentro do único main, sem alterar estilos; corrigir o main da impressora. Links contextuais específicos em contato, FAQ, anúncios, quando não compensa e impressora. Sem contabilizar navegação, footer, conteúdo oculto ou duplicatas.
- Metadados de hubs e sintomas selecionados, RMC, redes em São José dos Pinhais; cobertura explicitamente condicionada à triagem e disponibilidade.
- Guia dinâmico: recuperar Markdown seguro, título único, links validados, FAQ extraída de seção visível e slots Article/WebPage/Breadcrumb/FAQ; ausência real e falha no backend distintas; trava global de robots conservada. Escape de JSON-LD no SSR. A revisão da bateria da #33 (SHA `59f66644c04b0d85ae31e66448e6f1851d932110`) foi recuperada como proposta SQL guardada fora das migrações, **não executada**: precisa de revisão F5/operador antes de qualquer alteração de dados. 
- Monitor SSR: status original sem seguir redirects, tamanho e assinatura do HTML fresco, nunca aceitar snapshot inválido. #518 preservada, sem GSC nem métricas inventadas.
- F1 notificada na #658; F5 na #657. Não executar novo build manual paralelo ao CI.

## Segunda onda editorial (quatro revisões materiais)

| Slug | Intervenção | Estado |
| --- | --- | --- |
| como-configurar-backup-automatizado | estratégia de cópias independentes, remoção de espelhamento destrutivo, histórico e restauração | Revisado, noindex |
| como-fazer-backup-completo-windows-11 | substitui texto genérico por checklist de arquivos, BitLocker e recuperação | Revisado, noindex |
| como-configurar-rede-wifi-empresarial | planejamento, autenticação, segmentação e teste, sem alegações de porte/resultado | Revisado, noindex |
| phishing-como-identificar-golpes | identificação, contenção, conta comprometida, canal oficial e recuperação | Revisado, noindex |

Fontes oficiais já consultadas e registradas no manifesto: Microsoft Support, CISA e Wi-Fi Alliance. Uso apenas das afirmações sustentadas pelos registros; consulta atual não foi realizada nesta rodada exclusivamente GitHub. `technicalReview=pending`, `factChecked=false`; revisão factual atual, ownership e capa/proveniência precisam ser validados antes de promoção. Sem novas datas de verificação, autoridade ou resultados fabricados. Mantida a data de origem de cada artigo.

## Próxima onda, condicionada às evidências

Linux (cron, Netplan, systemd) — reescrita dos esqueletos genéricos somente após fontes primárias verificadas. Recuperação de dados e segurança antes de receitas destrutivas. Preservar 84 noindex enquanto não qualificadas. F4 não edita snapshots LP4–LP7; as falhas dessas páginas estão explícitas na matriz e exigem decisão do proprietário sobre conteúdo congelado. Não fechar #509 nem #516 antes de validação integral.

## Matriz pós-correções

[CI 47464336682, build 145497829947](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47464336682/job/145497829947), SHA `a4b719a49a467a8546f4f92bd1555220e0fd5335`: 409/409 páginas SSR verificadas, **405 aprovadas (99,02%)**, 168 rotas recuperadas em relação ao baseline, 4 rotas remanescentes, 10 ocorrências (266 a menos). Matriz por número de rotas:

| Categoria | Antes | Depois |
| --- | ---: | ---: |
| H1 | 9 | 0 |
| Introdução | 3 | 2 |
| Main | 1 | 0 |
| Links contextuais | 5 | 0 |
| Canonical | 0 | 0 |
| Robots | 0 | 0 |
| Breadcrumbs | 21 | 4 |
| IDs | 72 | 0 |
| Slots | 147 | 0 |
| JSON-LD | 2 | 2 |
| FAQ | 0 | 0 |
| Metadados | 9 | 0 |
| Status HTTP | 0 | 0 |

As únicas falhas curadas: LP4–LP7 sem BreadcrumbList; LP5 repete H1 e introdução da LP4, LP7 repete LP6; LP6 e LP7 emitem ProfessionalService e ComputerRepairService legados. Os quatro snapshots continuam inalterados; nenhuma exceção ou redução de gate. #509 e #516 não encerradas.

1.289 unitários e 38 de integração verdes em [CI do SHA a4b719a](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47464336682/job/145497405845), build SSR executado. Os primeiros 34 gates de deploy:check passaram. O gate de confiança identificou três frases negativas como alegações de estabelecimento físico, e o gate de intenção hiperlocal identificou 31 ocorrências derivadas de uma delas. A redação foi corrigida nos três templates (cobertura geográfica sem indicação de endereço); aguardando revalidação no HEAD seguinte. Não se trata de confirmação de publicação nem de indexação.
