# R17-F2 — piloto semântico, checkpoint de engenharia

Mandatos #409/#728/#518. Base main e3ffa30f; candidata #740. #739 focal 12/12 run 48485601709 (job 148943569687); CI geral do HEAD f40b723f falhou por timeout em /servicos (job 148941253850), solicitado apenas retry desse job. Não confundir aprovação focal com merge.

## Delta da malha

- Gerado: 75 → 69 links em 15 páginas; quatro owners com afinidades curadas, 4 bairros arbitrários retirados exclusivamente dessas recomendações. Demais onze owners preservados. Não inferir localidade; nenhum bairro perde indexação por esta mudança.
- Fechos qualificados: 4 → 11, usando o contrato e renderer existentes. Condições de aplicação explícitas, nunca diagnóstico confirmado. Sem novas URLs.
- Famílias: notebook (equipamento/sintoma/ferramenta/serviço); lentidão (sintoma/glossário/ferramenta/serviço); rede (sintoma/equipamento/glossário/ferramenta/serviço); impressora (sintoma/equipamento via ponte existente/glossário/ferramenta/serviço). A reciprocidade deve ser confirmada no HTML, não presumida. 
- F3: consumir enriquecimentoDe(path).blocos, id estável, fecho.to, fecho.relacao.tipo/condicao; condição é hipótese contextual. Origem da página não confirma equipamento/condição do visitante. Sem banco ou motor paralelo.
- 5 testes específicos aprovados no HEAD anterior (job 148944766774); a versão expandida ainda exige CI, prova SSR sem JS nos blocos e composição com #739. Auditoria global de órfãs, links quebrados, visibilidade, indexação e pares ainda depende dos gates. O teste de geração determinística precisa confirmar o artefato após reconciliação de metadata #739.
- Nenhuma mudança em #721/#729, Home, Hero, LPs, política de indexação, infraestrutura ou publicação. Não integrar sem gates, F1 coordena.

## R18-F2 — correção focal

- Gate de vertical incompatível preservado integralmente: retirado /problemas/impressora-nao-imprime → /servicos/redes-e-wifi do bloco comercial. Mantidos diagnóstico coletivo em /problemas/wifi-instavel e roteiro Wi-Fi no FechoContextual. Serviço de impressora permanece como único comercial explícito.
- Snapshots: removidos 4 vínculos locais arbitrários (Batel, Xaxim, CIC, Água Verde), exclusivamente nos quatro owners; demais 11 linhas idênticas. Serviços: removidas 8 linhas anteriores nas quatro famílias, adicionadas 7 linhas curadas. Demais 22 linhas idênticas. Não alterado o teste de incompatibilidade nem sua expressão regular.
- Gerador: 75 → 68 links no total; 29 serviços, 28 problemas, 11 bairros. 11 fechos qualificados mantidos. Main observada 9f44b4be; #739 seis workflows verdes, prova focal 12/12 anterior. Ainda exige CI no novo SHA e composição sem JS.
- Formatação ajustada à configuração padrão do Prettier e .editorconfig (2 espaços, LF); validação exata pelo Quality CI ainda pendente.

### R18-F2 — geração determinística e formatação

CI 48491361306/job 148962781135: 1944/1944 unitários, 65/65 integração, 16/16 interlinks e 13/13 conhecimento. QA 48491447030/job 148963065729: Prettier oficial materializado, bloqueio adicional comprovado em /conserto-impressora-curitiba, rota presente em SERVICOS e CURATED_PATHS mas ausente do espelho estático CURATED_ROUTES. Separada a elegibilidade de destino curado da disponibilidade de metadata para ranking lexical; nenhuma nova vertical autorizada. Gate comercial intacto. Validar geração e composição em novo SHA. Não alegar SSR ou publicação até prova.

## R19 — propagação do ranking lexical

QA 48493410764/job 148969644326/artefato 16375792119: PRETTIER_OK, 33 testes focais e 23/23 Playwright. Regeneração falhou: 766a8bd → ef3fd80. Metadata #739 muda títulos e descrições de dois owners; isso altera tokens de notebook/lentidão como candidatos para outros sintomas. Ordenação por score e empate na ordem de PROBLEMAS, sem aleatoriedade. Âncoras globais são reservadas inclusive em blocos depois substituídos pela curadoria, propagando sufixos mesmo quando o destino permanece. Não é prova de não determinismo em entradas idênticas.

Revisão exclusivamente nas dez origens afetadas no diff: tela-azul, arquivos-apagados, computador-desliga-sozinho, notebook-nao-carrega, hd-fazendo-barulho, computador-nao-da-imagem, notebook-molhado, windows-nao-inicia, computador-esquentando, teclado-notebook-nao-funciona. Substituição apenas das relações de problema, mantendo os 29 serviços, 11 bairros, quatro afinidades piloto, 11 fechos e a origem não afetada cheiro-de-queimado. Não mudar snapshots de serviço ou bairro. As novas relações são condicionais: tela azul → partida Windows; arquivos → ruído/contato líquido; desligamento → temperatura/alimentação; carga → desligamento/energia; HD → risco/preservação; ausência imagem → energia/desligamento; líquido → risco/carga sem energização; Windows → energia/tela azul; temperatura → lentidão/desligamento; teclado → líquido (uma ponte útil, sem completar quota). Removidas conexões inadequadas como HD → ausência de vídeo e teclado → Wi-Fi/lentidão. Total esperado: 67 links, 27 problemas. Provar regeneração idêntica em HEAD isolado e composição #739; não aceitar diff novo automaticamente.

Lighthouse 148970967292: 78 budgets absolutos OK; desktop / LCP 1097 > 1035 ms (baseline 683). F5 investigar; sem alteração Home/gate. #739 independente, 6/6 workflows e 12/12 prova focal; F1 responsável integração. Sem expansão hardware até piloto aprovado.

## R20-F2 — isolamento e reconciliação (2026-12-14)

### Estado verificado no Git

- PR #740 permanece aberta em rascunho. HEAD inspecionado: `ed18093347e81c5df1398aadfc24424e4b1fedfb`.
- MAIN de referência: `64508c7d4e951f3c0f6f43544c0207c541db0461`. A candidata está 9 commits à frente e 84 atrás; merge-base: `e3ffa30f393d8cf7ff74bf3d09b1c8a02bcb00fd`.
- A PR altera oito arquivos. Entre eles, `src/lib/enriquecimento.ts` e `src/lib/enriquecimentoConteudo.ts`, que estão explicitamente fora do escopo desta frente.
- A PR #754/R1.3 também altera os mesmos dois arquivos. A sobreposição está confirmada nos diffs das duas PRs; não assumir integração segura nem resolver por sobrescrita.

### Caminho de isolamento disponível

- `src/lib/enriquecimentoAtp4b.ts` já existe na MAIN (blob `46ffdbed2a94160935572b9fdeebd5d112d40a4a`), com cinco owners e dez blocos atuais.
- `enriquecimentoConteudo.ts` já importa `ENRIQUECIMENTO_4B` e o agregador combina os blocos de 4A/4B aditivamente. Portanto, novos blocos em ATP4B não exigem alterar o agregador.
- O renderer atual consome somente `fecho.antes`, `fecho.to`, `fecho.anchor` e `fecho.depois`. A tipagem de MAIN para `FechoContextual` não contém `relacao`. A extensão estruturada `fecho.relacao.tipo/condicao` presente na candidata depende de alterar o tipo compartilhado; isso não pode ser feito nesta frente. Manter as condições como hipóteses no texto do fecho ou tratar a tipagem estruturada como dependência separada de R1.3/F3.
- Os onze fechos contextuais da candidata ainda estão implementados em `enriquecimentoConteudo.ts`; não foram migrados para ATP4B. A branch também não altera `enriquecimentoAtp4b.ts`.

### Evidências e gates do HEAD inspecionado

- QA focal `48497561528`: sucesso — 67 âncoras, duas regenerações byte a byte, 23 verificações SSR e 34 verificações focais, conforme registro da PR.
- Quality CI `48497506089`, testes unitários, integração, typecheck, build, E2E funcional e segurança: sucesso.
- Lighthouse CI `48497506149`: falha exclusiva na regressão de LCP da Home desktop, 1213 ms contra limite de 1035 ms (baseline 683 ms). Os 78 budgets absolutos passaram. O score gate `48497506083` falhou ao aguardar o relatório da execução Lighthouse reprovada.
- Não alterar thresholds. Revalidar MAIN e candidata com o mesmo perfil/artefatos após resolver o isolamento; não atribuir causalidade à malha sem comparação equivalente.

### Decisão operacional

**HOLD — sem merge, publicação ou alteração dos dois arquivos compartilhados.** A branch atual já contém mudanças nesses arquivos, em conflito de escopo com a instrução de isolamento e com a frente #754/R1.3. Não atualizar a branch por merge nem acrescentar implementação até definir uma base limpa que mantenha o histórico sem carregar essas alterações compartilhadas. Registrar a eventual necessidade de metadados estruturados como dependência separada, em vez de reintroduzir `relacao` no tipo compartilhado.
