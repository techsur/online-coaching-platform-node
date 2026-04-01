[CmdletBinding()]
param()

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$services = @(
  @{ Name = 'learner-web'; WorkspacePath = 'frontend/learner-web'; Port = 3000; Url = 'http://localhost:3000' },
  @{ Name = 'platform-admin-web'; WorkspacePath = 'frontend/platform-admin-web'; Port = 3001; Url = 'http://localhost:3001' },
  @{ Name = 'institute-admin-web'; WorkspacePath = 'frontend/institute-admin-web'; Port = 3002; Url = 'http://localhost:3002' },
  @{ Name = 'api-gateway'; WorkspacePath = 'backend/edge/api-gateway'; Port = 9090; Url = 'http://localhost:9090/health' },
  @{ Name = 'tenant-management-service'; WorkspacePath = 'backend/domain-services/tenant-management-service'; Port = 8083; Url = 'http://localhost:8083/health' },
  @{ Name = 'course-catalog-service'; WorkspacePath = 'backend/domain-services/course-catalog-service'; Port = 8084; Url = 'http://localhost:8084/health' },
  @{ Name = 'learning-content-service'; WorkspacePath = 'backend/domain-services/learning-content-service'; Port = 8085; Url = 'http://localhost:8085/health' },
  @{ Name = 'live-class-service'; WorkspacePath = 'backend/domain-services/live-class-service'; Port = 8086; Url = 'http://localhost:8086/health' },
  @{ Name = 'notification-service'; WorkspacePath = 'backend/domain-services/notification-service'; Port = 8089; Url = 'http://localhost:8089/health' },
  @{ Name = 'learner-bff'; WorkspacePath = 'backend/experience-apis/learner-bff'; Port = 8093; Url = 'http://localhost:8093/health' },
  @{ Name = 'mobile-bff'; WorkspacePath = 'backend/experience-apis/mobile-bff'; Port = 8094; Url = 'http://localhost:8094/health' },
  @{ Name = 'platform-admin-bff'; WorkspacePath = 'backend/experience-apis/platform-admin-bff'; Port = 8095; Url = 'http://localhost:8095/health' },
  @{ Name = 'institute-admin-bff'; WorkspacePath = 'backend/experience-apis/institute-admin-bff'; Port = 8096; Url = 'http://localhost:8096/health' }
)

Write-Step 1 'Local platform status'
foreach ($service in $services) {
  $runtimeFiles = Get-WorkspaceRuntimeFiles -WorkspacePath $service.WorkspacePath
  $processIdValue = if (Test-Path $runtimeFiles.PidFile) { Get-Content -LiteralPath $runtimeFiles.PidFile -ErrorAction SilentlyContinue | Select-Object -First 1 } else { $null }
  $pidDisplay = if ($processIdValue) { $processIdValue } else { '-' }
  $processAlive = $false

  if ($processIdValue) {
    $processAlive = [bool](Get-Process -Id ([int]$processIdValue) -ErrorAction SilentlyContinue)
  }

  $portOpen = [bool](Get-NetTCPConnection -State Listen -LocalPort $service.Port -ErrorAction SilentlyContinue)
  $httpStatus = 'unreachable'

  try {
    $response = Invoke-WebRequest -Uri $service.Url -UseBasicParsing -TimeoutSec 3
    $httpStatus = "HTTP $($response.StatusCode)"
  }
  catch {
    $httpStatus = 'unreachable'
  }

  $processLabel = if ($processAlive) { 'up' } else { 'down' }
  $portLabel = if ($portOpen) { 'listen' } else { 'closed' }

  Write-Info ("{0} | pid={1} | process={2} | port={3} | {4}" -f $service.Name, $pidDisplay, $processLabel, $portLabel, $httpStatus)
  Write-Info ("logs -> {0}" -f $runtimeFiles.StdOutLog)
}
