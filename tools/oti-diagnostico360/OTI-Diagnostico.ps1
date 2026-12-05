# OTI Diagnóstico 360° - R2.1 | Windows PowerShell 5.1
# Coleta local, somente leitura. Nenhum envio pela rede ou alteração da configuração.
param(
    [switch]$SelfTest,
    [switch]$Collect,
    [switch]$UiSmokeTest,
    [string]$OutputDirectory,
    [string]$Client = '',
    [string]$Order = '',
    [string]$Technician = '',
    [string]$Reason = '',
    [switch]$IncludeCompute,
    [switch]$IncludeGateway
)
$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -ne 'Desktop' -or $PSVersionTable.PSVersion -lt [version]'5.1') { throw 'Windows PowerShell 5.1 necessário para esta versão.' }
if (([int][bool]$SelfTest + [int][bool]$Collect + [int][bool]$UiSmokeTest) -gt 1) { throw 'Selecione um modo por vez.' }

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$templatePath = Join-Path $root 'laudo-template.html'
if (!(Test-Path -LiteralPath $templatePath)) { throw 'Arquivo laudo-template.html não encontrado. Extraia todo o ZIP.' }

function New-Entry([string]$Name,[string]$Label,[scriptblock]$Code,[string]$Option='',[int]$Timeout=25) {
    [pscustomobject]@{ name=$Name; label=$Label; code=$Code; option=$Option; timeout=$Timeout }
}
$collectors = @(
    (New-Entry 'system' 'Computador e Windows' {
        $p = Get-CimInstance Win32_ComputerSystem
        $o = Get-CimInstance Win32_OperatingSystem
        $b = Get-CimInstance Win32_BaseBoard | Select-Object -First 1
        $v = Get-CimInstance Win32_BIOS | Select-Object -First 1
        [pscustomobject]@{ manufacturer=$p.Manufacturer; model=$p.Model; ramBytes=$p.TotalPhysicalMemory; os=$o.Caption; version=$o.Version; build=$o.BuildNumber; architecture=$o.OSArchitecture; installDate=if($o.InstallDate){$o.InstallDate.ToString('yyyy-MM-dd')}; lastBoot=if($o.LastBootUpTime){$o.LastBootUpTime.ToString('yyyy-MM-dd HH:mm')}; boardManufacturer=$b.Manufacturer; boardProduct=$b.Product; bios=$v.SMBIOSBIOSVersion }
    }),
    (New-Entry 'cpu' 'Processador' {
        Get-CimInstance Win32_Processor | ForEach-Object {
            [pscustomobject]@{ name=if($_.Name){$_.Name.Trim()}; cores=$_.NumberOfCores; threads=$_.NumberOfLogicalProcessors; maxMHz=$_.MaxClockSpeed; currentMHz=$_.CurrentClockSpeed; load=$_.LoadPercentage }
        }
    }),
    (New-Entry 'ram' 'Memória RAM' {
        $o = Get-CimInstance Win32_OperatingSystem
        $modules = @(Get-CimInstance Win32_PhysicalMemory | ForEach-Object { [pscustomobject]@{ slot=$_.DeviceLocator; capacityBytes=$_.Capacity; speedMHz=$_.Speed; configuredMHz=$_.ConfiguredClockSpeed; manufacturer=$_.Manufacturer; partNumber=if($_.PartNumber){$_.PartNumber.Trim()}; smbiosType=$_.SMBIOSMemoryType } })
        $arrays = @(Get-CimInstance Win32_PhysicalMemoryArray -ErrorAction SilentlyContinue | ForEach-Object { [pscustomobject]@{ slots=$_.MemoryDevices; maximumKB=$_.MaxCapacity; maximumExKB=$_.MaxCapacityEx } })
        [pscustomobject]@{ totalKB=$o.TotalVisibleMemorySize; freeKB=$o.FreePhysicalMemory; modules=$modules; arrays=$arrays }
    }),
    (New-Entry 'disks' 'Discos físicos' {
        Get-CimInstance Win32_DiskDrive | ForEach-Object {
            [pscustomobject]@{ index=$_.Index; model=$_.Model; sizeBytes=$_.Size; media=$_.MediaType; interface=$_.InterfaceType; wmiStatus=$_.Status }
        }
    }),
    (New-Entry 'volumes' 'Espaço em volumes' {
        Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object {
            [pscustomobject]@{ drive=$_.DeviceID; filesystem=$_.FileSystem; sizeBytes=$_.Size; freeBytes=$_.FreeSpace }
        }
    }),
    (New-Entry 'smart' 'Alertas de predição SMART' {
        Get-CimInstance -Namespace root/wmi -ClassName MSStorageDriver_FailurePredictStatus | ForEach-Object {
            [pscustomobject]@{ active=$_.Active; predictFailure=$_.PredictFailure; reason=$_.Reason }
        }
    }),
    (New-Entry 'storage' 'Confiabilidade de armazenamento' {
        if (!(Get-Command Get-PhysicalDisk -ErrorAction SilentlyContinue)) { throw 'API Storage indisponível neste Windows.' }
        Get-PhysicalDisk | ForEach-Object {
            $disk = $_
            $rel = $null
            $relError = $null
            try { $rel = $disk | Get-StorageReliabilityCounter -ErrorAction Stop } catch { $relError = 'Contadores indisponíveis para este disco.' }
            [pscustomobject]@{ name=$disk.FriendlyName; deviceId=$disk.DeviceId; sizeBytes=$disk.Size; media=[string]$disk.MediaType; bus=[string]$disk.BusType; health=[string]$disk.HealthStatus; operational=(@($disk.OperationalStatus) -join ', '); temperature=if($rel){$rel.Temperature}; wear=if($rel){$rel.Wear}; powerOnHours=if($rel){$rel.PowerOnHours}; readErrorsUncorrected=if($rel){$rel.ReadErrorsUncorrected}; writeErrorsUncorrected=if($rel){$rel.WriteErrorsUncorrected}; reliabilityNote=$relError }
        }
    }),
    (New-Entry 'battery' 'Bateria' {
        $basic = @(Get-CimInstance Win32_Battery -ErrorAction Stop | ForEach-Object { [pscustomobject]@{ name=$_.Name; charge=$_.EstimatedChargeRemaining; runtimeMinutes=$_.EstimatedRunTime } })
        $design = @(); $full = @(); $cycles = @(); $notes = @()
        try { $design = @(Get-CimInstance -Namespace root/wmi -ClassName BatteryStaticData) } catch { $notes += 'Capacidade de projeto não exposta.' }
        try { $full = @(Get-CimInstance -Namespace root/wmi -ClassName BatteryFullChargedCapacity) } catch { $notes += 'Capacidade atual máxima não exposta.' }
        try { $cycles = @(Get-CimInstance -Namespace root/wmi -ClassName BatteryCycleCount) } catch { $notes += 'Ciclos não expostos.' }
        $health = @($design | ForEach-Object {
            $d = $_; $f = $full | Where-Object { $_.InstanceName -eq $d.InstanceName } | Select-Object -First 1
            $c = $cycles | Where-Object { $_.InstanceName -eq $d.InstanceName } | Select-Object -First 1
            [pscustomobject]@{ designMWh=$d.DesignedCapacity; fullMWh=if($f){$f.FullChargedCapacity}; cycles=if($c){$c.CycleCount} }
        })
        [pscustomobject]@{ batteries=$basic; capacities=$health; notes=$notes }
    }),
    (New-Entry 'gpu' 'Vídeo' {
        Get-CimInstance Win32_VideoController | ForEach-Object { [pscustomobject]@{ name=$_.Name; driver=$_.DriverVersion; resolution=if($_.CurrentHorizontalResolution){ "$($_.CurrentHorizontalResolution)x$($_.CurrentVerticalResolution)" } } }
    }),
    (New-Entry 'network' 'Adaptadores de rede' {
        Get-CimInstance Win32_NetworkAdapter -Filter 'PhysicalAdapter=True' | ForEach-Object {
            [pscustomobject]@{ name=$_.Name; connected=($_.NetConnectionStatus -eq 2); linkBps=$_.Speed }
        }
    }),
    (New-Entry 'events' 'Eventos críticos recentes' {
        $query = @{ LogName='System'; StartTime=(Get-Date).AddDays(-30); Id=@(7,41,51,55,129,153,157,6008,1001,17,18,19) }
        $records = @()
        try { $records = @(Get-WinEvent -FilterHashtable $query -MaxEvents 200 -ErrorAction Stop) } catch { if($_.FullyQualifiedErrorId -notmatch 'NoMatchingEventsFound'){throw} }
        $filtered = @($records | Where-Object {
            ($_.Id -eq 41 -and $_.ProviderName -eq 'Microsoft-Windows-Kernel-Power') -or
            ($_.Id -eq 6008 -and $_.ProviderName -eq 'EventLog') -or
            ($_.Id -eq 1001 -and $_.ProviderName -in @('Microsoft-Windows-WER-SystemErrorReporting','BugCheck')) -or
            ($_.Id -in @(7,51,55,129,153,157) -and $_.ProviderName -match '^(disk|Ntfs|Microsoft-Windows-Ntfs|storahci|stornvme|iaStor.*|storport|Microsoft-Windows-StorPort)$') -or
            ($_.Id -in @(17,18,19) -and $_.ProviderName -eq 'Microsoft-Windows-WHEA-Logger')
        } | ForEach-Object { [pscustomobject]@{ id=$_.Id; provider=$_.ProviderName; time=$_.TimeCreated.ToString('yyyy-MM-dd HH:mm') } })
        [pscustomobject]@{ events=$filtered; queriedMax=200; capped=($records.Count -ge 200) }
    }),
    (New-Entry 'smartDetail' 'Atributos SMART reportados' {
        param($rootPath)
        . (Join-Path $rootPath 'OTI-Advanced.ps1')
        Get-OTISmartDetails
    }),
    (New-Entry 'thermal' 'Zonas térmicas do firmware' {
        param($rootPath)
        . (Join-Path $rootPath 'OTI-Advanced.ps1')
        Get-OTIThermalZones
    }),
    (New-Entry 'memoryCheck' 'Teste de memória limitado' {
        param($rootPath)
        . (Join-Path $rootPath 'OTI-Advanced.ps1')
        Invoke-OTIMemoryCheck $rootPath
    } 'compute' 35),
    (New-Entry 'cpuCheck' 'Verificação de processamento' {
        param($rootPath)
        . (Join-Path $rootPath 'OTI-Advanced.ps1')
        Invoke-OTICpuCheck $rootPath
    } 'compute' 35),
    (New-Entry 'diskSample' 'Leitura amostral do disco' {
        param($rootPath)
        . (Join-Path $rootPath 'OTI-Advanced.ps1')
        Invoke-OTIDiskCheck $rootPath
    } 'disk' 45),
    (New-Entry 'gateway' 'Teste de conexão ao gateway local' {
        param($rootPath)
        . (Join-Path $rootPath 'OTI-Advanced.ps1')
        Invoke-OTIGatewayCheck
    } 'network' 25)
)

function Convert-SafeJson($data) {
    ($data | ConvertTo-Json -Depth 15 -Compress).Replace('<','\u003c').Replace('>','\u003e').Replace('&','\u0026').Replace([string][char]0x2028,'\u2028').Replace([string][char]0x2029,'\u2029')
}
function Write-Report($data,[string]$path) {
    $template = [IO.File]::ReadAllText($templatePath,[Text.Encoding]::UTF8)
    if (!$template.Contains('__OTI_REPORT_JSON__')) { throw 'Template inválido.' }
    $body = $template.Replace('__OTI_REPORT_JSON__',(Convert-SafeJson $data))
    [IO.File]::WriteAllText($path,$body,(New-Object System.Text.UTF8Encoding($false)))
}
function Get-ReportDirectories {
    $dirs = @((Join-Path $root 'laudos'))
    $documents = [Environment]::GetFolderPath('MyDocuments')
    if($documents){$dirs += Join-Path $documents 'OTI Diagnostico 360\laudos'}
    $dirs | Select-Object -Unique
}
function Save-ReportPair($data,[string]$requestedDirectory) {
    $dirs = if($requestedDirectory){@($requestedDirectory)}else{@(Get-ReportDirectories)}
    $stem='OTI-laudo-'+(Get-Date -Format 'yyyyMMdd-HHmmss')+'-'+[Guid]::NewGuid().ToString('N').Substring(0,8)
    $lastError=$null
    foreach($dir in $dirs) {
        $html=$null; $json=$null
        try {
            $target=New-Item -ItemType Directory -Path $dir -Force -ErrorAction Stop
            $html=Join-Path $target.FullName ($stem+'.html')
            $json=Join-Path $target.FullName ($stem+'.json')
            # Both files are from exactly the same data. No new output name is reused.
            Write-Report $data $html
            [IO.File]::WriteAllText($json,(Convert-SafeJson $data),(New-Object Text.UTF8Encoding($false)))
            return [pscustomobject]@{html=$html;json=$json}
        } catch {
            $lastError=$_.Exception.Message
            foreach($partial in @($html,$json)){if($partial -and (Test-Path -LiteralPath $partial -PathType Leaf)){Remove-Item -LiteralPath $partial -Force -ErrorAction SilentlyContinue}}
        }
    }
    throw ('Não foi possível salvar o laudo HTML + JSON: '+$lastError)
}
function New-ReportData($Identity,$Sections,$Options,[bool]$Cancelled) {
    $identityWindows=[Security.Principal.WindowsIdentity]::GetCurrent()
    $principal=New-Object Security.Principal.WindowsPrincipal -ArgumentList $identityWindows
    [ordered]@{version='2.0.0';collectorVersion='2.1.0';created=(Get-Date).ToString('yyyy-MM-dd HH:mm:ss');client=$Identity.client;order=$Identity.order;technician=$Identity.technician;reason=$Identity.reason;admin=$principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator);cancelled=$Cancelled;sections=$Sections;options=$Options;demo=$false}
}
function Invoke-OTICollection([hashtable]$Options,[scriptblock]$IsCancelled={ $false },[scriptblock]$OnTick={},[scriptblock]$OnProgress={param($label,$completed)}) {
    $sections=[ordered]@{}
    $completed=0
    foreach($c in $collectors) {
        if(& $IsCancelled){$sections[$c.name]=[ordered]@{status='skipped';data=@();note='Coleta cancelada pelo operador.'};continue}
        if($c.option -and !$Options[$c.option]){
            $sections[$c.name]=[ordered]@{status='skipped';data=@();note='Teste opcional não solicitado.'}
            $completed++; & $OnProgress $c.label $completed | Out-Null
            continue
        }
        & $OnProgress $c.label $completed | Out-Null
        & $OnTick | Out-Null
        $clock=[Diagnostics.Stopwatch]::StartNew()
        $job=$null
        try {
            $job=Start-Job -ScriptBlock $c.code -ArgumentList $root -InitializationScript { $ErrorActionPreference='Stop' }
            while($job.State -in @('NotStarted','Running') -and $clock.Elapsed.TotalSeconds -lt $c.timeout -and !(& $IsCancelled)){
                & $OnTick | Out-Null
                Start-Sleep -Milliseconds 100
            }
            if((& $IsCancelled) -or $job.State -in @('NotStarted','Running')){
                $note=if(& $IsCancelled){'Cancelado pelo operador.'}else{"Tempo limite de $($c.timeout) segundos atingido."}
                $sections[$c.name]=[ordered]@{status='unavailable';data=@();note=$note}
            } elseif($job.State -eq 'Completed') {
                $values=@(Receive-Job -Job $job -ErrorAction Stop | ForEach-Object { $_ })
                $sections[$c.name]=[ordered]@{status='ok';data=$values;note=if($values.Count -eq 0){'Nenhum dado retornado pelo provedor.'}else{''}}
            } else {
                $sections[$c.name]=[ordered]@{status='unavailable';data=@();note='Consulta falhou ou não foi autorizada pelo Windows.'}
            }
        } catch {
            $sections[$c.name]=[ordered]@{status='unavailable';data=@();note='Não foi possível consultar este módulo. Verifique permissões e suporte do equipamento.'}
        } finally {
            if($job){Remove-Job -Job $job -Force -ErrorAction SilentlyContinue}
        }
        $completed++; & $OnProgress $c.label $completed | Out-Null
    }
    return $sections
}

if($SelfTest) {
    # Não coleta hardware; exercita apenas geração e escaping do relatório.
    $testDir = Join-Path ([IO.Path]::GetTempPath()) ('oti-selftest-'+[Guid]::NewGuid().ToString('N'))
    $test=Save-ReportPair ([ordered]@{version='2.0.0'; created='2026-12-03'; client='</script><script>alert(1)</script>'; sections=@{}; demo=$true}) $testDir
    $generated = [IO.File]::ReadAllText($test.html)
    $decoded = Get-Content -LiteralPath $test.json -Raw -Encoding UTF8 | ConvertFrom-Json
    if($decoded.client -ne '</script><script>alert(1)</script>' -or !$decoded.demo){throw 'JSON da autoverificação inválido.'}
    if($generated.Contains('</script><script>alert(1)</script>')){ throw 'Escaping falhou.' }
    # Validate the advanced PowerShell script with the native AST parser.
    $tokens=$null; $errors=$null
    [void][System.Management.Automation.Language.Parser]::ParseFile((Join-Path $root 'OTI-Advanced.ps1'),[ref]$tokens,[ref]$errors)
    if($errors.Count){throw ('Erro de sintaxe no módulo avançado: '+($errors | ForEach-Object {$_.Message} | Out-String))}
    # Validate native C# helper on Windows; no physical disk test in SelfTest.
    Add-Type -Path (Join-Path $root 'OTI-Active.cs') -ErrorAction Stop
    $m=[OTIDiagnostics.ActiveTests]::Memory(1048576)
    $c=[OTIDiagnostics.ActiveTests]::Cpu(50)
    if($m.mismatches -ne 0 -or $m.patterns -ne 4 -or !$c.vectorVerified -or $c.mismatches -ne 0){throw 'Falha na autoverificação de memória/processamento.'}
    Write-Host "Self-test de par HTML/JSON e rotinas nativas: OK"
    exit
}

if($Collect) {
    # Passive by default. No CLI switch exists for raw physical disk sampling.
    $options=@{compute=[bool]$IncludeCompute;disk=$false;network=[bool]$IncludeGateway}
    $values=Invoke-OTICollection -Options $options -OnProgress {param($label,$completed) Write-Host ("Coleta {0}/{1}: {2}" -f $completed,$collectors.Count,$label)}
    $data=New-ReportData @{client=$Client;order=$Order;technician=$Technician;reason=$Reason} $values $options $false
    $saved=Save-ReportPair $data $OutputDirectory
    Write-Host ('Laudo HTML: '+$saved.html)
    Write-Host ('Dados JSON: '+$saved.json)
    exit 0
}
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

$form = New-Object Windows.Forms.Form
$form.Text = 'OTI Diagnóstico 360° | Bancada técnica'
$form.StartPosition = 'CenterScreen'
$form.Size = New-Object Drawing.Size(705,760)
$form.MinimumSize = New-Object Drawing.Size(680,565)
$form.BackColor = [Drawing.Color]::FromArgb(18,27,42)
$form.ForeColor = [Drawing.Color]::White
$form.Font = New-Object Drawing.Font('Segoe UI',10)
$form.AutoScaleMode = 'Dpi'
$form.AutoScroll = $true
function Add-Label([string]$Text,[int]$X,[int]$Y,[int]$W,[int]$H) {
    $l=New-Object Windows.Forms.Label; $l.Text=$Text; $l.Location=New-Object Drawing.Point($X,$Y); $l.Size=New-Object Drawing.Size($W,$H); $form.Controls.Add($l); $l
}
function Add-Text([int]$Y,[string]$Default='') {
    $t=New-Object Windows.Forms.TextBox; $t.Location=New-Object Drawing.Point(22,$Y); $t.Size=New-Object Drawing.Size(620,30); $t.Text=$Default; $form.Controls.Add($t); $t
}
$title=Add-Label 'OTI / DIAGNÓSTICO 360°' 22 18 620 35
$title.Font=New-Object Drawing.Font('Segoe UI',20,[Drawing.FontStyle]::Bold)
$null=Add-Label 'Inventário real • Evidências • Laudo local • Orçamento editável' 22 60 620 28
$null=Add-Label 'Cliente (opcional)' 22 98 620 23; $client=Add-Text 122
$null=Add-Label 'Ordem de serviço / protocolo (opcional)' 22 155 620 23; $osField=Add-Text 178
$null=Add-Label 'Técnico responsável (opcional)' 22 211 620 23; $tech=Add-Text 234
$null=Add-Label 'Motivo do atendimento (opcional)' 22 267 620 23; $reason=Add-Text 290
$null=Add-Label 'Testes opcionais — os dados ausentes não serão tratados como saudáveis.' 22 326 620 25
function Add-Check([string]$Text,[int]$Y) {
    $b=New-Object Windows.Forms.CheckBox
    $b.Location=New-Object Drawing.Point(22,$Y); $b.Size=New-Object Drawing.Size(640,28)
    $b.Text=$Text; $b.Checked=$false; $form.Controls.Add($b); $b
}
$computeCheck=Add-Check 'Memória (16 MiB) e cálculo SHA-256 (1,5 s; carga leve)' 350
$diskCheck=Add-Check 'Amostra de leitura do disco (opcional; requer backup e saúde verificável)' 382
$networkCheck=Add-Check 'Ping ao gateway local (sem teste de velocidade de internet)' 414
$null=Add-Label 'Sem instalação ou upload. O teste de disco é cancelável, em somente leitura e não é realizado quando houver alertas de saúde ou dados insuficientes.' 22 454 640 56
$progress=New-Object Windows.Forms.ProgressBar; $progress.Location=New-Object Drawing.Point(22,518); $progress.Size=New-Object Drawing.Size(640,18); $progress.Maximum=$collectors.Count; $form.Controls.Add($progress)
$status=Add-Label 'Pronto para começar.' 22 543 640 27
$start=New-Object Windows.Forms.Button; $start.Text='Iniciar coleta e gerar laudo'; $start.Location=New-Object Drawing.Point(22,580); $start.Size=New-Object Drawing.Size(410,42); $start.BackColor=[Drawing.Color]::FromArgb(13,125,143); $start.FlatStyle='Flat'; $form.Controls.Add($start)
$cancel=New-Object Windows.Forms.Button; $cancel.Text='Cancelar'; $cancel.Location=New-Object Drawing.Point(447,580); $cancel.Size=New-Object Drawing.Size(215,42); $cancel.Enabled=$false; $cancel.BackColor=[Drawing.Color]::FromArgb(63,75,90); $cancel.FlatStyle='Flat'; $form.Controls.Add($cancel)
$history=New-Object Windows.Forms.Button; $history.Text='Abrir pasta de laudos'; $history.Location=New-Object Drawing.Point(22,634); $history.Size=New-Object Drawing.Size(305,34); $history.BackColor=[Drawing.Color]::FromArgb(63,75,90); $history.FlatStyle='Flat'; $form.Controls.Add($history)
$latest=New-Object Windows.Forms.Button; $latest.Text='Reabrir laudo mais recente'; $latest.Location=New-Object Drawing.Point(340,634); $latest.Size=New-Object Drawing.Size(322,34); $latest.BackColor=[Drawing.Color]::FromArgb(63,75,90); $latest.FlatStyle='Flat'; $form.Controls.Add($latest)
$history.Add_Click({
    $places=@(Get-ReportDirectories | Where-Object { Test-Path -LiteralPath $_ -PathType Container })
    if(!$places.Count){[void][Windows.Forms.MessageBox]::Show('Nenhum laudo foi criado ainda.','Histórico local');return}
    foreach($place in $places){try{ Invoke-Item -LiteralPath $place }catch{}}
})
$latest.Add_Click({
    $files=@(Get-ReportDirectories | Where-Object { Test-Path -LiteralPath $_ -PathType Container } | ForEach-Object {Get-ChildItem -LiteralPath $_ -Filter 'OTI-laudo-*.html' -File -ErrorAction SilentlyContinue} | Sort-Object LastWriteTime -Descending)
    if(!$files.Count){[void][Windows.Forms.MessageBox]::Show('Nenhum laudo anterior encontrado.','Histórico local');return}
    try {Start-Process -FilePath $files[0].FullName} catch {[void][Windows.Forms.MessageBox]::Show('Não foi possível abrir o laudo.','Histórico local')}
})
$script:cancelled=$false; $script:running=$false
$cancel.Add_Click({ $script:cancelled=$true; $cancel.Enabled=$false; $status.Text='Cancelando a etapa atual...' })
$form.Add_FormClosing({ param($sender,$e) if($script:running){$script:cancelled=$true; $e.Cancel=$true} })
$start.Add_Click({
    if($diskCheck.Checked){
        $answer=[Windows.Forms.MessageBox]::Show('A amostra lê uma pequena quantidade de dados do disco físico; até leitura pode agravar uma unidade frágil. Confirme backup prévio, autorização do cliente e ausência de sinais físicos de falha. Continuar?','Confirmar teste de disco',[Windows.Forms.MessageBoxButtons]::YesNo,[Windows.Forms.MessageBoxIcon]::Warning)
        if($answer -ne [Windows.Forms.DialogResult]::Yes){return}
    }
    $options=@{compute=$computeCheck.Checked;disk=$diskCheck.Checked;network=$networkCheck.Checked}
    $start.Enabled=$false; $cancel.Enabled=$true; $script:cancelled=$false; $script:running=$true
    $progress.Value=0
    foreach($field in @($client,$osField,$tech,$reason,$computeCheck,$diskCheck,$networkCheck,$history,$latest)){$field.Enabled=$false}
    try {
        $sections=Invoke-OTICollection -Options $options -IsCancelled {$script:cancelled} -OnTick {[Windows.Forms.Application]::DoEvents()} -OnProgress {
            param($label,$completed)
            $status.Text="Consultando: $label..."
            $progress.Value=[Math]::Min($progress.Maximum,$completed)
        }
        $data=New-ReportData @{client=$client.Text;order=$osField.Text;technician=$tech.Text;reason=$reason.Text} $sections $options $script:cancelled
        $saved=Save-ReportPair $data $OutputDirectory
        $file=$saved.html
        $status.Text=if($script:cancelled){'Laudo parcial gerado.'}else{'Laudo gerado com os dados disponíveis.'}
        try { Start-Process -FilePath $file } catch { [Windows.Forms.MessageBox]::Show("Abra manualmente o arquivo:`n$file",'Laudo criado') | Out-Null }
    } catch { $status.Text='Erro ao gerar laudo.'; [Windows.Forms.MessageBox]::Show($_.Exception.Message,'OTI - Erro') | Out-Null }
    finally { $script:running=$false; $start.Enabled=$true; $cancel.Enabled=$false; foreach($field in @($client,$osField,$tech,$reason,$computeCheck,$diskCheck,$networkCheck,$history,$latest)){$field.Enabled=$true} }
})
if($UiSmokeTest) {
    if($form.Controls.Count -lt 15 -or $progress.Maximum -ne 17 -or $diskCheck.Checked -or $computeCheck.Checked -or $networkCheck.Checked){throw 'Interface ou controles padrão inválidos.'}
    $form.Dispose()
    Write-Host 'WinForms: janela e controles construídos; testes ativos desmarcados.'
    exit 0
}
[void]$form.ShowDialog()
$form.Dispose()
