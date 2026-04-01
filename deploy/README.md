# Deploy Modes

Deployment entrypoints are separated by mode:

- `deploy/local-static/`: frontend-only static preview mode
- `deploy/local-runtime/`: full local Docker runtime with bundled data services and containerized apps
- `deploy/vm-runtime/`: VM deployment using images from an external registry and a reverse proxy behind a load balancer
- `deploy/kubernetes/`: Kubernetes base manifests and overlays
- `deploy/docker/`: reusable Dockerfiles shared by the modes

## How this connects to the Windows scripts

- [bootstrap-db.ps1](C:/Codes/Codex/online-coaching-platform/scripts/windows/local-dev/bootstrap-db.ps1) uses `deploy/local-runtime/docker-compose.yml` to bring up local Postgres, Redis, Kafka, and OpenSearch.
- [start-local-platform.ps1](C:/Codes/Codex/online-coaching-platform/scripts/windows/local-dev/start-local-platform.ps1) is the fastest way to start a step-by-step Windows development environment.
- Docker-only modes remain available when you want the whole stack containerized instead of split between local PowerShell windows and Docker infra.

Use [STARTUP.md](C:/Codes/Codex/online-coaching-platform/STARTUP.md) for the recommended startup flow.
