# OTI Diagnóstico 360° — R2.1 / esquema 2.0.0
**Checkpoint:** OTI-DIAGNOSTICO-360-R5-HOMOLOGACAO-20261203

Aplicativo portátil original para O Técnico de Informática. Realiza coleta local via APIs do Windows, permite testes ativos opcionais com limites, gera laudo técnico editável, orçamento e comparação com atendimento anterior. Não utiliza código nem a aparência de software de terceiros.

## Iniciar
1. Extraia todo o ZIP para uma pasta no Windows ou pendrive; mantenha os arquivos juntos.
2. Em Windows 10/11 com Windows PowerShell 5.1 e navegador moderno, abra **INICIAR-OTI.cmd**.
3. Informe os dados opcionais do atendimento. Por padrão, apenas coleta passiva. Se desejar, marque testes opcionais e aceite os avisos operacionais.
4. Clique em **Iniciar coleta e gerar laudo**. O aplicativo executa consultas isoladas, com limites de espera e cancelamento de melhor esforço. Pode levar alguns minutos.
5. No laudo local, revise evidências e orçamento. Escolha incluir, deixar em revisão ou recusar. Use o teste de teclado, se necessário. Importe um JSON anterior do mesmo PC para comparar. Exporte HTML, JSON ou PDF pelo diálogo de impressão.
6. A janela inicial permite abrir as pastas de laudos e reabrir o relatório mais recente. O par HTML + JSON original é gravado na pasta laudos do kit ou, se não gravável, em Documentos/OTI Diagnostico 360/laudos.

## Autoverificação antes de usar em bancada
Abra **TESTAR-OTI.cmd**. Valida, no próprio Windows, a geração segura do laudo, sintaxe do módulo PowerShell avançado, compilação das rotinas C# com Add-Type e execução de memória 1 MiB e vetor SHA-256 de 50 ms. O teste não acessa disco físico. Uma falha deve impedir a distribuição até ser investigada.
Execute a autoverificação antes do primeiro atendimento e após atualizar o kit. Não contorne políticas corporativas.

## Módulos da v2
- Coleta passiva: Windows, placa-mãe, BIOS, CPU, RAM, discos físicos, volumes, SMART de predição, saúde/contadores do Storage, bateria, vídeo, adaptadores, eventos filtrados e potenciais atributos SMART ATA e zonas térmicas ACPI.
- Memória opcional: quatro padrões em um bloco alocado de 16 MiB, somente se houver pelo menos 512 MiB livres. Não é teste integral da RAM física.
- Processamento opcional: vetor SHA-256 conhecido por 1,5 s, uma thread. Não é teste de stress, benchmark independente nem verificação da temperatura da CPU.
- Disco opcional: confirmação de backup/autorização, administrador autorizado, identidade única e correlacionada, SMART ativo sem alerta, Storage saudável e contadores de erro verificados. Apenas um disco interno elegível; 32 leituras de 64 KiB, máximo 2 MiB. Para ao primeiro erro/indisponibilidade ou demora, sem novas tentativas. Não escreve no dispositivo nem guarda conteúdo. Não é superfície completa, pode passar pelo cache e pode ser pulado mesmo em equipamento saudável devido a permissões/ausência de telemetria. Leituras também podem agravar unidade frágil; não execute com sinais de falha. Cancelamento de operação travada no driver é de melhor esforço.
- Rede opcional: três pings para até dois gateways locais IPv4; sem servidores externos de medição. Não mede velocidade da internet.
- Teclado: área focada no laudo, ativação explícita e códigos físicos de teclas; não registra textos e não monitora fora do foco. Teclas ausentes não significam defeito; registro manual de possíveis falhas.
- Comparação: importação voluntária em arquivo JSON local, guarda somente indicadores comparativos e data, não o cliente anterior nem o JSON integral. Confirme que é o mesmo equipamento. Necessariamente snapshots, não prova de melhora.
- Orçamento HTML/JSON, PDF por impressão, recusas, observações, histórico local de laudos.

## Privacidade e segurança
O aplicativo não instala programas, não faz upload, não altera configurações persistentes nem lê arquivos pessoais. O iniciador usa ExecutionPolicy Bypass somente no processo iniciado para carregar scripts locais não assinados. Revise o código e respeite as políticas do Windows e da instituição. Não eleva privilégios automaticamente. O número de série e PNP ID do disco, quando disponíveis, são usados apenas durante correlação local para teste e não incluídos no laudo. Não execute testes ativos sem autorização e proteção dos dados.
Nenhum sensor ausente equivale a saudável. Logs/sensores variam por hardware, drivers, versão do Windows e privilégios. Temperatura ACPI não é a da CPU. Um laudo não é certificação de funcionamento, nem substitui teste especializado. Dados voluntários do atendimento e informações técnicas podem identificar o cliente: revise antes de compartilhar e mantenha a retenção adequada.

## Arquivos
- INICIAR-OTI.cmd — janela principal.
- TESTAR-OTI.cmd — autoverificação local.
- OTI-Diagnostico.ps1 — controle/interface Windows Forms, 17 módulos e laudos.
- OTI-Advanced.ps1 — coletores avançados e verificações de segurança.
- OTI-Active.cs — rotinas nativas C# 5, compiladas no processo Windows por Add-Type.
- laudo-template.html — motor de laudo.
- COLETAR-OTI.cmd — coleta passiva sem interface; salva o par HTML/JSON.

## Coleta sem interface
Abra **COLETAR-OTI.cmd** para executar somente consultas passivas e salvar os dois arquivos. Para personalizar, no Windows PowerShell 5.1, dentro da pasta extraída:

```powershell
.\OTI-Diagnostico.ps1 -Collect -OutputDirectory "C:\Laudos" -Order "OS-123" -Technician "Técnico"
```

Os parâmetros opcionais `-IncludeCompute` e `-IncludeGateway` habilitam respectivamente as verificações limitadas de memória/CPU e ping local. O modo de linha de comando não lê disco físico bruto. Use `-SelfTest` para a autoverificação e `-UiSmokeTest` para verificar a construção dos controles WinForms. Importe o JSON pelo editor web ou abra o HTML local sem internet. Os dados originais ficam no equipamento; alterações no editor precisam ser exportadas novamente.

## Compatibilidade e status
Destino inicial Windows 10/11 com PowerShell 5.1; o teste automatizado do pacote em Windows virtual não equivale à validação em todos os equipamentos, drivers ou sensores físicos. Nenhum EXE assinado/compilado independente foi produzido. A abertura por CMD é o mecanismo de execução previsto. O kit é código original e não exige licença comercial de outro programa. Não há integração autenticada com OS, envio automático de dados ou assinatura digital do laudo.
