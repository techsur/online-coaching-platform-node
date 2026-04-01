# Technology Stack README

This document lists the technologies currently used in the `online-coaching-platform` repository and points to the files that declare or configure them.

## Core language and workspace

- `Node.js >= 20.11.0`
  Declared in [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- `TypeScript`
  Declared in [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- `npm workspaces`
  Declared in [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- `tsx`
  Used for running TypeScript services directly, declared in [package.json](C:/Codes/Codex/online-coaching-platform/package.json)

## Frontend web stack

The three web apps use the same browser stack:

- `React 18`
- `React DOM`
- `Vite`
- `@vitejs/plugin-react`
- `TypeScript`

Declared in:

- [frontend/learner-web/package.json](C:/Codes/Codex/online-coaching-platform/frontend/learner-web/package.json)
- [frontend/platform-admin-web/package.json](C:/Codes/Codex/online-coaching-platform/frontend/platform-admin-web/package.json)
- [frontend/institute-admin-web/package.json](C:/Codes/Codex/online-coaching-platform/frontend/institute-admin-web/package.json)

## Mobile stack

The active mobile app is Flutter-based.

- `Flutter`
- `Dart SDK >= 3.9.2`
- `http`
- `shared_preferences`
- `url_launcher`
- `country_code_picker`
- `cupertino_icons`

Declared in:

- [mobile-app-flutter/pubspec.yaml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/pubspec.yaml)

## Backend stack

The backend is a TypeScript microservice setup using lightweight custom HTTP services instead of a large backend framework.

- `Node.js`
- `TypeScript`
- `tsx`
- `REST/JSON APIs`
- `API Gateway pattern`
- `BFF pattern`
- `Domain service architecture`

Examples:

- [backend/edge/api-gateway](C:/Codes/Codex/online-coaching-platform/backend/edge/api-gateway)
- [backend/experience-apis](C:/Codes/Codex/online-coaching-platform/backend/experience-apis)
- [backend/domain-services](C:/Codes/Codex/online-coaching-platform/backend/domain-services)

## Backend database driver

- `pg` PostgreSQL driver

Declared in:

- [backend/domain-services/course-catalog-service/package.json](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service/package.json)

This repo currently uses `pg` directly in backend services instead of an ORM such as Prisma or TypeORM.

## Shared platform libraries

The monorepo has internal shared libraries:

- `@ocp/node-http-runtime`
  Declared in [platform-libraries/node-http-runtime/package.json](C:/Codes/Codex/online-coaching-platform/platform-libraries/node-http-runtime/package.json)
- `@ocp/tenant-runtime`
  Declared in [platform-libraries/tenant-runtime/package.json](C:/Codes/Codex/online-coaching-platform/platform-libraries/tenant-runtime/package.json)
- `@ocp/platform-contracts`
  Declared in [platform-libraries/platform-contracts/package.json](C:/Codes/Codex/online-coaching-platform/platform-libraries/platform-contracts/package.json)

## Database and multi-tenancy

- `PostgreSQL 16`
- `Schema-per-tenant multi-tenancy`
- `JSONB` for policy/config style storage

Configured in:

- [deploy/local-runtime/docker-compose.yml](C:/Codes/Codex/online-coaching-platform/deploy/local-runtime/docker-compose.yml)
- [database/postgres/bootstrap.sql](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)

## Cache, messaging, and search

- `Redis 7`
- `Kafka 4.0.0` via Bitnami image
- `OpenSearch 2.15.0`

Configured in:

- [deploy/local-runtime/docker-compose.yml](C:/Codes/Codex/online-coaching-platform/deploy/local-runtime/docker-compose.yml)

## Infra and deployment

- `Docker`
- `Docker Compose`
- `Nginx`
- `Kubernetes`
- `Kustomize`

Configured in:

- [deploy/local-runtime/docker-compose.yml](C:/Codes/Codex/online-coaching-platform/deploy/local-runtime/docker-compose.yml)
- [infra/ingress/nginx/nginx.conf](C:/Codes/Codex/online-coaching-platform/infra/ingress/nginx/nginx.conf)
- [deploy/kubernetes/base/kustomization.yaml](C:/Codes/Codex/online-coaching-platform/deploy/kubernetes/base/kustomization.yaml)

## Local development and operations

- `PowerShell` for local startup, build, testing, and environment orchestration

Configured in:

- [package.json](C:/Codes/Codex/online-coaching-platform/package.json)
- [scripts/windows](C:/Codes/Codex/online-coaching-platform/scripts/windows)

## Runtime services in the platform

Browser apps:

- `learner-web`
- `platform-admin-web`
- `institute-admin-web`

Edge and experience APIs:

- `api-gateway`
- `learner-bff`
- `platform-admin-bff`
- `institute-admin-bff`
- `mobile-bff`

Domain services:

- `tenant-management-service`
- `course-catalog-service`
- `learning-content-service`
- `live-class-service`
- `notification-service`
- `identity-service`
- `account-service`
- `enrollment-service`
- `billing-service`
- `tenant-access-service`
- `reporting-analytics-service`
- `search-indexing-service`

Service wiring is visible in:

- [deploy/local-runtime/docker-compose.yml](C:/Codes/Codex/online-coaching-platform/deploy/local-runtime/docker-compose.yml)

## Summary

The project is primarily built with:

- `TypeScript`
- `React`
- `Vite`
- `Node.js`
- `Flutter`
- `PostgreSQL`
- `Redis`
- `Kafka`
- `OpenSearch`
- `Docker`
- `Kubernetes`
- `Nginx`
- `PowerShell`

## Notes

- The active mobile client is Flutter, not React Native.
- The backend currently uses direct `pg` queries and custom runtime utilities rather than a heavy backend framework or ORM.
- Tenant/client isolation is implemented through Postgres tenant schemas plus platform-level tables in the `platform` schema.
