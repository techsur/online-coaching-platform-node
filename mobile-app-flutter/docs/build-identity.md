# Mobile Build Identity

This Flutter learner app is white-label at runtime, but some identifiers must stay build-time values.

## Runtime-configurable values

These are served by the mobile backend and tenant config:

- branding colors
- app title shown inside the UI
- login copy
- goals
- menu items
- bottom navigation
- banners
- learner content modules

Primary source:
- [learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json)

## Build-time identity values

These are neutral defaults for the shared SaaS mobile shell:

- Flutter package name: `learner_mobile_app`
- Android application ID: `com.ocp.learnerapp`
- Windows binary name: `learner_mobile_app`
- iOS/macOS bundle family: `com.ocp.learnerapp`

These values are intentionally generic so the repo does not carry an old client brand like `pgs`.

## Why this separation exists

Package IDs, executable names, and bundle IDs cannot be switched dynamically at runtime. They are part of the compiled app identity and store-signing process.

That means:

- tenant branding should come from runtime config
- platform package identity should stay neutral by default
- any fully custom branded app build should override these build-time values during release packaging
