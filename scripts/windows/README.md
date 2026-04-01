# Windows Scripts

This folder keeps Windows-oriented developer tooling grouped by purpose.

## Folder layout

- `scripts/windows/_common.ps1`: shared helper functions for repo root resolution, dotenv loading, detached process startup, runtime file management, and workspace discovery
- `scripts/windows/_launch-workspace.ps1`: worker entrypoint used to launch one workspace process with the right environment and port
- `scripts/windows/local-dev/`: sequential local startup scripts for infrastructure, backend, frontend, status, and stop flows
- `scripts/windows/workspace/`: workspace-wide build and test runners
- `scripts/windows/runtime/`: generated pid files and stdout/stderr logs for detached local processes

`scripts/windows/local-dev/run-backend.ps1` now loads [local-dev-host.env](C:/Codes/Codex/online-coaching-platform/config/runtime/local-dev-host.env) so host-launched services resolve one another through `localhost` instead of container-only service aliases.

## Recommended entrypoints

- `scripts/windows/local-dev/start-local-platform.ps1`
- `scripts/windows/local-dev/bootstrap-db.ps1`
- `scripts/windows/local-dev/run-backend.ps1`
- `scripts/windows/local-dev/run-frontend.ps1`
- `scripts/windows/local-dev/status-local-platform.ps1`
- `scripts/windows/local-dev/stop-local-platform.ps1`
- `scripts/windows/workspace/build-all.ps1`
- `scripts/windows/workspace/run-tests.ps1`

Use [STARTUP.md](C:/Codes/Codex/online-coaching-platform/STARTUP.md) for the full startup sequence.
