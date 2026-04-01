# Runtime Config

This folder contains deployment-mode configuration only. Change these files to move between environments without changing application code.

## Files included

- `local-dev-host.env`: localhost-based runtime values used by `scripts/windows/local-dev/run-backend.ps1` for detached host processes
- `local-static.env`: safe local preview defaults for static frontend mode
- `local-static.env.example`: reference template for local static preview
- `local-runtime.env`: Docker-oriented runtime values used by `scripts/windows/local-dev/bootstrap-db.ps1`, `deploy/local-runtime/docker-compose.yml`, and other containerized local runtime flows
- `local-runtime.env.example`: local runtime reference template
- `vm-runtime.env`: VM deployment config for images pulled from an external registry
- `vm-runtime.env.example`: sample VM deployment config
- `kubernetes.common.env.example`: shared runtime values for Kubernetes config maps
- `kubernetes.secrets.env.example`: sample secret-shaped values for Kubernetes secret generation

## Config-only switching rule

Use these files to change domains, ports, image tags, storage locations, and managed dependency endpoints. Do not change source code when moving between local, VM, and Kubernetes environments.
