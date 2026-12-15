# R14-F4 — lote editorial independente (#409 / #728)

Base de origem: `2e22d6baf1d3e8d32733415333e5dd61a2f465d4`. MAIN incorporada nesta rodada: `64508c7d4e951f3c0f6f43544c0207c541db0461` (merge-base verificado: `bb68fe3b6468fac4d260e89482abc78bbaceb975`). A comparação MAIN × HEAD isolou exatamente três arquivos residuais: este documento, o spec E2E e `src/lib/guiasDecisao.ts`. Não depende dos novos protocolos da #732 para renderizar os guias existentes. A integração é responsabilidade da F1. Nenhuma nova URL, preço, esquema, ferramenta ou afirmação de capacidade própria.

## Matriz de autoridade e encaminhamento

| Intenção | Conteúdo / serviço no código | Evidência de capacidade | Diferencial / encaminhamento |
| --- | --- | --- | --- |
| MacBook | Protocolo educativo #732; sem serviço dedicado comprovado | Não cadastrada | Alimentação, dados criptografados; avaliação especializada conforme modelo |
| iPhone | Rota de celulares; protocolo #732 | Não cadastrada | Bateria, líquido, dados; confirmar modalidade |
| Notebook | Manutenção publicada | Oferta declarada; sem caso autorizado | Distinguir alimentação, tela e armazenamento |
| GPU | PC gamer; protocolo #732 | Reparo em placa GPU não comprovado | Comparar sinal, software, energia; encaminhar se necessário |
| Placas | Serviço curado | Declaração de bancada, inventário E-E-A-T vazio | Avaliação de viabilidade; confirmar recursos |
| TV e monitor | Dois serviços curados | Oferta declarada; sem caso autorizado | Fonte de sinal, painel, alimentação; coleta conforme fluxo vigente |
| Videogame | Rota de console no código | Não cadastrada | HDMI, imagem, energia; confirmar cobertura |
| Dados | Serviço, guia e ferramenta de backup | Oferta declarada; sem resultado comprovado | Preservar original, distinguir cópia de recuperação |
| PC gamer | Serviço e guias | Oferta declarada | Causa antes de upgrade |
| Empresas | Suporte, prevenção e backup; protocolo #732 | Sem prova de condições recorrentes específicas | Dependência compartilhada, autorização, retorno e teste |
| Redes | Serviço, roteiro Wi-Fi | Oferta declarada | Alcance do incidente, cabo versus rede, dependências |

Capacidade não comprovada não equivale a incapacidade. Não promover laboratório, contrato, certificação, resultado ou cobertura sem documentação. Não modificar a oferta vigente neste lote; reconciliar a afirmação de bancada equipada em avaliação posterior com evidência operacional.

## Delta competitivo

Reutilizar a matriz R13 sem novo levantamento integral: Hospital do Notebook e MEI — decisão econômica e riscos de placa; Megacomp e Bryy — separar função afetada, dados e limites; Apoio e JRK — distinguir incidente coletivo, visita/bancada e retorno autorizado. São lacunas internas de utilidade, não prova de inferioridade dos concorrentes. Guias existentes `/decisoes/consertar-ou-substituir` e `/decisoes/remoto-ou-presencial`. Preservar seus FAQs e links anteriores. Fontes de referência já registradas na R13: Apple Support, AMD, PlayStation, Samsung, NIST SP 800-34 e CERT.br; sem criar novos fatos comerciais a partir dessas fontes.

## Evidência e aceite

Registro futuro: equipamento e modelo; sintoma; avaliação e verificações; autorização e escopo; intervenção executada; teste funcional e limitações; autorização de publicação e revisão de privacidade. Usar o registro fail-closed `technicalCases.ts`, sem duplicar cadastro. Fotos licenciadas são ilustrativas, não prova de atendimento. Avaliações reais passam pela vitrine existente; nenhum dado foi consultado ou alterado. Autoria institucional e garantia derivada da política vigente.

O novo E2E verifica três rotas no HTML bruto e compara o texto integral de cada resposta JSON-LD com o conteúdo principal, exige FAQPage único e 9/10/9 perguntas únicas. Executar explicitamente `npx playwright test e2e/technical-authority-r14-parity.spec.ts --project=chromium` com SSR de preview e E2E_BASE_URL configurada. O gate geral de FAQ da #732 aprovou 2.512 perguntas / 494 páginas, mas verifica trechos iniciais. Não confundir com execução desta prova. Nenhum teste de runtime foi executado pelo agente nesta candidata. Não alterar thresholds, checker ou workflows. Handoff F1 após CI e prova explícita.


## Atualização de execução — 2026-12-14

- MAIN incorporada na branch por merge, sem reescrever histórico; o PR permanece aberto e não foi integrado à MAIN.
- O guia `consertar-ou-substituir` agora separa explicitamente viabilidade técnica, disponibilidade/procedência da peça e viabilidade econômica. Mantém a prioridade dos dados antes da troca de placa e a comparação entre a função afetada e o componente proposto.
- O spec E2E mantém as três rotas e os critérios integrais: Wi-Fi instável (9 FAQs), computador desligando sozinho (10) e impressora não imprime (9). Lê o HTML SSR bruto, exige FAQPage único e confere pergunta e resposta integrais no conteúdo principal.
- O workflow atual `.github/workflows/ci.yml` não inclui esse spec na lista de execução E2E direcionada. O sucesso do E2E geral não comprova a execução deste arquivo; a aprovação específica depende do comando explícito documentado abaixo.
- A execução histórica da #736 registrou 78 relatórios Lighthouse e falhou em `Regressão de LCP/CLS contra o baseline versionado`: Home desktop com LCP de 1.036 ms (limite 1.035 ms) e manutenção preventiva empresarial mobile com LCP de 3.126 ms (baseline 1.660 ms). Nenhum baseline ou threshold foi alterado; esse bloqueio deve permanecer separado do delta editorial residual.
- Execução explícita pendente: `E2E_BASE_URL=http://127.0.0.1:8080 npx playwright test e2e/technical-authority-r14-parity.spec.ts --project=chromium`, com o preview SSR iniciado e pronto. Não declarar esse teste aprovado antes de registrar o resultado.
