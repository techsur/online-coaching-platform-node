# Runtime Seed Migration Status

This document shows what has already been migrated away from runtime seed ownership and what still remains as config, demo bootstrap, or temporary mock shell data.

## Completed Now

### Tenant roster and tenant branding runtime ownership

Completed on:
- April 1, 2026

Production runtime source of truth:
- `platform.tenants`
- `platform.tenant_branding`

Relevant code:
- [tenant repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service/src/repositories/tenant-repository.ts)
- [tenant mobile branding repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service/src/repositories/tenant-mobile-branding-repository.ts)
- [Postgres adapter](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service/src/app/postgres.ts)

What changed in this phase:
- removed the legacy runtime JSON roster file:
  - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\tenant-management-service\data\tenants.json`
- tenant-management runtime is now explicitly Postgres-only for tenant roster and branding ownership

### Course catalog, learning materials, live classes, and learner announcements

Completed on:
- April 1, 2026

Production runtime source of truth:
- `tenant_<slug>.courses`
- `tenant_<slug>.materials`
- `tenant_<slug>.live_classes`
- `tenant_<slug>.announcements`

Relevant code:
- [course repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service/src/repositories/course-repository.ts)
- [material repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/learning-content-service/src/repositories/material-repository.ts)
- [live class repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/live-class-service/src/repositories/live-class-repository.ts)
- [announcement repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/notification-service/src/repositories/announcement-repository.ts)
- [mobile home builder](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff/src/domain/mobile-home.ts)
- [mobile module feed builder](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff/src/domain/module-feed.ts)
- [bootstrap schema and seed rows](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)

What changed in this phase:
- removed inline course seed ownership from:
  - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\course-catalog-service\src\repositories\course-repository.ts`
- removed inline material seed ownership from:
  - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\learning-content-service\src\repositories\material-repository.ts`
- removed inline live-class seed ownership from:
  - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\live-class-service\src\repositories\live-class-repository.ts`
- moved learner notices and notifications out of runtime mobile config ownership and into:
  - `tenant_<slug>.announcements`
- kept local/demo bootstrap rows in [bootstrap.sql](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql) so new local databases still provision usable data through Postgres, not through in-memory arrays

## Remaining Seed Sources

These still exist, but they are no longer the primary production owner of operational learner content.

### 1. Mobile white-label shell config

Current files:
- [root mobile config](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json)
- [bundled mobile asset copy](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/assets/config/learner-mobile-white-label.json)

Current role:
- branding defaults
- menu and navigation structure
- quick-access layout
- banner definitions
- default labels
- fallback demo learner profile
- offline fallback goal list only when backend is unavailable

Still remaining to improve:
- generate the bundled Flutter asset from the root config instead of maintaining two editable copies
- move demo learner profile ownership to future auth/profile flows

### 2. Learner home shell data

Current file:
- [learner home builder](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/learner-bff/src/domain/learner-home.ts)

Current role:
- seeded hero copy
- seeded featured module order
- seeded upcoming live-class summary copy

Recommended next phase:
- move hero and featured module preferences to config or DB-backed CMS ownership
- derive upcoming live classes from [live-class-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/live-class-service)

### 3. Demo bootstrap rows

Current file:
- [bootstrap.sql](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)

Current role:
- local and demo bootstrap for:
  - `platform.tenants`
  - `platform.tenant_branding`
  - `tenant_<slug>.courses`
  - `tenant_<slug>.materials`
  - `tenant_<slug>.live_classes`
  - `tenant_<slug>.announcements`

Recommended next phase:
- keep these for local/dev
- split them from production-only schema bootstrap if you want a stricter production release pipeline

## Recommended Next Execution Order

1. Replace seeded home-shell data in [learner-home.ts](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/learner-bff/src/domain/learner-home.ts).
2. Generate the bundled mobile config asset from [config/mobile/learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json).
3. Move fallback demo learner profile ownership into the future auth/profile flow.
4. Split demo bootstrap rows from production deployment bootstrap if required.
