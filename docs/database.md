# Firestore Collections & Schema — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Database** | Google Cloud Firestore (Default Database, Production Mode) |
| **Version** | `v1.0.17` |
| **Updated** | 2026-12-21 |

---

## 1. Security & Modeling Model
- **Deny-by-Default:** `match /{document=**} { allow read, write: if false; }` is enforced at the root of `firebase.firestore.rules`.
- **SCD Type 1 & Hard Deletes:** Owner `profiles/{uid}`, `pets/{uid}`, and `missing_reports/{uid}` overwrite in place; deletions are hard deletes across local tombstones and Firestore.

---

## 2. Active Firestore Collections

### 1. `profiles/{uid}` (Private — Owner or Admin Only)
- `id`, `userId`, `fullName`, `email`, `phone` (`+91` 10-digit)
- `state`, `district`, `mandalOrMunicipality`, `city` (Village/Home Base), `street`, `pinCode`
- `stateCode`, `districtCode`, `subDistrictCode`, `localityCode`
- `latitude`, `longitude`, `approximateArea`, `hasLocationConsent`
- `photo` (signed Cloudinary URL), `photoChangeCount`, `photoChangeMonth`, `updatedAt`

### 2. `pets/{uid}` (Private — Owner or Admin Only)
- `id`, `ownerId`, `name`, `breed`, `gender`, `age`, `size`, `color`
- `distinguishingMarks`, `collarInfo`, `primaryPhoto`, `photos[]`
- `createdAt`, `updatedAt`

### 3. `missing_reports/{reportId}` (Public only when `status == 'LOST'` & sanitized)
- `id`, `dogId`, `ownerId`, `status` (`'LOST' | 'SAFE'`)
- `dog` (embedded pet traits + signed photo URLs)
- `ownerApproximateLocation`, `lastKnownLocation`, `dateLost`, `timeLost`, `additionalNotes`
- `contactMechanism`: `showPhone`, `showEmail`, `safeContactPhone` (`""` in public `LOST` docs), `safeContactEmail` (`""` in public `LOST` docs)
- `lastKnownLatitude` / `lastKnownLongitude` (`null` in public docs)
- `sightingCount`, `createdAt`, `updatedAt`

### 4. `sightings/{sightingId}` (Sanitized Public Recovery Feed)
- `id`, `reportId`, `dogName`, `date`, `time`, `location`, `description`
- `photo`, `photos[]`, `state`, `district`, `mandal`, `village`, `pinCode`
- `reporterPhone`: `null`, `reporterEmail`: `null`, `latitude`: `null`, `longitude`: `null` (stripped from public docs)
- `createdAt`

### 5. `adoption_pets/{petId}` (Community Adoption Listings)
- `id`, `ownerId`, `petName`, `breed`, `age`, `gender`, `size`, `description`
- `state`, `district`, `city`, `photo`, `photos[]`, `status` (`'AVAILABLE' | 'ADOPTED'`)
- Caretaker contact masked in public views; Google Sign-In and `+91` mobile format validated before listing creation.
- `createdAt`, `updatedAt`

### 6. `app_suggestions/{suggestionId}` (User Feedback -> Admin Portal)
- `id`, `title`, `description`, `category` (`feature | improvement | ui_ux | bug | praise`)
- `status` (`NEW | REVIEWED | PLANNED | COMPLETED`), `rating`, `userName`, `userEmail`, `pageUrl`, `createdAt`
