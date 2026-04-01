# New Client Mobile Onboarding

This guide explains what needs to change when you want to serve a **new coaching client** through the Flutter learner app.

## Short answer

For most new clients, you should **not create a separate mobile codebase**.

Use the existing shared learner app and configure the new tenant through:

1. platform tenant record
2. tenant mobile branding
3. tenant mobile runtime config
4. tenant content and services

Create a separate branded binary only when the client explicitly needs their own Play Store / App Store app.

## Recommended path: shared white-label learner app

This is the best default SaaS approach.

### 1. Create the tenant

Create a new tenant in the platform layer so the mobile app has a tenant slug and domain identity.

Current tenant data lives through:
- [platform tenant bootstrap](C:/Codes/Codex/online-coaching-platform/database/postgres/bootstrap.sql)
- [tenant-management-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service)
- [platform admin web](C:/Codes/Codex/online-coaching-platform/frontend/platform-admin-web)

Main fields:
- `slug`
- `displayName`
- `primaryDomain`
- `schemaName`
- enabled modules
- plan

## 2. Configure mobile branding

These are the client-specific fields that should be treated as backend-managed runtime branding:

- app name
- primary/secondary label
- tagline
- logo text
- logo URL or logo asset path
- logo background/foreground colors
- primary and accent colors
- support email
- terms/privacy/social/youtube links

These are already DB-backed and flow through:
- [tenant mobile branding repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service/src/repositories/tenant-mobile-branding-repository.ts)
- [mobile config endpoint](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff/src/routes/api-v1.ts)

You can manage this from platform admin instead of changing Flutter code.

## 3. Add tenant mobile runtime config

Right now, **branding is DB-backed**, but some mobile experience data is still file-config driven.

For a new client today, add a tenant block in:
- [learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json)

These fields are still sourced from the mobile config file:
- `goals`
- `selectedGoal`
- `drawerItems`
- `bottomNavigation`
- `quickAccess`
- `banners`
- `notifications`
- `notices`
- fallback learner profile
- fallback login copy

The config merge happens in:
- [white-label-config.ts](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff/src/domain/white-label-config.ts)

So for a new client **today**, you usually add:

```json
"newclientslug": {
  "branding": {
    "appName": "New Client Academy",
    "primaryLabel": "NEW",
    "secondaryLabel": "Client Academy"
  },
  "selectedGoal": "SSC",
  "goals": ["SSC", "Banking"],
  "user": {
    "id": "learner_newclient_demo",
    "name": "Demo Learner",
    "email": "learner@newclient.com",
    "phone": "+910000000000",
    "avatarUrl": null
  }
}
```

If you do not add a tenant block there, the app falls back to defaults plus DB branding overrides.

## 4. Add tenant content for mobile modules

The mobile app is now backend-connected, but some content services are still seeded in memory for demo purposes.

Current service sources:
- [course repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service/src/repositories/course-repository.ts)
- [material repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/learning-content-service/src/repositories/material-repository.ts)
- [live class repository](C:/Codes/Codex/online-coaching-platform/backend/domain-services/live-class-service/src/repositories/live-class-repository.ts)

For a new client today, you need to add their tenant-specific data there, or move that data source to tenant-admin/DB-backed storage.

Mobile modules currently depend on those services through:
- [module-feed.ts](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff/src/domain/module-feed.ts)

That affects:
- all courses
- my courses
- purchases
- recorded classes
- free classes
- test series
- daily quiz
- my tests
- live classes
- notes
- downloads

## 5. Run the app for that client

Use the tenant slug when running Flutter:

```powershell
flutter run --dart-define=MOBILE_TENANT_SLUG=newclientslug --dart-define=MOBILE_SKIP_LOGIN=true
```

The mobile runtime settings are read from:
- [mobile_runtime_config.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/config/mobile_runtime_config.dart)

## When you do need a separate client app build

Create a separate branded binary only if the client needs:

- their own Play Store listing
- their own App Store listing
- their own package name / bundle ID
- their own launcher icon
- their own signing certificate

That is a **build and release** concern, not a tenant runtime config concern.

Build identity guidance is documented in:
- [build-identity.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/build-identity.md)

Examples of build-time identity values:
- Android application ID
- iOS bundle identifier
- launcher icons
- signing config
- store metadata

## Best operational recommendation

Use this rule:

### Shared app shell

Do this for most clients.

Changes needed:
- create tenant
- configure branding in DB/platform admin
- add tenant runtime config in `learner-mobile-white-label.json`
- add tenant content/service data

### Separate branded binary

Do this only when a client specifically pays for or requires their own store app.

Changes needed:
- everything from shared app shell
- plus build identity overrides and release pipeline changes

## Current repo reality

As of now:

- tenant branding is backend + DB driven
- mobile UI shell is runtime-configurable
- app build identity is neutral and reusable
- some mobile config is still file-based
- course/live/material data is still service-seeded, not fully tenant-admin DB managed yet

So the answer for a new client is:

**Usually no Flutter code changes are needed in UI widgets.**

What you change is mostly:
- tenant data
- tenant branding
- tenant config
- tenant content

Only store-listed dedicated client apps need package/bundle/signing changes.
