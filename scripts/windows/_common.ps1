Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$script:ScriptRoot = $PSScriptRoot
$script:RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path

function Get-RepoRoot {
  return $script:RepoRoot
}

function Resolve-RepoPath {
  param(
    [Parameter(Mandatory)]
    [string]$RelativePath
  )

  return Join-Path $script:RepoRoot $RelativePath
}

function Get-WindowsScriptsRoot {
  return $script:ScriptRoot
}

function Ensure-Directory {
  param(
    [Parameter(Mandatory)]
    [string]$Path
  )

  if (-not (Test-Path $Path)) {
    New-Item -ItemType Directory -Path $Path | Out-Null
  }
}

function Get-WindowsRuntimeRoot {
  $runtimeRoot = Resolve-RepoPath 'scripts/windows/runtime'
  Ensure-Directory -Path $runtimeRoot
  Ensure-Directory -Path (Join-Path $runtimeRoot 'logs')
  Ensure-Directory -Path (Join-Path $runtimeRoot 'pids')
  return $runtimeRoot
}

function Get-WorkspaceRuntimeSlug {
  param(
    [Parameter(Mandatory)]
    [string]$WorkspacePath
  )

  $slug = ($WorkspacePath -replace '[^a-zA-Z0-9._-]+', '-').Trim('-')
  if (-not $slug) {
    throw "Unable to derive a runtime slug from workspace path: $WorkspacePath"
  }

  return $slug.ToLowerInvariant()
}

function Get-WorkspaceRuntimeFiles {
  param(
    [Parameter(Mandatory)]
    [string]$WorkspacePath
  )

  $runtimeRoot = Get-WindowsRuntimeRoot
  $slug = Get-WorkspaceRuntimeSlug -WorkspacePath $WorkspacePath

  return [pscustomobject]@{
    Slug = $slug
    RuntimeRoot = $runtimeRoot
    LogsRoot = Join-Path $runtimeRoot 'logs'
    PidsRoot = Join-Path $runtimeRoot 'pids'
    StdOutLog = Join-Path (Join-Path $runtimeRoot 'logs') ("{0}.out.log" -f $slug)
    StdErrLog = Join-Path (Join-Path $runtimeRoot 'logs') ("{0}.err.log" -f $slug)
    PidFile = Join-Path (Join-Path $runtimeRoot 'pids') ("{0}.pid" -f $slug)
  }
}

function Write-Step {
  param(
    [Parameter(Mandatory)]
    [int]$Number,
    [Parameter(Mandatory)]
    [string]$Message
  )

  Write-Host ""
  Write-Host ("[{0}] {1}" -f $Number, $Message) -ForegroundColor Cyan
}

function Write-Info {
  param(
    [Parameter(Mandatory)]
    [string]$Message
  )

  Write-Host (" - {0}" -f $Message) -ForegroundColor DarkGray
}

function Assert-Command {
  param(
    [Parameter(Mandatory)]
    [string]$CommandName,
    [string]$InstallHint = "Install the required tool and try again."
  )

  if (-not (Get-Command $CommandName -ErrorAction SilentlyContinue)) {
    throw "Required command '$CommandName' was not found. $InstallHint"
  }
}

function Get-PowerShellExecutable {
  foreach ($candidate in @('powershell.exe', 'pwsh.exe')) {
    $command = Get-Command $candidate -ErrorAction SilentlyContinue
    if ($command) {
      return $command.Source
    }
  }

  throw 'Could not find powershell.exe or pwsh.exe on PATH.'
}

function Get-DotEnvMap {
  param(
    [Parameter(Mandatory)]
    [string]$RelativePath
  )

  $envMap = @{}
  $envPath = Resolve-RepoPath $RelativePath

  if (-not (Test-Path $envPath)) {
    return $envMap
  }

  foreach ($line in Get-Content -LiteralPath $envPath) {
    $trimmed = $line.Trim()

    if (-not $trimmed -or $trimmed.StartsWith('#')) {
      continue
    }

    $parts = $trimmed -split '=', 2
    if ($parts.Count -eq 2) {
      $envMap[$parts[0].Trim()] = $parts[1].Trim()
    }
  }

  return $envMap
}

function Wait-ForPostgres {
  param(
    [string]$ComposeFileRelative = 'deploy/local-runtime/docker-compose.yml',
    [string]$EnvFileRelative = 'config/runtime/local-runtime.env',
    [int]$Attempts = 20,
    [int]$DelaySeconds = 3
  )

  $composeFile = Resolve-RepoPath $ComposeFileRelative
  $envFile = Resolve-RepoPath $EnvFileRelative

  for ($attempt = 1; $attempt -le $Attempts; $attempt += 1) {
    & docker compose --env-file $envFile -f $composeFile exec -T postgres pg_isready -U postgres -d ocp *> $null
    if ($LASTEXITCODE -eq 0) {
      return
    }

    Start-Sleep -Seconds $DelaySeconds
  }

  throw 'Postgres did not become ready in time. Check docker compose logs for the postgres service.'
}

function Start-WorkspaceWindow {
  param(
    [Parameter(Mandatory)]
    [string]$WorkspacePath,
    [Parameter(Mandatory)]
    [string]$WindowTitle,
    [string]$ScriptName = 'dev',
    [int]$Port = 0,
    [string]$EnvFileRelative = 'config/runtime/local-runtime.env'
  )

  $shell = Get-PowerShellExecutable
  $launchScript = Join-Path $script:ScriptRoot '_launch-workspace.ps1'
  $safeWindowTitle = ($WindowTitle -replace '[^a-zA-Z0-9._-]+', '-').Trim('-')
  if (-not $safeWindowTitle) {
    $safeWindowTitle = Get-WorkspaceRuntimeSlug -WorkspacePath $WorkspacePath
  }

  $runtimeFiles = Get-WorkspaceRuntimeFiles -WorkspacePath $WorkspacePath

  foreach ($artifact in @($runtimeFiles.StdOutLog, $runtimeFiles.StdErrLog)) {
    if (Test-Path $artifact) {
      Remove-Item -LiteralPath $artifact -Force
    }
  }

  if (Test-Path $runtimeFiles.PidFile) {
    $existingPid = Get-Content -LiteralPath $runtimeFiles.PidFile -ErrorAction SilentlyContinue
    if ($existingPid) {
      $existingProcess = Get-Process -Id ([int]$existingPid) -ErrorAction SilentlyContinue
      if ($existingProcess) {
        Stop-Process -Id $existingProcess.Id -Force -ErrorAction SilentlyContinue
      }
    }
    Remove-Item -LiteralPath $runtimeFiles.PidFile -Force -ErrorAction SilentlyContinue
  }

  $arguments = @('-NoProfile', '-File', $launchScript, '-WorkspacePath', $WorkspacePath, '-WindowTitle', $safeWindowTitle, '-ScriptName', $ScriptName)

  if ($Port -gt 0) {
    $arguments += @('-Port', "$Port")
  }

  if ($EnvFileRelative) {
    $arguments += @('-EnvFile', $EnvFileRelative)
  }

  $process = Start-Process -FilePath $shell -ArgumentList $arguments -WorkingDirectory $script:RepoRoot -RedirectStandardOutput $runtimeFiles.StdOutLog -RedirectStandardError $runtimeFiles.StdErrLog -PassThru
  Set-Content -LiteralPath $runtimeFiles.PidFile -Value $process.Id -Encoding UTF8

  Start-Sleep -Milliseconds 800

  if ($process.HasExited) {
    $stderr = if (Test-Path $runtimeFiles.StdErrLog) { (Get-Content -LiteralPath $runtimeFiles.StdErrLog -ErrorAction SilentlyContinue | Select-Object -First 5) -join [Environment]::NewLine } else { '' }
    throw "Workspace process exited immediately for $WorkspacePath. See $($runtimeFiles.StdErrLog). $stderr"
  }
}

function Get-WorkspaceManifests {
  $paths = @(
    Resolve-RepoPath 'frontend',
    Resolve-RepoPath 'mobile',
    Resolve-RepoPath 'backend',
    Resolve-RepoPath 'platform-libraries'
  ) | Where-Object { Test-Path $_ }

  return Get-ChildItem -Path $paths -Recurse -Filter package.json | Sort-Object FullName
}

function Get-WorkspaceScriptTargets {
  param(
    [Parameter(Mandatory)]
    [string]$ScriptName
  )

  $targets = @()

  foreach ($manifest in Get-WorkspaceManifests) {
    $packageJson = Get-Content -LiteralPath $manifest.FullName -Raw | ConvertFrom-Json
    $scriptNames = @()

    if ($packageJson.scripts) {
      $scriptNames = $packageJson.scripts.PSObject.Properties.Name
    }

    if ($scriptNames -contains $ScriptName) {
      $workspaceDirectory = Split-Path -Parent $manifest.FullName
      $workspacePath = $workspaceDirectory.Substring($script:RepoRoot.Length + 1).Replace('\\', '/')

      $targets += [pscustomobject]@{
        Name = $packageJson.name
        WorkspacePath = $workspacePath
        ManifestPath = $manifest.FullName
      }
    }
  }

  return $targets
}

function Invoke-WorkspaceScript {
  param(
    [Parameter(Mandatory)]
    [string]$WorkspacePath,
    [Parameter(Mandatory)]
    [string]$ScriptName
  )

  Push-Location $script:RepoRoot
  try {
    & npm --workspace $WorkspacePath run $ScriptName
    if ($LASTEXITCODE -ne 0) {
      throw "Workspace script failed for $WorkspacePath :: $ScriptName"
    }
  }
  finally {
    Pop-Location
  }
}
