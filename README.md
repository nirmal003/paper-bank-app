# Paper Bank Receipt Box

React Native / Expo migration of the original Flutter Receipt Box app.

## Stack

- Expo SDK 54
- React Native 0.81
- NativeWind for styling
- Zustand for local state
- TypeScript

## Prerequisites

- Node.js 22.13+ required for pnpm 11 (22.x tested)
- Corepack enabled
- pnpm 11
- Android Studio for Android emulator/device builds
- Xcode for iOS builds on macOS

## Install

```powershell
cd C:\dev\paper-bank-app
corepack enable
pnpm install
```

If you use NVM on Windows, switch to a Node 22 release before installing:

```powershell
nvm use 22.23.1
```

If the project was moved and dependencies look broken, refresh them:

```powershell
cd C:\dev\paper-bank-app
Remove-Item -Recurse -Force node_modules
pnpm install
```

## Start The App

Run the Expo development server:

```powershell
cd C:\dev\paper-bank-app
pnpm start
```

Then:

- Scan the QR code with Expo Go on a phone
- Press `a` for Android emulator/device
- Press `i` for iOS simulator on macOS

## Mobile Notes

- This project uses Expo SDK 54.
- Use an Expo Go build that supports SDK 54 on your phone.
- The AdMob native ad card uses a native module, so Expo Go will not render real ads. In Expo Go the app only shows an explanatory placeholder for the ad slot.
- If QR scanning on a phone does nothing, first try tunnel mode:

```powershell
cd C:\dev\paper-bank-app
pnpm exec expo start --tunnel
```

- Make sure the phone and computer are on the same Wi-Fi if you are using normal LAN mode.
- If Expo Go still does not open the project, use one of these options instead:
  - Android Emulator or iOS Simulator
  - A development build on your device

## AdMob Setup

Copy the env template and fill in your real AdMob IDs:

```powershell
cd C:\dev\paper-bank-app
Copy-Item .env.example .env
```

Required values in `.env`:

- `ADMOB_ANDROID_APP_ID`
- `ADMOB_IOS_APP_ID`
- `EXPO_PUBLIC_ADMOB_ANDROID_NATIVE_ID`
- `EXPO_PUBLIC_ADMOB_IOS_NATIVE_ID`
- `EXPO_PUBLIC_ADS_ENABLED`
- `EXPO_PUBLIC_ADS_USE_TEST_IDS`

Recommended behavior:

- Keep `EXPO_PUBLIC_ADS_ENABLED=false` as the safe default until store verification is complete
- Set `EXPO_PUBLIC_ADS_ENABLED=true` and `EXPO_PUBLIC_ADS_USE_TEST_IDS=true` when you want to test native ads locally in a development build
- Set `EXPO_PUBLIC_ADS_ENABLED=false` for production builds until your store verification and ad setup are ready
- Only enable production ads after review by setting `EXPO_PUBLIC_ADS_ENABLED=true` and `EXPO_PUBLIC_ADS_USE_TEST_IDS=false`
- Use Google test ads in development only

Notes:

- When `EXPO_PUBLIC_ADS_ENABLED=false`, the AdMob plugin is omitted from the native build and ad surfaces stay hidden.
- If ads are enabled but `ADMOB_ANDROID_APP_ID` or `ADMOB_IOS_APP_ID` is missing, the app falls back to Google sample App IDs so local setup does not crash.
- After changing AdMob App IDs or Expo plugin config, rebuild the native app. Expo Go is not enough.

## Native Debug Builds

Android:

```powershell
cd C:\dev\paper-bank-app
pnpm android
```

iOS:

```powershell
cd C:\dev\paper-bank-app
pnpm ios
```

Notes:

- On first native run, Expo can generate `android/` and `ios/` automatically.
- iOS native builds require macOS + Xcode.
- Re-run the native build after changing AdMob App IDs, because those values live in native config.

## Local Release Builds

These are useful for testing production-like native behavior locally.

Android release build:

```powershell
cd C:\dev\paper-bank-app
pnpm exec expo run:android --variant release
```

iOS release build:

```powershell
cd C:\dev\paper-bank-app
pnpm exec expo run:ios --configuration Release
```

Test the JavaScript bundle in production mode:

```powershell
cd C:\dev\paper-bank-app
pnpm exec expo start --no-dev
```

For release testing with live ad units, make sure `.env` has:

- `EXPO_PUBLIC_ADS_ENABLED=true`
- `EXPO_PUBLIC_ADS_USE_TEST_IDS=false`
- real `EXPO_PUBLIC_ADMOB_*_NATIVE_ID` values
- real `ADMOB_*_APP_ID` values

## Store Builds With EAS

This project does not include `eas.json` yet. Configure EAS once, then build:

```powershell
npm install --global eas-cli
eas login
cd C:\dev\paper-bank-app
eas build:configure
eas build --platform android
eas build --platform ios
```

Notes:

- `eas build:configure` creates `eas.json` for this project.
- Android store builds are typically `.aab`.
- iOS store builds are created through Apple signing on EAS.

## Useful Commands

Type-check:

```powershell
cd C:\dev\paper-bank-app
pnpm exec tsc --noEmit
```

Run Expo on web:

```powershell
cd C:\dev\paper-bank-app
pnpm web
```
