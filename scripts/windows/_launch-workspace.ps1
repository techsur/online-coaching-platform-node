[CmdletBinding()]
param(
  [Parameter(Mandatory)]
  [string]$WorkspacePath,
  [Parameter(Mandatory)]
  [string]$WindowTitle,
  [string]$ScriptName = 'dev',
  [int]$Port = 0,
  [string]$EnvFile = ''
)

. "$PSScriptRoot\_common.ps1"

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if ($WindowTitle) {
  try {
    $Host.UI.RawUI.WindowTitle = $WindowTitle
  }
  catch {
  }
}

if ($EnvFile) {
  $envMap = Get-DotEnvMap $EnvFile
  foreach ($key in $envMap.Keys) {
    Set-Item -Path "Env:$key" -Value $envMap[$key]
  }
}

if ($Port -gt 0) {
  Set-Item -Path 'Env:PORT' -Value "$Port"
}

Set-Location (Get-RepoRoot)

Write-Host $WindowTitle -ForegroundColor Cyan
Write-Host ("Workspace: {0}" -f $WorkspacePath) -ForegroundColor DarkGray
if ($Port -gt 0) {
  Write-Host ("Port: {0}" -f $Port) -ForegroundColor DarkGray
}

& npm --workspace $WorkspacePath run $ScriptName
if ($LASTEXITCODE -ne 0) {
  throw "npm failed for $WorkspacePath :: $ScriptName"
}
