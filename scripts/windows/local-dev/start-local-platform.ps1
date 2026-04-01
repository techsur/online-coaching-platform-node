[CmdletBinding()]
param(
  [ValidateSet('Core', 'Full')]
  [string]$BackendProfile = 'Core',
  [switch]$SkipInfra,
  [switch]$SkipSchemaRefresh,
  [switch]$SkipBackend,
  [switch]$SkipFrontend
)

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$runtimeConfig = Get-DotEnvMap 'config/runtime/local-runtime.env'
$rootDomain = if ($runtimeConfig.ContainsKey('ROOT_DOMAIN')) { $runtimeConfig['ROOT_DOMAIN'] } else { 'lms.localtest.me' }
$superAdminHost = if ($runtimeConfig.ContainsKey('SUPER_ADMIN_HOST')) { $runtimeConfig['SUPER_ADMIN_HOST'] } else { "superadmin.$rootDomain" }
$edgePort = if ($runtimeConfig.ContainsKey('LOCAL_EDGE_PORT')) { $runtimeConfig['LOCAL_EDGE_PORT'] } else { '8080' }
$runtimeRoot = Get-WindowsRuntimeRoot

$step = 1
Write-Step $step 'Local platform startup plan'
Write-Info '1. bootstrap-db.ps1 starts PostgreSQL, Redis, Kafka, and OpenSearch.'
Write-Info ("2. run-backend.ps1 starts the {0} backend profile in order." -f $BackendProfile)
Write-Info '3. run-frontend.ps1 starts learner, platform-admin, and institute-admin web apps.'
Write-Info ("Detached runtime logs and pid files live under {0}" -f $runtimeRoot)
$step += 1

if (-not $SkipInfra) {
  Write-Step $step 'Bootstrapping shared local infrastructure'
  if ($SkipSchemaRefresh) {
    & (Resolve-RepoPath 'scripts/windows/local-dev/bootstrap-db.ps1') -SkipSchemaRefresh
  }
  else {
    & (Resolve-RepoPath 'scripts/windows/local-dev/bootstrap-db.ps1')
  }
  $step += 1
}

if (-not $SkipBackend) {
  Write-Step $step ("Launching backend processes with profile {0}" -f $BackendProfile)
  & (Resolve-RepoPath 'scripts/windows/local-dev/run-backend.ps1') -Profile $BackendProfile
  $step += 1
  Start-Sleep -Seconds 2
}

if (-not $SkipFrontend) {
  Write-Step $step 'Launching frontend processes'
  & (Resolve-RepoPath 'scripts/windows/local-dev/run-frontend.ps1')
  $step += 1
}

Write-Step $step 'Local platform startup complete'
Write-Info 'Primary URLs:'
Write-Info ("learner portal -> http://demo.{0}:{1}" -f $rootDomain, $edgePort)
Write-Info ("platform admin -> http://{0}:{1}" -f $superAdminHost, $edgePort)
Write-Info ("institute admin -> http://demo.{0}:{1}/admin" -f $rootDomain, $edgePort)
Write-Info 'Direct Vite ports remain available on 3000, 3001, and 3002.'
Write-Info 'Use scripts/windows/local-dev/status-local-platform.ps1 to inspect runtime status.'
Write-Info 'Use scripts/windows/local-dev/stop-local-platform.ps1 to stop detached processes.'
