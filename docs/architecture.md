# System Architecture Blueprint — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Version** | `v1.0.16` (`versionCode 55`) |
| **Updated** | 2026-12-21 |
| **Web Deployment** | GitHub Actions -> `https://jksurampudi5.github.io/findlostpuppy/` |
| **Android Package** | `om.findlostpuppy.app` (Capacitor 8.5.2) |

---

## 1. High-Level Architecture
```
+---------------------------------------------------------------+
| Client SPA: React 19.2.8 + TypeScript 6.0.2 + Vite 8.2.2      |
| Wrapped for Android via Capacitor 8.5.2 (https://localhost)   |
+-------------------------------+-------------------------------+
          |                     |                     |
          v                     v                     v
+-------------------+ +-------------------+ +-------------------+
| Firebase Auth     | | Cloud Firestore   | | Cloudflare Worker |
| Google Sign-In    | | Deny-by-Default   | | Signed Cloudinary |
| & Reviewer Claims | | 6 Collections     | | Upload & Delivery |
+-------------------+ +-------------------+ +-------------------+
```

---

## 2. Core Architectural Boundaries
1. **Privacy Partitioning:** Private fields (full address, exact coordinates, raw phone/email) live only in owner/admin-scoped `profiles/{uid}`, `pets/{uid}`, and `SAFE` reports. Public `LOST` reports and `sightings` strip coordinates and mask contact details.
2. **Offline-First Repository (`storageService.ts`):** Reads/writes immediately to `localStorage` with transactional updates and tombstone tracking, then synchronizes asynchronously with Cloud Firestore.
3. **Edge Media Security (`worker/index.ts`):** No Cloudinary API secret is ever bundled in the client. The Cloudflare Worker verifies Firebase ID tokens before issuing upload signatures, signing delivery URLs, or executing deletions.
4. **Origin-Gated Destruction:** Cloudinary deletion endpoints (`/media/reset`, `/media/delete`, `/account/media-cleanup`) accept requests only from `https://jksurampudi5.github.io` and Capacitor Android origins (`https://localhost`, `http://localhost`, `capacitor://localhost`).
5. **Indian LGD Geo-Engine:** Bundled state/district/subdistrict/locality JSON and GeoJSON boundaries power offline-capable hierarchical validation and reverse-geocoded street/village resolution.
