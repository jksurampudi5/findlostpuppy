# FindLostPuppy — App Context & Architecture Dossier

| Metadata | Value |
| :--- | :--- |
| **Application** | FindLostPuppy (`om.findlostpuppy.app`) |
| **Version** | `v1.0.17` (`versionCode 57`) |
| **Updated** | 2026-12-21 |
| **Production URL** | `https://jksurampudi5.github.io/findlostpuppy/` |

---

## 1. System Overview
**FindLostPuppy** is a privacy-first, real-time lost pet recovery, sighting, and community adoption platform built for Indian pet parents and animal rescuers. It combines Indian LGD administrative geo-precision with zero-leak PII masking, offline-first resilience, and authenticated cloud sync.

---

## 2. Technology Stack

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19.2.8, TypeScript 6.0.2, Vite 8.2.2, React Router 7.18.3 | Responsive SPA (`320px–1440px+`), Obsidian Titanium UI, 3D MapLibre GL |
| **Mobile Runtime** | Capacitor 8.5.2, Gradle 8.14.3, Java 21 | Android WebView container (`android:allowBackup="false"`) |
| **Auth & Database** | Firebase 12.19.0 (Auth + Cloud Firestore) | Google Sign-In (Spark free tier), `+91` validation, `reviewer: true` custom claim, 6 deny-by-default collections |
| **Media Gateway** | Cloudflare Worker (`wrangler 4.143.1`) + Cloudinary | Signed uploads, `authenticated` delivery URLs, origin-gated deletion |
| **Location & Maps** | MapLibre GL 6.23.0, Turf.js 7.4.0, Capacitor Geolocation | Native GPS + Indian State/District/Mandal/Village hierarchy |

---

## 3. Security & Privacy Invariants
1. **PII Masking:** Public views mask phone numbers (`+91 86••••••48`) and emails (`j•••5@gmail.com`).
2. **No Exact Coordinates:** `latitude`, `longitude`, and home door numbers are stripped from public Firestore `missing_reports` and `sightings`.
3. **Firestore Deny-by-Default:** Private `profiles`, `pets`, and `SAFE` reports are readable only by their owner or admin.
4. **Origin-Gated Cloudinary Deletion:** `/media/reset`, `/media/delete`, and `/account/media-cleanup` in `worker/index.ts` allow deletion only from `https://jksurampudi5.github.io` and Capacitor Android origins.
5. **State Mutual Exclusivity:** A pet cannot be `LOST` and `SAFE` simultaneously; `LOST` commits only upon submitting `/alert`.
6. **Client Compression:** All photos are compressed (`<= 1280px`, JPEG 0.75) before local persistence or upload.

---

## 4. Navigation & Screen Map

| Step | Screen | Route | File |
| :--- | :--- | :--- | :--- |
| **01** | Consent & Legal | `/consent` | `src/pages/ConsentPage.tsx` |
| **02** | Owner Profile | `/owner` | `src/pages/OwnerProfile.tsx` |
| **03** | Location Hierarchy | `/location` | `src/pages/Location.tsx` |
| **04** | Pet Choice | `/choice` | `src/pages/RegisteredPet.tsx` |
| **05** | Pet Details | `/pet` | `src/pages/PetDetails.tsx` |
| **06** | Community Homepage | `/homepage` | `src/pages/PetStatus.tsx` |
| **07** | Report Lost Alert | `/alert` | `src/pages/PetSafety.tsx` |
| **08** | 3D Travel Tracker | `/navigate` | `src/pages/DogNavigationPage.tsx` |
| **09** | Fast Capture | `/capture` | `src/pages/CapturePetPage.tsx` |
| **10** | Adoption Listing | `/adoption-details` | `src/pages/AdoptionDetailsPage.tsx` |
| **11** | Privacy Policy | `/privacy` | `src/pages/PrivacyPolicyPage.tsx` |
| **12** | Admin Operations | `/admin` | `src/pages/AdminDashboardPage.tsx` |

---

## 5. Admin Operations (`/admin`)
- Auto-syncs Firestore collections (`profiles`, `pets`, `missing_reports`, `sightings`, `adoption_pets`, `app_suggestions`) on open, sorted newest-first.
- Provides `All / Missing Pets / Safe Pets` alert filters, hardened `+91` residency purge (protecting admin, reviewer, and `unverified` accounts), activity audit logs, and Admin Shortcuts (`/admin/shortcuts`).
