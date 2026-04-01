# Offline-First Mobile Shell

This Flutter learner app now follows an `offline-first app shell` strategy.

## Product behavior

The app should:
- open even when `mobile-bff` is down
- open even when the device is offline
- show bundled branding, navigation, banners, and module UI immediately
- keep content areas in placeholder mode until backend sync succeeds for the first time
- show real last-synced learner data offline when it exists
- sync in the background when connectivity returns

The app should not:
- block the entire learner interface on `/api/v1/config`
- show a fatal blank startup screen just because the backend is temporarily unavailable
- show fake seeded course, live class, notes, or notice data when offline

## Data sources in sequence

The mobile runtime now resolves data in this order:

1. Real cached backend data if available
2. Bundled fallback app shell inside the app
3. Background sync from backend when reachable
4. Live data replaces placeholders or refreshes cached data after sync succeeds

This applies to:
- app shell config
- home feed
- module feeds

## Main files

Bundled fallback source:
- [assets/config/learner-mobile-white-label.json](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/assets/config/learner-mobile-white-label.json)

Bundled experience builder:
- [lib/services/mobile_bundled_experience_service.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/services/mobile_bundled_experience_service.dart)

Persistent cache store:
- [lib/services/mobile_cache_store.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/services/mobile_cache_store.dart)

Repository that merges cache, bundled data, and remote sync:
- [lib/services/mobile_experience_repository.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/services/mobile_experience_repository.dart)

Offline-first app bootstrap:
- [lib/app/learner_mobile_app.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/app/learner_mobile_app.dart)

Offline-first home screen:
- [lib/screens/home_screen.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/screens/home_screen.dart)

Offline-first module screen:
- [lib/screens/module_feed_screen.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/screens/module_feed_screen.dart)

Banner rendering with graceful image fallback:
- [lib/widgets/auto_slider_banner.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/widgets/auto_slider_banner.dart)

## Cache keys

Local cache is used for real backend data only. The app can render cached learner data offline, but it does not render fake seeded learner content.

## Developer expectations

When testing locally:
- if backend is reachable, the app should sync and replace local placeholders with live data
- if backend is unreachable, the app should still render its learner shell
- module screens should show last-synced real data if available, otherwise stay in placeholder mode
- banners should still render their card design even if network images fail

## Validation flow

Recommended checks:

1. Run the app once with backend online so cache is populated.
2. Stop `mobile-bff`.
3. Relaunch the app.
4. Confirm the home screen still opens.
5. Confirm live classes, notes, and notices either show last-synced real data or stay in placeholder mode.
6. Start `mobile-bff` again and pull-to-refresh.
7. Confirm the app clears the offline banner and loads live data when sync succeeds.
