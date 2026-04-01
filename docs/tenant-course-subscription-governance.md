# Tenant Course Subscription Governance

This document explains how course visibility and course CRUD permissions are split between platform ownership and tenant ownership.

## Ownership model

- Super admin / SaaS admin owns the subscription policy for each tenant.
- Client admin / institute admin owns course-level content only inside that policy.
- The policy is stored centrally in Postgres and enforced by the course catalog service.

## Database source of truth

- Table: [platform.tenant_course_governance](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)
- Bootstrap definition: [database/postgres/bootstrap.sql](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)

The policy contains:

- `subscription_label`
- `can_manage_courses`
- `restrict_goals`
- `allowed_goals`
- `restrict_course_types`
- `allowed_course_types`
- `restrict_visibilities`
- `allowed_visibilities`
- `max_courses`

## Super admin flow

Super admin reads and updates tenant course policy through:

- [backend/domain-services/tenant-management-service/src/repositories/tenant-course-governance-repository.ts](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service/src/repositories/tenant-course-governance-repository.ts)
- [backend/domain-services/tenant-management-service/src/routes/tenants.ts](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service/src/routes/tenants.ts)
- [backend/experience-apis/platform-admin-bff/src/app/tenant-management-client.ts](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/platform-admin-bff/src/app/tenant-management-client.ts)
- [backend/experience-apis/platform-admin-bff/src/routes/dashboard.ts](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/platform-admin-bff/src/routes/dashboard.ts)
- [frontend/platform-admin-web/src/components/CourseGovernanceEditor.tsx](C:/Codes/Codex/online-coaching-platform/frontend/platform-admin-web/src/components/CourseGovernanceEditor.tsx)

Relevant HTTP paths:

- `GET /tenants/:slug/course-governance`
- `PATCH /tenants/:slug/course-governance`
- `GET /clients/:slug/course-governance`
- `PATCH /clients/:slug/course-governance`

## Client admin flow

Client admin consumes the policy from institute admin dashboard payload and can only create or update courses inside that policy:

- [backend/domain-services/course-catalog-service/src/repositories/course-governance-repository.ts](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service/src/repositories/course-governance-repository.ts)
- [backend/domain-services/course-catalog-service/src/repositories/course-repository.ts](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service/src/repositories/course-repository.ts)
- [backend/domain-services/course-catalog-service/src/routes/http.ts](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service/src/routes/http.ts)
- [backend/experience-apis/institute-admin-bff/src/app/course-catalog-client.ts](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/institute-admin-bff/src/app/course-catalog-client.ts)
- [backend/experience-apis/institute-admin-bff/src/routes/dashboard.ts](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/institute-admin-bff/src/routes/dashboard.ts)
- [frontend/institute-admin-web/src/App.tsx](C:/Codes/Codex/online-coaching-platform/frontend/institute-admin-web/src/App.tsx)

Relevant HTTP paths:

- `GET /constraints?tenantSlug=:slug`
- `GET /dashboard?tenantSlug=:slug`
- `POST /courses`
- `PATCH /courses/:id`
- `DELETE /courses/:id`

## Enforcement rules

The course catalog service now blocks course changes when:

- course CRUD is disabled for the tenant subscription
- a new course would exceed `max_courses`
- the selected goal is not in `allowed_goals` while `restrict_goals = true`
- the selected course type is not in `allowed_course_types` while `restrict_course_types = true`
- the selected visibility is not in `allowed_visibilities` while `restrict_visibilities = true`

## Current behavior for existing out-of-policy courses

- Existing courses are still visible in institute admin.
- If a course is now outside the active subscription policy, the UI marks it as outside policy.
- Editing that blocked course is disabled until super admin expands the policy again.

This avoids hiding historical data while still keeping new changes inside the subscription boundary.
