# OTI R15-F4 — matriz de capacidade e critérios de conclusão (#409 / #728)

Base `e3ffa30f393d8cf7ff74bf3d09b1c8a02bcb00fd`. Lote independente, sem editar #732/#736, Home, LPs, política comercial, motor, rotas, banco ou sitemap. #732: LCP pertence a F5; #736: CI 6/6, prova dedicada no run 48461866268 (checkout do SHA b3e667926b5a6d64e60a08fd15d7ea721d935651). Integração pela F1 após dependências.

## Classificação de capacidade (registro interno, não catálogo comercial)

Estados distintos: P = próprio comprovado por evidência autorizada; C = oferta declarada condicionada a avaliação; E = encaminhamento a confirmar, sem presumir parceiro; K = conhecimento educativo; U = capacidade específica não comprovada; N = especialidade explicitamente não oferecida. Ausência de prova não é N. Nenhuma especialidade recebe P ou N nesta inspeção, por falta de documentação operacional suficiente para tais conclusões. Oferta declarada não é prova de capacidade própria.

| Equipamento / escopo | Evidência editorial ou comercial no código | Estado e decisão |
| --- | --- | --- |
| Computadores | Serviço manutenção, ferramentas | C; diagnóstico e tarefa real |
| Notebooks | Serviço manutenção e sintomas | C; alimentação, vídeo, desligamento, teclado, tela, bateria, armazenamento e RAM |
| PC gamer | Serviço gamer e guias | C; testar finalidade, energia e temperatura antes de upgrade |
| Workstations | Computadores/empresas, sem serviço dedicado identificado | K/U; compatibilidade, carga de trabalho e escopo a confirmar |
| MacBook | Protocolo #732 candidato | K/U/E; alimentação, carga, bateria, tela, teclado, portas, líquido e placa lógica; não confirmar reparo pelo sintoma |
| iPhone | Rota celular e protocolo candidato | K/U/E; carga, bateria, tela, conector, reinício; preservar dados |
| GPU | Serviço gamer, protocolo candidato | C para diagnóstico do PC; K/U/E para placa GPU; artefato, vídeo, alimentação, refrigeração e memória são hipóteses |
| Placas eletrônicas | Serviço curado | C/U; bancada declarada, inventário não registrado; confirmar recursos e viabilidade |
| Televisores | Serviço curado | C/U; alimentação, imagem, entrada e sinal; confirmar avaliação em bancada |
| Monitores | Serviço curado | C/U; distinguir painel, fonte, sinal e cabo |
| Consoles | Rota de videogame, protocolo candidato | K/U/E; HDMI, energia, instabilidade, temperatura; confirmar cobertura |
| Impressoras | Rota e conteúdo de diagnóstico | C; tarefa real de impressão, comunicação e fila; confirmar modelo |
| Redes | Serviço redes/Wi-Fi e ferramentas | C; alcance, dispositivos, estabilidade |
| Cabeamento | Serviço existente (catálogo cabeamento) | C; confirmar percurso, ponto, ambiente, medição e autorização |
| Recuperação de dados | Serviço e ferramentas | C/U; não confundir recuperação com backup; avaliação antes de intervir em mídia instável |
| Suporte empresarial | Serviços suporte, prevenção e backup | C; autorização, dependências, retorno, teste de processo; acompanhamento negociado |

## Delta técnico-editorial

Três ferramentas existentes, sem alterar IDs, número de passos ou preço. Backup: separa restauração amostral de recuperação e interrompe tentativas em mídia instável; elimina inferência de risco baixo. Wi-Fi: incidente coletivo, limites de reinício, teste representativo no ambiente afetado. Computador lento: hipóteses em vez de limiares absolutos, repetir finalidade e registrar limitações. As demais decisões (reparar/substituir, módulo/placa, remoto/visita/bancada) estão nos guias candidatos #736 e protocolos #732; não duplicar.

Fontes primárias: [Seagate, sons anormais](https://www.seagate.com/br/pt/support/kb/identifying-hard-drive-sounds-and-determining-what-they-mean/), [Microsoft, Wi-Fi](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows), [CERT.br](https://cartilha.cert.br/) e [StopRansomware](https://www.stopransomware.gov/). Conteúdo autoral, não reproduz instruções invasivas.

Benchmark incremental R13/R14: Hospital do Notebook/MEI — avaliação antes de troca; Megacomp/Bryy — delimitar capacidade e encaminhamento; Apoio/JRK — critérios de continuidade e incidentes coletivos. Não reauditar concorrentes nem inferir ranking.

## Evidência e aceite

Reutilizar technicalCases.ts, eeatProofs.ts, gestorResponsavel.ts, fotosLicenciadas.ts e vitrine de avaliações existente. Não cadastrar evidência fictícia. Registro futuro: equipamento/modelo, sintoma, observações e avaliação, intervenção autorizada, teste funcional com condições/limitações, autorização de publicação, revisão de privacidade e procedência da foto. Caso sem aprovação permanece invisível. Imagem licenciada ilustrativa não comprova bancada. Não houve acesso a dados de clientes.

Critérios de conclusão são critérios de teste, não resultados observados: impressão de tarefa real e comunicação; Wi-Fi uso representativo; lentidão finalidade original; backup restauração separada; eletrônica teste funcional e limitações; empresa validação do processo pelo responsável. Não prometer reparo de placa, contrato ou disponibilidade. Aceite: teste Vitest focal, CI oficial e revisão SSR das três ferramentas; sem alterações de gates. Handoff F1 após #732/#736 e aprovação da candidata. 
