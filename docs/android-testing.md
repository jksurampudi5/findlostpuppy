# Android Release & Build Guide — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Package ID** | `om.findlostpuppy.app` |
| **Current Version** | `1.0.17` (`versionCode 57`) |
| **Production Status** | Production Access Granted (2026-12-21) |
| **Toolchain** | Capacitor 8.5.2, Gradle 8.14.3, Java 21 |

---

## 1. Local Web & Device Verification
Start the local dev server at `http://localhost:5173/`:
```sh
npm run dev
```
Run contract and layout checks before building:
```sh
npm run verify:firestore-privacy
npm run verify:cloudinary-privacy
npm run worker:check
```

---

## 2. Signed Production `.aab` Build Steps
1. **Bump version (when uploading a new Play Console release):** Update `versionCode` and `versionName` in `android/app/build.gradle` and `package.json`.
2. **Build web assets & sync Capacitor:**
   ```sh
   npm run build:android
   npm run sync:android
   ```
   This runs `validate_firebase_env.mjs`, `tsc -b`, `vite build` (`CAPACITOR_BUILD=true`), `npx cap copy android`, and `verify_android_assets.mjs`.
3. **Generate signed release bundle:**
   ```sh
   JAVA_HOME="/Library/Java/JavaVirtualMachines/jdk-21.jdk/Contents/Home" ./android/gradlew -p android bundleRelease
   ```
4. **Output artifact:**
   - `android/app/build/outputs/bundle/release/app-release.aab` (signed via `android/key.properties`).

---

## 3. Play Console Release Checklist
- Verify `android:allowBackup="false"` in `AndroidManifest.xml`.
- Verify Google Sign-In SHA-1 (Play App Signing + upload key) is registered in Firebase Console.
- Test on a physical Android device: Google Sign-In, `+91` phone validation, GPS location detection, camera capture, Travel Tracker 3D map (`/tracko-v2` / `BetterDashV2Page`), AdMob banner, and Admin Portal sync.
