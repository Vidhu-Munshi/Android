# Installation Guide

## 1. System prerequisites

| Tool | Version |
|---|---|
| Node | ≥ 18.0 |
| npm | ≥ 9.0 |
| Java JDK | 17 (for Android) |
| Android Studio | Hedgehog or newer (SDK 33+) |
| Xcode | 14+ (for iOS) |
| CocoaPods | 1.12+ |
| React Native CLI | included via `npx` |

Follow https://reactnative.dev/docs/environment-setup → **React Native CLI Quickstart**.

## 2. Clone and install

```bash
git clone <your-repo-url> SecureFaceAuth
cd SecureFaceAuth
npm install
```

If you encounter peer-dep warnings on Realm / vision-camera, run with `--legacy-peer-deps`.

## 3. Configure environment

```bash
cp .env.example .env
```

Leave AWS variables blank to run **fully offline**. To enable sync, follow `aws/README.md`
then paste your API Gateway URL into `.env`.

## 4. Download AI models

The TFLite models are not bundled (they're third-party). Fetch them with:

```bash
bash scripts/fetch-models.sh
```

This downloads BlazeFace, MobileFaceNet (INT8), and the anti-spoof CNN into `src/assets/models/`.

## 5. iOS — Pod install

```bash
cd ios
pod install
cd ..
```

Add to `ios/SecureFaceAuth/Info.plist`:
```xml
<key>NSCameraUsageDescription</key>
<string>Used for face authentication and liveness detection.</string>
```

## 6. Android permissions

`android/app/src/main/AndroidManifest.xml` should include:
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

Minimum SDK 26 (Android 8.0) — already set in `android/build.gradle`.

## 7. Run

```bash
# Start Metro
npm start

# In a second terminal — choose platform
npm run android
# or
npm run ios
```

## 8. First launch

1. App initializes encrypted Realm DB (key auto-generated in Keychain)
2. TFLite models are warmed up
3. Splash → Login
4. Tap **"Register new user"** to enroll your face
5. Return to Login and tap **"Authenticate"** to verify

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Realm not found` on iOS | `cd ios && pod install` again, clean build |
| Black camera screen | Ensure permission granted in OS Settings |
| `MobileFaceNet not loaded` | Re-run `scripts/fetch-models.sh` |
| Sync stuck in "syncing" | Check `AWS_API_GATEWAY_URL` in `.env` |
