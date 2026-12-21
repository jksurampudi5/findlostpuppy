# Security & Privacy Audit Report — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Audit Status** | Remediated & Production Hardened |
| **Release** | `v1.0.13` (`versionCode 52`, `om.findlostpuppy.app`) |
| **Updated** | 2026-12-21 |

---

## 1. Executive Summary
All critical and high-risk findings from the initial security audit have been remediated in the production codebase and deployed infrastructure:
- **Zero Client Secrets:** All Cloudinary API keys/secrets and KVDB relay code have been removed from the client bundle.
- **Authenticated Edge Media Gateway:** `worker/index.ts` (`findlostpuppy-media.findlostpuppy.workers.dev`) verifies Firebase ID tokens via Google JWKS before issuing upload signatures, returning signed `authenticated` delivery URLs, or deleting assets.
- **Origin-Gated Media Deletion:** Destructive Cloudinary endpoints (`/media/reset`, `/media/delete`, `/account/media-cleanup`) are restricted strictly to `https://jksurampudi5.github.io` and Capacitor Android (`https://localhost`, `http://localhost`, `capacitor://localhost`).
- **Firestore Deny-by-Default:** `firebase.firestore.rules` enforces owner/admin-only access on `profiles`, `pets`, and `SAFE` reports, and requires sanitized fields on public `LOST` reports and `sightings`.

---

## 2. Verified Security Controls

| Control | Verification | Status |
| :--- | :--- | :--- |
| **Firestore Privacy Rules** | `npm run verify:firestore-privacy` | Passed |
| **Cloudinary Media & Deletion** | `npm run verify:cloudinary-privacy` | Passed |
| **Worker Bundle & Secrets** | `npm run worker:check` + Cloudflare Secrets (`CLOUDINARY_*`) | Deployed |
| **Android Backup Disabled** | `android:allowBackup="false"` in `AndroidManifest.xml` | Enforced |
| **PII & Coordinate Stripping** | Phones/emails masked; `latitude`/`longitude` nulled in public docs | Enforced |
| **Phone OTP & Lockout Audits** | `+91` 10-digit validation, SMS quota (10/day), 24h lockout audit log | Enforced |

---

## 3. Ongoing Operational Practices
1. Run `npm run verify:firestore-privacy` and `npm run verify:cloudinary-privacy` before every release build.
2. Never commit `.env`, `android/key.properties`, or service-account credentials.
3. Monitor Admin Portal **Security & Audits** tab for OTP lockouts, daily SMS quota usage, and non-Indian account purges.
