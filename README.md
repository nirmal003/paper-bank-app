# Receipt Box RN

React Native / Expo migration of the original Flutter Receipt Box app.

## Stack

- Expo SDK 54
- React Native 0.81
- NativeWind for styling
- Zustand for local state
- TypeScript

## Prerequisites

- Node.js 22.x tested
- Corepack enabled
- pnpm 11
- Android Studio for Android emulator/device builds
- Xcode for iOS builds on macOS

## Install

```powershell
cd C:\dev\receipt-box-rn
corepack enable
pnpm install
```

If the project was moved and dependencies look broken, refresh them:

```powershell
cd C:\dev\receipt-box-rn
Remove-Item -Recurse -Force node_modules
pnpm install
```

## Start The App

Run the Expo development server:

```powershell
cd C:\dev\receipt-box-rn
pnpm start
```

Then:

- Scan the QR code with Expo Go on a phone
- Press `a` for Android emulator/device
- Press `i` for iOS simulator on macOS

## Mobile Notes

- This project uses Expo SDK 54.
- Use an Expo Go build that supports SDK 54 on your phone.
- The AdMob banner is a native module, so Expo Go will not render real ads. In Expo Go the app only shows an explanatory placeholder for the ad slot.
- If QR scanning on a phone does nothing, first try tunnel mode:

```powershell
cd C:\dev\receipt-box-rn
pnpm exec expo start --tunnel
```

- Make sure the phone and computer are on the same Wi-Fi if you are using normal LAN mode.
- If Expo Go still does not open the project, use one of these options instead:
  - Android Emulator or iOS Simulator
  - A development build on your device

## AdMob Setup

Copy the env template and fill in your real AdMob IDs:

```powershell
cd C:\dev\receipt-box-rn
Copy-Item .env.example .env
```

Required values in `.env`:

- `ADMOB_ANDROID_APP_ID`
- `ADMOB_IOS_APP_ID`
- `EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID`
- `EXPO_PUBLIC_ADMOB_IOS_BANNER_ID`
- `EXPO_PUBLIC_ADS_USE_TEST_IDS`

Recommended behavior:

- Keep `EXPO_PUBLIC_ADS_USE_TEST_IDS=true` while developing
- Set `EXPO_PUBLIC_ADS_USE_TEST_IDS=false` for production or release testing
- Use Google test ads in development only
- Use your real AdMob banner IDs only in production-style builds

Notes:

- If `ADMOB_ANDROID_APP_ID` or `ADMOB_IOS_APP_ID` is missing, the app falls back to Google sample App IDs so local setup does not crash, but you must replace them before shipping.
- After changing AdMob App IDs or Expo plugin config, rebuild the native app. Expo Go is not enough.

## Native Debug Builds

Android:

```powershell
cd C:\dev\receipt-box-rn
pnpm android
```

iOS:

```powershell
cd C:\dev\receipt-box-rn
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
cd C:\dev\receipt-box-rn
pnpm exec expo run:android --variant release
```

iOS release build:

```powershell
cd C:\dev\receipt-box-rn
pnpm exec expo run:ios --configuration Release
```

Test the JavaScript bundle in production mode:

```powershell
cd C:\dev\receipt-box-rn
pnpm exec expo start --no-dev
```

For release testing with live ad units, make sure `.env` has:

- `EXPO_PUBLIC_ADS_USE_TEST_IDS=false`
- real `EXPO_PUBLIC_ADMOB_*_BANNER_ID` values
- real `ADMOB_*_APP_ID` values

## Store Builds With EAS

This project does not include `eas.json` yet. Configure EAS once, then build:

```powershell
npm install --global eas-cli
eas login
cd C:\dev\receipt-box-rn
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
cd C:\dev\receipt-box-rn
pnpm exec tsc --noEmit
```

Run Expo on web:

```powershell
cd C:\dev\receipt-box-rn
pnpm web
```
