# Client Build Change Matrix

This document answers a common question:

**Before building the mobile app for a client, do we need to change anything on the Flutter app side?**

## Short answer

### Shared white-label SaaS app

Usually **no Flutter code change is required per client**.

Use backend/runtime configuration instead.

### Dedicated branded app binary

Yes, some Flutter project files must change because package identity, app icons, and store identity are build-time concerns.

## Case 1: Shared SaaS learner app

This is the recommended default for most clients.

### No Flutter file changes required for:

- app name shown inside screens
- logo shown inside screens
- tagline
- colors
- drawer items
- bottom navigation
- quick access modules
- notices
- tenant-specific learner content labels

Those should come from:
- [mobile branding in backend/DB](C:/Codes/Codex/online-coaching-platform/backend/domain-services/tenant-management-service/src/repositories/tenant-mobile-branding-repository.ts)
- [mobile white-label config](C:/Codes/Codex/online-coaching-platform/config/mobile/learner-mobile-white-label.json)
- [mobile-bff config endpoint](C:/Codes/Codex/online-coaching-platform/backend/experience-apis/mobile-bff/src/routes/api-v1.ts)

### Flutter-side file usually left unchanged

- [mobile_runtime_config.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/config/mobile_runtime_config.dart)
- [learner_mobile_app.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/app/learner_mobile_app.dart)
- [home_screen.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/screens/home_screen.dart)
- [mobile_backend_service.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/services/mobile_backend_service.dart)

### What you do instead

Run/build with the right tenant and backend:

```powershell
flutter run --dart-define=MOBILE_TENANT_SLUG=newclientslug --dart-define=MOBILE_API_BASE_URL=https://mobile-api.client-domain.com
```

Meaning:
- tenant is selected at runtime
- backend config drives client branding
- the same mobile shell can serve multiple clients

## Case 2: Dedicated client-branded app build

Do this only when the client wants:

- their own Play Store app
- their own App Store app
- their own package/bundle identity
- their own launcher icon
- their own signing

In that case, these Flutter-side files matter.

## Android files to change for a dedicated client app

### 1. Android application ID and namespace

File:
- [android/app/build.gradle.kts](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/build.gradle.kts)

Fields:
- `namespace`
- `defaultConfig.applicationId`

Current neutral value:
- `com.ocp.learnerapp`

Example dedicated client value:
- `com.clientname.learning`

### 2. Android launcher label

Files:
- [android/app/src/main/AndroidManifest.xml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/AndroidManifest.xml)
- [android/app/src/main/res/values/strings.xml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/values/strings.xml)

What changes:
- `AndroidManifest.xml` already points to `@string/app_name`
- update `app_name` in `strings.xml` for a dedicated branded binary

### 3. Android launcher icons

Folders:
- [android/app/src/main/res/mipmap-mdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-mdpi)
- [android/app/src/main/res/mipmap-hdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-hdpi)
- [android/app/src/main/res/mipmap-xhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xhdpi)
- [android/app/src/main/res/mipmap-xxhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xxhdpi)
- [android/app/src/main/res/mipmap-xxxhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xxxhdpi)

What changes:
- replace `ic_launcher` assets for that client build

### 4. Android package path if namespace changes

File:
- [android/app/src/main/kotlin/com/ocp/learnerapp/MainActivity.kt](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/kotlin/com/ocp/learnerapp/MainActivity.kt)

What changes:
- if you change the Android package/namespace, this file path and package declaration should match it

## iOS files to change for a dedicated client app

### 1. iOS display name

File:
- [ios/Runner/Info.plist](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner/Info.plist)

Fields:
- `CFBundleDisplayName`
- `CFBundleName`

### 2. iOS bundle identifier

File:
- [ios/Runner.xcodeproj/project.pbxproj](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner.xcodeproj/project.pbxproj)

Fields:
- `PRODUCT_BUNDLE_IDENTIFIER`
- optionally signing/team values during release setup

### 3. iOS app icons

Folder:
- [ios/Runner/Assets.xcassets/AppIcon.appiconset](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner/Assets.xcassets/AppIcon.appiconset)

What changes:
- replace the icon set for the client-branded binary

## Runtime config file that usually does not need source edits

File:
- [lib/config/mobile_runtime_config.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/config/mobile_runtime_config.dart)

This file already supports:
- `MOBILE_API_BASE_URL`
- `MOBILE_TENANT_SLUG`
- `MOBILE_DEFAULT_GOAL`
- `MOBILE_ENABLE_AUTH_INTERFACE`
- `MOBILE_SKIP_LOGIN`

So for shared-client builds, prefer `dart-define` values instead of editing this file.

## Practical recommendation

### For a normal new client

Do not change Flutter project files before build.

Change:
- backend tenant
- tenant branding
- mobile config
- tenant content
- build command `dart-define` values

### For a dedicated client store app

Change these Flutter project files before build:
- [android/app/build.gradle.kts](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/build.gradle.kts)
- [android/app/src/main/res/values/strings.xml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/values/strings.xml)
- [android/app/src/main/res/mipmap-mdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-mdpi)
- [android/app/src/main/res/mipmap-hdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-hdpi)
- [android/app/src/main/res/mipmap-xhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xhdpi)
- [android/app/src/main/res/mipmap-xxhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xxhdpi)
- [android/app/src/main/res/mipmap-xxxhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xxxhdpi)
- [android/app/src/main/kotlin/com/ocp/learnerapp/MainActivity.kt](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/kotlin/com/ocp/learnerapp/MainActivity.kt)
- [ios/Runner/Info.plist](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner/Info.plist)
- [ios/Runner.xcodeproj/project.pbxproj](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner.xcodeproj/project.pbxproj)
- [ios/Runner/Assets.xcassets/AppIcon.appiconset](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner/Assets.xcassets/AppIcon.appiconset)

## Current best answer for this repo

If you are onboarding a client into the **shared SaaS learner app**, then:

**No Flutter widget/screen code change is required client-wise before build.**

Only make Flutter project file changes when you are producing a **dedicated branded binary** for that client.
