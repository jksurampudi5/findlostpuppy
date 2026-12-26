# FindLostPuppy — QA Audit Report

**Date:** 2026-12-26  
**Repository:** `https://github.com/jksurampudi5/findlostpuppy`  
**Branches:** `fixes` → `main`  
**Web App:** `https://jksurampudi5.github.io/findlostpuppy/`  
**Android Package:** `om.findlostpuppy.app` (`1.0.18`, versionCode `58` — live on both Production & Open Testing)

---

## 1. Automated Check Results

| Check | Result | Notes |
| --- | --- | --- |
| `tsc -b` (TypeScript) | **PASS** | 0 errors across all 28 pages, 30+ components, 19 services |
| `vite build` (Production Web) | **PASS** | Built cleanly in 2.31s (`__dirname` warning eliminated) |
| `npm run lint` (`oxlint`) | **PASS** | 0 errors, 170 warnings across 206 files |
| `npm run verify:firestore-privacy` | **PASS** | Firebase, location, and Android privacy contracts verified |
| `npm run verify:cloudinary-privacy` | **PASS** | Cloudinary authenticated-media & deletion contracts verified |
| `node --test scripts/unit/*.test.mjs` | **PARTIAL** | `scripts/unit/storage_recovery.test.mjs` failed due to unmocked `../utils/indianRegionValidator` dependency |

---

## 2. Bugs Found & Fixed (Merged to `main`)

| # | Area / File | Issue | Root Cause | Fix | Commit |
| --- | --- | --- | --- | --- | --- |
| 1 | `src/components/SuggestionWidget.tsx` | Play Store "Rate on Play Store" link did not show public ratings | Link still contained old Early Access/testing token `&ah=6AkRSsY1key8_VyeUYB02AhzUpg`; `aria-label`/toast said `Early Access` | Removed `&ah=...` token so button opens clean public listing (`id=om.findlostpuppy.app&hl=en-US`); updated label & toast | `03ec7df` |
| 2 | `src/pages/PetStatus.tsx:58` | Duplicate typo in admin email check | `'jksurmpudi5@gmail.com'` (missing `a`) listed alongside `'jksurampudi5@gmail.com'` | Removed typo | `03ec7df` |
| 3 | `android/app/proguard-rules.pro` | R8 release build failed on optional Facebook Auth classes | `@capacitor-firebase/authentication` references optional Facebook SDK; Capacitor plugins use reflection | Added `-dontwarn com.facebook.**` and keep rules; kept R8 **enabled** for Google Play's **Feb 2027** deadline | `03ec7df` |
| 4 | `vite.config.ts:43` | Vite native config deprecation warning | Used `__dirname` instead of `import.meta.dirname` | Replaced with `import.meta.dirname` | `d26e744` |

---

## 3. Verified Live Status

### Google Play Console (`om.findlostpuppy.app`)
- **Production:** `1.0.18 (58)` **Active** at 100% rollout (published Dec 25, 2026).
- **Open Testing:** `1.0.18 (58)` **Active** for unlimited testers in India (released Dec 25, 2026 8:40 PM).
- **Closed Testing (`alpha`):** Older `54 (1.0.15)` (Dec 10).
- **Internal Testing:** Older `9 (1.0.8.0)` (Sep 17).
- **Policy Status:** 0 policy issues, 12/12 App Content declarations complete.
- **Warning (non-blocking until Feb 2027):** R8 optimization warning on `58 (1.0.18)`.
- **Play Store ratings note:** Live listing shows `10+ Downloads` with no Ratings & Reviews section yet. Ratings left by users opted into Open/Closed testing stay private in Play Console → *Testing feedback*; public star ratings appear after enough non-testing Production reviews accumulate.

### Live Web App (`https://jksurampudi5.github.io/findlostpuppy/`)
- **Errors:** None on initial load.
- **Warning:** `[Firebase] fetchAllAdoptionPets notice: FirebaseError: Missing or insufficient permissions.` (repo rules already allow `read: if true;` on `adoption_pets` — requires `npx firebase-tools deploy --only firestore:rules`).
- **Minor browser issues:** Quirks Mode (third-party iframe/ad script; `index.html` has valid `<!doctype html>`), CSP blocking `eval`, `@import` ordering warnings (none in `src/`).

---

## 4. Remaining Items Requiring Owner Decision / Action

1. **New users seeing empty Safe Pets / Paw Memories / Missing Pets on `/homepage`:**
   - **Root cause:** `firebase.firestore.rules:45-49` restricts `/pets/{userId}` to `owns(userId) || isAdmin()`, `firebaseSyncService.ts:760-795` only fetches `pets/{uid}` for non-admin users, and `PawMemoriesPage.tsx:46-52` filters memories to `ownerId === user.id || user.isAdmin`.
   - **Action needed:** Confirm whether **Safe Pets** and **Paw Memories** should become **public to all signed-in users** or stay **owner-only**. Not changed automatically to preserve user privacy.
2. **Deploy Firestore security rules:**
   - Run `npx firebase-tools deploy --only firestore:rules` to clear the `fetchAllAdoptionPets` permission warning.
3. **Fix test fixture mock:**
   - Add mock for `../utils/indianRegionValidator` in `scripts/unit/storage_recovery.test.mjs`.
4. **Android device verification:**
   - Not tested on a physical Android device in this session (web + Play Console audited only). Recommend smoke-testing the R8-minified `1.0.18 (58)` build on device.
