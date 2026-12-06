# Passive and opt-in active diagnostics. Invoked only in isolated jobs.
function Get-OTISmartDetails {
    $raw=@(Get-CimInstance -Namespace root/wmi -ClassName MSStorageDriver_FailurePredictData -ErrorAction Stop)
    $th=@(); try { $th=@(Get-CimInstance -Namespace root/wmi -ClassName MSStorageDriver_FailurePredictThresholds -ErrorAction Stop) } catch {}
    $n=0
    foreach($drive in $raw) {
        $n++
        $bytes=[byte[]]$drive.VendorSpecific
        if($bytes.Count -lt 362){ continue }
        $threshold=$th | Where-Object { $_.InstanceName -eq $drive.InstanceName } | Select-Object -First 1
        $thresholds=@{}
        if($threshold -and $threshold.VendorSpecific){
            $t=[byte[]]$threshold.VendorSpecific
            if($t.Count -ge 362){
                for($offset=2;$offset -le 350;$offset+=12){ if($t[$offset] -ne 0){ $thresholds[[int]$t[$offset]]=[int]$t[$offset+1] } }
            }
        }
        $attrs=@()
        for($offset=2;$offset -le 350;$offset+=12) {
            $id=[int]$bytes[$offset]
            if($id -eq 0){continue}
            $rawValue=[UInt64]0
            for($i=0;$i -lt 6;$i++){ $rawValue += ([UInt64]$bytes[$offset+5+$i] -shl (8*$i)) }
            $attrs += [pscustomobject]@{id=$id;current=[int]$bytes[$offset+3];worst=[int]$bytes[$offset+4];raw=[string]$rawValue;threshold=if($thresholds.ContainsKey($id)){$thresholds[$id]}}
        }
        [pscustomobject]@{providerIndex=$n;active=$drive.Active;attributes=$attrs}
    }
}

function Get-OTIThermalZones {
    Get-CimInstance -Namespace root/wmi -ClassName MSAcpi_ThermalZoneTemperature -ErrorAction Stop | ForEach-Object {
        $c=$null
        if($_.CurrentTemperature -gt 0){$candidate=[Math]::Round(([double]$_.CurrentTemperature/10.0)-273.15,1);if($candidate -ge -20 -and $candidate -le 130){$c=$candidate}}
        [pscustomobject]@{temperatureC=$c;source='ACPI firmware (zona térmica; não equivale à temperatura da CPU)'}
    }
}

function Invoke-OTIMemoryCheck([string]$Path) {
    $available=(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory
    if($null -eq $available -or [uint64]$available -lt 524288){return [pscustomobject]@{outcome='skipped';note='Memória livre abaixo de 512 MiB ou não verificável.'}}
    Add-Type -Path (Join-Path $Path 'OTI-Active.cs') -ErrorAction Stop
    $r=[OTIDiagnostics.ActiveTests]::Memory(16777216)
    [pscustomobject]@{outcome='completed';bytes=$r.bytes;patterns=$r.patterns;mismatches=$r.mismatches;elapsedMs=$r.elapsedMs}
}
function Invoke-OTICpuCheck([string]$Path) {
    Add-Type -Path (Join-Path $Path 'OTI-Active.cs') -ErrorAction Stop
    $r=[OTIDiagnostics.ActiveTests]::Cpu(1500)
    [pscustomobject]@{outcome='completed';operations=$r.operations;elapsedMs=$r.elapsedMs;vectorVerified=$r.vectorVerified;mismatches=$r.mismatches}
}
function Invoke-OTIGatewayCheck {
    $gateways=@(Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled=True' | ForEach-Object { $_.DefaultIPGateway } | Where-Object { $_ -match '^\d{1,3}(\.\d{1,3}){3}$' } | Select-Object -Unique -First 2)
    if(!$gateways.Count){return [pscustomobject]@{outcome='skipped';note='Gateway IPv4 não encontrado.'}}
    $ping=New-Object System.Net.NetworkInformation.Ping
    try {
        $i=0
        foreach($gateway in $gateways){
            $i++;$success=0;$times=@()
            for($j=0;$j -lt 3;$j++){
                try {$reply=$ping.Send([string]$gateway,800);if($reply.Status -eq [System.Net.NetworkInformation.IPStatus]::Success){$success++;$times+=$reply.RoundtripTime}}catch{}
            }
            [pscustomobject]@{outcome='completed';gatewayIndex=$i;sent=3;received=$success;averageMs=if($success){[Math]::Round(($times | Measure-Object -Average).Average,1)}}
        }
    }finally{$ping.Dispose()}
}
function Invoke-OTIDiskCheck([string]$Path) {
    # Conservative: mandatory administrator privileges, uniquely matched non-removable
    # device with corroborated storage health/counters, no known SMART warning anywhere.
    $identity=[Security.Principal.WindowsIdentity]::GetCurrent()
    $principal=New-Object Security.Principal.WindowsPrincipal -ArgumentList $identity
    if(!$principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){return [pscustomobject]@{outcome='skipped';note='Requer administrador autorizado. Nenhum disco lido.'}}
    if(!(Get-Command Get-PhysicalDisk -ErrorAction SilentlyContinue)){return [pscustomobject]@{outcome='skipped';note='API de saúde Storage indisponível. Nenhum disco lido.'}}
    try {
        $predict=@(Get-CimInstance -Namespace root/wmi -ClassName MSStorageDriver_FailurePredictStatus -ErrorAction Stop)
        if(@($predict | Where-Object {$_.PredictFailure -eq $true}).Count){return [pscustomobject]@{outcome='skipped';note='Alerta de falha SMART no computador: priorize backup. Nenhum disco lido.'}}
    } catch {
        # Fail closed if the separate prediction provider cannot be consulted at all.
        return [pscustomobject]@{outcome='skipped';note='Predição SMART não verificável. Por precaução, nenhum disco lido.'}
    }
    if(@($predict | Where-Object {$_.Active -eq $true}).Count -eq 0){return [pscustomobject]@{outcome='skipped';note='Nenhum registro de predição SMART. Por precaução, nenhum disco lido.'}}
    $physical=@(Get-PhysicalDisk -ErrorAction Stop)
    if(!$physical.Count -or @($physical | Where-Object { [string]$_.HealthStatus -ne 'Healthy' -or (@($_.OperationalStatus) -notcontains 'OK') }).Count){return [pscustomobject]@{outcome='skipped';note='Há dispositivo sem saúde operacional confirmada. Nenhum disco lido.'}}
    $disks=@(Get-CimInstance Win32_DiskDrive -ErrorAction Stop)
    foreach($disk in $disks){
        $serial=([string]$disk.SerialNumber).Trim()
        if(!$serial -or $null -eq $disk.Index -or $disk.Size -lt 134217728 -or $disk.MediaType -match 'Removable' -or $disk.InterfaceType -match 'USB'){continue}
        $matching=@($physical | Where-Object { ([string]$_.SerialNumber).Trim() -eq $serial -and [string]$_.BusType -in @('ATA','SATA','SAS','NVMe') -and $_.Size -eq $disk.Size })
        if($matching.Count -ne 1){continue}
        $pnp=[string]$disk.PNPDeviceID
        if(!$pnp){continue}
        $predForDisk=@($predict | Where-Object {
            $instance=[string]$_.InstanceName
            $_.Active -eq $true -and $_.PredictFailure -eq $false -and ($instance -ieq $pnp -or $instance.StartsWith($pnp+'_',[StringComparison]::OrdinalIgnoreCase))
        })
        if($predForDisk.Count -ne 1){continue}
        $chosen=$matching[0]
        try{$reliability=$chosen | Get-StorageReliabilityCounter -ErrorAction Stop}catch{continue}
        if($null -eq $reliability.ReadErrorsUncorrected -or $null -eq $reliability.WriteErrorsUncorrected -or $reliability.ReadErrorsUncorrected -ne 0 -or $reliability.WriteErrorsUncorrected -ne 0){continue}
        # Check unique identity again, immediately before invoking the read-only routine.
        $present=@(Get-CimInstance Win32_DiskDrive -Filter "Index=$([int]$disk.Index)" -ErrorAction Stop)
        if($present.Count -ne 1 -or ([string]$present[0].SerialNumber).Trim() -ne $serial -or $present[0].Size -ne $disk.Size){continue}
        Add-Type -Path (Join-Path $Path 'OTI-Active.cs') -ErrorAction Stop
        $r=[OTIDiagnostics.ActiveTests]::SampleDisk([int]$disk.Index,[long]$disk.Size)
        return [pscustomobject]@{outcome=$r.outcome;diskIndex=$r.diskIndex;model=$disk.Model;requested=$r.requested;blockBytes=$r.blockBytes;samples=@($r.samples);note='Amostra somente leitura, no máximo 2 MiB; não certifica a superfície. O teste para no primeiro erro; não faz novas tentativas.'}
    }
    [pscustomobject]@{outcome='skipped';note='Nenhum disco interno com identidade e contadores de erro confirmados. Nenhum disco lido.'}
}
