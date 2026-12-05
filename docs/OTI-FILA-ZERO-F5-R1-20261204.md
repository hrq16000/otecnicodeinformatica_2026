# OTI FILA ZERO — F5 R1 operacional

Checkpoint: OTI-FILA-ZERO-F5-R1-20261204. Branch exclusiva `fix/fila-zero-f5-operational`. Base imutável da candidata #617: `4e00078a42b9914fff0713b84acf82ccabd46f52`. PR empilhada para avaliação; sem merge, publicação, Lovable, migrations ou operações reais.

## Ancestralidade (GitHub compare)

| PR | HEAD inspecionado | Atrás da candidata |
|---|---|---:|
| #612 — política | `2f1a11df8906d8820f397569e2747f1830d5afe7` | 0 |
| #616 — catálogo | `a245de0eb0cc63a15957329e1256297d1a806076` | 0 |
| #615 — consumidores | `bc79bef7cd025a053e6c143a9efbf581d1244e5c` | 0 |
| #626 — coletor | `0c19520ad887e18e4bedfda9cba84bd443d1f2c3` | 0 |
| #517 — OS | `1e9d1ac1bf17f3e2aa05ab099106062ac53918ad` | 0 |

#600 — `4c2f76d2aa6437ec5ad7e3b9e083c0196e4b2045`, três arquivos ausentes da candidata, base comum `facb36337117859a8d6594981a7626f3df236d7d`. Recuperação focada, sem ativação. Issues consultadas: #625, #614, #611, #610, #599, #515, #421 e #399.

## Contrato comercial

`config/commercial-policy.mjs` é fonte única de 03/12: entrada R$ 99,99 / até 20 min entre 10h e 17h; remoto normal cobra entrada só se resolvido no limite; presencial remunera tempo técnico. Emergencial ou 17h–22h R$ 299/h; 22h–08h R$ 499–599/h (prevalece sobre emergência). 08h–10h sem tarifa normal presumida; montagem convencional a partir de R$ 199, gamer R$ 349. A ordem R1 cita R$ 300 e R$ 500–600 como referências anteriores; não sobrescrever decisão canônica sem formalização. Aprovação prévia, sem cobrança automática nem reprecificação histórica. #615 já reconciliou consumidores; nenhuma alteração de valores nesta frente.

## Correções e evidências

- OS e administração: campos de prazo e observação controlados por valor confirmado, rascunho explícito, salvamento deliberado e descarte; refresh não reaplica valor antigo nem gera revisão falsa. Conflito mantém edição local, compare-and-swap mantém o token exato da #517; falha de escrita preserva edição, negativa explícita limpa o snapshot, páginas repetidas são rejeitadas sem substituir dados confirmados. Proteção contra troca de resposta durante gravação. Testes de integração sem rede para campo intacto, concorrência e falha CAS. Consulta pública por protocolo: invalidar requisição ao editar o código e finalizar carregamento de formato inválido; resultado local não simula recebimento nem prazo oficial. Testes de atraso e rascunho local. Consulta por celular: invalidar geração de leitura e confirmação ao mudar telefone/revogar consentimento, limpar token local e stream, impedir atualização automática fora do contexto e só confirmar leitura verificada; remover alegação não comprovada de notificação de atraso. Regressões com respostas sintéticas atrasadas, sem chamar edge functions.
- Catálogo: busca local por nome, descrição, slug, tags e equipamento, sem acentos e combinada com filtros. SSR inicial continua completo; CTA, rotas, valores e estilos compartilhados preservados. Testes unitários e E2E de combinação e reset.
- Diagnóstico 360°: importações do laudo e da comparação local passam pela mesma validação estrutural e versão; respostas atrasadas e leitura após limpar comparação não podem substituir estado atual. E2E para versão incompatível. Pacote R2.1 preservado byte a byte; hash registrado `67941054fa907609c32a462817406f4d8dbbd2f2e28b3623e793a9f928633d46`. Run Windows virtual #47456770303 da candidata — aprovado. Sem validação física, assinatura ou conclusão SMART/temperatura indisponível. Sem upload ou novo teste ativo.
- Núcleo: adaptador #600 apenas server-side, desligado; limite de leitura 64 KiB, JSON, catálogo não vazio, slug canônico, identidade de portal e duplicatas, sem redirecionamento e fallback local. Testes com transporte simulado; nenhuma infraestrutura, banco comum, domínio, credencial ou sincronização.
- Rede nacional: diretório diferencia indisponibilidade de rede vazia, permite nova tentativa, mantém noindex quando sem perfis confirmados. Contrato offline de pré-análise de importação, somente chaves opacas, contagens agregadas, consentimento explícito, bloqueio, elegibilidade, duplicatas em lote ou existentes. Sem escrita, convite, contato, publicação, cobrança, split ou seleção automática. #399/421 têm termos históricos: decisão de preço/rodízio/importação e contratação pendentes de política formal; não afirmados como operação vigente.

## Gates e handoff

A candidata base obteve Quality CI #47456770305, Security #47456770372, Security recurring #47456770299, Gates locais #47456770300 e Windows #47456770303 verdes. Estes resultados pré-existem ao delta F5 e não homologam seu novo SHA. Testes adicionados devem rodar nos gates do SHA integrado, sem reduzir critérios. Não foi feita validação com dados ou contas reais. A abertura pública atual prepara código/resumo e registro de navegador, não confirma persistência no servidor; a integração eventual com criação operacional exige contrato de F1/F2 e testes sintéticos. Revisar política de retenção do rascunho em localStorage com F1; não testar PII real. Sem testes externos, migrations ou publicação.

- F1: reconciliar delta exato desta branch, validar CI, RLS/autorização e contratos de gravação (não há alteração de migration). Confirmar segurança de admin, cobertura e invalidação/autorização server-side da consulta por celular; a proteção de UI não substitui RLS e autenticação; não assumir que todos os achados foram auditados.
- F2: manter funil e origem canônica dos valores; confirmar divergência arredondada somente com decisão registrada.
- F3: preservar controles do catálogo, rótulo e foco; conferir 390/768/1440; nenhuma alteração de CSS global.
- F4: manter dados estruturados e noindex do diretório quando não há perfis comprovados, sem fabricar cobertura.
- Próxima rodada: gates no candidato integrado, teste físico Windows com equipamento autorizado, homologação de criação/consulta/recibo/relatórios OS exclusivamente em ambiente sintético, revisão RLS, validação dos módulos admin restantes e decisão comercial formal para parceiros. Nenhum modelo de cobrança ou sincronização ativado.
- Rollback: reverter os commits exclusivos F5; preservar a candidata #617 e o pacote Windows.
