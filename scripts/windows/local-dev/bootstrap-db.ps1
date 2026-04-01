[CmdletBinding()]
param(
  [switch]$SkipSchemaRefresh
)

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Assert-Command -CommandName 'docker' -InstallHint 'Install Docker Desktop and make sure docker compose is available.'

$composeFile = Resolve-RepoPath 'deploy/local-runtime/docker-compose.yml'
$envFile = Resolve-RepoPath 'config/runtime/local-runtime.env'

Write-Step 1 'Starting local infrastructure containers'
Write-Info 'Services: postgres, redis, kafka, opensearch'
& docker compose --env-file $envFile -f $composeFile up -d postgres redis kafka opensearch
if ($LASTEXITCODE -ne 0) {
  throw 'docker compose failed while starting local infrastructure.'
}

Write-Step 2 'Waiting for PostgreSQL readiness'
Wait-ForPostgres
Write-Info 'PostgreSQL is ready on localhost:5432'

if (-not $SkipSchemaRefresh) {
  Write-Step 3 'Refreshing platform and tenant schemas'
  & (Resolve-RepoPath 'scripts/windows/local-dev/bootstrap-db-schemas.ps1')
  if ($LASTEXITCODE -ne 0) {
    throw 'Schema refresh failed.'
  }
}

Write-Step 4 'Infrastructure is ready'
Write-Info 'PostgreSQL: localhost:5432'
Write-Info 'Redis: localhost:6379'
Write-Info 'Kafka: localhost:9092'
Write-Info 'OpenSearch: http://localhost:9200'
