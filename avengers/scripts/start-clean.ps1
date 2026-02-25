$ErrorActionPreference = 'Stop'

function Stop-PortProcess {
  param([int]$Port)

  $pids = netstat -ano |
    Select-String ":$Port\s" |
    ForEach-Object { ($_ -split '\s+')[-1] } |
    Where-Object { $_ -match '^\d+$' } |
    Select-Object -Unique

  foreach ($processId in $pids) {
    try {
      Stop-Process -Id ([int]$processId) -Force -ErrorAction Stop
      Write-Host "Porta $Port liberada (PID $processId finalizado)."
    } catch {
      Write-Host "Nao foi possivel finalizar PID $processId na porta ${Port}: $($_.Exception.Message)"
    }
  }
}

Stop-PortProcess -Port 3000
Stop-PortProcess -Port 7007

Write-Host 'Iniciando Backstage (app + backend)...'
yarn start
