[CmdletBinding()]
param()

. (Join-Path $PSScriptRoot '..\_common.ps1')

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Assert-Command -CommandName 'docker' -InstallHint 'Install Docker Desktop and make sure docker compose is available.'

$composeFile = Resolve-RepoPath 'deploy/local-runtime/docker-compose.yml'
$envFile = Resolve-RepoPath 'config/runtime/local-runtime.env'

Write-Step 1 'Ensuring PostgreSQL is available for schema refresh'
Wait-ForPostgres

Write-Step 2 'Applying database/postgres/bootstrap.sql inside the postgres container'
& docker compose --env-file $envFile -f $composeFile exec -T postgres psql -U postgres -d ocp -f /docker-entrypoint-initdb.d/001-bootstrap.sql
if ($LASTEXITCODE -ne 0) {
  throw 'psql failed while applying bootstrap.sql.'
}

Write-Step 3 'Schema refresh complete'
Write-Info 'Platform schema and tenant provisioning helpers are up to date.'
