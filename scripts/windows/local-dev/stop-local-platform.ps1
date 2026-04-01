[CmdletBinding()]
param()

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$targets = @(
  'frontend/learner-web',
  'frontend/platform-admin-web',
  'frontend/institute-admin-web',
  'backend/edge/api-gateway',
  'backend/experience-apis/learner-bff',
  'backend/experience-apis/mobile-bff',
  'backend/experience-apis/platform-admin-bff',
  'backend/experience-apis/institute-admin-bff',
  'backend/domain-services/identity-service',
  'backend/domain-services/account-service',
  'backend/domain-services/tenant-management-service',
  'backend/domain-services/course-catalog-service',
  'backend/domain-services/learning-content-service',
  'backend/domain-services/live-class-service',
  'backend/domain-services/enrollment-service',
  'backend/domain-services/billing-service',
  'backend/domain-services/notification-service',
  'backend/domain-services/tenant-access-service',
  'backend/domain-services/reporting-analytics-service',
  'backend/domain-services/search-indexing-service'
)

Write-Step 1 'Stopping local platform processes'
foreach ($workspacePath in $targets) {
  $runtimeFiles = Get-WorkspaceRuntimeFiles -WorkspacePath $workspacePath
  if (Test-Path $runtimeFiles.PidFile) {
    $processIdValue = Get-Content -LiteralPath $runtimeFiles.PidFile -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($processIdValue) {
      $process = Get-Process -Id ([int]$processIdValue) -ErrorAction SilentlyContinue
      if ($process) {
        Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
        Write-Info ("stopped {0} ({1})" -f $workspacePath, $processIdValue)
      }
    }
    Remove-Item -LiteralPath $runtimeFiles.PidFile -Force -ErrorAction SilentlyContinue
  }
}

Write-Step 2 'Stopping any lingering workspace Node watchers'
$repoNodeProcesses = Get-CimInstance Win32_Process | Where-Object {
  $_.Name -eq 'node.exe' -and $_.CommandLine -like "*$script:RepoRoot*"
}

foreach ($process in $repoNodeProcesses) {
  Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
}

Write-Info ('Cleared {0} lingering Node process(es) for this workspace.' -f @($repoNodeProcesses).Count)
