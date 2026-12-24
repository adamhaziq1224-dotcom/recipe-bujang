# RASA on Android

The Android app is the same React app, packed inside an Android "box" by [Capacitor](https://capacitorjs.com).
Change the interface in `src/` as usual, then rebuild. There is no second copy of the screens.

App id: `com.pantrypintar.app` (from the first name of the app, and final: changing it later would make it a different app to Android and Firebase).

## Build the APK

```powershell
npm install
npm run android:sync
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd android; .\gradlew.bat assembleDebug
```

Result: `android/app/build/outputs/apk/debug/app-debug.apk`

## AI recipes need a server

`server.ts` holds the Gemini key, and the key must never go inside the app: anyone can open an APK and read it.
So the app has to be told where the server is.

- **Hosted server:** put `VITE_API_BASE_URL="https://..."` in `.env`, then rebuild.
- **Testing with this PC** (emulator, or a phone connected by USB): put `GEMINI_API_KEY` in `.env`, run
  `npm run dev`, build with `npm run android:sync:localtest` instead of `android:sync`, then run
  `adb reverse tcp:3000 tcp:3000`. Repeat that last command whenever the phone reconnects.
  `adb` is in `%LOCALAPPDATA%\Android\Sdk\platform-tools`.

On a host, run `npm run build` once, then start with `NODE_ENV=production npm start`. The server uses the host's `PORT`.

## Google sign-in needs Firebase to know the app

In the [Firebase console](https://console.firebase.google.com), project `gen-lang-client-0928105904`:

1. Project settings > General > Your apps > Add app > Android.
2. Package name: the app id above.
3. Debug signing certificate SHA-1: from `keytool`, see below.
4. Authentication > Sign-in method: check that Google is enabled.
5. Download `google-services.json` into `android/app/`, then rebuild. Without that file the build uses the
   settings in `firebase-applet-config.json`.

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -storepass android -alias androiddebugkey
```

Every PC has its own debug SHA-1, and a release build has another. Add each one you use.
