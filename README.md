# Online Coaching Platform

White-label SaaS LMS starter aligned to the requested production architecture and organized for loose coupling across learner web, admin web, mobile, edge APIs, experience APIs, domain services, database, config, infra, deploy, scripts, and shared platform libraries.

## Separation strategy

- `frontend/` contains browser UIs only.
- `mobile/` contains mobile-app-specific planning and future app code.
- `backend/edge/` contains public API entry routing only.
- `backend/experience-apis/` contains channel-specific BFF layers for learner, platform admin, institute admin, and mobile.
- `backend/domain-services/` contains tenant-aware business logic.
- `database/` contains schema and bootstrap artifacts only.
- `config/` contains shared environment and compiler config only.
- `infra/` contains reusable runtime infrastructure assets only.
- `deploy/` contains deployment entrypoints such as local static, local runtime, VM runtime, and Kubernetes.
- `scripts/` contains local developer tooling and Windows orchestration helpers.
- `platform-libraries/` contains shared platform code, not product-specific runtime ownership.

## Workspace layout

```text
frontend/
  learner-web/
  platform-admin-web/
  institute-admin-web/
mobile/
  learner-app/
backend/
  edge/
    api-gateway/
  experience-apis/
    learner-bff/
    platform-admin-bff/
    institute-admin-bff/
    mobile-bff/
  domain-services/
    identity-service/
    account-service/
    tenant-management-service/
    course-catalog-service/
    learning-content-service/
    live-class-service/
    enrollment-service/
    billing-service/
    notification-service/
    tenant-access-service/
    reporting-analytics-service/
    search-indexing-service/
platform-libraries/
  node-http-runtime/
  platform-contracts/
  tenant-runtime/
database/
  postgres/
    bootstrap.sql
config/
  env/
    .env.example
  runtime/
    local-dev-host.env
    local-static.env
    local-runtime.env
    vm-runtime.env
  typescript/
    tsconfig.base.json
infra/
  ingress/
    nginx/
      vm-runtime.conf.template
deploy/
  docker/
  local-static/
    docker-compose.yml
  local-runtime/
    docker-compose.yml
  vm-runtime/
    docker-compose.yml
  kubernetes/
    base/
    overlays/
scripts/
  windows/
    _common.ps1
    _launch-workspace.ps1
    README.md
    local-dev/
      bootstrap-db.ps1
      bootstrap-db-schemas.ps1
      run-backend.ps1
      run-frontend.ps1
      start-local-platform.ps1
      status-local-platform.ps1
      stop-local-platform.ps1
    runtime/
      logs/
      pids/
    workspace/
      build-all.ps1
      run-tests.ps1
docs/
  architecture.md
  tenant-schema-strategy.md
  product-improvements.md
STARTUP.md
```

## Windows orchestration scripts

These PowerShell entrypoints now run the local platform in detached mode and write runtime files under `scripts/windows/runtime/`:

- `scripts/windows/local-dev/bootstrap-db.ps1`: starts PostgreSQL, Redis, Kafka, and OpenSearch from `deploy/local-runtime/docker-compose.yml`
- `scripts/windows/local-dev/bootstrap-db-schemas.ps1`: reapplies `database/postgres/bootstrap.sql` into the running local Postgres container
- `scripts/windows/local-dev/run-backend.ps1`: starts backend services in dependency order using either `Core` or `Full` profile
- `scripts/windows/local-dev/run-frontend.ps1`: starts learner, platform-admin, and institute-admin web apps
- `scripts/windows/local-dev/start-local-platform.ps1`: runs infra, backend, and frontend startup in sequence
- `scripts/windows/local-dev/status-local-platform.ps1`: shows pid, port, and HTTP status for the main local services
- `scripts/windows/local-dev/stop-local-platform.ps1`: stops detached local processes
- `scripts/windows/workspace/build-all.ps1`: runs every workspace `build` script that currently exists
- `scripts/windows/workspace/run-tests.ps1`: runs every workspace `test` script that currently exists

Use [STARTUP.md](C:/Codes/Codex/online-coaching-platform/STARTUP.md) for the exact step order, parameters, and runtime URLs. Detached Windows host processes now load [local-dev-host.env](C:/Codes/Codex/online-coaching-platform/config/runtime/local-dev-host.env), which points inter-service calls to `localhost` instead of Docker-only service aliases.

## Recommended local sequence

1. `npm install`
2. `./scripts/windows/local-dev/bootstrap-db.ps1`
3. `./scripts/windows/local-dev/run-backend.ps1 -Profile Core`
4. `./scripts/windows/local-dev/run-frontend.ps1`
5. `./scripts/windows/local-dev/status-local-platform.ps1`
6. or simply `./scripts/windows/local-dev/start-local-platform.ps1`

## Deployment modes

- local static preview: `deploy/local-static`
- full local Docker runtime: `deploy/local-runtime`
- VM runtime with external registry and load balancer: `deploy/vm-runtime`
- Kubernetes with overlays: `deploy/kubernetes`

## White-label Flutter learner app

The legacy Flutter learner client now lives in [mobile-app-flutter](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter) and has been wired to the current [mobile-bff](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff). Tenant workspace data and learner-mobile branding now flow through Postgres via [tenant-management-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service), while [config/mobile/learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json) remains the default fallback layer for menus and uncustomized tenants. Course catalog, runtime goal options, learning content, live classes, and learner notices are now also served from tenant-schema Postgres tables through [course-catalog-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service), [learning-content-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/learning-content-service), [live-class-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/live-class-service), and [notification-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/notification-service). The institute-admin channel now uses [institute-admin-bff](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/institute-admin-bff) plus [frontend/institute-admin-web](C:/Codes/Codex/online-coaching-platform/frontend/institute-admin-web) for tenant-owned course CRUD, while super admin controls per-tenant course visibility, goal catalogs, type limits, and quotas through Postgres-backed subscription governance. See [docs/mobile-branding-postgres-flow.md](C:/Codes/Codex/online-coaching-platform/docs/mobile-branding-postgres-flow.md) for the mobile branding path and [docs/tenant-course-subscription-governance.md](C:/Codes/Codex/online-coaching-platform/docs/tenant-course-subscription-governance.md) for the new subscription-control flow. The learner app's quick access, drawer, bottom-navigation actions, and goal selector now open backend-fed module screens through `mobile-bff`, with data aggregated from course catalog, live class, learning content, tenant branding, and notification services. See [mobile-app-flutter/README.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/README.md) for run instructions and dart-define options, [android-local-networking.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/android-local-networking.md) for emulator vs device networking, and [release-size-optimization.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/release-size-optimization.md) for release-size measurement.

For the current runtime seed sources and the recommended migration path from seed/config to Postgres-backed production ownership, see [docs/seed-to-db-migration-plan.md](C:/Codes/Codex/online-coaching-platform/docs/seed-to-db-migration-plan.md). Tenant roster, tenant branding, course catalog, learning content, live classes, and learner announcements are now DB-backed at runtime, and the current phase status is tracked in [docs/runtime-seed-migration-status.md](C:/Codes/Codex/online-coaching-platform/docs/runtime-seed-migration-status.md).

For a repo-wide summary of the technologies, libraries, infrastructure, and runtime services currently used in this project, see [docs/technology-stack-readme.md](C:/Codes/Codex/online-coaching-platform/docs/technology-stack-readme.md).




