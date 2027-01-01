# Product Requirements Document (PRD) — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Product** | FindLostPuppy (`om.findlostpuppy.app`) |
| **Release Version** | `v1.0.18` (`versionCode 58`) |
| **Updated** | 2027-01-01 |
| **Platforms** | Android Native (Capacitor 8.5), Web / PWA (Firebase Hosting & GitHub Pages) |
| **Market** | India (Nationwide LGD State / District / Mandal / Village hierarchy) |

---

## 1. Executive Summary
FindLostPuppy is a privacy-first, community-powered lost pet recovery, sighting, and adoption platform built for Indian pet parents and rescuers. It bridges the critical first 48 hours of a pet going missing with instant SOS flyers, 3D map navigation, and verified community sightings while protecting user PII.

### Core Value Proposition
- **60-Second Missing Broadcast:** Convert a registered pet profile into a live missing alert with a shareable SOS flyer and public recovery link.
- **Zero-Leak Privacy:** Public listings mask phone numbers (`+91 86••••••48`) and emails (`j•••5@gmail.com`) and strip exact home GPS coordinates.
- **Indian Administrative Precision:** Location hierarchy mapped to Indian LGD data: **State -> District -> Mandal / Municipality -> Village / Locality**.
- **Offline-First Resilience:** LocalStorage draft persistence and a bounded media upload retry queue synced to Cloud Firestore and Cloudinary.

---

## 2. User Personas
- **Pet Parent:** Registers profile, location, and pet details; toggles pet safety between `SAFE` and `LOST`; shares SOS flyers.
- **Commuter / Spotter:** Captures quick sightings (`/capture`) with camera and GPS reverse geocoding.
- **Community Adopter / Caretaker:** Browses or posts regional adoption listings (`/adoption-details`) with verified Google account and `+91` mobile validation.
- **Administrator:** Monitors `profiles`, `pets`, `missing_reports`, `sightings`, `adoption_pets`, and `app_suggestions` in `/admin`, newest-first, and enforces Indian DPDP compliance.

---

## 3. Functional Requirements

### 3.1 Authentication & Onboarding
- **Google Sign-In & `+91` Phone Validation:** Powered by Firebase Auth (Spark free tier) and `@capacitor-firebase/authentication` with 10-digit `+91` Indian mobile validation and Firebase custom-claim (`reviewer: true`) Google Play reviewer access.
- **Affirmative Consent:** First-time users accept versioned Terms, Privacy Policy, Safety Disclaimer, and Community Guidelines (`/consent`) and confirm 18+ age before data submission.
- **Sequential Flow:** `/login` -> `/consent` (first-time) -> `/owner` -> `/location` -> `/choice` -> `/pet` / `/homepage`.

### 3.2 Owner Profile & Location
- **Owner Profile (`/owner`):** Read-only summary once saved; explicit `Modify Details / Photo` entry point; bounded photo-change quota.
- **Location (`/location`):** Auto-detects GPS on entry when fields are empty, triggers native Android Location Settings resolution if GPS is off, and keeps manual State/District/Mandal/Village selection available. Changing a parent clears child fields.

### 3.3 Pet Registration, Safety, Paw Memories & Recovery
- **Pet Choice (`/choice`) & Details (`/pet`):**
  - Supports **up to 5 pets total per account** across all categories (**max 3 active Safe/Missing + max 2 Paw Memories**).
  - Always exposes **`Add New Pet`** when under account limits, and shows **`Pet Missing? Report Alert`** beneath a Safe Pet.
  - Color-coded cards and input bars: **Emerald Green** (`Safe Pets` / `ACTIVE · SAFE`), **Coral Red** (`Missing`), and **Soft Lavender** (`Paw Memories` / `MEMORIAL`).
  - Pet photo upload is **mandatory** for both Safe Pets and Paw Memories.
  - Clean weight labels for Size Category: `Under 5 kg`, `5 – 10 kg`, `10 – 25 kg`, `25 – 40 kg`, `Over 40 kg`.
- **Paw Memories (`/paw-memories`):**
  - Minimal registration form: **Photo**, **Pet Name**, and read-only **Pet Owner** (no breed/age/gender/size/color/collar required).
  - Saving a Paw Memory skips **Pet Safety (`/alert`)** and routes directly to the **Dashboard (`/homepage`)**.
  - Stored as separate owner-scoped Firestore documents (`pets/{memoryId}` with `destination: 'PAW_MEMORIES'`) so memories never overwrite each other or Safe Pets.
  - Never shown in **Safe Pets** and never marked as **"My Pet is Safe"** (`getPetSafetyStatus()` / `isPetSafe()` exclude memorial pets).
  - Simplified 3-column album table (**Owner Name**, **Pet Name**, **Album** with **1–3 photos**, unique Cloudinary index per photo).
- **Mutual Exclusivity (`/alert`):** A living pet cannot be `LOST` and `SAFE` simultaneously. `LOST` commits only on alert form submission.
- **Homepage (`/homepage`):** Displays **Sightings**, **Safe Pets**, **Missing Pets**, and **Paw Memories** tabs (disabled adoption routes redirect to `/homepage`) with bounded modals and grouped sightings (`Sighting 1`, `Sighting 2`, ...).
- **3D Travel Tracker (`/navigate`):** MapLibre GL 3D navigation with turn cues and nearby sighting proximity.
- **Fast Capture (`/capture`):** One-tap camera sighting capture with automatic GPS reverse geocoding and offline queue fallback.
- **Adoptions (currently disabled):** Routes redirect to `/homepage` and Firestore/Storage rules are locked to verified admins until re-enabled.

### 3.4 Admin Operations (`/admin`)
- **Live Cloud Sync:** Auto-syncs Firestore collections (`profiles`, `pets`, `missing_reports`, `sightings`, `app_suggestions`, `adoption_pets`) on load, sorted newest-first.
- **Moderation & Audits:** Filterable `All / Missing Pets / Safe Pets` alerts table, hardened Indian residency purge (excluding `unverified`, admin, and reviewer accounts), audit logs, and Admin Shortcuts (`/admin/shortcuts`).

---

## 4. Security & Privacy Invariants
- **Deny-by-Default Firestore:** Private `profiles`, `pets` (`SAFE_PETS`), and `SAFE` reports are readable only by their owner or verified admin (`email_verified == true`). `PAW_MEMORIES` docs are readable by signed-in users and writable/deletable only by their `ownerId`. Disabled `adoption_pets` is locked to verified admins only. `app_suggestions` create is bounded and validated.
- **Signed Media Gateway:** All image uploads and deletions route through the authenticated Cloudflare Worker (`findlostpuppy-media.findlostpuppy.workers.dev`) using Firebase ID tokens.
- **Firebase Hosting Security Headers:** `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Content-Security-Policy-Report-Only` configured in `firebase.json` and deployed to `https://findlostpuppy.web.app/`.
- **Origin-Restricted Deletion:** Destructive Cloudinary deletion is permitted only from `https://jksurampudi5.github.io`, `https://findlostpuppy.web.app`, and the Capacitor Android app.
- **Android Hardening:** `android:allowBackup="false"` in `AndroidManifest.xml`, `targetSdkVersion = 36`, `ACCESS_FINE_LOCATION` Play Console declaration prepared for January 27, 2027 deadline, and client-side JPEG compression (`<= 1280px`, quality `0.75`).
