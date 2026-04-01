# Seed To DB Migration Plan

This document maps the current seed sources to their long-term production destinations.

The goal is simple:
- keep only stable platform defaults in config
- move operational business data into Postgres
- remove inline repository arrays and JSON fallback stores from runtime ownership

## Classification

### Keep As Config

Folder:
`C:\Codes\Codex\online-coaching-platform\config\mobile`

File:
`C:\Codes\Codex\online-coaching-platform\config\mobile\learner-mobile-white-label.json`

Status:
- Keep as the source of truth for white-label default shell config

What belongs here:
- branding defaults
- logo defaults
- color defaults
- drawer structure
- bottom navigation structure
- quick access definitions
- banner layout defaults
- shell-level labels

What should not stay here long-term:
- learner notices as operational content
- live class records
- notes or downloadable materials
- course catalog records

### Keep As Platform Bootstrap

Folder:
`C:\Codes\Codex\online-coaching-platform\database\postgres`

File:
`C:\Codes\Codex\online-coaching-platform\database\postgres\bootstrap.sql`

Keep these seed sections:
- `platform.service_modules`

Treat these as local-dev/demo bootstrap only:
- `platform.tenants`
- `platform.tenant_branding`

Long-term production direction:
- real tenants should be created from super admin flows
- bootstrap should only provision schema and essential reference tables

### Moved To DB

Folder:
`C:\Codes\Codex\online-coaching-platform\backend\domain-services\course-catalog-service\src\repositories`

File:
`C:\Codes\Codex\online-coaching-platform\backend\domain-services\course-catalog-service\src\repositories\course-repository.ts`

Current state:
- runtime migrated to Postgres-backed reads and writes on April 1, 2026
- demo rows now seed through [bootstrap.sql](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)

Target source of truth:
- tenant schema table `tenant_<slug>.courses`
- learner enrollment and purchase state should come from enrollment/billing tables, not the course row itself

Folder:
`C:\Codes\Codex\online-coaching-platform\backend\domain-services\learning-content-service\src\repositories`

File:
`C:\Codes\Codex\online-coaching-platform\backend\domain-services\learning-content-service\src\repositories\material-repository.ts`

Current state:
- runtime migrated to Postgres-backed reads and writes on April 1, 2026
- demo rows now seed through [bootstrap.sql](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)

Target source of truth:
- tenant schema table `tenant_<slug>.materials`
- object storage plus DB metadata

Folder:
`C:\Codes\Codex\online-coaching-platform\backend\domain-services\live-class-service\src\repositories`

File:
`C:\Codes\Codex\online-coaching-platform\backend\domain-services\live-class-service\src\repositories\live-class-repository.ts`

Current state:
- runtime migrated to Postgres-backed reads and writes on April 1, 2026
- demo rows now seed through [bootstrap.sql](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)

Target source of truth:
- tenant schema table `tenant_<slug>.live_classes`

### Retired From Runtime Ownership

Folder:
`C:\Codes\Codex\online-coaching-platform\backend\domain-services\tenant-management-service\data`

File:
`C:\Codes\Codex\online-coaching-platform\backend\domain-services\tenant-management-service\data\tenants.json`

Status:
- retired from runtime ownership on April 1, 2026

Reason:
- `tenant-repository.ts` is already Postgres-only at runtime
- tenant roster and branding now come from `platform.tenants` and `platform.tenant_branding`
- keeping the JSON file around would incorrectly suggest a supported fallback path

Folder:
`C:\Codes\Codex\online-coaching-platform\mobile-app-flutter\assets\config`

File:
`C:\Codes\Codex\online-coaching-platform\mobile-app-flutter\assets\config\learner-mobile-white-label.json`

Current role:
- bundled offline mobile shell asset

Future role:
- keep as generated bundled fallback
- do not treat it as the authoring source
- root config remains the editable source

## Target Ownership Map

| Current source | Current file | Production owner | Target DB/config |
| --- | --- | --- | --- |
| White-label defaults | `config/mobile/learner-mobile-white-label.json` | Config | White-label defaults only |
| Tenant roster JSON | `backend/domain-services/tenant-management-service/data/tenants.json` | Tenant management service | Retired from runtime on 2026-04-01. Source of truth is now `platform.tenants`. |
| Tenant branding seed rows | `database/postgres/bootstrap.sql` | Tenant management service | `platform.tenant_branding` |
| Course catalog runtime | `backend/domain-services/course-catalog-service/src/repositories/course-repository.ts` | Course catalog service | `tenant_<slug>.courses` plus enrollment tables |
| Learning material runtime | `backend/domain-services/learning-content-service/src/repositories/material-repository.ts` | Learning content service | `tenant_<slug>.materials` |
| Live class runtime | `backend/domain-services/live-class-service/src/repositories/live-class-repository.ts` | Live class service | `tenant_<slug>.live_classes` |
| Learner notices and notifications runtime | `backend/domain-services/notification-service/src/repositories/announcement-repository.ts` | Notification and content services | `tenant_<slug>.announcements` and notification tables/events |
| Flutter bundled config copy | `mobile-app-flutter/assets/config/learner-mobile-white-label.json` | Mobile app packaging | Generated fallback asset only |
| Learner home mock payload | `backend/experience-apis/learner-bff/src/domain/learner-home.ts` | Learner BFF composition | Config or DB-backed home composition |

## Schema Gaps To Close Before Migration

### Courses

Current tenant schema table:
- `tenant_<slug>.courses`

Current bootstrap fields:
- `title`
- `description`
- `course_type`
- `price_inr`
- `visibility`

Current inline repository fields that are not modeled cleanly yet:
- `subtitle`
- `summary`
- `educator`
- `goal`
- `landingUrl`
- `badge`
- `isFree`
- `isEnrolled`

Required action:
1. Extend `tenant_<slug>.courses` with presentation metadata such as `subtitle`, `summary`, `educator_name`, `goal`, `badge`, and `landing_url`.
2. Keep `is_enrolled` out of the course row.
3. Add or use enrollment tables in:
   - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\enrollment-service`
4. Derive learner-specific enrollment state in BFF/service composition, not in raw seed data.

### Materials

Current tenant schema table:
- `tenant_<slug>.materials`

Current bootstrap fields:
- `course_id`
- `title`
- `material_type`
- `storage_key`
- `is_downloadable`

Current inline repository fields that need mapping:
- `courseName`
- `visibility`
- `assetUrl`

Required action:
1. Resolve `courseName` from joined course data instead of storing it redundantly, unless denormalized intentionally.
2. Decide whether `assetUrl` is derived from `storage_key` or stored as a presentation field.
3. Add `visibility` if the product needs per-material public/batch/paid access control.

### Live Classes

Current tenant schema table:
- `tenant_<slug>.live_classes`

Current bootstrap fields:
- `title`
- `provider`
- `start_at`
- `end_at`
- `instructor_name`
- `meeting_url`
- `recording_url`
- `status`

Current inline repository fields already map reasonably well:
- `faculty` -> `instructor_name`
- `joinUrl` -> `meeting_url`

Required action:
1. Replace the inline array with Postgres-backed repository reads.
2. Make `meeting_url` availability role-aware if join links must be protected.

### Notices And Notifications

Current tenant schema table:
- `tenant_<slug>.announcements`

Current config source:
- `config/mobile/learner-mobile-white-label.json`

Required action:
1. Move notices to `tenant_<slug>.announcements`.
2. Keep only optional shell-level notice placeholders in config.
3. Route learner notifications through:
   - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\notification-service`

## Migration Sequence

### Phase 1: Tenant And Branding Finalization

1. Make `platform.tenants` the only runtime source for tenant roster data.
2. Make `platform.tenant_branding` the only runtime source for tenant branding overrides.
3. Keep `config/mobile/learner-mobile-white-label.json` for defaults only.
4. Retire `backend/domain-services/tenant-management-service/data/tenants.json` from normal runtime use.

Status:
- completed on April 1, 2026

### Phase 2: Course Catalog Migration

1. Extend `tenant_<slug>.courses` to support the missing presentation fields.
2. Migrate demo rows from:
   - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\course-catalog-service\src\repositories\course-repository.ts`
3. Replace the in-memory array repository with Postgres reads and writes.
4. Move learner-specific enrollment state to enrollment/billing composition.

Status:
- completed on April 1, 2026

### Phase 3: Materials, live classes, and learner announcements migration

1. Confirm the final DB shape for `tenant_<slug>.materials`.
2. Migrate rows from:
   - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\learning-content-service\src\repositories\material-repository.ts`
   - `C:\Codes\Codex\online-coaching-platform\backend\domain-services\live-class-service\src\repositories\live-class-repository.ts`
3. Move seeded notices out of mobile config into tenant announcements.
4. Keep the mobile config focused on shell and branding only.

Status:
- completed on April 1, 2026

### Phase 4: Mobile offline contract cleanup

1. Keep the bundled Flutter config copy:
   - `C:\Codes\Codex\online-coaching-platform\mobile-app-flutter\assets\config\learner-mobile-white-label.json`
2. Generate it from the root config source:
   - `C:\Codes\Codex\online-coaching-platform\config\mobile\learner-mobile-white-label.json`
3. Do not manually edit both places independently.

### Phase 5: Learner BFF home-shell cleanup

1. Replace [learner-home.ts](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/learner-bff/src/domain/learner-home.ts) mock home content with config or DB-backed composition.
2. Move seeded upcoming live classes to [live-class-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/live-class-service).

## Recommended Final State

### Config owns
- default branding
- shell layout
- navigation structure
- white-label labels
- offline placeholder text

### Platform DB owns
- tenant roster
- tenant branding overrides
- enabled modules
- domains
- revoke and suspend status

### Tenant schema owns
- courses
- lessons
- materials
- live classes
- announcements

### Operational services own
- enrollments
- billing and entitlements
- notifications
- learner progress

## Good Next Implementation Order

1. Migrate `course-repository.ts` to Postgres.
2. Migrate `material-repository.ts` to Postgres plus storage-backed metadata.
3. Migrate `live-class-repository.ts` to Postgres.
4. Move notices out of mobile config into announcements and notification services.

That order gives the biggest reduction in fake runtime data with the least architecture churn.
