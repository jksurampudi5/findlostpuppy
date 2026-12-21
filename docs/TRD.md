# Technical Requirements Document (TRD) — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **System** | FindLostPuppy Client, Android Bridge & Edge Gateway |
| **Version** | `v1.0.17` (`versionCode 57`) |
| **Updated** | 2026-12-21 |
| **Frontend Stack** | React 19.2.8, TypeScript 6.0.2, Vite 8.2.2, React Router 7.18.3 |
| **Android Bridge** | Capacitor 8.5.2, Gradle 8.14.3, Java 21 |
| **Cloud & Edge** | Firebase 12.19.0 (Auth & Firestore), Cloudflare Workers (`wrangler 4.143.1`), Cloudinary Admin/Upload API |

---

## 1. System Architecture
```
[Client: React 19 + Vite + Capacitor 8 Android]
   ├── Firebase Auth (Google OAuth + Reviewer Custom Claims)
   ├── Cloud Firestore (profiles, pets, missing_reports, sightings, adoption_pets, app_suggestions)
   └── Cloudflare Worker (findlostpuppy-media.findlostpuppy.workers.dev)
         └── Signed Cloudinary Upload / Authenticated Delivery / Origin-Restricted Delete
```

---

## 2. Frontend & Native Stack
- **UI & Styling:** Custom Obsidian Titanium design system (`src/index.css`, `src/App.css`), `lucide-react` (`1.42.0`), `gsap` (`3.15.0`), `canvas-confetti` (`1.9.4`).
- **Maps & Geo:** `maplibre-gl` (`6.23.0`), `@turf/boolean-point-in-polygon` (`7.4.0`), `@capacitor/geolocation` (`8.2.2`), `@capgo/capacitor-nativegeocoder` (`8.0.48`), bundled Indian LGD JSON/GeoJSON datasets.
- **Native Plugins:** `@capacitor/app` (`8.1.2`), `@capacitor-firebase/authentication` (`8.5.2`), `@capacitor-community/text-to-speech` (`8.0.2`).
- **Static Checks:** `tsc -b`, `oxlint` (`1.79.0`), `verify:firestore-privacy`, `verify:cloudinary-privacy`.

---

## 3. Local Storage & Reactivity (`src/services/storageService.ts`)
- **Primary Keys:** `findlostpuppy_active_user`, `findlostpuppy_profiles_v1`, `findlostpuppy_pets_v1`, `findlostpuppy_reports_v1`, `findlostpuppy_sightings_v1`, `findlostpuppy_adoption_pets_v1`, `findlostpuppy_suggestions_v1`, `findlostpuppy_consent_v1`.
- **Tombstones:** Deleted user, pet, report, and sighting IDs are persisted locally so cloud merges never resurrect deleted records.
- **Events:** `findlostpuppy_reports_updated`, `findlostpuppy_adoption_pets_updated`, `findlostpuppy_session_updated`, `storage`.

---

## 4. Authenticated Media Pipeline (`worker/index.ts` & `storageBucketService.ts`)
- **Upload Flow:** Client compresses image (`compressImage`) -> `POST /media/authorize` (Firebase JWT verified via Google JWKS) -> direct signed upload to Cloudinary (`type: 'authenticated'`) -> `POST /media/finalize` returns signed `s--...--/f_auto,q_auto` URL.
- **Deletion Flow:** `/media/delete`, `/account/media-cleanup`, and `/media/reset` verify Firebase JWT + ownership/admin claims AND enforce `isAllowedDeletionOrigin` (`*.github.io` and Capacitor Android origins only).
- **Offline Queue:** Up to 10 compressed images queued in `findlostpuppy_media_queue_v1` and flushed automatically when online.

---

## 5. Build & Verification Commands
- `npm run dev` — Local Vite dev server (`http://localhost:5173`)
- `npm run verify:firestore-privacy` — Verifies Firestore & location privacy invariants
- `npm run verify:cloudinary-privacy` — Verifies signed media & deletion invariants
- `npm run worker:check` — Dry-run bundle check for `worker/index.ts`
- `npm run build:android && npm run sync:android` — Validates Firebase env, typechecks, builds `dist/`, and copies assets to Android
- `./gradlew bundleRelease` — Produces signed `android/app/build/outputs/bundle/release/app-release.aab`
