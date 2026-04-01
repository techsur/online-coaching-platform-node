[CmdletBinding()]
param(
  [ValidateSet('Core', 'Full')]
  [string]$Profile = 'Core',
  [switch]$IncludeInfra
)

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Assert-Command -CommandName 'npm' -InstallHint 'Install Node.js 20+ and npm before starting backend services.'

if ($IncludeInfra) {
  & (Resolve-RepoPath 'scripts/windows/local-dev/bootstrap-db.ps1')
  if ($LASTEXITCODE -ne 0) {
    throw 'Infrastructure bootstrap failed.'
  }
}

$coreDomainServices = @(
  @{ Name = 'identity-service'; WorkspacePath = 'backend/domain-services/identity-service'; Port = 8081 },
  @{ Name = 'account-service'; WorkspacePath = 'backend/domain-services/account-service'; Port = 8082 },
  @{ Name = 'tenant-management-service'; WorkspacePath = 'backend/domain-services/tenant-management-service'; Port = 8083 },
  @{ Name = 'course-catalog-service'; WorkspacePath = 'backend/domain-services/course-catalog-service'; Port = 8084 },
  @{ Name = 'learning-content-service'; WorkspacePath = 'backend/domain-services/learning-content-service'; Port = 8085 },
  @{ Name = 'live-class-service'; WorkspacePath = 'backend/domain-services/live-class-service'; Port = 8086 },
  @{ Name = 'notification-service'; WorkspacePath = 'backend/domain-services/notification-service'; Port = 8089 },
  @{ Name = 'tenant-access-service'; WorkspacePath = 'backend/domain-services/tenant-access-service'; Port = 8090 }
)

$extendedDomainServices = @(
  @{ Name = 'enrollment-service'; WorkspacePath = 'backend/domain-services/enrollment-service'; Port = 8087 },
  @{ Name = 'billing-service'; WorkspacePath = 'backend/domain-services/billing-service'; Port = 8088 },
  @{ Name = 'reporting-analytics-service'; WorkspacePath = 'backend/domain-services/reporting-analytics-service'; Port = 8091 },
  @{ Name = 'search-indexing-service'; WorkspacePath = 'backend/domain-services/search-indexing-service'; Port = 8092 }
)

$gatewayServices = @(
  @{ Name = 'api-gateway'; WorkspacePath = 'backend/edge/api-gateway'; Port = 9090 }
)

$experienceApis = @(
  @{ Name = 'learner-bff'; WorkspacePath = 'backend/experience-apis/learner-bff'; Port = 8093 },
  @{ Name = 'mobile-bff'; WorkspacePath = 'backend/experience-apis/mobile-bff'; Port = 8094 },
  @{ Name = 'platform-admin-bff'; WorkspacePath = 'backend/experience-apis/platform-admin-bff'; Port = 8095 },
  @{ Name = 'institute-admin-bff'; WorkspacePath = 'backend/experience-apis/institute-admin-bff'; Port = 8096 }
)

$groups = @(
  @{ Label = 'Starting core domain services'; Services = $coreDomainServices }
)

if ($Profile -eq 'Full') {
  $groups += @{ Label = 'Starting extended domain services'; Services = $extendedDomainServices }
}

$groups += @{ Label = 'Starting the edge API gateway'; Services = $gatewayServices }
$groups += @{ Label = 'Starting experience APIs'; Services = $experienceApis }

$runtimeRoot = Get-WindowsRuntimeRoot
$step = 1
Write-Step $step ("Launching backend profile: {0}" -f $Profile)
Write-Info 'Each backend service starts as a detached process.'
Write-Info ("Logs and pid files live under {0}" -f $runtimeRoot)
$step += 1

foreach ($group in $groups) {
  Write-Step $step $group.Label

  foreach ($service in $group.Services) {
    $runtimeFiles = Get-WorkspaceRuntimeFiles -WorkspacePath $service.WorkspacePath
    Write-Info ("{0} -> {1} -> :{2}" -f $service.Name, $service.WorkspacePath, $service.Port)
    Start-WorkspaceWindow `
      -WorkspacePath $service.WorkspacePath `
      -WindowTitle ("OCP-{0}-{1}" -f $service.Name, $service.Port) `
      -Port $service.Port `
      -EnvFileRelative 'config/runtime/local-dev-host.env'
    Write-Info ("stdout log -> {0}" -f $runtimeFiles.StdOutLog)
    Write-Info ("stderr log -> {0}" -f $runtimeFiles.StdErrLog)
    Start-Sleep -Milliseconds 500
  }

  Start-Sleep -Seconds 2
  $step += 1
}

Write-Step $step 'Backend launch request submitted'
Write-Info 'Gateway health: http://localhost:9090/health'
Write-Info 'Learner BFF health: http://localhost:8093/health'
Write-Info 'Platform Admin BFF health: http://localhost:8095/health'
Write-Info 'Institute Admin BFF health: http://localhost:8096/health'
Write-Info 'Use scripts/windows/local-dev/status-local-platform.ps1 to inspect process and port status.'

