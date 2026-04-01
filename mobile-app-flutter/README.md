# mobile-app-flutter

Config-driven Flutter learner application for the coaching SaaS platform. This app now consumes the white-label mobile contract served by [mobile-bff](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff) and is designed to behave like a tenant-configurable learner app instead of a hardcoded single-brand client.

## What is configurable

White-label tenant experience is configured from:
- [config/mobile/learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json)

Runtime connection details are configured from:
- [lib/config/mobile_runtime_config.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/config/mobile_runtime_config.dart)

Android local networking notes are documented in:
- [docs/android-local-networking.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/android-local-networking.md)

Build-time package and app identity notes are documented in:
- [docs/build-identity.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/build-identity.md)

New tenant onboarding guidance is documented in:
- [docs/new-client-mobile-onboarding.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/new-client-mobile-onboarding.md)

Client build-time change guidance is documented in:
- [docs/client-build-change-matrix.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/client-build-change-matrix.md)

Dedicated client app build guidance is documented in:
- [docs/dedicated-client-mobile-build-readme.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/dedicated-client-mobile-build-readme.md)

Release-size guidance is documented in:
- [docs/release-size-optimization.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/release-size-optimization.md)

Branding strategy is documented in:
- [docs/branding-configuration.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/branding-configuration.md)

Offline-first mobile shell behavior is documented in:
- [docs/offline-first-mobile-shell.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/offline-first-mobile-shell.md)

The mobile app reads:
- branding labels and colors
- branding logo and tagline
- login copy
- goals
- drawer items
- bottom navigation items
- quick-access cards
- promotional banners
- notices and notifications
- fallback learner content

## Offline-first behavior

The learner app now opens in `offline-first` mode.

That means:
- the app shell is bundled inside the app as a fallback experience
- the interface opens with bundled branding, navigation, banners, and placeholders when nothing has been synced yet
- once real backend data has been synced at least once, the app can show that last-synced data offline
- background sync refreshes cached data whenever `mobile-bff` becomes reachable
- background sync upgrades the UI when `mobile-bff` becomes reachable
- backend outages should no longer block the learner from seeing the interface, and the app should never show fake seeded learner data

The main implementation lives in:
- [lib/services/mobile_bundled_experience_service.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/services/mobile_bundled_experience_service.dart)
- [lib/services/mobile_cache_store.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/services/mobile_cache_store.dart)
- [lib/services/mobile_experience_repository.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/services/mobile_experience_repository.dart)
- [lib/app/learner_mobile_app.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/app/learner_mobile_app.dart)
- [lib/screens/home_screen.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/screens/home_screen.dart)
- [lib/screens/module_feed_screen.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/screens/module_feed_screen.dart)

Bundled fallback data is shipped from:
- [assets/config/learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/assets/config/learner-mobile-white-label.json)

## Backend endpoints used

The Flutter app talks to [mobile-bff](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff), which exposes:
- `/api/v1/config`
- `/api/v1/auth/login`
- `/api/v1/user/profile`
- `/api/v1/mobile/home`
- `/api/v1/live-classes`
- `/api/v1/notes`
- `/api/v1/notifications`
- `/api/v1/modules/:moduleId`

The mobile BFF aggregates and/or aligns with:
- [learner-bff](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/learner-bff)
- [live-class-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/live-class-service)
- [learning-content-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/learning-content-service)
- [course-catalog-service](C:/Codes/Codex/online-coaching-platform/backend/domain-services/course-catalog-service)

## Local startup

1. Start the platform backend from the repo root:

```powershell
.\scripts\windows\local-dev\start-local-platform.ps1 -SkipInfra
```

2. Open the Flutter app folder:

```powershell
cd C:\Codes\Codex\online-coaching-platform\mobile-app-flutter
```

3. Install Flutter packages:

```powershell
flutter pub get
```

4. Run on Android emulator with the default local mobile backend:

```powershell
flutter run --dart-define=MOBILE_TENANT_SLUG=demo --dart-define=MOBILE_SKIP_LOGIN=true
```

5. Or run against a specific tenant without skipping login:

```powershell
flutter run --dart-define=MOBILE_TENANT_SLUG=sachinacademy
```

6. For a physical Android device, override the backend URL to your machine's LAN IP:

```powershell
flutter run --dart-define=MOBILE_API_BASE_URL=http://192.168.1.20:8094 --dart-define=MOBILE_TENANT_SLUG=demo
```

## Runtime variables

Available `dart-define` values:
- `MOBILE_API_BASE_URL`
- `MOBILE_TENANT_SLUG`
- `MOBILE_DEFAULT_GOAL`
- `MOBILE_ENABLE_AUTH_INTERFACE`
- `MOBILE_SKIP_LOGIN`
- `MOBILE_DEBUG_LOGS`
- `MOBILE_REQUEST_TIMEOUT_MS`

Defaults:
- Android emulator: `http://10.0.2.2:8094`
- Web/desktop: `http://localhost:8094`
- auth interface: `disabled`
- default tenant: `demo`

Android runtime notes:
- `android/app/src/main/AndroidManifest.xml` now includes `android.permission.INTERNET`
- local HTTP access is enabled for emulator and LAN-based development
- production deployments should still point `MOBILE_API_BASE_URL` to HTTPS endpoints

## Validation done

Validated locally on March 30, 2026:
- `flutter pub get`
- `flutter analyze --no-fatal-warnings --no-fatal-infos`
- `flutter test`
- `http://localhost:8094/api/v1/config`
- `http://localhost:8094/api/v1/mobile/home`
- `http://localhost:8094/api/v1/auth/login`

## Current note

Quick access, drawer actions, and bottom navigation now open backend-fed module screens through `/api/v1/modules/:moduleId`, so the mobile app no longer stops at placeholder snackbars for the main learner flows.

If the backend is offline or unreachable, the app should still open. If real data was synced earlier, the app can show it as `last synced data`; otherwise it stays in shell-and-placeholder mode.



The app is now white-label aware and config-driven. The mobile login and registration interface is currently disabled by default, and the learner app opens directly into the main experience until the new auth flow is introduced.

## Size workflow

Use release builds to measure the real mobile artifact size:

```powershell
.\scripts\windows\mobile\analyze-mobile-release-size.ps1
```

Current measured baseline on March 31, 2026:
- arm64 release APK: `16.7 MB`


