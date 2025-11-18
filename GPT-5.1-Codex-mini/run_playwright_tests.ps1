param(
  [Parameter(Mandatory)]
  [string]$projectFolder,
  [Parameter(Mandatory)]
  [string]$projectKey
)

function Wait-ForServer {
  param([int]$attempts = 15)
  for ($i = 0; $i -lt $attempts; $i++) {
    try {
      if (curl.exe -sSf http://localhost:3000) {
        return $true
      }
    } catch {
      Start-Sleep -Seconds 1
    }
  }
  return $false
}

Push-Location $projectFolder
$serverJob = Start-Job -ScriptBlock {
  param($folder)
  Set-Location $folder
  python -m http.server 3000
} -ArgumentList (Get-Item $projectFolder).FullName
try {
  Start-Sleep -Seconds 2
  if (-not (Wait-ForServer)) {
    throw "Server failed to respond"
  }
  $env:PROJECT_KEY = $projectKey
  npm test
} finally {
  Stop-Job $serverJob | Out-Null
  Remove-Job $serverJob | Out-Null
  Pop-Location
}
