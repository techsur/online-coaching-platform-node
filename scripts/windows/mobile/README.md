# Windows Mobile Scripts

This folder contains Windows helper scripts for the Flutter learner mobile app.

## Scripts

- [analyze-mobile-release-size.ps1](C:/Codes/Codex/online-coaching-platform/scripts/windows/mobile/analyze-mobile-release-size.ps1)
  - runs `flutter clean`
  - runs `flutter pub get`
  - builds a release APK with `--split-per-abi --analyze-size`
  - can also build a release app bundle

## Recommended usage

```powershell
.\scripts\windows\mobile\analyze-mobile-release-size.ps1
```

Use this to measure release artifacts instead of relying on debug install size from the emulator or Android settings.
