# Product Requirements Document (PRD) — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Product** | FindLostPuppy (`om.findlostpuppy.app`) |
| **Release Version** | `v1.0.15` (`versionCode 54`) |
| **Updated** | 2026-12-21 |
| **Platforms** | Android Native (Capacitor 8.5), Web / PWA (GitHub Pages) |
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

### 3.3 Pet Registration, Safety & Recovery
- **Pet Choice (`/choice`) & Details (`/pet`):** Single registered pet flow with `Remove Pet` and `Skip to Dashboard`.
- **Mutual Exclusivity (`/alert`):** A pet cannot be `LOST` and `SAFE` simultaneously. `LOST` commits only on alert form submission.
- **Homepage (`/homepage`):** Displays **Sightings**, **Safe Pets**, **Missing Pets**, and **Adoption** tabs with bounded modals and grouped sightings (`Sighting 1`, `Sighting 2`, ...).
- **3D Travel Tracker (`/navigate`):** MapLibre GL 3D navigation with turn cues and nearby sighting proximity.
- **Fast Capture (`/capture`):** One-tap camera sighting capture with automatic GPS reverse geocoding and offline queue fallback.
- **Adoptions (`/adoption-details`):** 3-state regional scoping and caretaker `+91` mobile validation.

### 3.4 Admin Operations (`/admin`)
- **Live Cloud Sync:** Auto-syncs Firestore collections (`profiles`, `pets`, `missing_reports`, `sightings`, `app_suggestions`, `adoption_pets`) on load, sorted newest-first.
- **Moderation & Audits:** Filterable `All / Missing Pets / Safe Pets` alerts table, hardened Indian residency purge (excluding `unverified`, admin, and reviewer accounts), audit logs, and Admin Shortcuts (`/admin/shortcuts`).

---

## 4. Security & Privacy Invariants
- **Deny-by-Default Firestore:** Private `profiles`, `pets`, and `SAFE` reports are readable only by their owner or admin.
- **Signed Media Gateway:** All image uploads and deletions route through the authenticated Cloudflare Worker (`findlostpuppy-media.findlostpuppy.workers.dev`) using Firebase ID tokens.
- **Origin-Restricted Deletion:** Destructive Cloudinary deletion is permitted only from `https://jksurampudi5.github.io` and the Capacitor Android app.
- **Android Hardening:** `android:allowBackup="false"` in `AndroidManifest.xml` and client-side JPEG compression (`<= 1280px`, quality `0.75`).
