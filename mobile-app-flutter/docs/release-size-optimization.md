# Release Size Optimization

The size shown in Android settings during development is usually a debug install size, not the production download size.

## Current findings

As of March 31, 2026:

- the app does not currently bundle large image assets from `assets/images`
- unused Flutter packages were removed from [pubspec.yaml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/pubspec.yaml)
- the remaining runtime packages are:
  - `http`
  - `url_launcher`
  - `country_code_picker`
- measured arm64 release APK size is currently `16.7 MB`
- the earlier `49.93 MB` view is consistent with a heavier debug install footprint, not the optimized release artifact

This means the visible local size is mostly coming from:

- Flutter engine/runtime overhead
- debug build overhead
- universal local install behavior instead of store-delivered split artifacts

## Use release builds for real measurement

Run the Windows helper script:

```powershell
.\scripts\windows\mobile\analyze-mobile-release-size.ps1
```

Latest analyzed output:

- release APK: `build/app/outputs/flutter-apk/app-arm64-v8a-release.apk`
- compressed size: `16.7 MB`
- DevTools size report: `C:\Users\sk951\.flutter-devtools\apk-code-size-analysis_01.json`

Or run the Flutter commands directly:

```powershell
cd C:\Codes\Codex\online-coaching-platform\mobile-app-flutter
flutter clean
flutter pub get
flutter build apk --release --target-platform android-arm64 --split-per-abi --analyze-size
flutter build appbundle --release --analyze-size
```

## What to optimize next

If release size still feels high, the next best improvements are:

- replace heavy third-party UI packages with native Flutter widgets when practical
- keep tenant branding and content remote instead of embedding static media
- add product-flavor specific app icons and names only at release packaging time
- audit fonts and bundled assets before adding them to `pubspec.yaml`
- use Play Store App Bundles instead of shipping universal APKs

## Important note

White-label configuration should stay remote and config-driven. That is already the right direction for keeping the shared app shell small.

