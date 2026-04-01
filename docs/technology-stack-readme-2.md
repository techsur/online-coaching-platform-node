Here’s the current project stack, based on the repo manifests and runtime files.

**Core**
- `Node.js` `>=20.11.0`: [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- `TypeScript`: [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- `npm workspaces` monorepo: [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- `tsx` for running TypeScript services directly: [package.json](C:/Codes/Codex/online-coaching-platform/package.json)

**Web Frontend**
- `React 18`: [frontend/learner-web/package.json](C:/Codes/Codex/online-coaching-platform/frontend/learner-web/package.json), [frontend/platform-admin-web/package.json](C:/Codes/Codex/online-coaching-platform/frontend/platform-admin-web/package.json), [frontend/institute-admin-web/package.json](C:/Codes/Codex/online-coaching-platform/frontend/institute-admin-web/package.json)
- `React DOM`: same files above
- `Vite`: same files above
- `@vitejs/plugin-react`: same files above

**Backend**
- `Node.js + TypeScript` microservices/BFFs: [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- `Custom HTTP runtime` instead of Express/Nest: [platform-libraries/node-http-runtime/package.json](C:/Codes/Codex/online-coaching-platform/platform-libraries/node-http-runtime/package.json)
- `pg` PostgreSQL driver: [backend/domain-services/course-catalog-service/package.json](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service/package.json)
- `REST/JSON APIs`, `API Gateway`, `BFF pattern`, `domain services`: visible across [deploy/local-runtime/docker-compose.yml](C:/Codes/Codex/online-coaching-platform/deploy/local-runtime/docker-compose.yml) and [infra/ingress/nginx/nginx.conf](C:/Codes/Codex/online-coaching-platform/infra/ingress/nginx/nginx.conf)

**Shared Platform Libraries**
- `@ocp/node-http-runtime`: [platform-libraries/node-http-runtime/package.json](C:/Codes/Codex/online-coaching-platform/platform-libraries/node-http-runtime/package.json)
- `@ocp/tenant-runtime`: [platform-libraries/tenant-runtime/package.json](C:/Codes/Codex/online-coaching-platform/platform-libraries/tenant-runtime/package.json)
- `@ocp/platform-contracts`: [platform-libraries/platform-contracts/package.json](C:/Codes/Codex/online-coaching-platform/platform-libraries/platform-contracts/package.json)

**Mobile**
- `Flutter`: [mobile-app-flutter/pubspec.yaml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/pubspec.yaml)
- `Dart SDK >=3.9.2`: [mobile-app-flutter/pubspec.yaml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/pubspec.yaml)
- Flutter libraries:
  - `http`
  - `shared_preferences`
  - `url_launcher`
  - `country_code_picker`
  - `cupertino_icons`
  from [mobile-app-flutter/pubspec.yaml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/pubspec.yaml)

**Database / Data Layer**
- `PostgreSQL 16`: [deploy/local-runtime/docker-compose.yml](C:/Codes/Codex/online-coaching-platform/deploy/local-runtime/docker-compose.yml)
- `Postgres schemas per tenant` multi-tenancy: [database/postgres/bootstrap.sql](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)
- `JSONB` config/policy storage in Postgres: same file above

**Cache / Messaging / Search**
- `Redis 7`: [deploy/local-runtime/docker-compose.yml](C:/Codes/Codex/online-coaching-platform/deploy/local-runtime/docker-compose.yml)
- `Kafka 4.0.0` via Bitnami image: same file
- `OpenSearch 2.15.0`: same file

**Infra / Deployment**
- `Docker`
- `Docker Compose`
- `Nginx` reverse proxy / ingress
- `Kubernetes`
- `Kustomize`
from:
- [deploy/local-runtime/docker-compose.yml](C:/Codes/Codex/online-coaching-platform/deploy/local-runtime/docker-compose.yml)
- [deploy/kubernetes/base/kustomization.yaml](C:/Codes/Codex/online-coaching-platform/deploy/kubernetes/base/kustomization.yaml)
- [infra/ingress/nginx/nginx.conf](C:/Codes/Codex/online-coaching-platform/infra/ingress/nginx/nginx.conf)

**Local Tooling / Ops**
- `PowerShell` startup/build/test scripts: [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- Windows local orchestration scripts under [scripts/windows](C:/Codes/Codex/online-coaching-platform/scripts/windows)

Short version: the project is mainly `TypeScript + React + Node.js + Flutter + PostgreSQL + Redis + Kafka + OpenSearch + Docker + Kubernetes + Nginx`.

One important note: the active mobile app is the Flutter app in [mobile-app-flutter](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter), not a React Native app.