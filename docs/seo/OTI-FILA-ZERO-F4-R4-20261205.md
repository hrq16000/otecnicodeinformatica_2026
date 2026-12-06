# OTI Fila Zero — R4 F4 — encerramento do passivo editorial

Código OTI-FILA-ZERO-F4-R4-20261205 · PR #655 (draft) · base `d81e672d934aa4a6654b98a531260e4135dbd25a`.

## Evidência recebida

[CI R3 — build](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47468147330/job/145510582612): 409/409 SSR verificadas, 405 aprovadas, 6 ocorrências congeladas, JSON-LD = 0, verify 36/36. Gate bloqueante preservado. R4 não repete recuperação de templates ou Schema.org.

## Dívida editorial R3

O gate identificou 18 ocorrências efetivas (não os 35 slugs da baseline histórica). Dez artigos receberam novas seções específicas na fonte realmente renderizada; nenhuma remoção da baseline ou redução de limiar. A contagem abaixo é pré-checagem pelo mesmo método textual do gate, não resultado antecipado de CI.

| Artigo | R3 | R4 pré-checagem |
| --- | ---: | ---: |
| ssd-nvme-nao-aparece-no-gerenciador-de-discos | 501 | 817 |
| disco-com-setores-defeituosos-smart-o-que-fazer | 631 | 785 |
| como-monitorar-temperatura-do-computador | 674 | 758 |
| monitor-sem-sinal-o-que-verificar | 670 | 746 |
| bateria-de-notebook-nao-carrega-o-que-verificar | 642 | 756 |
| como-migrar-arquivos-para-um-computador-novo | 658 | 746 |
| teclado-de-notebook-nao-funciona-o-que-verificar | 623 | 754 |
| computador-desliga-sozinho-o-que-verificar | 649 | 742 |
| ventoinha-do-computador-fazendo-barulho-o-que-verificar | 658 | 761 |
| rede-wifi-nao-aparece-na-lista-o-que-verificar | 662 | 750 |

No SSD, corrigida inclusive a afirmação incorreta de que aparecer na BIOS provaria hardware saudável; inicialização/escrita restrita ao disco novo sem dados comprovados; a Microsoft foi consultada no repositório oficial. Em temperatura, distinguidos canais, zonas e limites de atuação, com documentação do kernel. Os demais complementos são procedimentos conservadores de conhecimento estável ou referências primárias anteriormente registradas (teclado). Nenhuma experiência de bancada inventada.

Oito pontes efetivas: como-trocar-tela-notebook-passo-a-passo, fila-de-impressao-travada-spooler-windows, fone-de-ouvido-nao-e-reconhecido-no-pc, servico-de-audio-do-windows-nao-esta-em-execucao, permissoes-de-camera-no-windows, limpar-cache-do-windows-update-softwaredistribution, ordem-de-boot-na-bios-como-configurar, windows-reparo-automatico-em-loop. Cada artigo recebe relação semântica e passo seguinte no Atlas; a trilha temática contém o caminho de entrada (o reparo automático já tinha a entrada, faltava a ponte inversa). Sem novo hub ou caminho comercial.

## Onda qualificada: 7 aprovações editoriais na candidata

Os seis guias Linux da R3 tinham documentação primária consultada mas estavam noindex; foram complementados, receberam capa licenciada existente, owner/limite de duplicação, ponte Atlas bidirecional, resumo leve do hub e aprovação datada. O guia Windows 11 da #397 já tinha fact-check de 31/10/2026 e FAQ próprio; completada sua aprovação, distinguindo roteiro de migração do guia de instalação limpa e da decisão resumida.

| Slug | Capa existente | Licença | Palavras (pré-checagem) |
| --- | --- | --- | ---: |
| windows-11-vale-a-pena-atualizar | /blog/windows-update-nao-funciona-o-que-verificar.jpg | Public Domain | 937 |
| como-configurar-cron-jobs-linux | /blog/historico-de-arquivos-windows-como-configurar.jpg | CC BY-SA 4.0 | 762 |
| como-configurar-rede-linux-netplan | /blog/computador-nao-conecta-na-internet-por-cabo.jpg | CC BY-SA 4.0 | 763 |
| como-usar-systemd-linux | /blog/backup-nuvem-empresas-qual-escolher.jpg | CC BY-SA 3.0 | 760 |
| como-monitorar-servidor-linux | /blog/backup-nuvem-empresas-qual-escolher.jpg | CC BY-SA 3.0 | 757 |
| como-instalar-postgresql-linux | /blog/backup-nuvem-empresas-qual-escolher.jpg | CC BY-SA 3.0 | 764 |
| como-usar-docker-linux-guia-completo | /blog/backup-nuvem-empresas-qual-escolher.jpg | CC BY-SA 3.0 | 774 |

Proveniência preservada no registro canônico, com origem/autor/licença da imagem existente; nenhuma foto atribuída à operação. Arquivos consultados no HEAD R3:

- `public/blog/windows-update-nao-funciona-o-que-verificar.jpg` — blob `c78226895e8e503fa94612191111a92d7cbb0ba4`.
- `public/blog/historico-de-arquivos-windows-como-configurar.jpg` — blob `80b0cc8f16fc19c21cdd394a2b26433cf72abfaa`.
- `public/blog/computador-nao-conecta-na-internet-por-cabo.jpg` — blob `513de3fd5d934cb215642a8b8216db5d4bf730bf`.
- `public/blog/backup-nuvem-empresas-qual-escolher.jpg` — blob `75d9dada8a26dff47b1c3f6bc2946a40f96f7c75`.

Quatro documentos adicionais consultados da Microsoft e Linux kernel com URL e SHA no registro existente; total de 20 arquivos primários do GitHub registrados R3–R4. Não houve execução de comandos técnicos em equipamento real. Aprovação na candidata não equivale a publicação, indexação efetiva ou aprovação integral do pipeline — o congelamento impede a publicação desta candidata até deliberação.

Inventário canônico esperado do delta: 189 slugs estáticos únicos, 112 aprovados estáticos, 77 noindex; 3 aprovações programáticas mantidas, 115 no espelho de build. A fonte curada deverá crescer pelas sete URLs existentes, sem novo slug ou alteração de canonical. CI confirmará a contagem.

## Autoridade local

Corrigida a promessa legada de remoto imediato; removido prazo de garantia redigitado, preservada a condição canônica. Curitiba, Colombo e Campo Largo: foco em sintoma, condição do equipamento, autorização de intervenção, deslocamento, localidade/agenda, em lugar de alegações sobre perfil estatístico de chamados. Sem nova filial, estimativa de demanda, preço, endereço ou parceiro inventado.

## LPs — bloqueio isolado, não reaplicado

O patch da R3 em `docs/seo/recovery/lps-metadados-e-introducoes-requer-autorizacao.patch` permanece separado e não aplicado. Para aprovação das 4 LPs exigiria:
- LP4, LP5, LP6, LP7: substituir a navegação histórica simples por caminho hierárquico visível (Home atual > versão arquivada), mantendo links irmãos; espelhar BreadcrumbList em PageSEO. Mudaria a apresentação da faixa de navegação, inclusive quebra de linha em mobile.
- LP5 e LP7: alterar texto visível do H1/lead do Hero para descrição histórica própria, sem ocultar ou remover conteúdo. O comprimento, a quebra de linha e a hierarquia visual do texto podem mudar.
- Autorizar explicitamente os seis arquivos congelados no patch; conferir visual 390/768/1440, funil e manifesto antes de qualquer aplicação. Sem tentativa de contornar a auditoria. #509 permanece aberta.

## Issues e handoff

- #397: guia Windows 11 aprovado na candidata, com fontes, FAQ, owner, capa e entrada. Validação pela nova CI.
- #97: cron, Netplan e monitoramento, mais systemd, PostgreSQL e Docker recuperados/qualificados; Bash, Apache/Nginx, LAMP e dual boot ainda noindex (não fingir documentação).
- #49: sete candidatos promovidos; 77 noindex restantes; sem mass-flip.
- #429: teclado e armazenamento complementados, demais revisões anteriores preservadas. Não fechar issue histórica até integração.
- #409: correção factual regional executada; prova local e métricas externas não presumidas.
- #516: R3 comprovou zero legado na matriz; nenhuma reaplicação.
- #32: pipeline dinâmico recuperado na R2. Proposta de atualização dos dados da bateria continua fora das migrations e depende do operador/F5; sem execução em produção.
- #509: gate permanece bloqueante pelas 6 ocorrências congeladas. Matriz nova exigida por 7 aprovações.

Integrador #658 consultado no HEAD `17bc4ad789cc3928fc192c357be4331a61282e05` sem sobreposição com o delta inicial desta rodada sobre a R3 (reconciliar arquivos finais antes do handoff). Nenhuma operação em produção, main, GSC ou IndexNow. Teste focal verifica 15 pontes e 7 aprovações com licença, fonte, owner e resumo. A evidência final ficará na PR #655 e no handoff à F1 após CI.
