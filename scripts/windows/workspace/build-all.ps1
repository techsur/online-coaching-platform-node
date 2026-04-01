[CmdletBinding()]
param()

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Assert-Command -CommandName 'npm' -InstallHint 'Install Node.js 20+ and npm before building the workspaces.'

$targets = Get-WorkspaceScriptTargets -ScriptName 'build'

if (-not $targets -or $targets.Count -eq 0) {
  Write-Step 1 'No workspace build scripts were found'
  Write-Info 'Add build scripts to backend or mobile workspaces if you want them included here later.'
  exit 0
}

$step = 1
Write-Step $step 'Running build scripts for every workspace that exposes one'
$step += 1

foreach ($target in $targets) {
  Write-Step $step ("Building {0}" -f $target.Name)
  Write-Info $target.WorkspacePath
  Invoke-WorkspaceScript -WorkspacePath $target.WorkspacePath -ScriptName 'build'
  $step += 1
}

Write-Step $step 'Build sequence complete'
Write-Info 'Backend services currently run through tsx dev and start scripts rather than emitted artifacts.'
