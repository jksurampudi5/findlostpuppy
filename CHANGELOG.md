# Changelog — FindLostPuppy

All notable changes are tracked here by date in plain, easy-to-read bullet points.

---

## 2027-01-01 (Upcoming Release — `v1.0.18` / `versionCode 58`)

### Paw Memories & Pet Management
- **Simplified Paw Memories form (`PetDetails.tsx`):** Switching to **Paw Memories** now shows only **Pet Name** and read-only **Pet Owner** (hides Breed, Age, Gender, Size, Color, and Collar).
- **Mandatory pet photo (`PetDetails.tsx`):** Users must upload a pet photo for **both** Safe Pets and Paw Memories before saving.
- **Color-coded UI & midnight-slate glass polish (`PetDetails.css`, `PawMemoriesPage.css`):**
  - Replaced muddy brown fills with clean midnight-slate glass surfaces.
  - **Safe Pets** uses **Emerald Green** (`#22c55e`, `ACTIVE · SAFE` badge) across choice card, borders, shimmer lines, and icon tiles.
  - **Paw Memories** uses **Soft Lavender** (`#a78bfa`, `MEMORIAL` badge) across choice card, borders, shimmer lines, and icon tiles.
  - **Missing** uses **Coral Red** (`#ef4444`).
- **Smart post-save routing (`PetDetails.tsx`):**
  - Saving a **Safe Pet** goes to **Pet Safety** (*"My Pet is Safe"* / *"Pet is Not Safe"*).
  - Saving a **Paw Memory** skips **Pet Safety** and goes **directly to the Dashboard (`/homepage`)**.
- **Strict Safe vs. Memorial separation (`PetStatus.tsx`, `storageService.ts`, `firebaseSyncService.ts`):**
  - Fixed `syncPet()` so `destination` and `memoryStory` are always saved to Firestore.
  - Fixed `pullFromFirebase()` and `mergeCommunityData()` so Paw Memories are never overwritten or dropped after sync (even for real Firebase UIDs).
  - Excluded `PAW_MEMORIES` from **Safe Pets** on the Dashboard and stopped `getPetSafetyStatus()` / `isPetSafe()` from marking memorial pets as Safe.
  - Stopped `savePetProfile()` from auto-creating a `SAFE` report for Paw Memories.
- **Multiple Paw Memories without overwriting (`storageService.ts`, `firebaseSyncService.ts`, `firebase.firestore.rules`):**
  - Each Paw Memory now saves to its own unique Firestore document (`pets/{memoryId}`) instead of overwriting `pets/{ownerId}`.
  - Updated and deployed live Firestore rules for owner-scoped `PAW_MEMORIES` create/update/delete.
- **Cloudinary photo upload & 3-photo limit (`PawMemoriesPage.tsx`):**
  - Fixed missing index bug so each photo uploads as its own separate Cloudinary asset instead of overwriting photo #1.
  - Enforced **maximum 3 photos per Paw Memory** (minimum 1 photo kept on delete).
- **Simplified Paw Memories page (`PawMemoriesPage.tsx`):**
  - Clean 3-column table: **Owner Name** · **Pet Name** · **Album (1–3 Photos)** with clickable thumbnails side-by-side.
- **Clean weight labels (`dogBreeds.ts`):** Simplified Size Category options to `Under 5 kg`, `5 – 10 kg`, `10 – 25 kg`, `25 – 40 kg`, `Over 40 kg`.
- **Upgraded Pet Choice screen (`RegisteredPet.tsx`):**
  - Shows **Safe/Missing pet** (Green/Red) and **Paw Memories** (Lavender) separately with matching colors.
  - Clicking a Paw Memory opens `/paw-memories` directly (and view mode in `PetDetails.tsx` hides breed/age/size/color for memorial pets).
  - Added **`Pet Missing? Report Alert`** option beneath a Safe Pet.
  - Added **`Add New Pet`** button so users can always register another pet.
- **Per-user pet limits (`RegisteredPet.tsx`, `PetDetails.tsx`, `PawMemoriesPage.tsx`):**
  - Maximum **5 pets total** per account across all categories (**up to 3 Safe/Missing + up to 2 Paw Memories**).

### Security & Compliance
- **Hardened Firestore rules (deployed live):**
  - `isAdmin()` now requires `request.auth.token.email_verified == true`.
  - Locked disabled `adoption_pets` collection to `isAdmin()` only.
  - Added field/type/length validation on `app_suggestions` create.
- **Hardened Storage rules (saved locally; Storage not enabled on project):**
  - `isAdmin()` requires `email_verified == true`.
  - Locked `adoption-pets/**` and `adoption-flyers/**` to `isAdmin()` only.
  - Restricted `suggestions/` to `create` only for signed-in users (prevents overwriting others' screenshots).
- **HTTP security headers on Firebase Hosting (deployed live):**
  - Added `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Content-Security-Policy-Report-Only` to `firebase.json`.
- **Google Play compliance:**
  - Prepared `ACCESS_FINE_LOCATION` declaration ahead of **January 27, 2027** deadline (`Search nearby`, `Location tagging by user`, `Live tracking`, `Navigation`).
- **Git hygiene:** Added `.firebase/` to `.gitignore`; committed and merged security & hosting changes (`4f7437f`) to `main`.

---

## 2026-12-31
- Re-verified live URLs for both `findlostpuppy.web.app` and `jksurampudi5.github.io` (`200 OK` on app, `ads.txt`, and `app-ads.txt`).
- Confirmed live Google AdSense (`findlostpuppy.web.app` — `Getting ready`) and Google AdMob (`om.findlostpuppy.app` — `Getting ready`, `Limited ad serving`) dashboard statuses.

---

## 2026-12-28
- **Firebase Hosting deployment:** Configured `"hosting"` in `firebase.json` (`public: "dist"`, SPA rewrite) and deployed live to **https://findlostpuppy.web.app/**.
- **AdSense verification:** Added `public/ads.txt`, verified site ownership for `findlostpuppy.web.app`, removed old `jksurampudi5.github.io` from AdSense Sites, and requested review.
- **Play Store check:** Confirmed Android app `om.findlostpuppy.app` is live and public on Google Play Store.
