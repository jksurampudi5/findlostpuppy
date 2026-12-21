# Firebase & Cloud Configuration — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Firebase Project** | `findlostpuppy` |
| **Edge Media Worker** | `https://findlostpuppy-media.findlostpuppy.workers.dev` |
| **Updated** | 2026-12-21 |

---

## 1. Firestore Collections
- `profiles/{uid}`: Owner profile (owner/admin only).
- `pets/{uid}`: Registered pet profile (owner/admin only).
- `missing_reports/{reportId}`: Safety & missing report (`SAFE` is owner/admin only; `LOST` is sanitized public).
- `sightings/{sightingId}`: Sanitized community sightings (`reporterPhone`, `reporterEmail`, `latitude`, `longitude` nulled).
- `adoption_pets/{petId}`: Regional adoption listings.
- `app_suggestions/{suggestionId}`: User feedback & feature requests synced to Admin Portal.

---

## 2. Firebase Console Configuration
1. **Authentication -> Sign-in method:** Enable **Google** (with Android debug & release SHA-1 fingerprints registered for `om.findlostpuppy.app`) — 100% free on the Firebase Spark plan (no paid SMS OTP required).
2. **Google Play Reviewer Access:** Assign `{ reviewer: true }` custom claim via Firebase Admin SDK (`admin.auth().setCustomUserClaims(uid, { reviewer: true })`) on the dedicated Play review account so reviewers can test outside India without a personal `+91` phone number.
2. **Authentication -> Settings -> Authorized domains:**
   - `localhost`
   - `jksurampudi5.github.io`
   - `findlostpuppy.firebaseapp.com`
3. **Firestore Database:** Production mode with `firebase.firestore.rules` deployed (deny-by-default).
4. **Media Storage:** Handled via **Cloudflare Worker + Cloudinary Authenticated Delivery** (no client-side secrets; Firebase Storage is not required).

---

## 3. Required Environment Variables (`.env`)
```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=findlostpuppy.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=findlostpuppy
VITE_FIREBASE_STORAGE_BUCKET=findlostpuppy.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_CLOUDINARY_CLOUD_NAME=ymrxc4mq
VITE_CLOUDINARY_FOLDER=findlostpuppy
VITE_CLOUDINARY_SECURE_FUNCTIONS=true
VITE_MEDIA_WORKER_URL=https://findlostpuppy-media.findlostpuppy.workers.dev
```
