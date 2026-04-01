# Tenant Schema Strategy

## Shared and isolated data

Use a hybrid PostgreSQL design:

- `platform` schema for global metadata, billing, domain mappings, plans, and audit logs
- one schema per tenant for operational academic data such as courses, lessons, materials, live classes, and enrollments

## Shared tables

- `platform.tenants`
- `platform.domain_mappings`
- `platform.tenant_branding`
- `platform.service_modules`
- `platform.tenant_modules`
- `platform.platform_admins`
- `platform.audit_logs`

## Per-tenant tables

Each tenant schema contains:

- `users`
- `staff_members`
- `courses`
- `course_sections`
- `lessons`
- `materials`
- `live_classes`
- `live_class_attendees`
- `announcements`

## Resolution flow

1. Resolve tenant from `x-tenant-slug` or request host.
2. Fetch tenant metadata from `platform.tenants`.
3. Verify client status is `active` or `trial`.
4. Set `search_path` to the tenant schema for that request.
5. Execute tenant-scoped queries.

## Suspension and revocation

- `suspended`: no learner logins, no new purchases, tenant admin access optionally limited to billing-only
- `revoked`: all tenant routes disabled, tokens rejected, domains stop resolving to the platform

## Upgrade path

If a customer needs stronger isolation:

- keep the same `platform.tenants` registry
- add `database_strategy = dedicated`
- point the tenant to a separate PostgreSQL instance while preserving the same service contracts

