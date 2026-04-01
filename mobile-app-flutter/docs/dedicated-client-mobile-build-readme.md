# Dedicated Client Mobile Build README

This guide explains how to create **separate mobile app builds** for different clients such as:

- Client A
- Client B
- Client C

This is for the case where each client needs their **own app binary**, **own Play Store / App Store identity**, **own icon**, and **own package/bundle ID**.

If you are using the shared white-label SaaS mobile app, do **not** follow this guide first. Use runtime tenant config instead.

Related guides:
- [new-client-mobile-onboarding.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/new-client-mobile-onboarding.md)
- [client-build-change-matrix.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/client-build-change-matrix.md)
- [build-identity.md](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/docs/build-identity.md)

## When to use this guide

Use this guide only if a client needs:

- a separate Android package name
- a separate iOS bundle identifier
- separate launcher/app icons
- separate app store identity
- separate signing/release setup

## Before you start

Pick the client-specific values first.

Example placeholders:

- `CLIENT_NAME`: `Client A Learning`
- `TENANT_SLUG`: `clienta`
- `ANDROID_APP_ID`: `com.clienta.learning`
- `IOS_BUNDLE_ID`: `com.clienta.learning`
- `APP_DISPLAY_NAME`: `Client A Learning`

You will repeat the same process for `B` and `C`.

## Step 1. Set the Android package identity

File:
- [build.gradle.kts](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/build.gradle.kts)

Current lines to change:
- line `9`: `namespace = "com.ocp.learnerapp"`
- line `24`: `applicationId = "com.ocp.learnerapp"`

Replace both with the client-specific Android app ID.

Example:

```kotlin
namespace = "com.clienta.learning"
applicationId = "com.clienta.learning"
```

For other clients:
- `Client B -> com.clientb.learning`
- `Client C -> com.clientc.learning`

## Step 2. Update the Android Kotlin package declaration

File:
- [MainActivity.kt](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/kotlin/com/ocp/learnerapp/MainActivity.kt)

Current line to change:
- line `1`: `package com.ocp.learnerapp`

Replace it with the same package as the Android app ID.

Example:

```kotlin
package com.clienta.learning
```

Important:
- the folder path should also match the package structure
- current folder path is `android/app/src/main/kotlin/com/ocp/learnerapp`
- for `com.clienta.learning`, the file should live under `android/app/src/main/kotlin/com/clienta/learning`

## Step 3. Set the Android app name shown on the device

Files:
- [AndroidManifest.xml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/AndroidManifest.xml)
- [strings.xml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/values/strings.xml)

Manifest reference:
- line `5` in `AndroidManifest.xml`: `android:label="@string/app_name"`

Actual value to change:
- line `3` in `strings.xml`: `<string name="app_name">Learner App</string>`

Example:

```xml
<string name="app_name">Client A Learning</string>
```

## Step 4. Replace Android launcher icons

Replace the `ic_launcher` assets in these folders:

- [mipmap-mdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-mdpi)
- [mipmap-hdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-hdpi)
- [mipmap-xhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xhdpi)
- [mipmap-xxhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xxhdpi)
- [mipmap-xxxhdpi](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/mipmap-xxxhdpi)

Manifest reference:
- line `7` in [AndroidManifest.xml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/AndroidManifest.xml): `android:icon="@mipmap/ic_launcher"`

If the icon file name stays `ic_launcher`, no manifest line change is needed.

## Step 5. Set the iOS app name shown on the device

File:
- [Info.plist](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner/Info.plist)

Current lines to change:
- line `8`: `CFBundleDisplayName` value is `Learner App`
- line `16`: `CFBundleName` value is `Learner App`

Change both to the client app name.

Example:

```xml
<string>Client A Learning</string>
```

## Step 6. Set the iOS bundle identifier

File:
- [project.pbxproj](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner.xcodeproj/project.pbxproj)

Current main app lines to change:
- line `371`: `PRODUCT_BUNDLE_IDENTIFIER = com.ocp.learnerapp;`
- line `550`: `PRODUCT_BUNDLE_IDENTIFIER = com.ocp.learnerapp;`
- line `572`: `PRODUCT_BUNDLE_IDENTIFIER = com.ocp.learnerapp;`

Replace with the client bundle ID.

Example:

```text
PRODUCT_BUNDLE_IDENTIFIER = com.clienta.learning;
```

## Step 7. Update iOS test bundle identifiers

File:
- [project.pbxproj](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner.xcodeproj/project.pbxproj)

Current test target lines to change:
- line `387`: `PRODUCT_BUNDLE_IDENTIFIER = com.ocp.learnerapp.RunnerTests;`
- line `404`: `PRODUCT_BUNDLE_IDENTIFIER = com.ocp.learnerapp.RunnerTests;`
- line `419`: `PRODUCT_BUNDLE_IDENTIFIER = com.ocp.learnerapp.RunnerTests;`

Suggested example:

```text
PRODUCT_BUNDLE_IDENTIFIER = com.clienta.learning.RunnerTests;
```

## Step 8. Replace iOS app icons

Replace the icon files in:

- [AppIcon.appiconset](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner/Assets.xcassets/AppIcon.appiconset)

That folder holds the iOS app icon sizes used by the Runner target.

## Step 9. Keep runtime tenant selection separate from build identity

File:
- [mobile_runtime_config.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/config/mobile_runtime_config.dart)

Usually, you do **not** edit this file for each client build.

Relevant lines:
- line `24`: `tenantSlug` comes from `MOBILE_TENANT_SLUG`
- line `23`: `apiBaseUrl` comes from `MOBILE_API_BASE_URL`
- line `25`: `defaultGoal` comes from `MOBILE_DEFAULT_GOAL`

Use build/run arguments instead:

```powershell
flutter build apk --dart-define=MOBILE_TENANT_SLUG=clienta --dart-define=MOBILE_API_BASE_URL=https://mobile-api.clienta.com
```

This keeps:
- store identity as build-time
- tenant behavior as runtime

## Step 10. Optional web branding files

Only if you also build Flutter web for the same client, change these:

### Web manifest

File:
- [manifest.json](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/web/manifest.json)

Current lines to review:
- line `2`: `"name": "pgs_1"`
- line `3`: `"short_name": "pgs_1"`
- line `8`: `"description": "Prime Global Studies"`

### Web page title/meta

File:
- [index.html](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/web/index.html)

Current lines to review:
- line `21`: `<meta name="description" content="Prime Global Studies">`
- line `26`: `<meta name="apple-mobile-web-app-title" content="pgs_1">`
- line `32`: `<title>pgs_1</title>`

## Step 11. Release signing

### Android

File:
- [build.gradle.kts](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/build.gradle.kts)

Current lines to review:
- line `35`
- line `36`
- line `37`: `signingConfig = signingConfigs.getByName("debug")`

For a real client release, this should be replaced with proper release signing.

### iOS

Signing is controlled in Xcode / Apple Developer configuration, but the target identity is tied to:
- [project.pbxproj](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner.xcodeproj/project.pbxproj)

## Step 12. Build examples for A, B, C

### Client A

- Android package: `com.clienta.learning`
- iOS bundle: `com.clienta.learning`
- tenant slug: `clienta`

### Client B

- Android package: `com.clientb.learning`
- iOS bundle: `com.clientb.learning`
- tenant slug: `clientb`

### Client C

- Android package: `com.clientc.learning`
- iOS bundle: `com.clientc.learning`
- tenant slug: `clientc`

## Quick checklist

For each dedicated client app build, review these files in order:

1. [build.gradle.kts](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/build.gradle.kts)
2. [MainActivity.kt](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/kotlin/com/ocp/learnerapp/MainActivity.kt)
3. [strings.xml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/res/values/strings.xml)
4. Android icon folders under `android/app/src/main/res/mipmap-*`
5. [Info.plist](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner/Info.plist)
6. [project.pbxproj](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner.xcodeproj/project.pbxproj)
7. [AppIcon.appiconset](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/ios/Runner/Assets.xcassets/AppIcon.appiconset)
8. [mobile_runtime_config.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/config/mobile_runtime_config.dart)
9. optional web files if Flutter web is also shipped

## Recommendation for new developers

Do not edit Flutter screen widgets first.

For dedicated client apps, always work in this order:

1. set package/bundle identity
2. set app display name
3. replace icons
4. verify runtime tenant slug and backend URL
5. configure release signing
6. build and test

That sequence avoids most packaging and store-submission mistakes.
