# Mobile Branding Postgres Flow

The learner mobile app now uses a layered runtime branding flow:

1. `platform.tenants` stores tenant workspace identity such as slug, domain, plan, modules, and MRR.
2. `platform.tenant_branding` stores learner-facing branding such as app name, labels, tagline, logo styling, support email, and legal/social links.
3. `tenant-management-service` reads and writes that data from Postgres.
4. `platform-admin-bff` exposes the mobile-branding endpoints for the super admin web app.
5. `mobile-bff` loads the tenant mobile config, then applies Postgres branding over the JSON defaults.
6. `mobile-app-flutter` reads the final runtime config from `mobile-bff`.

## Runtime source of truth

Primary runtime source:
- Postgres via [tenant-management-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service)

Tenant roster note:
- tenant roster runtime ownership is Postgres-only
- the old `tenant-management-service/data/tenants.json` legacy roster is retired from runtime ownership

Fallback source:
- [config/mobile/learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json)

The JSON file still matters because it provides default menus, quick-access tiles, notifications, and fallback branding for local development or tenants that have not been customized yet.

## Admin update path

Use the platform admin app at `http://localhost:3001`.

The branding editor writes through:
- `PATCH /api/clients/:slug/mobile-branding` on [platform-admin-bff](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/platform-admin-bff/src/routes/dashboard.ts)
- which forwards to `PATCH /tenants/:slug/mobile-branding` on [tenant-management-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service/src/routes/tenants.ts)

## Fields now stored in Postgres

- `appName`
- `primaryLabel`
- `secondaryLabel`
- `tagline`
- `logoText`
- `logoUrl`
- `logoAssetPath`
- `logoBackgroundColor`
- `logoForegroundColor`
- `supportEmail`
- `primaryColor`
- `accentColor`
- `termsUrl`
- `privacyUrl`
- `shareMessage`
- `youtubeUrl`
- `socialLinksUrl`

## Verification URLs

- tenant service: `http://localhost:8083/tenants/demo/mobile-branding`
- platform admin BFF: `http://localhost:3001/api/clients/demo/mobile-branding`
- mobile config: `http://localhost:8094/api/v1/config` with header `x-tenant-slug: demo`
