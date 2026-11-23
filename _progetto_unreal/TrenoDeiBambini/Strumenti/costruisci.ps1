# Costruisce tutto il progetto senza aprire l'editor:
#   1) trova Unreal Engine installato dal Launcher
#   2) compila il C++ (editor)
#   3) lancia genera_napoli.py dentro l'editor (materiali, mappa, città)
#   4) opzionale: -Misura avvia il gioco con il giro automatico e salva gli FPS
# Uso (da PowerShell, nella cartella TrenoDeiBambini):   .\Strumenti\costruisci.ps1   oppure   .\Strumenti\costruisci.ps1 -Misura
param([switch]$Misura, [switch]$SoloCompila)
$ErrorActionPreference = 'Stop'
$progetto = Join-Path (Split-Path $PSScriptRoot -Parent) 'TrenoDeiBambini.uproject'

# 1) dove sta Unreal: il Launcher lo scrive in LauncherInstalled.dat
$dat = "$env:ProgramData\Epic\UnrealEngineLauncher\LauncherInstalled.dat"
$ue = (Get-Content $dat -Raw | ConvertFrom-Json).InstallationList | Where-Object { $_.AppName -like 'UE_5*' } | Sort-Object AppName | Select-Object -Last 1
if (-not $ue) { throw 'Unreal Engine 5 non trovato: installalo dal Launcher (Unreal Engine → Libreria → +).' }
$motore = $ue.InstallLocation
$versione = $ue.AppName -replace '^UE_', ''
Write-Host "Unreal $versione in $motore"

# il progetto deve sapere con che versione aprirsi
$j = Get-Content $progetto -Raw | ConvertFrom-Json
if ($j.EngineAssociation -ne $versione) { $j.EngineAssociation = $versione; $j | ConvertTo-Json -Depth 6 | Set-Content $progetto -Encoding utf8 }

# 2) compilazione (con 8 GB di RAM: pochi processi alla volta, sennò il PC si blocca)
$build = Join-Path $motore 'Engine\Build\BatchFiles\Build.bat'
& $build TrenoDeiBambiniEditor Win64 Development "-Project=$progetto" -WaitMutex -MaxParallelActions=3
if ($LASTEXITCODE) { throw "compilazione fallita ($LASTEXITCODE)" }
if ($SoloCompila) { return }

# 3) la città
$cmd = Join-Path $motore 'Engine\Binaries\Win64\UnrealEditor-Cmd.exe'
$script = Join-Path $PSScriptRoot 'genera_napoli.py'
& $cmd $progetto -run=pythonscript "-script=$script" -unattended -nosplash -nop4 -stdout -FullStdOutLogOutput
if ($LASTEXITCODE) { throw "genera_napoli.py fallito ($LASTEXITCODE)" }

# 4) misure del QA: il gioco gira 60 secondi da solo, poi scrive Saved/Misure/ultima.json
if ($Misura) {
  $editor = Join-Path $motore 'Engine\Binaries\Win64\UnrealEditor.exe'
  & $editor $progetto /Game/Mappe/Napoli -game -misura -durata=60 -ResX=1920 -ResY=1080 -windowed -nosound -log
  Get-Content (Join-Path (Split-Path $progetto) 'Saved\Misure\ultima.json')
}
