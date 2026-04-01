# Android Local Networking

This Flutter learner app supports multiple local run targets without changing code.

## Default runtime URL behavior

Runtime URL selection is defined in [mobile_runtime_config.dart](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/lib/config/mobile_runtime_config.dart):

- Android emulator defaults to `http://10.0.2.2:8094`
- Web and desktop default to `http://localhost:8094`
- Any platform can override the backend with `MOBILE_API_BASE_URL`

## Android manifest support

The Android app manifest at [AndroidManifest.xml](C:/Codes/Codex/online-coaching-platform/mobile-app-flutter/android/app/src/main/AndroidManifest.xml) now includes:

- `android.permission.INTERNET`
- `android:usesCleartextTraffic="true"`
- `android:networkSecurityConfig="@xml/network_security_config"`

This is required so the app can talk to the local mobile backend over HTTP during development.

## Which URL to use

Use these rules when you run the learner app:

- Android emulator: keep the default `http://10.0.2.2:8094`
- Flutter web in browser: use `http://localhost:8094`
- Windows/macOS/Linux desktop: use `http://localhost:8094`
- Physical Android phone on Wi-Fi: use your computer's LAN IP, for example `http://192.168.1.20:8094`

## Physical device example

```powershell
flutter run --dart-define=MOBILE_API_BASE_URL=http://192.168.1.20:8094 --dart-define=MOBILE_TENANT_SLUG=demo
```

## Same Wi-Fi phone testing checklist

Use this sequence when you want to run the app on a physical Android phone connected to the same Wi-Fi as your laptop/desktop.

### 1. Start the platform backend

From the repo root:

```powershell
.\scripts\windows\local-dev\start-local-platform.ps1 -SkipInfra
```

Make sure the mobile backend is healthy:

```powershell
curl.exe http://localhost:8094/health
```

### 2. Find your computer's Wi-Fi LAN IP

On Windows:

```powershell
ipconfig
```

Use the IPv4 address from your active Wi-Fi adapter.

Example:

```text
192.168.0.107
```

### 3. Verify the phone can reach the backend

On the phone browser, open:

```text
http://<your-lan-ip>:8094/health
```

Example:

```text
http://192.168.0.107:8094/health
```

If this opens and shows JSON, the phone can reach the backend.

You can also test:

```text
http://<your-lan-ip>:8094/api/v1/config
```

### 4. Run the Flutter app with the LAN IP

From the Flutter app folder:

```powershell
cd C:\Codes\Codex\online-coaching-platform\mobile-app-flutter
flutter run --dart-define=MOBILE_API_BASE_URL=http://192.168.0.107:8094 --dart-define=MOBILE_TENANT_SLUG=demo --dart-define=MOBILE_SKIP_LOGIN=true
```

Replace `192.168.0.107` with your current Wi-Fi IP.

### 5. If you are building an APK instead of using `flutter run`

Build with the same runtime values:

```powershell
flutter build apk --dart-define=MOBILE_API_BASE_URL=http://192.168.0.107:8094 --dart-define=MOBILE_TENANT_SLUG=demo --dart-define=MOBILE_SKIP_LOGIN=true
```

Install that APK on the phone and keep both devices on the same Wi-Fi.

## If it still does not load

Check these in order:

- the phone and computer are on the same Wi-Fi network
- `http://<your-lan-ip>:8094/health` opens on the phone browser
- `http://<your-lan-ip>:8094/api/v1/config` opens on the phone browser
- the backend is running on the computer
- the app was launched or built with `MOBILE_API_BASE_URL=http://<your-lan-ip>:8094`
- Windows Firewall is not blocking inbound traffic to port `8094`

## Offline-first note

The learner app now ships with a bundled fallback shell and real-data cache-aware offline behavior.

That means:
- the interface should still open even if `mobile-bff` is down
- the interface should still open even if the phone temporarily loses internet
- previously synced real data can still be shown offline
- the correct LAN `MOBILE_API_BASE_URL` is still required when you want live background sync and fresh backend data

If the UI opens but only shows placeholders, that means the shell is working and no real backend data has been cached yet.
If the UI opens but does not sync live data, check the backend URL and Wi-Fi reachability.
If the UI does not open at all, treat that as a bug because the offline shell should cover that case now.

## Very important: full restart required

The mobile app reads `MOBILE_API_BASE_URL` using compile-time `dart-define` values.

That means:

- hot reload is not enough
- tapping Retry is not enough
- you must stop the app completely and run it again with the correct `--dart-define`
- if you installed an APK, you must rebuild the APK with the correct `--dart-define` and reinstall it

If the app screen still shows:

```text
Configured backend URL: http://10.0.2.2:8094
```

then the currently installed app build is still using the emulator URL.

## Android Studio note

If you run from Android Studio, make sure the run configuration includes:

```text
--dart-define=MOBILE_API_BASE_URL=http://<your-lan-ip>:8094 --dart-define=MOBILE_TENANT_SLUG=demo --dart-define=MOBILE_SKIP_LOGIN=true
```

Otherwise Android Studio will keep launching a build that uses the default Android emulator URL.

## Important note

- Android emulator should use `http://10.0.2.2:8094`
- physical Android phone should use `http://<your-lan-ip>:8094`
- `localhost` and `10.0.2.2` will not work on a real phone over Wi-Fi

## Alternative for Android USB debugging

If you prefer USB debugging, you can reverse the port and keep the app URL aligned with your workstation:

```powershell
adb reverse tcp:8094 tcp:8094
flutter run --dart-define=MOBILE_API_BASE_URL=http://127.0.0.1:8094 --dart-define=MOBILE_TENANT_SLUG=demo
```

## Production note

Cleartext HTTP is enabled to support local development. Production deployments should use HTTPS through your configured domain, API gateway, or mobile edge endpoint.
