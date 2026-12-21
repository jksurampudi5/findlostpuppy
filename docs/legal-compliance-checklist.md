# Legal & Play Store Compliance Checklist — FindLostPuppy

| Metadata | Value |
| :--- | :--- |
| **Release** | `v1.0.17` (`versionCode 57`, `om.findlostpuppy.app`) |
| **Updated** | 2026-12-21 |
| **Jurisdiction** | India (DPDP Act, 2023) & Google Play Console Policies |

---

## 1. Implemented Compliance Controls
- **Affirmative Versioned Consent (`/consent`):** Users must explicitly accept Terms & Conditions, Privacy Policy, Platform Safety Disclaimer, and Community Guidelines, and confirm they are **18+ years old** before submitting personal data. Version bumps require renewed consent.
- **Data Minimization & PII Masking:** Public missing-pet and sighting views mask phone numbers and emails and omit exact home addresses and GPS coordinates.
- **Authenticated Media Deletion:** Account deletion and media cleanup execute through the authenticated Cloudflare Worker (`findlostpuppy-media.findlostpuppy.workers.dev`) to remove user-owned Cloudinary assets and Firestore records.
- **No Ad Trackers:** Zero third-party advertising SDKs or behavioral tracking.
- **In-App & Web Privacy Policy:** Accessible at `/privacy` in-app and at `https://jksurampudi5.github.io/findlostpuppy/privacy-policy.html`.
- **Android Hardening:** `android:allowBackup="false"` in `AndroidManifest.xml` prevents `adb backup` extraction of local session/draft data.

---

## 2. Operational & Grievance Readiness
- **Grievance Contact:** `jksurampudi5@gmail.com` monitored for DPDP access, correction, and deletion requests.
- **Processor Agreements:** Firebase (Google Cloud) and Cloudinary act as data processors under their respective DPAs.
- **Pre-Release Verification:** Re-run `verify:firestore-privacy`, `verify:cloudinary-privacy`, and signed `.aab` checks before each Play Console upload.

---

## 3. Primary References
- India Digital Personal Data Protection Act, 2023 (MeitY)
- Google Play User Data & Account Deletion Policy
