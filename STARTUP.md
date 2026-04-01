# Startup Guide

This repository supports both detached Windows startup scripts and config-driven Docker or Kubernetes deployment modes. You should be able to switch environments by editing config, not application code.

## 1. Windows detached local sequence

### Prerequisites

- Node.js 20.11+
- npm
- Docker Desktop with `docker compose`
- PowerShell 5+ or PowerShell 7+

### Script map

| Script | Purpose | Notes |
| --- | --- | --- |
| `scripts/windows/local-dev/bootstrap-db.ps1` | Starts PostgreSQL, Redis, Kafka, and OpenSearch | Uses `deploy/local-runtime/docker-compose.yml` |
| `scripts/windows/local-dev/bootstrap-db-schemas.ps1` | Reapplies `database/postgres/bootstrap.sql` | Useful after SQL changes |
| `scripts/windows/local-dev/run-backend.ps1` | Starts backend services in detached mode | Supports `-Profile Core` or `-Profile Full` |
| `scripts/windows/local-dev/run-frontend.ps1` | Starts learner and admin web frontends in detached mode | Logs go to `scripts/windows/runtime/logs` |
| `scripts/windows/local-dev/start-local-platform.ps1` | Runs infra, backend, and frontend startup in order | Best one-command developer entrypoint |
| `scripts/windows/local-dev/status-local-platform.ps1` | Shows process, port, and URL status | Reads pid files and health endpoints |
| `scripts/windows/local-dev/stop-local-platform.ps1` | Stops detached local processes | Uses pid files under `scripts/windows/runtime/pids` |
| `scripts/windows/workspace/build-all.ps1` | Runs every available workspace `build` script | Today this mostly covers the web frontends |
| `scripts/windows/workspace/run-tests.ps1` | Runs every available workspace `test` script | Prints a clear message if no tests are configured yet |

### Recommended commands

1. Install workspace dependencies once:

```powershell
npm install
```

2. Start local infra and database helpers:

```powershell
.\scripts\windows\local-dev\bootstrap-db.ps1
```

3. Start backend services:

```powershell
.\scripts\windows\local-dev\run-backend.ps1 -Profile Core
```

4. Start frontend services:

```powershell
.\scripts\windows\local-dev\run-frontend.ps1
```

5. Or run the full local sequence in one command:

```powershell
.\scripts\windows\local-dev\start-local-platform.ps1
```

6. Inspect runtime status:

```powershell
.\scripts\windows\local-dev\status-local-platform.ps1
```

7. Stop detached processes when you are done:

```powershell
.\scripts\windows\local-dev\stop-local-platform.ps1
```

### One-command npm aliases

```powershell
npm run bootstrap:db
npm run run:backend
npm run run:frontend
npm run start:local:sequence
npm run status:local
npm run stop:local
npm run build:all
npm run test:all
```

### Runtime files

Detached process runtime files are written under:

- `scripts/windows/runtime/logs`
- `scripts/windows/runtime/pids`

### Local startup sequence diagram

```mermaid
flowchart TD
    A["scripts/windows/local-dev/start-local-platform.ps1"] --> B["scripts/windows/local-dev/bootstrap-db.ps1\nPostgreSQL + Redis + Kafka + OpenSearch"]
    B --> C["scripts/windows/local-dev/bootstrap-db-schemas.ps1\nplatform schema + tenant_* schema helpers"]
    C --> D["scripts/windows/local-dev/run-backend.ps1\nCore or Full backend profile"]
    D --> E["api-gateway :9090"]
    E --> F["Experience APIs :8093 to :8096"]
    F --> G["scripts/windows/local-dev/run-frontend.ps1\nLearner Web :3000\nPlatform Admin :3001\nInstitute Admin :3002"]
```

### Local URLs

Direct frontend ports:

- learner web: `http://localhost:3000`
- platform admin web: `http://localhost:3001`
- mobile branding editor in platform admin saves to Postgres through `/api/clients/:slug/mobile-branding`
- institute admin web: `http://localhost:3002`

Ingress-style local URLs when edge proxy is running:

- learner tenant: `http://demo.lms.localtest.me:8080`
- platform admin: `http://superadmin.lms.localtest.me:8080`
- institute admin: `http://demo.lms.localtest.me:8080/admin`

Primary backend health checks:

- API Gateway: `http://localhost:9090/health`
- Learner BFF: `http://localhost:8093/health`
- Platform Admin BFF: `http://localhost:8095/health`
- Institute Admin BFF: `http://localhost:8096/health`

## 2. Local static mode

Use this when you want fast Docker-based UI preview without the full backend stack.

Config file:

- `config/runtime/local-static.env`

Start command:

```powershell
docker compose --env-file config/runtime/local-static.env -f deploy/local-static/docker-compose.yml up --build
```

## 3. Full local Docker runtime mode

Use this when you want the full Docker-based stack, including edge proxy, frontends, BFFs, and domain services inside containers.

Config file:

- `config/runtime/local-runtime.env`

Start command:

```powershell
docker compose --env-file config/runtime/local-runtime.env -f deploy/local-runtime/docker-compose.yml up --build
```

## 4. VM runtime mode

Use this when you deploy app containers on VMs, pull images from an external registry, and place a load balancer in front of the VM edge proxy.

Config file:

- `config/runtime/vm-runtime.env`

Before startup:

1. Build and push all images to the registry named in `IMAGE_REGISTRY`.
2. Update registry, tag, domain, and external dependency URLs in `config/runtime/vm-runtime.env`.
3. Point the external load balancer to the VM instances running `vm-edge-proxy`.

Start command:

```powershell
docker compose --env-file config/runtime/vm-runtime.env -f deploy/vm-runtime/docker-compose.yml up -d
```

## 5. Kubernetes mode

Use this when you want cluster-managed rollout with config-only environment changes via overlays.

Paths:

- base manifests: `deploy/kubernetes/base`
- development overlay: `deploy/kubernetes/overlays/development`
- production overlay: `deploy/kubernetes/overlays/production`

Development apply:

```powershell
kubectl apply -k deploy/kubernetes/overlays/development
```

Production apply:

1. Edit only these files:
   - `deploy/kubernetes/overlays/production/runtime.env`
   - `deploy/kubernetes/overlays/production/runtime.secrets.env`
   - `deploy/kubernetes/overlays/production/ingress-patch.yaml`
   - `deploy/kubernetes/overlays/production/kustomization.yaml`
2. Apply:

```powershell
kubectl apply -k deploy/kubernetes/overlays/production
```

## 6. Flutter learner mobile app

Use the existing white-label Flutter client in [mobile-app-flutter](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter) with [mobile-bff](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff).

Recommended local sequence:

1. Start backend services:

`powershell
.\scripts\windows\local-dev\start-local-platform.ps1 -SkipInfra
` 

2. Open the Flutter app folder and fetch packages:

`powershell
cd .\mobile-app-flutter
flutter pub get
` 

3. Run against the demo white-label tenant:

`powershell
flutter run --dart-define=MOBILE_TENANT_SLUG=demo --dart-define=MOBILE_SKIP_LOGIN=true
` 

4. Android target behavior:

- emulator uses `http://10.0.2.2:8094`
- web and desktop use `http://localhost:8094`
- physical Android devices should pass `--dart-define=MOBILE_API_BASE_URL=http://<your-lan-ip>:8094`

See [mobile-app-flutter/docs/android-local-networking.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/android-local-networking.md) for the full run matrix.

5. Measure release size instead of debug install size:

```powershell
.\scripts\windows\mobile\analyze-mobile-release-size.ps1
```

Primary mobile backend health and config URLs:
- Mobile BFF health: http://localhost:8094/health`r
- Mobile config: http://localhost:8094/api/v1/config`r
- Mobile home feed: http://localhost:8094/api/v1/mobile/home`r

Tenant mobile defaults still live in [config/mobile/learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json), but runtime branding now comes from Postgres through [tenant-management-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service). See [docs/mobile-branding-postgres-flow.md](C:/Codes/Codex/online-coaching-platform/docs/mobile-branding-postgres-flow.md).



