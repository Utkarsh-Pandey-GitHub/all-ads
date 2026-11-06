# Android development on a USB phone

The native Expo development client includes the installed-app picker, SecureStore, image/document pickers, and SVG animations. It is separate from Expo Go.

## Current verified build

- Package: `com.adopsai.app`, version 1.0.0, debug signing.
- Compiled with Java 17 and Android SDK 36 for arm64; installed and launched on the connected A059 running Android 16.
- APK: `artifacts/adops-ai-development.apk` (about 62 MB).
- Verified native bundle startup, rendered landing screen, no React Native JS or Android runtime errors in the inspected startup logs, and USB forwards for API/Metro.
- Advertiser credentials and full authenticated workflows were not exercised on the device during this check.

## Start another session

Enable USB debugging, connect the phone, and authorize the computer. From the repository root, use separate terminals:

```sh
npm run api
npm run android:dev
```

Then launch the installed app with:

```sh
npm run android:usb
```

This forwards device localhost ports 3001 and 8083 to the computer. The default API URL is `http://localhost:3001/api/v1`; no LAN address is needed. If multiple devices are connected, set `ANDROID_SERIAL`. If `EXPO_PUBLIC_API_URL` is configured, it takes precedence over this default.

## Rebuild after native dependency or configuration changes

Install Java 17 and the Android SDK and set `JAVA_HOME` / `ANDROID_HOME` for your machine, then:

```sh
npm run android -w @adops/client -- --device --no-bundler
npm run android:usb
```

For this Mac, the toolchain paths are `/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home` and `/opt/homebrew/share/android-commandlinetools`. Ordinary TypeScript/UI edits reload through Metro without rebuilding the APK. This development APK requires Metro; it is not a standalone production release.

## Phone layout

Small screens use bottom navigation with a More sheet, searchable platform selection, scrollable forms, keyboard-safe sign-in, safe area insets, and 48-point minimum primary controls. Tablet/desktop widths retain the sidebar. WBR supports both overall and platform selection; other performance metrics remain platform-specific.
