# QA harness cleanup: stop every msedge.exe whose command line contains the given profile marker (default: all f008-qa- profiles).
param([string]$Marker = 'f008-qa-')
$p = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like "*$Marker*" }
$p | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
($p | Measure-Object).Count
