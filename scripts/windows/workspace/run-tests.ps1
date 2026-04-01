[CmdletBinding()]
param()

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Assert-Command -CommandName 'npm' -InstallHint 'Install Node.js 20+ and npm before running workspace tests.'

$targets = Get-WorkspaceScriptTargets -ScriptName 'test'

if (-not $targets -or $targets.Count -eq 0) {
  Write-Step 1 'No workspace test scripts are configured yet'
  Write-Info 'Add test scripts to the workspaces and this runner will pick them up automatically.'
  exit 0
}

$step = 1
Write-Step $step 'Running workspace tests'
$step += 1

foreach ($target in $targets) {
  Write-Step $step ("Testing {0}" -f $target.Name)
  Write-Info $target.WorkspacePath
  Invoke-WorkspaceScript -WorkspacePath $target.WorkspacePath -ScriptName 'test'
  $step += 1
}

Write-Step $step 'Test sequence complete'
