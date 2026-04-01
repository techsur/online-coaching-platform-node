[CmdletBinding()]
param()

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Assert-Command -CommandName 'npm' -InstallHint 'Install Node.js 20+ and npm before starting frontend apps.'

$runtimeConfig = Get-DotEnvMap 'config/runtime/local-runtime.env'
$rootDomain = if ($runtimeConfig.ContainsKey('ROOT_DOMAIN')) { $runtimeConfig['ROOT_DOMAIN'] } else { 'lms.localtest.me' }
$superAdminHost = if ($runtimeConfig.ContainsKey('SUPER_ADMIN_HOST')) { $runtimeConfig['SUPER_ADMIN_HOST'] } else { "superadmin.$rootDomain" }
$edgePort = if ($runtimeConfig.ContainsKey('LOCAL_EDGE_PORT')) { $runtimeConfig['LOCAL_EDGE_PORT'] } else { '8080' }

$frontendApps = @(
  @{ Name = 'learner-web'; WorkspacePath = 'frontend/learner-web'; Port = 3000 },
  @{ Name = 'platform-admin-web'; WorkspacePath = 'frontend/platform-admin-web'; Port = 3001 },
  @{ Name = 'institute-admin-web'; WorkspacePath = 'frontend/institute-admin-web'; Port = 3002 }
)

$runtimeRoot = Get-WindowsRuntimeRoot
$step = 1
Write-Step $step 'Starting browser frontends'
Write-Info 'Each web app starts as a detached background process.'
Write-Info ("Logs and pid files live under {0}" -f $runtimeRoot)
Write-Info 'The mobile learner app stays separate because only its README scaffold exists right now.'
$step += 1

foreach ($app in $frontendApps) {
  $runtimeFiles = Get-WorkspaceRuntimeFiles -WorkspacePath $app.WorkspacePath
  Write-Step $step ("Starting {0}" -f $app.Name)
  Write-Info ("{0} -> {1} -> :{2}" -f $app.Name, $app.WorkspacePath, $app.Port)
  Start-WorkspaceWindow -WorkspacePath $app.WorkspacePath -WindowTitle ("OCP-{0}-{1}" -f $app.Name, $app.Port) -Port $app.Port
  Write-Info ("stdout log -> {0}" -f $runtimeFiles.StdOutLog)
  Write-Info ("stderr log -> {0}" -f $runtimeFiles.StdErrLog)
  Start-Sleep -Seconds 1
  $step += 1
}

Write-Step $step 'Frontend launch request submitted'
Write-Info 'Direct dev URLs:'
Write-Info 'learner-web -> http://localhost:3000'
Write-Info 'platform-admin-web -> http://localhost:3001'
Write-Info 'institute-admin-web -> http://localhost:3002'
Write-Info 'Ingress-style URLs after edge proxy is running:'
Write-Info ("learner portal -> http://demo.{0}:{1}" -f $rootDomain, $edgePort)
Write-Info ("platform admin -> http://{0}:{1}" -f $superAdminHost, $edgePort)
Write-Info ("institute admin -> http://demo.{0}:{1}/admin" -f $rootDomain, $edgePort)
Write-Info 'Use scripts/windows/local-dev/status-local-platform.ps1 to inspect process and port status.'
