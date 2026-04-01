# Branding Configuration

This learner app now supports configurable runtime branding for:

- app name
- header title
- header subtitle
- tagline
- logo text fallback
- logo URL
- logo asset path
- logo colors
- primary and accent colors
- support and sharing links

## Recommended strategy

Use a hybrid approach:

- fetch tenant runtime branding from the backend
- keep build identity in the app project itself

## Put these in backend-driven tenant config

These can change per client and should come from:
- [learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json)
- [mobile-bff](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff)

Recommended backend-configurable fields:
- `appName`
- `primaryLabel`
- `secondaryLabel`
- `tagline`
- `logoText`
- `logoUrl`
- `logoAssetPath`
- `logoBackgroundColor`
- `logoForegroundColor`
- theme colors
- support URLs
- social links
- tenant menus and content labels

Why:
- super admin can update branding without rebuilding the app
- each tenant sees its own branding from the same app shell
- mobile UI stays white-label and less tightly coupled

## Keep these in build-time app config

These cannot be changed safely at runtime and should remain part of the app project or release pipeline:

- package name
- Android application ID
- iOS bundle identifier
- launcher icon used for a specific branded app build
- Play Store / App Store listing identity
- signing configuration

Why:
- app stores and signing rely on stable build identity
- runtime branding cannot change package or store metadata

## Practical recommendation

Best default SaaS setup:

1. Use one neutral learner app shell.
2. Fetch tenant branding from the backend at runtime.
3. Only create separate branded binaries when a client explicitly needs their own store-listed app.

That gives you the most flexibility with the least operational overhead.

