<!-- TokenCap v1.6 Savings: baseline 6,792,851 tok → actual 65,714 tok (99% saved) -->
# AI ENTRY POINT

This repository has been indexed by TokenCap.

Before analyzing files, read:

.tokencap/agent/START_HERE.md

Use:

- .tokencap/agent/agent-pack.md
- .tokencap/agent/allowed-context.json
- .tokencap/agent/context-manifest.json

Do not rediscover the repository from scratch.

---

# TokenCap Snapshot

| Field | Value |
| --- | --- |
| Generated | 2026-10-17T18:02:44.085Z |
| Workspace | /Users/jayakrishna/Desktop/findlostpuppy/findlostpuppy |
| Profile | balanced |
| Selected files | 73 |
| Source bytes | 219985 |
| Estimated source tokens | 57493 |

## Read First

This file is a compressed coding-session handoff. Read it before editing, then inspect the referenced files directly. Prefer the live repository over this snapshot when there is a conflict.

## TokenCap Intelligence Files

- TOKENCAP_GRAPH.md — Project dependency and architecture graph *(JS/TS projects only)*
- TOKENCAP_MEMORY.md — Developer notes, current task, constraints, and context memory

## Handoff Summary

| Field | Value |
| --- | --- |
| Read order | scripts/send_tester_update_emails.mjs > .tokencap/agent/START_HERE.md > README.md > functions/package.json > package.json |
| Primary anchors | scripts/send_tester_update_emails.mjs, .tokencap/agent/START_HERE.md, README.md |
| Changed files | 1 |
| TODO notes | 0 |
| File budget used | 81% |
| Source budget used | 100% |
| Token estimate | 57493 |
| Contents mode | enabled |

## Handoff Guidelines

- Preserve user changes; avoid reverting unrelated work.
- Start with changed files and files marked `high-signal` in the manifest.
- Treat the Git diff as intent and verify changes in source files.
- Update this snapshot after meaningful edits or before handing off.

## Git Snapshot

| Field | Value |
| --- | --- |
| Branch | fixes |
| Git root | /Users/jayakrishna/Desktop/findlostpuppy/findlostpuppy |

Recent commits:
```text
f650630 chore(scripts): update tester email notes for v1.0.11
f682bff sync: merge remote main PR #67
305c2ba chore(release): bump version to 50 (1.0.11)
0283309 sync: merge remote main
1161782 Merge pull request #67 from jksurampudi5/fixes
d0c8e0c Merge branch 'fixes' into main
79c5078 fix(admin): remove radar & animation showcase, add adoption moderation, and fix terms overlap
7d98a6a Merge pull request #66 from jksurampudi5/fixes
```

Status:
```text
 M scripts/send_tester_update_emails.mjs
```

## Project Map

```text
.agents/
.agents/rules/
.agents/skills/
.agents/skills/character-animation/
.agents/skills/emil-design-eng/
.agents/skills/frontend-design/
.agents/skills/gsap-cinematic-animation/
.agents/skills/remotion-video-synthesis/
.agents/skills/responsive-design/
.agents/skills/responsive-design/references/
.agents/workflows/
.github/
.github/workflows/
.gsd/
.mail-data.local/
.tokencap/
.tokencap/agent/
.tokencap/agent/detail/
.tokencap/brain/
.tokencap/constitution/
.tokencap/constitution/constitution-history/
.tokencap/debug/
.tokencap/graph/
.tokencap/memory/
.vscode/
android/
android/app/
android/app/src/
android/app/src/androidTest/
android/app/src/androidTest/java/
android/app/src/androidTest/java/com/
android/app/src/androidTest/java/com/getcapacitor/
android/app/src/androidTest/java/com/getcapacitor/myapp/
android/app/src/main/
android/app/src/main/assets/
android/app/src/main/assets/public/
android/app/src/main/assets/public/assets/
android/app/src/main/java/
android/app/src/main/java/com/
android/app/src/main/java/com/findlostpuppy/
android/app/src/main/java/com/findlostpuppy/app/
android/app/src/main/res/
android/app/src/main/res/drawable/
android/app/src/main/res/drawable-v24/
android/app/src/main/res/layout/
android/app/src/main/res/mipmap-anydpi-v26/
android/app/src/main/res/values/
android/app/src/main/res/xml/
android/app/src/test/
android/app/src/test/java/
android/app/src/test/java/com/
android/app/src/test/java/com/getcapacitor/
android/app/src/test/java/com/getcapacitor/myapp/
android/capacitor-cordova-android-plugins/
android/capacitor-cordova-android-plugins/src/
android/capacitor-cordova-android-plugins/src/main/
docs/
functions/
graphify-out/
graphify-out/2026-10-01/
graphify-out/2026-10-02/
graphify-out/2026-10-05/
graphify-out/2026-10-07/
graphify-out/2026-10-08/
graphify-out/2026-10-10/
graphify-out/2026-10-11/
graphify-out/2026-10-13/
graphify-out/2026-10-14/
graphify-out/2026-10-17/
graphify-out/cache/
graphify-out/cache/ast/
graphify-out/cache/ast/v0.9.72-s4/
memory-bank/
public/
scratch/
scratch/responsive-audit/
scratch/responsive-dashboard-landscape/
scratch/responsive-dashboard-portrait/
scripts/
scripts/unit/
server/
src/
src/components/
src/components/admin/
src/components/fallbacks/
src/components/ui/
src/context/
src/data/
src/data/legal/
src/data/location/
src/data/location/localities/
src/hooks/
src/lib/
src/pages/
src/services/
src/types/
src/utils/
tools/
tools/android/
worker/
.agents/rules/graphify.md
.agents/rules/workflow.md
.agents/skills/character-animation/SKILL.md
.agents/skills/emil-design-eng/SKILL.md
.agents/skills/frontend-design/LICENSE.txt
.agents/skills/frontend-design/SKILL.md
.agents/skills/gsap-cinematic-animation/SKILL.md
.agents/skills/remotion-video-synthesis/SKILL.md
.agents/skills/responsive-design/SKILL.md
.agents/skills/responsive-design/references/breakpoint-strategies.md
.agents/skills/responsive-design/references/container-queries.md
.agents/skills/responsive-design/references/details.md
.agents/skills/responsive-design/references/fluid-layouts.md
.agents/workflows/graphify.md
.github/workflows/deploy.yml
.gsd/ROADMAP.md
.gsd/SPEC.md
.gsd/STATE.md
.gsd/TODO.md
.mail-data.local/state.json
.oxlintrc.json
.tokencap/agent/START_HERE.md
.tokencap/agent/agent-pack.md
.tokencap/agent/agent.json
.tokencap/agent/allowed-context.json
.tokencap/agent/architecture.md
.tokencap/agent/context-manifest.json
.tokencap/agent/detail/index.md
.tokencap/agent/model-instructions.md
.tokencap/agent/review-rules.md
.tokencap/agent/risk-map.md
.tokencap/agent/rules.md
.tokencap/agent/skills.md
.tokencap/agent/tech-stack.md
.tokencap/brain/brain-index.json
.tokencap/brain/knowledge.json
.tokencap/constitution/api-contracts.yaml
.tokencap/constitution/architecture-laws.md
.tokencap/constitution/compliance-rules.md
.tokencap/constitution/constitution-graph.html
.tokencap/constitution/constitution-history/constitution-2026-10-01.json
.tokencap/constitution/constitution-history/constitution-2026-10-02.json
.tokencap/constitution/constitution-history/constitution-2026-10-11.json
.tokencap/constitution/constitution.json
.tokencap/constitution/constitution.md
.tokencap/constitution/constitution.yaml
.tokencap/constitution/critical-flows.md
.tokencap/constitution/public-contracts.md
.tokencap/constitution/schema-invariants.yaml
.tokencap/constitution/security-boundaries.md
.tokencap/debug/notes.md
.tokencap/graph/summary.md
.tokencap/memory/current.md
.tokencap/memory/dev-notes.md
.tokencap/savings.json
.tokencap/stats.json
.vscode/settings.json
ADMIN_TRACKER.md
AGENTS.md
LEGAL_REVIEW_REQUIRED.md
README.md
android/app/google-services.json
android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java
android/app/src/main/AndroidManifest.xml
android/app/src/main/assets/capacitor.config.json
android/app/src/main/assets/capacitor.plugins.json
android/app/src/main/assets/public/404.html
android/app/src/main/assets/public/assets/501-Dv5GF2oC.js
android/app/src/main/assets/public/assets/502-CiKnfBNR.js
android/app/src/main/assets/public/assets/503-DRnrewue.js
android/app/src/main/assets/public/assets/505-CAVQ_9yF.js
android/app/src/main/assets/public/assets/506-Cr9i6YqL.js
android/app/src/main/assets/public/assets/507-CINqtXAB.js
android/app/src/main/assets/public/assets/508-D0nItL8p.js
android/app/src/main/assets/public/assets/509-B5KE7Y6e.js
android/app/src/main/assets/public/assets/510-BWbjsvWc.js
android/app/src/main/assets/public/assets/511-_WX6vzfv.js
android/app/src/main/assets/public/assets/512-BB57rvd8.js
android/app/src/main/assets/public/assets/513-aV3nhEOE.js
android/app/src/main/assets/public/assets/514-BJOuGM6E.js
android/app/src/main/assets/public/assets/515-DgE7xlSK.js
android/app/src/main/assets/public/assets/516-VkbN94rn.js
android/app/src/main/assets/public/assets/517-CF9MNAPY.js
android/app/src/main/assets/public/assets/518-CM1iD2Ol.js
android/app/src/main/assets/public/assets/520-BNxLdlev.js
android/app/src/main/assets/public/assets/522-CL3YEBVR.js
android/app/src/main/assets/public/assets/523-ClCfdAWi.js
android/app/src/main/assets/public/assets/524-C1oINcei.js
android/app/src/main/assets/public/assets/528-OFhYce7r.js
android/app/src/main/assets/public/assets/529-5lCbiqdn.js
android/app/src/main/assets/public/assets/530-sJzN4oON.js
android/app/src/main/assets/public/assets/531-h01X0AF2.js
android/app/src/main/assets/public/assets/534-2YT2jEpL.js
android/app/src/main/assets/public/assets/536-CBbXGY9Z.js
android/app/src/main/assets/public/assets/537-B0tf_CCR.js
android/app/src/main/assets/public/assets/540-rNMS9GzX.js
android/app/src/main/assets/public/assets/541-DyuEXzuG.js
android/app/src/main/assets/public/assets/543-CZkyWbfS.js
android/app/src/main/assets/public/assets/549-DngjKRxy.js
android/app/src/main/assets/public/assets/635-Q9Se5S4E.js
android/app/src/main/assets/public/assets/680-DGk3JgRB.js
android/app/src/main/assets/public/assets/681-D7Vck4yu.js
android/app/src/main/assets/public/assets/682-CLVwavQi.js
android/app/src/main/assets/public/assets/683-cli5rhFz.js
android/app/src/main/assets/public/assets/684-C8AR2itm.js
android/app/src/main/assets/public/assets/685-CD5gA4cw.js
android/app/src/main/assets/public/assets/686-DYY9tZGg.js
android/app/src/main/assets/public/assets/687-CfdTCMOv.js
android/app/src/main/assets/public/assets/688-Dpo9hqYh.js
android/app/src/main/assets/public/assets/689-6xmubMbG.js
android/app/src/main/assets/public/assets/690-Cdzt8Bsh.js
android/app/src/main/assets/public/assets/691-Djkyg05h.js
android/app/src/main/assets/public/assets/692-CTQucKNL.js
android/app/src/main/assets/public/assets/693-CTi2LbUs.js
android/app/src/main/assets/public/assets/694-eV74KxAR.js
android/app/src/main/assets/public/assets/695-CjWVl6gH.js
android/app/src/main/assets/public/assets/696-2WWLLHQp.js
android/app/src/main/assets/public/assets/697-DKviOHwP.js
android/app/src/main/assets/public/assets/698-DMWxEI1m.js
android/app/src/main/assets/public/assets/699-xOXVFYZY.js
... 622 more entries omitted
```

## File Manifest

| File | Bytes | Score | Why |
| --- | ---: | ---: | --- |
| scripts/send_tester_update_emails.mjs | 9907 | 120 | changed |
| .tokencap/agent/START_HERE.md | 1332 | 105 | project-metadata, high-signal-doc |
| README.md | 5508 | 105 | project-metadata, high-signal-doc |
| functions/package.json | 278 | 70 | project-metadata |
| package.json | 2009 | 70 | project-metadata |
| tsconfig.json | 119 | 70 | project-metadata |
| vite.config.ts | 1294 | 70 | project-metadata |
| android/app/src/test/java/com/getcapacitor/myapp/ExampleUnitTest.java | 402 | 48 | source, test |
| .tokencap/agent/architecture.md | 1531 | 35 | high-signal-doc |
| .tokencap/constitution/architecture-laws.md | 1636 | 35 | high-signal-doc |
| docs/architecture.md | 1683 | 35 | high-signal-doc |
| android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java | 774 | 30 | source |
| android/app/src/main/AndroidManifest.xml | 1939 | 30 | source |
| android/app/src/main/assets/capacitor.config.json | 524 | 30 | source |
| android/app/src/main/assets/capacitor.plugins.json | 486 | 30 | source |
| android/app/src/main/assets/public/404.html | 718 | 30 | source |
| android/app/src/main/assets/public/assets/web-BtHkEhAv.js | 2087 | 30 | source |
| android/app/src/main/assets/public/assets/web-C91NeWtg.js | 2087 | 30 | source |
| android/app/src/main/assets/public/assets/web-DaPkmQuh.js | 844 | 30 | source |
| android/app/src/main/assets/public/assets/web-DnGzK-Xp.js | 2413 | 30 | source |
| android/app/src/main/assets/public/assets/web-DrSO2dtB.js | 2413 | 30 | source |
| android/app/src/main/assets/public/assets/web-DsghdefU.js | 844 | 30 | source |
| android/app/src/main/assets/public/cordova_plugins.js | 0 | 30 | source |
| android/app/src/main/assets/public/cordova.js | 0 | 30 | source |
| android/app/src/main/assets/public/index.html | 2611 | 30 | source |
| android/app/src/main/assets/public/privacy-policy.html | 11726 | 30 | source |
| android/app/src/main/java/com/findlostpuppy/app/DeviceSettingsPlugin.java | 9799 | 30 | source |
| android/app/src/main/java/com/findlostpuppy/app/MainActivity.java | 770 | 30 | source |
| android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml | 1880 | 30 | source |
| android/app/src/main/res/drawable/ic_launcher_background.xml | 5606 | 30 | source |
| android/app/src/main/res/drawable/splash_icon_transparent.xml | 252 | 30 | source |
| android/app/src/main/res/layout/activity_main.xml | 535 | 30 | source |
| android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml | 265 | 30 | source |
| android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml | 265 | 30 | source |
| android/app/src/main/res/values/colors.xml | 259 | 30 | source |
| android/app/src/main/res/values/ic_launcher_background.xml | 121 | 30 | source |
| android/app/src/main/res/values/strings.xml | 306 | 30 | source |
| android/app/src/main/res/values/styles.xml | 1142 | 30 | source |
| android/app/src/main/res/xml/config.xml | 185 | 30 | source |
| android/app/src/main/res/xml/file_paths.xml | 213 | 30 | source |
| android/capacitor-cordova-android-plugins/src/main/AndroidManifest.xml | 210 | 30 | source |
| src/components/CameraModal.tsx | 9972 | 30 | source |
| src/components/DogAwayFromHomeAnimation.tsx | 10820 | 30 | source |
| src/components/DogCard.tsx | 3387 | 30 | source |
| src/components/ErrorBoundary.tsx | 82 | 30 | source |
| src/components/fallbacks/AppErrorBoundary.tsx | 1908 | 30 | source |
| src/components/fallbacks/EmptyState.tsx | 745 | 30 | source |
| src/components/fallbacks/FallbackShell.tsx | 1053 | 30 | source |
| src/components/fallbacks/LoadingFallback.tsx | 1225 | 30 | source |
| src/components/fallbacks/OfflineFallback.tsx | 752 | 30 | source |
| src/components/fallbacks/PermissionFallback.tsx | 1751 | 30 | source |
| src/components/fallbacks/ServerFailureNotice.tsx | 3283 | 30 | source |
| src/components/Footer.tsx | 6207 | 30 | source |
| src/components/GeoBlockPage.tsx | 6456 | 30 | source |
| src/components/ImageUploader.tsx | 9204 | 30 | source |
| src/components/LegalModal.tsx | 6911 | 30 | source |
| src/components/NetworkResilience.tsx | 2346 | 30 | source |
| src/components/PermissionRationaleModal.tsx | 4108 | 30 | source |
| src/components/PetProfileSelector.css | 9549 | 30 | source |
| src/components/PetProfileSelector.tsx | 10337 | 30 | source |
| src/components/ReportModal.tsx | 7001 | 30 | source |
| src/components/SearchableSelect.css | 8067 | 30 | source |
| src/components/SearchableSelect.tsx | 10498 | 30 | source |
| src/components/StatusBadge.tsx | 1551 | 30 | source |
| src/components/SuggestionWidget.tsx | 11933 | 30 | source |
| src/components/ui/align-justify-icon.tsx | 925 | 30 | source |
| src/components/ui/animation-showcase.css | 7644 | 30 | source |
| src/components/ui/back-button.css | 2116 | 30 | source |
| src/components/ui/back-button.tsx | 972 | 30 | source |
| src/components/ui/button.tsx | 1837 | 30 | source |
| src/data/location/states.json | 223 | 30 | source |
| src/pages/OwnerOnboardingPage.tsx | 70 | 30 | source |
| src/types/geojson.d.ts | 79 | 30 | source |

## Changed Files

-  M scripts/send_tester_update_emails.mjs

## Git Diff Snippets

### Unstaged Changes Diff

```diff
diff --git a/scripts/send_tester_update_emails.mjs b/scripts/send_tester_update_emails.mjs
index 71458b5..028d1a5 100644
--- a/scripts/send_tester_update_emails.mjs
+++ b/scripts/send_tester_update_emails.mjs
@@ -65,115 +65,93 @@ const recipients = isTestOnly
 
 // ── 4. EMAIL TEMPLATE ────────────────────────────────────────────────────────
 function buildUpdateEmail(recipientEmail) {
-  const subject = `🐾 FindLostPuppy update ${VERSION} is ready on Google Play`;
-  
-  const html = `
-<!DOCTYPE html>
+  const subject = `🐾 FindLostPuppy update is ready — update your app`;
+
+  const html = `<!DOCTYPE html>
 <html>
 <head>
-  <meta charset="utf-8"/>
-  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
+  <meta charset="utf-8">
+  <meta name="viewport" content="width=device-width,initial-scale=1">
 </head>
-<body style="margin:0;padding:0;background:#0A0A0A;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#E2E8F0;">
-  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0A0A0A;padding:32px 16px;">
-    <tr><td align="center">
-      <table width="560" cellpadding="0" cellspacing="0" style="background:#111111;border-radius:16px;border:1.5px solid #FF7900;box-shadow:0 0 32px rgba(255,121,0,0.22);overflow:hidden;max-width:560px;width:100%;">
-
-        <!-- Header -->
-        <tr>
-          <td style="background:linear-gradient(135deg,#1A0D00 0%,#2A1500 100%);padding:32px 32px 24px;text-align:center;border-bottom:1px solid rgba(255,121,0,0.25);">
-            <div style="font-size:42px;margin-bottom:8px;">🐾</div>
-            <h1 style="margin:0;font-size:24px;font-weight:800;color:#FF7900;letter-spacing:-0.5px;">FindLostPuppy</h1>
-            <p style="margin:6px 0 0;font-size:13px;color:#94A3B8;letter-spacing:0.5px;text-transform:uppercase;font-weight:700;">NEW UPDATE READY (v${VERSION})</p>
-          </td>
-        </tr>
-
-        <!-- Content Body -->
-        <tr>
-          <td style="padding:28px 32px 16px;">
-            <p style="margin:0 0 16px;font-size:16px;color:#F8F9FA;line-height:1.6;">
-              Hi early access tester! 🐶
-            </p>
-            <p style="margin:0 0 24px;font-size:15px;color:#CBD5E1;line-height:1.7;">
-              Google Play has approved our newest build (<strong>Version ${VERSION}</strong>). This update delivers major reliability and experience improvements:
-            </p>
-
-            <!-- What's New Box -->
-            <div style="background:#16191E;border-left:4px solid #FF7900;padding:16px 20px;border-radius:8px;margin-bottom:24px;">
-              <h3 style="margin:0 0 10px;font-size:14px;color:#FF7900;text-transform:uppercase;letter-spacing:0.5px;">What's New in ${VERSION}:</h3>
-              <ul style="margin:0;padding-left:18px;color:#CBD5E1;font-size:14px;line-height:1.8;">
-                <li><strong>Community Adoptions Management:</strong> Pet parents and moderators can now easily manage, view, and delete adoption listings directly from cards and detail views.</li>
-                <li><strong>Clean Dog Registry:</strong> Removed all demo and sample dog entries so only genuine, active community listings are displayed.</li>
-                <li><strong>Enhanced Mobile Layout:</strong> Fixed bottom dock navigation and footer clearance so Terms &amp; Conditions and legal disclosures are easily readable.</li>
-                <li><strong>Performance &amp; Speed:</strong> Streamlined dashboard navigation and faster local and cloud synchronization.</li>
-              </ul>
-            </div>
-
-            <!-- Action Button -->
-            <div style="text-align:center;margin:30px 0 24px;">
-              <a href="${STORE_LINK}" style="display:inline-block;background:linear-gradient(135deg,#FF7900 0%,#E56B00 100%);color:#FFFFFF;text-decoration:none;font-size:16px;font-weight:800;padding:14px 32px;border-radius:10px;box-shadow:0 4px 18px rgba(255,121,0,0.4);">
-                Update on Google Play →
-              </a>
-            </div>
-
-            <!-- Steps -->
-            <p style="margin:0 0 8px;font-size:14px;color:#94A3B8;text-align:center;">
-              1. Tap the button above on your Android phone.<br/>
-              2. Tap <strong>Update</strong> in Google Play.<br/>
-              3. Open the app and verify your profile &amp; area.
-            </p>
-
-            <div style="border-top:1px solid rgba(255,255,255,0.08);margin:24px 0 16px;padding-top:16px;text-align:center;">
-              <p style="margin:0 0 4px;font-size:12px;color:#64748B;">Haven't joined the tester program yet?</p>
-              <a href="${TESTING_LINK}" style="font-size:13px;color:#FF9B42;text-decoration:underline;">
-                Join Google Play Testing Program
-              </a>
-            </div>
-          </td>
-        </tr>
-
-        <!-- Footer -->
-        <tr>
-          <td style="padding:18px 32px 24px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;background:#0C0D0F;">
-            <p style="margin:0 0 4px;font-size:12px;color:#64748B;">
-              Thank you for helping us reunite lost dogs with their loving families!
-            </p>
-            <p style="margin:0;font-size:13px;color:#FF7900;font-weight:700;">
-              — Jayakrishna &amp; FindLostPuppy Team 🐾
-            </p>
-          </td>
-        </tr>
-
-      </table>
-    </td></tr>
+<body style="margin:0;padding:0;background:#0A0A0A;font-family:Arial,Helvetica,sans-serif;color:#E2E8F0;">
+  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
+    <tr>
+      <td align="center" style="padding:24px 16px;">
+        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#111111;border:1px solid #FF7900;border-radius:16px;">
+          <!-- Header -->
+          <tr>
+            <td style="padding:28px 24px 20px;text-align:center;border-bottom:1px solid #332315;">
+              <p style="margin:0 0 8px;font-size:28px;">🐾</p>
+              <p style="margin:0;color:#FF7900;font-size:22px;font-weight:bold;">FindLostPuppy</p>
+              <p style="margin:8px 0 0;color:#CBD5E1;font-size:13px;letter-spacing:0.5px;">EARLY ACCESS UPDATE</p>
+            </td>
+          </tr>
+          <!-- Body -->
+          <tr>
+            <td style="padding:28px 24px;">
+              <h1 style="margin:0 0 14px;color:#FFFFFF;font-size:26px;line-height:1.25;">Your new update is ready.</h1>
+              <p style="margin:0 0 24px;font-size:16px;line-height:1.65;color:#CBD5E1;">
+                Hi everyone! The latest FindLostPuppy update is available. Thank you for helping us test the app.
+              </p>
+              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto 24px;">
+                <tr>
+                  <td bgcolor="#FF7900" style="border-radius:9px;text-align:center;">
+                    <a href="${STORE_LINK}" style="display:inline-block;padding:16px 28px;color:#111111;font-size:17px;font-weight:bold;text-decoration:none;border:1px solid #FF7900;border-radius:9px;">
+                      Update App →
+                    </a>
+                  </td>
+                </tr>
+              </table>
+              <p style="margin:20px 0 22px;font-size:16px;line-height:1.7;color:#FFFFFF;">
+                1. Tap the button on your Android phone.<br>
+                2. Tap <strong>Update</strong> in Google Play.<br>
+                3. Tap <strong>Open</strong> and try the app.
+              </p>
+              <p style="margin:0 0 16px;color:#CBD5E1;font-size:13px;line-height:1.6;">
+                Use the same Google account you joined the testers group with. If you see <strong>Open</strong>, you may already have the latest version available to your account.
+              </p>
+              <p style="margin:0 0 24px;color:#CBD5E1;font-size:13px;line-height:1.6;">
+                Not installed yet? <a href="${TESTING_LINK}" style="color:#FF9B42;text-decoration:underline;">Join the test and install</a>.
+              </p>
+              <p style="margin:0;color:#E2E8F0;font-size:15px;line-height:1.7;">
+                Need help or spotted a problem?<br>
+                <strong>Just reply to this email.</strong>
+              </p>
+            </td>
+          </tr>
+          <!-- Footer -->
+          <tr>
+            <td style="padding:20px 24px;border-top:1px solid #332315;">
+              <p style="margin:0;color:#CBD5E1;font-size:14px;line-height:1.7;">
+                Thank you,<br>
+                <strong style="color:#FF9B42;">Jayakrishna · FindLostPuppy 🐾</strong>
+              </p>
+            </td>
+          </tr>
+        </table>
+      </td>
+    </tr>
   </table>
 </body>
-</html>
-`;
+</html>`;
 
-  const text = `Hi early access tester! 🐶
+  const text = `Hi everyone! The latest FindLostPuppy update is available. Thank you for helping us test the app.
 
-FindLostPuppy update version ${VERSION} is now available on Google Play!
+1. Open this link on your Android phone: ${STORE_LINK}
+2. Tap Update in Google Play.
+3. Tap Open and try the app.
 
-What's New in v${VERSION}:
-• Automatic Profile Restore: Profile photo & phone number automatically restore on sign-in.
-• Faster Location Selection: Spacious selector for State, District, Mandal, and Village with direct tap.
-• Zero Keyboard Occlusion: Virtual keyboard stays closed so you can pick from dropdowns directly.
-• Stability, speed, and offline resilience improvements.
+Use the same Google account you joined the testers group with. If you see Open, you may already have the latest version available to your account.
 
-How to update:
-1. Open this link on your phone: ${STORE_LINK}
-2. Tap "Update" in Google Play.
-3. Open the app and test your profile and area.
+Not installed yet? Join the test and install: ${TESTING_LINK}
 
-Haven't joined testing yet?
-Join here: ${TESTING_LINK}
+Need help or spotted a problem? Just reply to this email.
 
-Thank you so much for your support!
-— Jayakrishna & FindLostPuppy Team 🐾`;
+Thank you,
+Jayakrishna · FindLostPuppy 🐾`;
 
   return {
-    from: `"FindLostPuppy 🐾" <${SENDER_EMAIL}>`,
+    from: `"Jayakrishna Surampudi" <${SENDER_EMAIL}>`,
     to: recipientEmail,
     subject,
     html,
```

## TODO / FIXME / HACK Notes

No TODO/FIXME/HACK notes found in selected files.

## Selected File Context

### scripts/send_tester_update_emails.mjs

| Field | Value |
| --- | --- |
| Bytes | 9907 |
| Score | 120 |
| Why | changed |
| Status | Full content |


```mjs
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

// ── 1. CONFIG & CREDENTIALS ──────────────────────────────────────────────────
const ENV_FILE = path.join(ROOT_DIR, '.env.mail.local');
const STATE_FILE = path.join(ROOT_DIR, '.mail-data.local', 'state.json');

let SENDER_EMAIL = 'jksurampudi5@gmail.com';
let APP_PASSWORD = '';

if (fs.existsSync(ENV_FILE)) {
  const envContent = fs.readFileSync(ENV_FILE, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('MAIL_SENDER=')) {
      SENDER_EMAIL = trimmed.replace('MAIL_SENDER=', '').trim();
    }
    if (trimmed.startsWith('MAIL_APP_PASSWORD=')) {
      APP_PASSWORD = trimmed.replace('MAIL_APP_PASSWORD=', '').trim();
    }
  }
}

if (!APP_PASSWORD) {
  APP_PASSWORD = process.env.MAIL_APP_PASSWORD || process.env.EMAIL_PASS || '';
}

const STORE_LINK = 'https://play.google.com/store/apps/details?id=om.findlostpuppy.app';
const TESTING_LINK = 'https://play.google.com/apps/testing/om.findlostpuppy.app';

// ── 2. GET VERSION ───────────────────────────────────────────────────────────
function getVersion() {
  try {
    const gradle = fs.readFileSync(path.join(ROOT_DIR, 'android/app/build.gradle'), 'utf-8');
    const m = gradle.match(/versionName\s+"([^"]+)"/);
    if (m && m[1]) return m[1];
  } catch (_) {}
  return '1.0.9';
}

const VERSION = getVersion();

// ── 3. LOAD RECIPIENTS FROM STATE.JSON ─────────────────────────────────────────
if (!fs.existsSync(STATE_FILE)) {
  console.error(`❌ State file not found at ${STATE_FILE}`);
  process.exit(1);
}

const stateData = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
const eligibleMembers = (stateData.members || []).filter(
  (m) => m.eligible && m.preference === 'email'
);

const isDryRun = process.argv.includes('--dry-run');
const isTestOnly = process.argv.includes('--test-me');

const recipients = isTestOnly
  ? [SENDER_EMAIL]
  : eligibleMembers.map((m) => m.email);

// ── 4. EMAIL TEMPLATE ────────────────────────────────────────────────────────
function buildUpdateEmail(recipientEmail) {
  const subject = `🐾 FindLostPuppy update is ready — update your app`;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#0A0A0A;font-family:Arial,Helvetica,sans-serif;color:#E2E8F0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center" style="padding:24px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#111111;border:1px solid #FF7900;border-radius:16px;">
          <!-- Header -->
          <tr>
            <td style="padding:28px 24px 20px;text-align:center;border-bottom:1px solid #332315;">
              <p style="margin:0 0 8px;font-size:28px;">🐾</p>
              <p style="margin:0;color:#FF7900;font-size:22px;font-weight:bold;">FindLostPuppy</p>
              <p style="margin:8px 0 0;color:#CBD5E1;font-size:13px;letter-spacing:0.5px;">EARLY ACCESS UPDATE</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:28px 24px;">
              <h1 style="margin:0 0 14px;color:#FFFFFF;font-size:26px;line-height:1.25;">Your new update is ready.</h1>
              <p style="margin:0 0 24px;font-size:16px;line-height:1.65;color:#CBD5E1;">
                Hi everyone! The latest FindLostPuppy update is available. Thank you for helping us test the app.
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto 24px;">
                <tr>
                  <td bgcolor="#FF7900" style="border-radius:9px;text-align:center;">
                    <a href="${STORE_LINK}" style="display:inline-block;padding:16px 28px;color:#111111;font-size:17px;font-weight:bold;text-decoration:none;border:1px solid #FF7900;border-radius:9px;">
                      Update App →
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:20px 0 22px;font-size:16px;line-height:1.7;color:#FFFFFF;">
                1. Tap the button on your Android phone.<br>
                2. Tap <strong>Update</strong> in Google Play.<br>
                3. Tap <strong>Open</strong> and try the app.
              </p>
              <p style="margin:0 0 16px;color:#CBD5E1;font-size:13px;line-height:1.6;">
                Use the same Google account you joined the testers group with. If you see <strong>Open</strong>, you may already have the latest version available to your account.
              </p>
              <p style="margin:0 0 24px;color:#CBD5E1;font-size:13px;line-height:1.6;">
                Not installed yet? <a href="${TESTING_LINK}" style="color:#FF9B42;text-decoration:underline;">Join the test and install</a>.
              </p>
              <p style="margin:0;color:#E2E8F0;font-size:15px;line-height:1.7;">
                Need help or spotted a problem?<br>
                <strong>Just reply to this email.</strong>
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 24px;border-top:1px solid #332315;">
              <p style="margin:0;color:#CBD5E1;font-size:14px;line-height:1.7;">
                Thank you,<br>
                <strong style="color:#FF9B42;">Jayakrishna · FindLostPuppy 🐾</strong>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `Hi everyone! The latest FindLostPuppy update is available. Thank you for helping us test the app.

1. Open this link on your Android phone: ${STORE_LINK}
2. Tap Update in Google Play.
3. Tap Open and try the app.

Use the same Google account you joined the testers group with. If you see Open, you may already have the latest version available to your account.

Not installed yet? Join the test and install: ${TESTING_LINK}

Need help or spotted a problem? Just reply to this email.

Thank you,
Jayakrishna · FindLostPuppy 🐾`;

  return {
    from: `"Jayakrishna Surampudi" <${SENDER_EMAIL}>`,
    to: recipientEmail,
    subject,
    html,
    text,
  };
}

// ── 5. RUN BROADCAST ─────────────────────────────────────────────────────────
async function run() {
  console.log(`\n🐾 FindLostPuppy Tester Update Dispatcher (v${VERSION}) 🐾`);
  console.log(`From:    ${SENDER_EMAIL}`);
  console.log(`Total:   ${recipients.length} individual recipients`);
  if (isDryRun) console.log(`Mode:    [DRY RUN - No emails will actually be sent]`);
  if (isTestOnly) console.log(`Mode:    [TEST ME ONLY -> ${SENDER_EMAIL}]`);
  console.log('──────────────────────────────────────────────────────');

  if (isDryRun) {
    recipients.forEach((email, i) => {
      console.log(`  [${i + 1}/${recipients.length}] Would send to: ${email}`);
    });
    console.log(`\n✅ Dry run complete. All ${recipients.length} addresses verified.`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: SENDER_EMAIL, pass: APP_PASSWORD },
  });

  console.log('Verifying Gmail SMTP connection...');
  await transporter.verify();
  console.log('✅ Gmail SMTP connected!\n');

  let sent = 0;
  let failed = 0;

  for (let i = 0; i < recipients.length; i++) {
    const email = recipients[i];
    try {
      const mailOptions = buildUpdateEmail(email);
      const res = await transporter.sendMail(mailOptions);
      sent++;
      console.log(`  [${i + 1}/${recipients.length}] ✅ Sent to ${email} (ID: ${res.messageId})`);
      // Throttling 900ms to stay well below Gmail sending rate limit
      await new Promise((resolve) => setTimeout(resolve, 950));
    } catch (err) {
      failed++;
      console.error(`  [${i + 1}/${recipients.length}] ❌ Failed to ${email}: ${err.message}`);
    }
  }

  console.log('\n──────────────────────────────────────────────────────');
  console.log(`🎉 Dispatch Summary: ${sent} sent successfully, ${failed} failed.`);

  // Record job in state.json
  try {
    if (!stateData.jobs) stateData.jobs = [];
    stateData.jobs.push({
      id: `update-v${VERSION}-${Date.now()}`,
      version: VERSION,
      subject: `🐾 FindLostPuppy update ${VERSION} is ready on Google Play`,
      createdAt: new Date().toISOString(),
      status: failed === 0 ? 'complete' : 'partial',
      totalSent: sent,
      totalFailed: failed,
    });
    fs.writeFileSync(STATE_FILE, JSON.stringify(stateData, null, 2), 'utf-8');
    console.log('✅ Updated .mail-data.local/state.json with dispatch log.');
  } catch (e) {
    console.warn('Notice: Could not write job log to state.json:', e.message);
  }
}

run().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
```

### .tokencap/agent/START_HERE.md

| Field | Value |
| --- | --- |
| Bytes | 1332 |
| Score | 105 |
| Why | project-metadata, high-signal-doc |
| Status | Full content |


```markdown
# START HERE - findlostpuppy

> Generated by TokenCap - 2026-10-11T13:34:02.583Z

Project type: React + TypeScript
Architecture: Component Layer -> Service Layer

## Read in This Order

1. `allowed-context.json` - locate files for the current task.
2. `detail/index.md` - choose only the intelligence needed.
3. Use TokenCap MCP for overview, search, impact, memory, and debug context.

## Critical Areas

- [HIGH] Database - HIGH
- [HIGH] Scripts (qa_lib) - HIGH
- [HIGH] Unit (test-support) - HIGH

## Review Groups

- **Database Review Group**: schema-invariants.yaml, execute_media_migration.ts, execute_safe_migration_workflow.mjs
- **Scripts (qa_lib) Review Group**: qa_lib.mjs, test_consent_flow.mjs, capture_card_and_sighting.mjs

## Non-Negotiable Rules

- Business logic belongs in services
- Custom React hooks live in hooks/ - prefix with 'use'
- Shared utilities live in utils/ - keep them pure and side-effect free

## Detail Map

- `agent-pack.md`: full onboarding and architecture context
- `architecture.md`: dependency chains and boundaries
- `rules.md` and `review-rules.md`: conventions and review scope
- `risk-map.md`: high-risk files before editing
- `tech-stack.md` and `skills.md`: platform-specific context

Do not scan the repository broadly unless the generated context and MCP results are insufficient.
```

### README.md

| Field | Value |
| --- | --- |
| Bytes | 5508 |
| Score | 105 |
| Why | project-metadata, high-signal-doc |
| Status | Full content |


```markdown
# FindLostPuppy 🐾

> **"Every paw deserves to find its way home."**  
> A compassionate, trustworthy, community-powered web platform to help lost dogs reunite with their loving families.

---

## 🐶 Overview

**FindLostPuppy** is a mobile-first web application designed for pet parents and neighborhood communities. When a pet goes missing, every second counts. FindLostPuppy provides a guided, two-chapter reporting process, protects private owner addresses with approximate public locations, enables neighbors to report visual sightings with photos, and offers real-time dashboards for pet owners to coordinate safe reunions.

---

## ✨ Features

- **🐾 2-Chapter Wizard**:
  - **Chapter 1 (Owner)**: Full name, phone, email, and administrative address with explicit location consent.
  - **Chapter 2 (Dog)**: Photos, breed, size, color, distinguishing marks, collar, microchip, and temperament.
  - **Chapter 3 (Lost Report)**: Last seen date/time, specific landmark, and safe contact preferences.
- **🔒 Location & Address Privacy Guarantee**:
  - Exact residential addresses and meter-accurate GPS coordinates are **strictly private**.
  - Public searchers only see safe approximate areas (e.g. `Near Benz Circle, Vijayawada` or `Near Bio-Diversity Park, Gachibowli, Hyderabad`).
- **👀 Community Sighting Pipeline**:
  - Community members can log sightings with date, time, landmark, observations, and photos.
  - Sighting alerts instantly populate the owner's dashboard.
- **📱 Mobile-First Responsive Design**:
  - Optimized for smartphone screens, tablets, and desktop displays with smooth touch targets and accessible navigation.
- **❤️ Joyful Reunions**:
  - One-click status updates (`LOST` ↔ `REUNITED`) with celebration animations.

---

## 🏛️ Architecture

FindLostPuppy is engineered using a modular client-side architecture with repository abstraction:

```
src/
├── components/          # Reusable UI components (Navbar, Footer, DogCard, StatusBadge, ImageUploader, LocationPicker, SightingModal, AuthModal)
├── context/             # React Contexts (AuthContext, ToastContext)
├── pages/               # Top-level views (HomePage, DiscoveryPage, DogDetailPage, ReportWizardPage, DashboardPage)
├── services/            # StorageService (IndexedDB/LocalStorage abstraction), AuthService, SeedData
├── types/               # Domain interfaces (User, OwnerProfile, DogProfile, LostReport, Sighting)
├── App.tsx              # Routing and top-level provider layout
├── index.css            # Design tokens, color palette, and utility styles
└── App.css              # Component styling and responsive media queries
```

See [docs/architecture.md](file:///Users/jayakrishna/Desktop/findlostpuppy/findlostpuppy/docs/architecture.md) for full details.

---

## 🛠️ Technology Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 8 (instant HMR and fast production bundles)
- **Styling**: Tailored Modern CSS Design System (warm cream, terracotta, and forest sage palette)
- **Routing**: React Router DOM 7 with base path support
- **Icons**: Lucide React
- **Micro-Animations**: Canvas Confetti

---

## 💻 Local Development

1. **Clone repository**:
   ```bash
   git clone https://github.com/jksurampudi5/findlostpuppy.git
   cd findlostpuppy
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start local dev server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

4. **Build for production**:
   ```bash
   npm run build
   ```

---

## 🔑 Environment Variables

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Contains base URL and extensible backend endpoints for future cloud migrations.

---

## 🛡️ Authentication

FindLostPuppy uses direct, privacy-safe **Email Authentication**:
- Single-field email entry with session persistence (`localStorage`)
- Remembers authenticated pet owners across refreshes and visits
- Protected linear progression: Email Sign In → Form 1 (Owner) → Form 2 (Pup) → Unlocked Community Dogs

---

## 🗄️ Database & Persistence

Currently runs on a modular `StorageService` using `localStorage` with rich seed data for Vijayawada, Hyderabad, Bengaluru, and Mumbai. Designed to easily switch to Firebase without changing UI code. See [docs/database.md](file:///Users/jayakrishna/Desktop/findlostpuppy/findlostpuppy/docs/database.md).

---

## 🚀 Deployment & GitHub Pages

FindLostPuppy is configured for automated CI/CD deployment to **GitHub Pages**:
- **Workflow**: `.github/workflows/deploy.yml` triggers on pushes to `main`.
- **SPA Routing**: `public/404.html` and `index.html` preserve deep routes without 404 errors.
- **Production Base Path**: `/findlostpuppy/`
- See [docs/deployment.md](file:///Users/jayakrishna/Desktop/findlostpuppy/findlostpuppy/docs/deployment.md).

---

## 🔒 Security & Privacy

Detailed in [docs/security.md](file:///Users/jayakrishna/Desktop/findlostpuppy/findlostpuppy/docs/security.md):
- Zero hardcoded secrets in source code
- Safe separation of private residential data vs public approximate landmarks
- Client-side image validation (< 5MB, strict MIME check)
- Protected owner routes and authorization checks

---

## 🗺️ Future Roadmap

- Automated WhatsApp & SMS instant alerts for nearby volunteers
- QR Code Dog Tag generator for registered pet profiles
- AI-assisted puppy photo matching using visual embeddings
```

### functions/package.json

| Field | Value |
| --- | --- |
| Bytes | 278 |
| Score | 70 |
| Why | project-metadata |
| Status | Full content |


```json
{
  "name": "findlostpuppy-functions",
  "private": true,
  "engines": { "node": "22" },
  "main": "index.js",
  "dependencies": {
    "cloudinary": "^2.11.0",
    "firebase-admin": "^14.5.0",
    "firebase-functions": "^7.4.0"
  },
  "overrides": {
    "uuid": "^11.1.1"
  }
}
```

### package.json

| Field | Value |
| --- | --- |
| Bytes | 2009 |
| Score | 70 |
| Why | project-metadata |
| Status | Full content |


```json
{
  "name": "findlostpuppy",
  "private": true,
  "version": "1.0.11",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "build:android": "node scripts/validate_firebase_env.mjs && CAPACITOR_BUILD=true tsc -b && CAPACITOR_BUILD=true vite build",
    "sync:android": "npx cap copy android && node scripts/verify_android_assets.mjs",
    "verify:firestore-privacy": "node scripts/verify_firestore_privacy.mjs",
    "verify:cloudinary-privacy": "node scripts/verify_cloudinary_privacy.mjs",
    "cloudinary:delete-all-images": "node scripts/cloudinary_delete_all_images.mjs",
    "worker:types": "wrangler types worker-configuration.d.ts",
    "worker:check": "wrangler deploy --dry-run",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  "dependencies": {
    "@capacitor-firebase/authentication": "^8.5.2",
    "@capacitor/app": "^8.1.2",
    "@capacitor/core": "^8.5.2",
    "@capacitor/geolocation": "^8.2.2",
    "@capgo/capacitor-nativegeocoder": "^8.0.48",
    "@radix-ui/react-slot": "^1.3.3",
    "@turf/boolean-point-in-polygon": "^7.4.0",
    "@turf/helpers": "^7.4.0",
    "canvas-confetti": "^1.9.4",
    "class-variance-authority": "^0.7.1",
    "cloudinary": "^2.11.0",
    "clsx": "^2.1.1",
    "firebase": "^12.19.0",
    "gsap": "^3.15.0",
    "jose": "^6.2.12",
    "lucide-react": "^1.42.0",
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "react-router-dom": "^7.18.3",
    "tailwind-merge": "^3.7.0"
  },
  "devDependencies": {
    "@capacitor/android": "^8.5.2",
    "@capacitor/cli": "^8.5.2",
    "@cloudflare/workers-types": "^5.20260929.1",
    "@types/canvas-confetti": "^1.9.0",
    "@types/node": "^24.13.3",
    "@types/nodemailer": "^8.0.2",
    "@types/react": "^19.2.18",
    "@types/react-dom": "^19.2.4",
    "@vitejs/plugin-react": "^6.1.0",
    "nodemailer": "^10.1.1",
    "oxlint": "^1.79.0",
    "puppeteer-core": "^25.11.0",
    "typescript": "~6.0.2",
    "vite": "^8.2.2",
    "wrangler": "^4.143.1"
  }
}
```

### tsconfig.json

| Field | Value |
| --- | --- |
| Bytes | 119 |
| Score | 70 |
| Why | project-metadata |
| Status | Full content |


```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

### vite.config.ts

| Field | Value |
| --- | --- |
| Bytes | 1294 |
| Score | 70 |
| Why | project-metadata |
| Status | Full content |


```ts
import path from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'geojson-loader',
      transform(code, id) {
        if (id.endsWith('.geojson')) {
          return {
            code: `export default ${code};`,
            map: null,
          };
        }
      },
    },
    {
      name: 'adoption-api-endpoints',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = req.url?.split('?')[0];
          if (url === '/api/extract-pet-from-image') {
            const { handleExtractPetFromImage } = await import('./server/adoptionApiServer.js');
            return handleExtractPetFromImage(req, res);
          }
          if (url === '/api/adoption-listings') {
            const { handleAdoptionListings } = await import('./server/adoptionApiServer.js');
            return handleAdoptionListings(req, res);
          }
          next();
        });
      },
    },
  ],
  server: {
    host: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: process.env.CAPACITOR_BUILD === 'true'
    ? '/'
    : (process.env.VITE_BASE_URL || '/'),
})
```

### android/app/src/test/java/com/getcapacitor/myapp/ExampleUnitTest.java

| Field | Value |
| --- | --- |
| Bytes | 402 |
| Score | 48 |
| Why | source, test |
| Status | Full content |


```java
package com.getcapacitor.myapp;

import static org.junit.Assert.*;

import org.junit.Test;

/**
 * Example local unit test, which will execute on the development machine (host).
 *
 * @see <a href="http://d.android.com/tools/testing">Testing documentation</a>
 */
public class ExampleUnitTest {

    @Test
    public void addition_isCorrect() throws Exception {
        assertEquals(4, 2 + 2);
    }
}
```

### .tokencap/agent/architecture.md

| Field | Value |
| --- | --- |
| Bytes | 1531 |
| Score | 35 |
| Why | high-signal-doc |
| Status | Full content |


```markdown
# Architecture - findlostpuppy

> Generated by TokenCap v0.8 - 2026-10-11T13:34:02.581Z

---

## Overview

The import graph supports a **Component Layer -> Service Layer** flow. Observed imports: App.tsx -> storageService.ts; App.tsx -> consentService.ts; App.tsx -> geoBlockService.ts. **Testing** is the largest detected subsystem by file count. Detected subsystems: Unclassified, Testing, Components (AuthContext), Components (index), Components (storageBucketService).

---

## Architecture Pattern

```
Component Layer -> Service Layer
```

## Layers

1. **Component Layer**
2. **Service Layer**

## Evidence

The architecture pattern above is supported by these observed imports:

- `App.tsx -> storageService.ts`
- `App.tsx -> consentService.ts`
- `App.tsx -> geoBlockService.ts`

---

## Subsystems

| Cluster | Files | Risk | Central File |
| --- | --- | --- | --- |
| **Unclassified** | 149 | [MEDIUM] MEDIUM | `deploy.yml` |
| **Testing** | 41 | [MEDIUM] MEDIUM | `test_admin.cjs` |
| **Components (AuthContext)** | 23 | [HIGH] HIGH | `AuthContext.tsx` |
| **Components (index)** | 21 | [HIGH] HIGH | `index.ts` |
| **Components (storageBucketService)** | 20 | [HIGH] HIGH | `storageBucketService.ts` |
| **Pages (storageService)** | 15 | [HIGH] HIGH | `storageService.ts` |
| **Services** | 11 | [LOW] LOW | `generate_pdf.mjs` |
| **Frontend** | 11 | [LOW] LOW | `check_update_mail_ui.mjs` |
| **Scripts (qa_lib)** | 11 | [HIGH] HIGH | `qa_lib.mjs` |
| **Unit (test-support)** | 9 | [HIGH] HIGH | `test-support.mjs` |
```

### .tokencap/constitution/architecture-laws.md

| Field | Value |
| --- | --- |
| Bytes | 1636 |
| Score | 35 |
| Why | high-signal-doc |
| Status | Full content |


```markdown
# Architecture Laws

> TokenCap Constitution Engine

## 🟠 CONST-ARCH-001 — HIGH

**Services cannot import UI components.**

> **Why:** Importing UI components into services couples server-side logic to browser rendering. This breaks SSR, testability, and separation of concerns.

> **What breaks:** Server-side services gain browser-only dependencies. Unit tests for services fail. SSR breaks.

## 🟠 CONST-ARCH-002 — HIGH

**Controllers cannot access the database directly.**

> **Why:** Direct DB access in controllers bypasses the service layer. This breaks the layered architecture and makes logic untestable.

> **What breaks:** Business logic leaks into controllers. Database coupling makes refactoring expensive.

## 🟠 CONST-ARCH-003 — HIGH

**Route handlers cannot access the database directly.**

> **Why:** Routes should delegate to services/controllers, not query the database themselves.

> **What breaks:** Business logic scattered across route files. Impossible to test in isolation.

## 🟠 CONST-ARCH-004 — HIGH

**UI components cannot import server-only modules.**

> **Why:** Server-only modules may contain secrets or Node.js-only APIs that crash in the browser.

> **What breaks:** Build errors in browser environments. Potential secret exposure.

## 🟠 CONST-ARCH-005 — HIGH

**High-impact clusters (Other, Database, Config) must not gain new circular dependencies.**

> **Why:** High-impact clusters already coordinate many modules. Adding circular imports makes builds fragile.

> **What breaks:** Module resolution fails. Build tools (webpack, esbuild) may hang or produce incorrect output.
```

### docs/architecture.md

| Field | Value |
| --- | --- |
| Bytes | 1683 |
| Score | 35 |
| Why | high-signal-doc |
| Status | Full content |


```markdown
# Architecture — FindLostPuppy 🐾

## High-Level Architectural Overview

FindLostPuppy is designed as a modern, responsive, privacy-first web platform for reporting and identifying lost dogs and collecting community sightings.

```mermaid
graph TD
    A[Client: React 18 + Vite] --> B[React Router DOM SPA]
    B --> C[Pages & Views]
    C --> C1[HomePage]
    C --> C2[DiscoveryPage]
    C --> C3[DogDetailPage]
    C --> C4[ReportWizardPage - 3 Chapters]
    C --> C5[PetStatus]
    
    C --> D[Domain State & Services]
    D --> D1[AuthService - Email / Phone OTP / Session]
    D --> D2[StorageService - LocalStorage / IndexedDB Adapter]
    D --> D3[Location Privacy Module - GPS & Approximate Area]
    
    D2 --> E[Future Cloud Backend: Firebase / Cloud Run]
    
    F[CI/CD: GitHub Actions] --> G[Production Build: Vite]
    G --> H[GitHub Pages: jksurampudi5.github.io/findlostpuppy]
```

## Core Principles

1. **Privacy Boundaries**:
   - Private data (exact street address, house/flat number, exact GPS meter coordinates, private phone numbers) is strictly partitioned from public representations.
   - Public representations display approximate regions (e.g. `Near Benz Circle, Vijayawada` or `Near Bio-Diversity Park, Gachibowli, Hyderabad`).

2. **2-Chapter Separation**:
   - Chapter 1: Owner Profile & Base Location.
   - Chapter 2: Pup Profile, Characteristics & Photos.
   - Chapter 3: Disappearance Event & Contact Preferences.

3. **Offline-First & Extensibility**:
   - Built on a repository service abstraction (`storageService.ts`), allowing seamless substitution of local storage with Firebase or GraphQL backend APIs without modifying UI components.
```

### android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java

| Field | Value |
| --- | --- |
| Bytes | 774 |
| Score | 30 |
| Why | source |
| Status | Full content |


```java
package com.getcapacitor.myapp;

import static org.junit.Assert.*;

import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Instrumented test, which will execute on an Android device.
 *
 * @see <a href="http://d.android.com/tools/testing">Testing documentation</a>
 */
@RunWith(AndroidJUnit4.class)
public class ExampleInstrumentedTest {

    @Test
    public void useAppContext() throws Exception {
        // Context of the app under test.
        Context appContext = InstrumentationRegistry.getInstrumentation().getTargetContext();

        assertEquals("com.getcapacitor.app", appContext.getPackageName());
    }
}
```

### android/app/src/main/AndroidManifest.xml

| Field | Value |
| --- | --- |
| Bytes | 1939 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme">

        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation|density"
            android:name=".MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:launchMode="singleTask"
            android:exported="true">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

        </activity>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths"></meta-data>
        </provider>
    </application>

    <!-- Permissions -->

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.location.gps" android:required="false" />
</manifest>
```

### android/app/src/main/assets/capacitor.config.json

| Field | Value |
| --- | --- |
| Bytes | 524 |
| Score | 30 |
| Why | source |
| Status | Full content |


```json
{
	"appId": "om.findlostpuppy.app",
	"appName": "findlostpuppy",
	"webDir": "dist",
	"server": {
		"androidScheme": "https"
	},
	"plugins": {
		"FirebaseAuthentication": {
			"providers": [
				"google.com"
			],
			"skipNativeAuth": true
		},
		"SplashScreen": {
			"launchShowDuration": 250,
			"launchAutoHide": true,
			"backgroundColor": "#FFF8F0",
			"androidSplashResourceName": "splash",
			"androidScaleType": "CENTER_CROP",
			"showSpinner": false,
			"splashFullScreen": true,
			"splashImmersive": true
		}
	}
}
```

### android/app/src/main/assets/capacitor.plugins.json

| Field | Value |
| --- | --- |
| Bytes | 486 |
| Score | 30 |
| Why | source |
| Status | Full content |


```json
[
	{
		"pkg": "@capacitor-firebase/authentication",
		"classpath": "io.capawesome.capacitorjs.plugins.firebase.authentication.FirebaseAuthenticationPlugin"
	},
	{
		"pkg": "@capacitor/app",
		"classpath": "com.capacitorjs.plugins.app.AppPlugin"
	},
	{
		"pkg": "@capacitor/geolocation",
		"classpath": "com.capacitorjs.plugins.geolocation.GeolocationPlugin"
	},
	{
		"pkg": "@capgo/capacitor-nativegeocoder",
		"classpath": "ee.forgr.capacitor_nativegeocoder.NativeGeocoderPlugin"
	}
]
```

### android/app/src/main/assets/public/404.html

| Field | Value |
| --- | --- |
| Bytes | 718 |
| Score | 30 |
| Why | source |
| Status | Full content |


```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>FindLostPuppy 🐾</title>
    <script type="text/javascript">
      // GitHub Pages SPA redirect script
      // Preserves deep link paths and query parameters
      var pathSegmentsToKeep = 1;
      var l = window.location;
      l.replace(
        l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
        l.pathname.split('/').slice(0, 1 + pathSegmentsToKeep).join('/') + '/?/' +
        l.pathname.slice(1).split('/').slice(pathSegmentsToKeep).join('/').replace(/&/g, '~and~') +
        (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
        l.hash
      );
    </script>
  </head>
  <body>
  </body>
</html>
```

### android/app/src/main/assets/public/assets/web-BtHkEhAv.js

| Field | Value |
| --- | --- |
| Bytes | 2087 |
| Score | 30 |
| Why | source |
| Status | Full content |


```js
import{r as e}from"./index-Y9Cr4wpZ.js";var t=class extends e{constructor(){if(super(),this.latestOrientation=null,typeof window<`u`){let e=window;`ondeviceorientationabsolute`in e?e.addEventListener(`deviceorientationabsolute`,e=>this.updateOrientation(e,!0),!0):`ondeviceorientation`in e&&e.addEventListener(`deviceorientation`,e=>this.updateOrientation(e,!1),!0)}}updateOrientation(e,t){let n=null,r=null,i=null;t&&e.alpha!==null?n=(360-e.alpha)%360:e.webkitCompassHeading!==void 0&&e.webkitCompassHeading!==null?(r=e.webkitCompassHeading,i=e.webkitCompassAccuracy):e.alpha!==null&&e.absolute===!0?n=(360-e.alpha)%360:e.alpha!==null&&(r=(360-e.alpha)%360),(n!==null||r!==null)&&(this.latestOrientation={trueHeading:n,magneticHeading:r,headingAccuracy:i})}augmentPosition(e,t=!1){let n=e.coords,r=t?this.latestOrientation:null,i=r?.trueHeading??r?.magneticHeading??(t?n.heading:null)??null;return{timestamp:e.timestamp,coords:{latitude:n.latitude,longitude:n.longitude,accuracy:n.accuracy,altitude:n.altitude,altitudeAccuracy:n.altitudeAccuracy,speed:n.speed,heading:i,magneticHeading:r?.magneticHeading??null,trueHeading:r?.trueHeading??null,headingAccuracy:r?.headingAccuracy??null,course:(t?n.heading:null)??null}}}async getCurrentPosition(e){return new Promise((t,n)=>{navigator.geolocation.getCurrentPosition(e=>{t(this.augmentPosition(e,!1))},e=>{n(e)},Object.assign({enableHighAccuracy:!1,timeout:1e4,maximumAge:0},e))})}async watchPosition(e,t){return`${navigator.geolocation.watchPosition(e=>{t(this.augmentPosition(e,!0))},e=>{t(null,e)},Object.assign({enableHighAccuracy:!1,timeout:1e4,maximumAge:0,minimumUpdateInterval:5e3},e))}`}async clearWatch(e){navigator.geolocation.clearWatch(parseInt(e.id,10))}async checkPermissions(){if(typeof navigator>`u`||!navigator.permissions)throw this.unavailable(`Permissions API not available in this browser`);let e=await navigator.permissions.query({name:`geolocation`});return{location:e.state,coarseLocation:e.state}}async requestPermissions(){throw this.unimplemented(`Not implemented on web.`)}};new t;export{t as GeolocationWeb};
```

### android/app/src/main/assets/public/assets/web-C91NeWtg.js

| Field | Value |
| --- | --- |
| Bytes | 2087 |
| Score | 30 |
| Why | source |
| Status | Full content |


```js
import{r as e}from"./index-m67dAHFL.js";var t=class extends e{constructor(){if(super(),this.latestOrientation=null,typeof window<`u`){let e=window;`ondeviceorientationabsolute`in e?e.addEventListener(`deviceorientationabsolute`,e=>this.updateOrientation(e,!0),!0):`ondeviceorientation`in e&&e.addEventListener(`deviceorientation`,e=>this.updateOrientation(e,!1),!0)}}updateOrientation(e,t){let n=null,r=null,i=null;t&&e.alpha!==null?n=(360-e.alpha)%360:e.webkitCompassHeading!==void 0&&e.webkitCompassHeading!==null?(r=e.webkitCompassHeading,i=e.webkitCompassAccuracy):e.alpha!==null&&e.absolute===!0?n=(360-e.alpha)%360:e.alpha!==null&&(r=(360-e.alpha)%360),(n!==null||r!==null)&&(this.latestOrientation={trueHeading:n,magneticHeading:r,headingAccuracy:i})}augmentPosition(e,t=!1){let n=e.coords,r=t?this.latestOrientation:null,i=r?.trueHeading??r?.magneticHeading??(t?n.heading:null)??null;return{timestamp:e.timestamp,coords:{latitude:n.latitude,longitude:n.longitude,accuracy:n.accuracy,altitude:n.altitude,altitudeAccuracy:n.altitudeAccuracy,speed:n.speed,heading:i,magneticHeading:r?.magneticHeading??null,trueHeading:r?.trueHeading??null,headingAccuracy:r?.headingAccuracy??null,course:(t?n.heading:null)??null}}}async getCurrentPosition(e){return new Promise((t,n)=>{navigator.geolocation.getCurrentPosition(e=>{t(this.augmentPosition(e,!1))},e=>{n(e)},Object.assign({enableHighAccuracy:!1,timeout:1e4,maximumAge:0},e))})}async watchPosition(e,t){return`${navigator.geolocation.watchPosition(e=>{t(this.augmentPosition(e,!0))},e=>{t(null,e)},Object.assign({enableHighAccuracy:!1,timeout:1e4,maximumAge:0,minimumUpdateInterval:5e3},e))}`}async clearWatch(e){navigator.geolocation.clearWatch(parseInt(e.id,10))}async checkPermissions(){if(typeof navigator>`u`||!navigator.permissions)throw this.unavailable(`Permissions API not available in this browser`);let e=await navigator.permissions.query({name:`geolocation`});return{location:e.state,coarseLocation:e.state}}async requestPermissions(){throw this.unimplemented(`Not implemented on web.`)}};new t;export{t as GeolocationWeb};
```

### android/app/src/main/assets/public/assets/web-DaPkmQuh.js

| Field | Value |
| --- | --- |
| Bytes | 844 |
| Score | 30 |
| Why | source |
| Status | Full content |


```js
import{r as e}from"./index-Y9Cr4wpZ.js";var t=class extends e{constructor(){super(),this.handleVisibilityChange=()=>{let e={isActive:document.hidden!==!0};this.notifyListeners(`appStateChange`,e),document.hidden?this.notifyListeners(`pause`,null):this.notifyListeners(`resume`,null)},document.addEventListener(`visibilitychange`,this.handleVisibilityChange,!1)}exitApp(){throw this.unimplemented(`Not implemented on web.`)}async getInfo(){throw this.unimplemented(`Not implemented on web.`)}async getLaunchUrl(){return{url:``}}async getState(){return{isActive:document.hidden!==!0}}async minimizeApp(){throw this.unimplemented(`Not implemented on web.`)}async toggleBackButtonHandler(){throw this.unimplemented(`Not implemented on web.`)}async getAppLanguage(){return{value:navigator.language.split(`-`)[0].toLowerCase()}}};export{t as AppWeb};
```

### android/app/src/main/assets/public/assets/web-DnGzK-Xp.js

| Field | Value |
| --- | --- |
| Bytes | 2413 |
| Score | 30 |
| Why | source |
| Status | Full content |


```js
import{r as e}from"./index-m67dAHFL.js";var t=(e,t)=>e.find(e=>e.types.includes(t))||{long_name:``,short_name:``,types:[]},n=class extends e{async reverseGeocode(e){if(!e.apiKey)throw Error(`apiKey is required for web`);let n=Object.assign(Object.assign({latlng:`${e.latitude},${e.longitude}`,key:e.apiKey},e.defaultLocale&&{language:e.defaultLocale}),{result_type:e.resultType||`street_address`});return fetch(`https://maps.googleapis.com/maps/api/geocode/json?${new URLSearchParams(n).toString()}`).then(e=>e.json()).then(n=>({addresses:n.results.map(e=>({latitude:e.geometry.location.lat,longitude:e.geometry.location.lng,countryCode:t(e.address_components,`country`).short_name,countryName:t(e.address_components,`country`).long_name,postalCode:t(e.address_components,`postal_code`).long_name,administrativeArea:t(e.address_components,`administrative_area_level_1`).long_name,subAdministrativeArea:t(e.address_components,`administrative_area_level_2`).long_name,locality:t(e.address_components,`locality`).long_name,subLocality:t(e.address_components,`sublocality`).long_name,thoroughfare:t(e.address_components,`route`).long_name,subThoroughfare:t(e.address_components,`street_number`).long_name,areasOfInterest:[]})).slice(0,e.maxResults||1)}))}async forwardGeocode(e){if(!e.apiKey)throw Error(`apiKey is required for web`);let n=Object.assign(Object.assign({address:e.addressString,key:e.apiKey},e.defaultLocale&&{language:e.defaultLocale}),{result_type:`street_address`});return fetch(`https://maps.googleapis.com/maps/api/geocode/json?${new URLSearchParams(n).toString()}`).then(e=>e.json()).then(n=>({addresses:n.results.map(e=>({latitude:e.geometry.location.lat,longitude:e.geometry.location.lng,countryCode:t(e.address_components,`country`).short_name,countryName:t(e.address_components,`country`).long_name,postalCode:t(e.address_components,`postal_code`).long_name,administrativeArea:t(e.address_components,`administrative_area_level_1`).long_name,subAdministrativeArea:t(e.address_components,`administrative_area_level_2`).long_name,locality:t(e.address_components,`locality`).long_name,subLocality:t(e.address_components,`sublocality`).long_name,thoroughfare:t(e.address_components,`route`).long_name,subThoroughfare:t(e.address_components,`street_number`).long_name,areasOfInterest:[]})).slice(0,e.maxResults||1)}))}async getPluginVersion(){return{version:`web`}}};export{n as NativeGeocoderWeb};
```

### android/app/src/main/assets/public/assets/web-DrSO2dtB.js

| Field | Value |
| --- | --- |
| Bytes | 2413 |
| Score | 30 |
| Why | source |
| Status | Full content |


```js
import{r as e}from"./index-Y9Cr4wpZ.js";var t=(e,t)=>e.find(e=>e.types.includes(t))||{long_name:``,short_name:``,types:[]},n=class extends e{async reverseGeocode(e){if(!e.apiKey)throw Error(`apiKey is required for web`);let n=Object.assign(Object.assign({latlng:`${e.latitude},${e.longitude}`,key:e.apiKey},e.defaultLocale&&{language:e.defaultLocale}),{result_type:e.resultType||`street_address`});return fetch(`https://maps.googleapis.com/maps/api/geocode/json?${new URLSearchParams(n).toString()}`).then(e=>e.json()).then(n=>({addresses:n.results.map(e=>({latitude:e.geometry.location.lat,longitude:e.geometry.location.lng,countryCode:t(e.address_components,`country`).short_name,countryName:t(e.address_components,`country`).long_name,postalCode:t(e.address_components,`postal_code`).long_name,administrativeArea:t(e.address_components,`administrative_area_level_1`).long_name,subAdministrativeArea:t(e.address_components,`administrative_area_level_2`).long_name,locality:t(e.address_components,`locality`).long_name,subLocality:t(e.address_components,`sublocality`).long_name,thoroughfare:t(e.address_components,`route`).long_name,subThoroughfare:t(e.address_components,`street_number`).long_name,areasOfInterest:[]})).slice(0,e.maxResults||1)}))}async forwardGeocode(e){if(!e.apiKey)throw Error(`apiKey is required for web`);let n=Object.assign(Object.assign({address:e.addressString,key:e.apiKey},e.defaultLocale&&{language:e.defaultLocale}),{result_type:`street_address`});return fetch(`https://maps.googleapis.com/maps/api/geocode/json?${new URLSearchParams(n).toString()}`).then(e=>e.json()).then(n=>({addresses:n.results.map(e=>({latitude:e.geometry.location.lat,longitude:e.geometry.location.lng,countryCode:t(e.address_components,`country`).short_name,countryName:t(e.address_components,`country`).long_name,postalCode:t(e.address_components,`postal_code`).long_name,administrativeArea:t(e.address_components,`administrative_area_level_1`).long_name,subAdministrativeArea:t(e.address_components,`administrative_area_level_2`).long_name,locality:t(e.address_components,`locality`).long_name,subLocality:t(e.address_components,`sublocality`).long_name,thoroughfare:t(e.address_components,`route`).long_name,subThoroughfare:t(e.address_components,`street_number`).long_name,areasOfInterest:[]})).slice(0,e.maxResults||1)}))}async getPluginVersion(){return{version:`web`}}};export{n as NativeGeocoderWeb};
```

### android/app/src/main/assets/public/assets/web-DsghdefU.js

| Field | Value |
| --- | --- |
| Bytes | 844 |
| Score | 30 |
| Why | source |
| Status | Full content |


```js
import{r as e}from"./index-m67dAHFL.js";var t=class extends e{constructor(){super(),this.handleVisibilityChange=()=>{let e={isActive:document.hidden!==!0};this.notifyListeners(`appStateChange`,e),document.hidden?this.notifyListeners(`pause`,null):this.notifyListeners(`resume`,null)},document.addEventListener(`visibilitychange`,this.handleVisibilityChange,!1)}exitApp(){throw this.unimplemented(`Not implemented on web.`)}async getInfo(){throw this.unimplemented(`Not implemented on web.`)}async getLaunchUrl(){return{url:``}}async getState(){return{isActive:document.hidden!==!0}}async minimizeApp(){throw this.unimplemented(`Not implemented on web.`)}async toggleBackButtonHandler(){throw this.unimplemented(`Not implemented on web.`)}async getAppLanguage(){return{value:navigator.language.split(`-`)[0].toLowerCase()}}};export{t as AppWeb};
```

### android/app/src/main/assets/public/cordova_plugins.js

| Field | Value |
| --- | --- |
| Bytes | 0 |
| Score | 30 |
| Why | source |
| Status | Full content |


```js

```

### android/app/src/main/assets/public/cordova.js

| Field | Value |
| --- | --- |
| Bytes | 0 |
| Score | 30 |
| Why | source |
| Status | Full content |


```js

```

### android/app/src/main/assets/public/index.html

| Field | Value |
| --- | --- |
| Bytes | 2611 |
| Score | 30 |
| Why | source |
| Status | Full content |


```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
    <meta name="theme-color" content="#E06D44" />
    <meta name="description" content="FindLostPuppy 🐾 — Community-powered platform to help lost dogs find their way home. Report lost pups, share sightings, and reunite furry family members." />
    <meta property="og:title" content="FindLostPuppy 🐾 — Bring Lost Dogs Home" />
    <meta property="og:description" content="Every paw deserves to find its way home. Community-powered lost & found dog network." />
    <meta property="og:type" content="website" />
    <link rel="icon" type="image/png" href="/app_logo_square.png" />
    <link rel="apple-touch-icon" href="/app_logo_square.png" />
    
    <!-- Google Fonts: Nunito, Plus Jakarta Sans & Outfit -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    
    <title>FindLostPuppy 🐾 — Bring Lost Dogs Home</title>

    <!-- GitHub Pages Single Page App Redirect Restoration Script -->
    <script type="text/javascript">
      (function(l) {
        if (l.search[1] === '/' ) {
          var decoded = l.search.slice(1).split('&').map(function(s) { 
            return s.replace(/~and~/g, '&') 
          }).join('?');
          window.history.replaceState(null, null,
              l.pathname.slice(0, -1) + decoded + l.hash
          );
        }
      }(window.location))
    </script>
    <script type="module" crossorigin src="/assets/index-m67dAHFL.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-BySBWnKV.css">
  </head>
  <body>
    <div id="root">
      <div id="splash-pre-bootstrap" style="position:fixed;inset:0;background:#09090B;z-index:9999999;transition:opacity 0.3s ease;"></div>
      <script>
        // Fail-safe: Ensure black pre-bootstrap overlay never traps the user if bundle loading stalls
        setTimeout(function() {
          var splash = document.getElementById('splash-pre-bootstrap');
          if (splash) {
            splash.style.opacity = '0';
            setTimeout(function() {
              if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
            }, 300);
          }
        }, 3500);
      </script>
    </div>
  </body>
</html>
```

### android/app/src/main/assets/public/privacy-policy.html

| Field | Value |
| --- | --- |
| Bytes | 11726 |
| Score | 30 |
| Why | source |
| Status | Full content |


```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="FindLostPuppy Privacy Policy">
  <title>Privacy Policy — FindLostPuppy</title>
  <style>
    :root { color-scheme: light; --navy:#0B132B; --terracotta:#FF7F50; --ink:#172033; --muted:#5f6b7a; --bg:#f7f8fb; --card:#fff; --line:#e5e8ee; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; color:var(--ink); background:var(--bg); line-height:1.7; }
    header { background:var(--navy); color:#fff; padding:48px 20px; }
    .wrap { max-width:900px; margin:0 auto; }
    header h1 { margin:0 0 8px; font-size:clamp(30px,5vw,46px); line-height:1.15; }
    header p { margin:0; color:#dce3f2; }
    main { padding:28px 20px 60px; }
    article { background:var(--card); border:1px solid var(--line); border-radius:18px; padding:32px; box-shadow:0 8px 30px rgba(11,19,43,.06); }
    h2 { margin-top:32px; color:var(--navy); font-size:22px; }
    h2:first-child { margin-top:0; }
    h3 { color:var(--navy); font-size:18px; }
    a { color:#c95732; }
    .notice { border-left:4px solid var(--terracotta); background:#fff7f3; padding:14px 16px; border-radius:8px; }
    footer { text-align:center; color:var(--muted); padding:0 20px 40px; font-size:14px; }
    @media (max-width:600px) { article { padding:22px; border-radius:14px; } header { padding:36px 20px; } }
  </style>
</head>
<body>
  <header>
    <div class="wrap">
      <h1>FindLostPuppy</h1>
      <p>Privacy Policy · Version 1.1 · Effective date: September 2026</p>
    </div>
  </header>
  <main>
    <article class="wrap">
      <p class="notice"><strong>In simple terms:</strong> FindLostPuppy is a community platform for sharing information about lost and found dogs. We collect and process information needed to provide authentication, dog listings, missing-dog reports, sightings, location-based discovery, moderation and account management.</p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li><strong>Account information:</strong> Email address used for authentication and optional pet-parent name.</li>
        <li><strong>Pet-parent profile:</strong> Full name, phone number and administrative location information such as State, District, Mandal/Taluk and Locality/Village.</li>
        <li><strong>Dog information:</strong> Name, breed, gender, age, size, color, distinguishing marks, collar information, microchip status, temperament, medical notes and photographs, as provided by you.</li>
        <li><strong>Location information:</strong> Administrative location selections and, when you give permission, device GPS coordinates used to determine the relevant administrative area. Exact coordinates are not intended to be displayed publicly.</li>
        <li><strong>Reports and sightings:</strong> Dates, times, descriptions, approximate areas, notes, reporter information and photographs submitted with missing-dog or sighting reports.</li>
        <li><strong>Safety and moderation information:</strong> User reports, listing reports, blocked-account information and consent records.</li>
      </ul>

      <h2>2. How We Use Information</h2>
      <ul>
        <li>To authenticate users and maintain accounts.</li>
        <li>To create and display community missing-dog alerts, dog listings and sightings.</li>
        <li>To help users discover reports and sightings relevant to an area.</li>
        <li>To convert permitted GPS coordinates into administrative areas for location-based functionality.</li>
        <li>To protect private contact information through masking and controlled display.</li>
        <li>To enforce community guidelines, prevent abuse and moderate reported content.</li>
        <li>To maintain, secure and troubleshoot the service.</li>
      </ul>

      <h2>3. Data Storage and Architecture</h2>
      <p>FindLostPuppy uses both local device/browser storage and cloud services. Certain application state, sessions, cached information and locally managed records may be stored in browser/device localStorage. Core account, profile, dog, missing-report and sighting information may also be synchronized to cloud infrastructure operated through Firebase.</p>
      <p>Uploaded images may be stored through Firebase Storage or Cloudinary. Community records are synchronized through Firebase; the application does not send a full local database export to a separate community relay.</p>
      <p>FindLostPuppy is designed to display broad administrative areas such as Locality/Village, Mandal/Taluk, District and State rather than exposing a user's precise home address or exact GPS coordinates in public community views.</p>

      <h2>4. Information Sharing and Disclosure</h2>
      <p><strong>Public community information:</strong> Missing-dog photos, dog names, breed information, approximate area information and sighting notes may be visible to visitors or other users so they can help locate a dog.</p>
      <p><strong>Protected contact information:</strong> Email addresses, phone numbers and owner names are masked in public views where the application provides privacy masking. Certain protected contact actions may reveal information only where the application permits them.</p>
      <p><strong>Service providers:</strong> FindLostPuppy uses third-party infrastructure and APIs to provide authentication, cloud database and image storage, reverse-geocoding, PIN-code lookup and web hosting. These providers may process information necessary to provide their services.</p>
      <p><strong>No sale of personal information:</strong> We do not sell, rent or trade your personal information to advertisers.</p>
      <p>We may disclose information when required by applicable law, legal process, or when reasonably necessary to protect users, the service, or others from fraud, abuse or security threats.</p>

      <h2>5. Third-Party Services</h2>
      <p>FindLostPuppy currently uses the following external services:</p>
      <ul>
        <li><strong>Firebase:</strong> authentication, Firestore database synchronization and image storage.</li>
        <li><strong>Cloudinary:</strong> storage and delivery of user-uploaded images.</li>
        <li><strong>OpenStreetMap Nominatim:</strong> reverse-geocoding when a user chooses device-based area detection. GPS coordinates may be sent to the service for this lookup.</li>
        <li><strong>Postal Pincode API:</strong> PIN-code lookup used to populate Indian administrative/locality information. A user-entered six-digit PIN code may be sent for the lookup.</li>
        <li><strong>GitHub Pages:</strong> web hosting for the FindLostPuppy web application and public documentation.</li>
      </ul>
      <p>FindLostPuppy does not currently use third-party advertising trackers, tracking pixels, Google Analytics or Meta Pixel.</p>

      <h2>6. Location Privacy</h2>
      <p>Device location is optional and requires user permission. When enabled, GPS coordinates may be used to determine an administrative area through reverse-geocoding. Users may also provide location information manually where the application offers that option.</p>
      <p>Public community views are designed to show approximate administrative location rather than exact GPS coordinates or a private street address. Users should avoid voluntarily submitting sensitive location details that they do not want to share publicly.</p>

      <h2>7. Photos and User Content</h2>
      <p>You are responsible for content you submit. Upload only photographs and information that you have permission to share. Do not unnecessarily expose another person's private information or submit unlawful, abusive, fraudulent or misleading content.</p>

      <h2>8. Account Deletion, Retention and Data Management</h2>
      <p>FindLostPuppy provides an account deletion function under <strong>Settings → Delete Account</strong>. Account, profile, pet and missing-report records maintained by the application are removed from the application's local data and associated cloud database records as part of account deletion.</p>
      <p>Some sighting records may require administrative handling. Certain moderation/security information may be retained where reasonably necessary to prevent abuse, protect the service, resolve disputes or comply with legal obligations.</p>
      <p><strong>Important:</strong> The current application does not automatically remove every previously uploaded image object from the Firebase Storage bucket when an account is deleted. Therefore, cloud-stored media may remain after database records are removed until separately deleted or otherwise managed. We do not represent account deletion as an immediate guarantee that every copy of every uploaded media object has been erased.</p>

      <h2>9. Your Choices and Rights</h2>
      <ul>
        <li>You may choose whether to provide optional information.</li>
        <li>You may allow or deny device location permission through your device/browser settings.</li>
        <li>You may update profile, location and dog information through the application where those editing functions are available.</li>
        <li>You may use the account deletion function available in Settings.</li>
        <li>You may export application data where the application's data-export function is available.</li>
      </ul>
      <p>Requests may be subject to applicable legal, security and operational requirements.</p>

      <h2>10. Cookies and Tracking</h2>
      <p>FindLostPuppy uses standard browser/device storage for functional application state, session persistence and locally managed data. The application does not currently employ third-party advertising trackers or analytics pixels.</p>

      <h2>11. Security</h2>
      <p>We use reasonable technical and organizational measures intended to protect information, including authenticated access, database access controls, privacy masking and protected storage mechanisms. No internet transmission or electronic storage system can be guaranteed to be completely secure.</p>

      <h2>12. Children's Privacy</h2>
      <p>FindLostPuppy is intended for adults aged 18 or older and is not directed to children. Do not create an account or submit personal data for a child. If you believe a child’s personal data has been submitted, contact <a href="mailto:jksurampudi5@gmail.com">jksurampudi5@gmail.com</a> so we can review and delete it as required.</p>

      <h2>13. Important Service Scope</h2>
      <p>FindLostPuppy is a community information platform. It does not take custody of animals, determine legal ownership, resolve ownership disputes, or guarantee that a lost dog will be located or reunited. Users remain responsible for their own decisions, safety and interactions with other users.</p>

      <h2>14. Changes to This Privacy Policy</h2>
      <p>We may revise this Privacy Policy when the application, privacy practices or legal requirements change. Material updates will be published with an updated version number and effective date.</p>

      <h2>15. Contact</h2>
      <p>For privacy questions, access, correction, deletion, grievance or appeal requests, contact the FindLostPuppy service operator at <a href="mailto:jksurampudi5@gmail.com">jksurampudi5@gmail.com</a>.</p>
      <p>We will verify the requester before disclosing, correcting or deleting protected data. Please do not post personal information in public issue trackers.</p>
    </article>
  </main>
  <footer>© 2026 FindLostPuppy · Privacy Policy · Version 1.1</footer>
</body>
</html>
```

### android/app/src/main/java/com/findlostpuppy/app/DeviceSettingsPlugin.java

| Field | Value |
| --- | --- |
| Bytes | 9799 |
| Score | 30 |
| Why | source |
| Status | Full content |


```java
package com.findlostpuppy.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.IntentSender;
import android.location.LocationManager;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.common.api.ResolvableApiException;
import com.google.android.gms.location.LocationRequest;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.location.LocationSettingsRequest;
import com.google.android.gms.location.Priority;
import com.google.android.gms.location.SettingsClient;

@CapacitorPlugin(name = "DeviceSettings", requestCodes = {9207})
public class DeviceSettingsPlugin extends Plugin {

    public static final int REQUEST_CODE_ENABLE_LOCATION = 9207;
    private static PluginCall sPendingCall = null;

    public static void onLocationResolutionResult(int resultCode) {
        if (sPendingCall != null) {
            JSObject result = new JSObject();
            if (resultCode == Activity.RESULT_OK) {
                result.put("resolved", true);
                result.put("enabled", true);
                result.put("status", "enabled");
            } else if (resultCode == Activity.RESULT_CANCELED) {
                result.put("resolved", false);
                result.put("enabled", false);
                result.put("status", "cancelled");
            } else {
                result.put("resolved", false);
                result.put("enabled", false);
                result.put("status", "dismissed");
            }
            try {
                sPendingCall.resolve(result);
            } catch (Exception ignored) {}
            sPendingCall = null;
        }
    }

    private boolean isLocationEnabledInternal() {
        try {
            LocationManager locationManager = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
            if (locationManager == null) {
                return false;
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                return locationManager.isLocationEnabled();
            } else {
                return locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER) ||
                       locationManager.isProviderEnabled(LocationManager.NETWORK_PROVIDER);
            }
        } catch (Exception e) {
            return false;
        }
    }

    @PluginMethod
    public void isLocationEnabled(PluginCall call) {
        try {
            boolean isEnabled = isLocationEnabledInternal();
            JSObject result = new JSObject();
            result.put("enabled", isEnabled);
            call.resolve(result);
        } catch (Exception ex) {
            JSObject fallback = new JSObject();
            fallback.put("enabled", false);
            call.resolve(fallback);
        }
    }

    @PluginMethod
    public void promptEnableLocation(PluginCall call) {
        try {
            if (isLocationEnabledInternal()) {
                JSObject result = new JSObject();
                result.put("resolved", true);
                result.put("enabled", true);
                result.put("alreadyEnabled", true);
                result.put("status", "already_enabled");
                call.resolve(result);
                return;
            }

            Activity activity = getActivity();
            if (activity == null || activity.isFinishing() || activity.isDestroyed()) {
                JSObject result = new JSObject();
                result.put("resolved", false);
                result.put("enabled", false);
                result.put("status", "unavailable");
                call.resolve(result);
                return;
            }

            LocationRequest locationRequest = new LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 10000L)
                    .setMinUpdateIntervalMillis(5000L)
                    .build();

            LocationSettingsRequest request = new LocationSettingsRequest.Builder()
                    .addLocationRequest(locationRequest)
                    .setAlwaysShow(true)
                    .build();

            SettingsClient client = LocationServices.getSettingsClient(activity);
            client.checkLocationSettings(request)
                    .addOnSuccessListener(response -> {
                        boolean enabled = isLocationEnabledInternal();
                        JSObject result = new JSObject();
                        result.put("resolved", true);
                        result.put("enabled", enabled);
                        result.put("alreadyEnabled", true);
                        result.put("status", enabled ? "already_enabled" : "failed_to_enable");
                        call.resolve(result);
                    })
                    .addOnFailureListener(exception -> {
                        if (exception instanceof ResolvableApiException) {
                            try {
                                PluginCall existingCall = getSavedCall();
                                if (existingCall != null) {
                                    JSObject cancelOld = new JSObject();
                                    cancelOld.put("resolved", false);
                                    cancelOld.put("enabled", false);
                                    cancelOld.put("status", "cancelled");
                                    existingCall.resolve(cancelOld);
                                    freeSavedCall();
                                }
                                sPendingCall = call;
                                saveCall(call);
                                ((ResolvableApiException) exception).startResolutionForResult(activity, REQUEST_CODE_ENABLE_LOCATION);
                            } catch (IntentSender.SendIntentException sendEx) {
                                sPendingCall = null;
                                freeSavedCall();
                                JSObject result = new JSObject();
                                result.put("resolved", false);
                                result.put("enabled", false);
                                result.put("status", "launch_failed");
                                call.resolve(result);
                            } catch (Exception ex) {
                                sPendingCall = null;
                                freeSavedCall();
                                JSObject result = new JSObject();
                                result.put("resolved", false);
                                result.put("enabled", false);
                                result.put("status", "launch_failed");
                                call.resolve(result);
                            }
                        } else {
                            JSObject result = new JSObject();
                            result.put("resolved", false);
                            result.put("enabled", false);
                            result.put("status", "unavailable");
                            call.resolve(result);
                        }
                    });
        } catch (Exception ex) {
            JSObject result = new JSObject();
            result.put("resolved", false);
            result.put("enabled", false);
            result.put("status", "error");
            call.resolve(result);
        }
    }

    @Override
    protected void handleOnActivityResult(int requestCode, int resultCode, Intent data) {
        super.handleOnActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_CODE_ENABLE_LOCATION) {
            onLocationResolutionResult(resultCode);
            PluginCall savedCall = getSavedCall();
            if (savedCall != null) {
                freeSavedCall();
            }
        }
    }

    @PluginMethod
    public void openLocationSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);

            JSObject result = new JSObject();
            result.put("opened", true);
            call.resolve(result);
        } catch (Exception ex) {
            try {
                Intent fallback = new Intent(Settings.ACTION_SETTINGS);
                fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(fallback);

                JSObject result = new JSObject();
                result.put("opened", true);
                call.resolve(result);
            } catch (Exception fallbackEx) {
                JSObject result = new JSObject();
                result.put("opened", false);
                result.put("error", ex.getMessage());
                call.resolve(result);
            }
        }
    }

    @PluginMethod
    public void openAppSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(android.net.Uri.parse("package:" + getContext().getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);

            JSObject result = new JSObject();
            result.put("opened", true);
            call.resolve(result);
        } catch (Exception ex) {
            JSObject result = new JSObject();
            result.put("opened", false);
            result.put("error", ex.getMessage());
            call.resolve(result);
        }
    }
}
```

### android/app/src/main/java/com/findlostpuppy/app/MainActivity.java

| Field | Value |
| --- | --- |
| Bytes | 770 |
| Score | 30 |
| Why | source |
| Status | Full content |


```java
package com.findlostpuppy.app;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DeviceSettingsPlugin.class);
        super.onCreate(savedInstanceState);
        WebView.setWebContentsDebuggingEnabled(true);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == DeviceSettingsPlugin.REQUEST_CODE_ENABLE_LOCATION) {
            DeviceSettingsPlugin.onLocationResolutionResult(resultCode);
        }
    }
}
```

### android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml

| Field | Value |
| --- | --- |
| Bytes | 1880 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportHeight="108"
    android:viewportWidth="108">
    <path
        android:fillType="evenOdd"
        android:pathData="M32,64C32,64 38.39,52.99 44.13,50.95C51.37,48.37 70.14,49.57 70.14,49.57L108.26,87.69L108,109.01L75.97,107.97L32,64Z"
        android:strokeColor="#00000000"
        android:strokeWidth="1">
        <aapt:attr name="android:fillColor">
            <gradient
                android:endX="78.5885"
                android:endY="90.9159"
                android:startX="48.7653"
                android:startY="61.0927"
                android:type="linear">
                <item
                    android:color="#44000000"
                    android:offset="0.0" />
                <item
                    android:color="#00000000"
                    android:offset="1.0" />
            </gradient>
        </aapt:attr>
    </path>
    <path
        android:fillColor="#FFFFFF"
        android:fillType="nonZero"
        android:pathData="M66.94,46.02L66.94,46.02C72.44,50.07 76,56.61 76,64L32,64C32,56.61 35.56,50.11 40.98,46.06L36.18,41.19C35.45,40.45 35.45,39.3 36.18,38.56C36.91,37.81 38.05,37.81 38.78,38.56L44.25,44.05C47.18,42.57 50.48,41.71 54,41.71C57.48,41.71 60.78,42.57 63.68,44.05L69.11,38.56C69.84,37.81 70.98,37.81 71.71,38.56C72.44,39.3 72.44,40.45 71.71,41.19L66.94,46.02ZM62.94,56.92C64.08,56.92 65,56.01 65,54.88C65,53.76 64.08,52.85 62.94,52.85C61.8,52.85 60.88,53.76 60.88,54.88C60.88,56.01 61.8,56.92 62.94,56.92ZM45.06,56.92C46.2,56.92 47.13,56.01 47.13,54.88C47.13,53.76 46.2,52.85 45.06,52.85C43.92,52.85 43,53.76 43,54.88C43,56.01 43.92,56.92 45.06,56.92Z"
        android:strokeColor="#00000000"
        android:strokeWidth="1" />
</vector>
```

### android/app/src/main/res/drawable/ic_launcher_background.xml

| Field | Value |
| --- | --- |
| Bytes | 5606 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportHeight="108"
    android:viewportWidth="108">
    <path
        android:fillColor="#26A69A"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#00000000"
        android:pathData="M9,0L9,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M19,0L19,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M29,0L29,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M39,0L39,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M49,0L49,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M59,0L59,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M69,0L69,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M79,0L79,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M89,0L89,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M99,0L99,108"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,9L108,9"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,19L108,19"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,29L108,29"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,39L108,39"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,49L108,49"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,59L108,59"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,69L108,69"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,79L108,79"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,89L108,89"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M0,99L108,99"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M19,29L89,29"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M19,39L89,39"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M19,49L89,49"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M19,59L89,59"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M19,69L89,69"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M19,79L89,79"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M29,19L29,89"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M39,19L39,89"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M49,19L49,89"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M59,19L59,89"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M69,19L69,89"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
    <path
        android:fillColor="#00000000"
        android:pathData="M79,19L79,89"
        android:strokeColor="#33FFFFFF"
        android:strokeWidth="0.8" />
</vector>
```

### android/app/src/main/res/drawable/splash_icon_transparent.xml

| Field | Value |
| --- | --- |
| Bytes | 252 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="@android:color/transparent" />
    <size android:width="1dp" android:height="1dp" />
</shape>
```

### android/app/src/main/res/layout/activity_main.xml

| Field | Value |
| --- | --- |
| Bytes | 535 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.coordinatorlayout.widget.CoordinatorLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    tools:context=".MainActivity">

    <WebView
        android:layout_width="match_parent"
        android:layout_height="match_parent" />
</androidx.coordinatorlayout.widget.CoordinatorLayout>
```

### android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml

| Field | Value |
| --- | --- |
| Bytes | 265 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
```

### android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml

| Field | Value |
| --- | --- |
| Bytes | 265 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
```

### android/app/src/main/res/values/colors.xml

| Field | Value |
| --- | --- |
| Bytes | 259 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#E06D44</color>
    <color name="colorPrimaryDark">#C5562F</color>
    <color name="colorAccent">#F59E0B</color>
    <color name="splashBackground">#09090B</color>
</resources>
```

### android/app/src/main/res/values/ic_launcher_background.xml

| Field | Value |
| --- | --- |
| Bytes | 121 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#E06D44</color>
</resources>
```

### android/app/src/main/res/values/strings.xml

| Field | Value |
| --- | --- |
| Bytes | 306 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">findlostpuppy</string>
    <string name="title_activity_main">findlostpuppy</string>
    <string name="package_name">om.findlostpuppy.app</string>
    <string name="custom_url_scheme">om.findlostpuppy.app</string>
</resources>
```

### android/app/src/main/res/values/styles.xml

| Field | Value |
| --- | --- |
| Bytes | 1142 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>

    <!-- Base application theme. -->
    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
        <!-- Customize your theme here. -->
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
    </style>


    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">@color/splashBackground</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/splash_icon_transparent</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:windowLightNavigationBar">false</item>
    </style>
</resources>
```

### android/app/src/main/res/xml/config.xml

| Field | Value |
| --- | --- |
| Bytes | 185 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version='1.0' encoding='utf-8'?>
<widget version="1.0.0" xmlns="http://www.w3.org/ns/widgets" xmlns:cdv="http://cordova.apache.org/ns/1.0">
  <access origin="*" />
  
  
</widget>
```

### android/app/src/main/res/xml/file_paths.xml

| Field | Value |
| --- | --- |
| Bytes | 213 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <external-path name="my_images" path="." />
    <cache-path name="my_cache_images" path="." />
</paths>
```

### android/capacitor-cordova-android-plugins/src/main/AndroidManifest.xml

| Field | Value |
| --- | --- |
| Bytes | 210 |
| Score | 30 |
| Why | source |
| Status | Full content |


```xml
<?xml version='1.0' encoding='utf-8'?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
xmlns:amazon="http://schemas.amazon.com/apk/res/android">
<application  >

</application>

</manifest>
```

### src/components/CameraModal.tsx

| Field | Value |
| --- | --- |
| Bytes | 9972 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, X, Video } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { PermissionFallback } from './fallbacks/PermissionFallback';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photoDataUrl: string) => void;
  title?: string;
  captureButtonText?: string;
}

/** Provides camera capture with permission recovery and returns the captured photo through onCapture. */
export const CameraModal: React.FC<CameraModalProps> = ({ 
  isOpen, 
  onClose, 
  onCapture,
  title = "Capture Photo",
  captureButtonText = "Capture Photo"
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [hasCameraError, setHasCameraError] = useState(false);
  const [cameraConsentAccepted, setCameraConsentAccepted] = useState(false);
  const { showToast } = useToast();

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      setStream(newStream);
      setHasCameraError(false);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(console.error);
        };
      }
    } catch (err: any) {
      if (import.meta.env.DEV) console.error('Camera access denied or failed', err);
      setHasCameraError(true);
      showToast('Could not access camera. Please check permissions.', 'error');
    }
  }, [facingMode, showToast]);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream || hasCameraError) return;
    video.srcObject = stream;
    video.play().catch(() => undefined);
  }, [stream, hasCameraError]);

  useEffect(() => {
    if (isOpen && cameraConsentAccepted) {
      startCamera();
    } else if (!isOpen) {
      stopStream();
      setCameraConsentAccepted(false);
    }
    return () => {
      stopStream();
    };
  }, [isOpen, cameraConsentAccepted, facingMode]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current || !stream) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    const width = video.videoWidth || 900;
    const height = video.videoHeight || 900;
    
    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    if (facingMode === 'user') {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    
    ctx.drawImage(video, 0, 0, width, height);
    
    const photoDataUrl = canvas.toDataURL('image/jpeg', 0.85);
    onCapture(photoDataUrl);
    stopStream();
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      onCapture(event.target?.result as string);
      stopStream();
      onClose();
    };
    reader.readAsDataURL(file);
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const handleClose = () => {
    stopStream();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="camera-modal-overlay" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }}>
      <div className="camera-modal-container" style={{
        width: '100%', maxWidth: '480px', maxHeight: '90vh', backgroundColor: '#1a1a1a', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column',
        boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
      }}>
        <div className="camera-modal-header" style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', color: '#fff',
          backgroundColor: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}>
          <h3 style={{ margin: 0, color: '#fff', fontSize: '18px', fontWeight: 'bold' }}>{title}</h3>
          <button onClick={handleClose} style={{ background: 'none', border: 'none', color: '#a1a1aa', padding: '4px', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        <div className="camera-modal-body" style={{ width: '100%', aspectRatio: '3/4', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', backgroundColor: '#000' }}>
        {!cameraConsentAccepted ? (
          <div style={{ color: '#fff', textAlign: 'center', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ backgroundColor: '#2a2a2a', padding: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Camera size={34} color="#f97316" />
            </div>
            <strong style={{ fontSize: '20px' }}>Camera permission required</strong>
            <span style={{ fontSize: '14px', color: '#a1a1aa', maxWidth: '300px', lineHeight: 1.5 }}>
              We use your camera only to capture this photo. Avoid capturing people, faces, homes, or private details in the background.
            </span>
            <button 
              type="button" 
              onClick={() => setCameraConsentAccepted(true)}
              style={{
                marginTop: '8px',
                backgroundColor: '#f97316',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '14px 24px',
                fontSize: '16px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <Video size={18} />
              <span>Turn On Camera</span>
            </button>
          </div>
        ) : hasCameraError ? (
          <PermissionFallback
            compact
            type="camera"
            onRetry={startCamera}
            onAlternative={() => uploadInputRef.current?.click()}
          />
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: facingMode === 'user' ? 'scaleX(-1)' : 'none'
            }}
          />
        )}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>

      <div className="camera-modal-footer" style={{
        padding: '24px 16px', 
        display: 'flex', 
        flexDirection: 'column',
        gap: '12px',
        backgroundColor: '#1a1a1a',
        paddingBottom: 'max(24px, env(safe-area-inset-bottom))'
      }}>
        <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
          <button 
            onClick={handleCapture}
            style={{ 
              flex: 1, 
              backgroundColor: '#f97316', 
              color: 'white', 
              border: 'none', 
              borderRadius: '12px', 
              padding: '16px', 
              fontSize: '16px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Camera size={20} />
            {captureButtonText}
          </button>
          
          <button 
            onClick={toggleCamera}
            style={{ 
              flex: 1, 
              backgroundColor: '#2a2a2a', 
              color: 'white', 
              border: '1px solid #444', 
              borderRadius: '12px', 
              padding: '16px', 
              fontSize: '16px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <RefreshCw size={20} />
            {facingMode === 'user' ? 'Use Back Camera' : 'Use Front Camera'}
          </button>
        </div>

        <div style={{ position: 'relative', width: '100%' }}>
          <button 
            style={{ 
              width: '100%', 
              backgroundColor: 'transparent', 
              color: 'white', 
              border: '1px solid #444', 
              borderRadius: '12px', 
              padding: '16px', 
              fontSize: '16px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Camera size={20} />
            Screenshot / Gallery
          </button>
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
            title="Upload Screenshot"
          />
        </div>
      </div>
      </div>
    </div>
  );
};
```

### src/components/DogAwayFromHomeAnimation.tsx

| Field | Value |
| --- | --- |
| Bytes | 10820 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React from 'react';
import { Radio, Navigation } from 'lucide-react';

interface DogAwayFromHomeAnimationProps {
  dogName?: string;
  lastSeenArea?: string;
}

export const DogAwayFromHomeAnimation: React.FC<DogAwayFromHomeAnimationProps> = ({
  dogName = 'Your Pup',
  lastSeenArea = 'Area nearby',
}) => {
  return (
    <div className="dog-away-animation-card">
      {/* Search Radar & Alert Signals Atmosphere */}
      <div className="animation-atmosphere" aria-hidden="true">
        <span className="floating-anim-particle p-alert-1">🚨</span>
        <span className="floating-anim-particle p-radar-1">📡</span>
        <span className="floating-anim-particle p-pin-1">📍</span>
      </div>

      {/* Main Animated Scene (SVG Canvas) */}
      <div className="animation-scene-stage away-stage">
        <svg
          viewBox="0 0 600 250"
          className="scene-svg away-svg"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Dusk / Evening sky gradient */}
            <linearGradient id="duskSkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="50%" stopColor="#312E81" />
              <stop offset="85%" stopColor="#831843" />
              <stop offset="100%" stopColor="#FB923C" />
            </linearGradient>

            {/* Hill gradients */}
            <linearGradient id="duskHillGradFar" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4338CA" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>

            <linearGradient id="duskHillGradNear" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1F2937" />
              <stop offset="100%" stopColor="#111827" />
            </linearGradient>

            {/* Road gradient */}
            <linearGradient id="duskRoadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#374151" />
              <stop offset="100%" stopColor="#4B5563" />
            </linearGradient>

            {/* Pulsing Radar Glow */}
            <radialGradient id="radarPulseGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.35" />
              <stop offset="70%" stopColor="#F97316" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Dusk Sky Background */}
          <rect width="600" height="250" rx="16" fill="url(#duskSkyGrad)" />

          {/* Evening Stars */}
          <circle cx="80" cy="35" r="1.5" fill="#FFFFFF" opacity="0.9" />
          <circle cx="160" cy="25" r="1.2" fill="#FFFFFF" opacity="0.7" />
          <circle cx="280" cy="40" r="1.6" fill="#FDE047" opacity="0.8" />
          <circle cx="420" cy="30" r="1.3" fill="#FFFFFF" opacity="0.75" />
          <circle cx="510" cy="45" r="1.8" fill="#FDE047" opacity="0.85" />

          {/* Evening Moon */}
          <circle cx="530" cy="45" r="18" fill="#FEF08A" opacity="0.9" />
          <circle cx="538" cy="42" r="15" fill="#312E81" />

          {/* Distant Hills */}
          <path d="M0,135 Q140,95 280,125 T600,115 L600,250 L0,250 Z" fill="url(#duskHillGradFar)" opacity="0.75" />
          <path d="M0,155 Q200,135 400,165 T600,150 L600,250 L0,250 Z" fill="url(#duskHillGradNear)" />

          {/* ---------------------------------------------------- */}
          {/* DISTANT COZY HOME (Far away across the hills) */}
          {/* ---------------------------------------------------- */}
          <g id="distantHome" transform="translate(65, 95) scale(0.65)">
            {/* Warm beacon reaching across sky from home */}
            <line
              x1="45"
              y1="25"
              x2="480"
              y2="120"
              stroke="#FDE047"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              className="anim-beacon-trace"
              opacity="0.65"
            />

            {/* Small house silhouette with glowing warm windows */}
            <rect x="15" y="30" width="60" height="40" rx="3" fill="#312E81" stroke="#4338CA" strokeWidth="1.5" />
            <polygon points="10,30 45,5 80,30" fill="#BE185D" />
            <rect x="25" y="40" width="14" height="14" rx="2" fill="#FDE047" />
            <rect x="48" y="45" width="16" height="25" rx="2" fill="#FDE047" />

            {/* Floating Home Icon & Label */}
            <text x="45" y="-6" textAnchor="middle" fontSize="16">🏡</text>
            <rect x="8" y="75" width="74" height="18" rx="9" fill="#1E1B4B" stroke="#6366F1" strokeWidth="1" />
            <text x="45" y="87" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#E0E7FF">Home</text>
          </g>

          {/* Distance Indicator Arrow between Home and Pup */}
          <g transform="translate(230, 150)">
            <rect x="-10" y="-12" width="120" height="22" rx="11" fill="rgba(17, 24, 39, 0.85)" stroke="#F97316" strokeWidth="1" />
            <text x="50" y="3" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#FED7AA">
              🐾 Away From Home
            </text>
          </g>

          {/* ---------------------------------------------------- */}
          {/* ROAD / CROSSING IN THE FOREGROUND */}
          {/* ---------------------------------------------------- */}
          <path d="M220,250 Q360,200 480,185 L560,185 Q460,215 320,250 Z" fill="url(#duskRoadGrad)" opacity="0.9" />

          {/* ---------------------------------------------------- */}
          {/* COMMUNITY EMERGENCY RADAR PULSING FROM PUP */}
          {/* ---------------------------------------------------- */}
          <g id="radarRings" transform="translate(420, 180)">
            {/* Animated Pulsing Radar Rings */}
            <circle cx="0" cy="0" r="28" fill="url(#radarPulseGlow)" className="radar-wave wave-1" />
            <circle cx="0" cy="0" r="54" fill="none" stroke="#EF4444" strokeWidth="1.5" className="radar-wave wave-2" />
            <circle cx="0" cy="0" r="82" fill="none" stroke="#F97316" strokeWidth="1" strokeDasharray="4 4" className="radar-wave wave-3" />
          </g>

          {/* ---------------------------------------------------- */}
          {/* THE PUPPY LOOKING AROUND (Slender, agile puppy looking around) */}
          {/* ---------------------------------------------------- */}
          <g id="awayPupGroup" transform="translate(390, 140)" className="anim-away-pup">
            {/* Pup Shadow on the ground */}
            <ellipse cx="32" cy="54" rx="18" ry="5.5" fill="#000000" opacity="0.38" />

            {/* Back Legs (Slender, articulated joints) */}
            <path d="M16,34 L14,46 L10,54 L6,55" fill="none" stroke="#B45309" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M22,34 L24,46 L28,54 L32,55" fill="none" stroke="#D97706" strokeWidth="3.6" strokeLinecap="round" />

            {/* Tail (Low or curled, cautious) */}
            <path
              d="M14,28 Q0,32 4,42"
              fill="none"
              stroke="#D97706"
              strokeWidth="4"
              strokeLinecap="round"
              className="anim-curious-tail"
            />

            {/* Slender Contoured Body */}
            <path
              d="M16,30 Q24,22 36,24 Q44,26 46,31 Q44,38 34,37 Q22,38 16,30 Z"
              fill="#F59E0B"
            />
            {/* Chest Highlight */}
            <ellipse cx="38" cy="32" rx="6.5" ry="5.5" fill="#FBBF24" opacity="0.75" />

            {/* Front Legs (Slender, alert stance) */}
            <path d="M36,34 L34,46 L31,54 L28,55" fill="none" stroke="#B45309" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M42,34 L44,46 L47,54 L51,55" fill="none" stroke="#D97706" strokeWidth="3.6" strokeLinecap="round" />

            {/* Slender Neck */}
            <path d="M36,26 L44,18 L48,24 L40,30 Z" fill="#F59E0B" />

            {/* Collar */}
            <path d="M41,22 Q44,26 43,30" fill="none" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="44" cy="30" r="2.2" fill="#FDE047" />

            {/* Pup Head (Animated looking left & right) */}
            <g className="anim-pup-head-curious">
              <circle cx="48" cy="18" r="10.5" fill="#FBBF24" />

              {/* Muzzle */}
              <ellipse cx="56" cy="20" rx="5.5" ry="4.2" fill="#FDE68A" />
              <circle cx="61" cy="18.5" r="2" fill="#1F2937" />

              {/* Questioning mouth */}
              <path d="M57,22 Q60,23 62,22" fill="none" stroke="#1F2937" strokeWidth="1.2" strokeLinecap="round" />

              {/* Curious Big Eyes looking up / around */}
              <circle cx="45" cy="15" r="2.6" fill="#1F2937" />
              <circle cx="46" cy="14" r="0.9" fill="#FFFFFF" />

              <circle cx="53" cy="15" r="2.6" fill="#1F2937" />
              <circle cx="54" cy="14" r="0.9" fill="#FFFFFF" />

              {/* Floppy Alert Ears */}
              <ellipse
                cx="41"
                cy="12"
                rx="4.2"
                ry="8.5"
                fill="#D97706"
                transform="rotate(-24 41 12)"
                className="anim-alert-ear"
              />

              {/* Little wondering question mark / thought */}
              <text x="46" y="-3" fontSize="12" className="anim-wondering-mark">❓</text>
            </g>
          </g>

          {/* Search Pins / Alert Badges */}
          <g transform="translate(480, 115) scale(0.85)">
            <circle cx="0" cy="0" r="14" fill="#DC2626" className="anim-alert-glow" />
            <text x="0" y="4" textAnchor="middle" fontSize="13" fill="#FFFFFF">🚨</text>
          </g>
        </svg>
      </div>

      {/* Emergency Active Radar Banner */}
      <div className="animation-details-banner away-details-banner">
        <div className="home-badge-row">
          <span className="missing-radar-badge">
            <Radio size={15} className="pulse-icon" />
            <span>COMMUNITY SEARCH RADAR ACTIVE</span>
          </span>
          <span className="search-range-tag">
            <Navigation size={13} />
            <span>Scanning 5km Radius</span>
          </span>
        </div>

        <h3 className="animation-hero-title text-red-700">
          {dogName} is Away From Home — Let's Bring Them Back! 🚨🐾
        </h3>
        <p className="animation-hero-desc">
          Your puppy was reported missing from {lastSeenArea}. Broadcast your SOS flyer below so neighbors, walkers, and pet clinics receive instant WhatsApp alerts and spot {dogName} quickly.
        </p>
      </div>
    </div>
  );
};
```

### src/components/DogCard.tsx

| Field | Value |
| --- | --- |
| Bytes | 3387 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Eye } from 'lucide-react';
import type { LostReport } from '../types';
import { StatusBadge } from './StatusBadge';
import { getDogPhotoUrl, getDogDisplayName, handleDogImageError } from '../utils/dogPhotoHelper';
import { maskPhoneNumber } from '../utils/privacyUtils';

interface DogCardProps {
  report: LostReport;
}

export const DogCard: React.FC<DogCardProps> = ({ report }) => {
  const { id, dog, status, dateLost, ownerApproximateLocation, sightingCount } = report;
  const displayName = getDogDisplayName(dog, report);
  const photoUrl = getDogPhotoUrl(dog, report);

  return (
    <article className="dog-card card card-hoverable" id={`card-${id}`}>
      <Link to={`/dog/${id}`} className="dog-card-image-link" aria-label={`View details for ${displayName}`}>
        <div className="dog-card-image-wrapper">
          <img
            src={photoUrl}
            alt={`${displayName} - ${dog?.breed || 'Companion Pet'}`}
            className="dog-card-img"
            loading="lazy"
            onError={handleDogImageError}
          />
          <div className="dog-card-badge-overlay">
            <StatusBadge status={status} size="sm" />
          </div>

          {sightingCount > 0 && status !== 'SAFE' && status !== 'REUNITED' && (
            <div className="dog-card-sighting-pill" title={`${sightingCount} sighting(s) reported`}>
              <Eye size={12} />
              <span>{sightingCount} sighting{sightingCount > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      </Link>

      <div className="dog-card-body">
        <div className="dog-card-header">
          <h3 className="dog-card-title">
            <Link to={`/dog/${id}`}>{displayName}</Link>
          </h3>
          <span className="dog-card-breed">{dog?.breed || 'Companion Pet'}</span>
        </div>

        <div className="dog-card-meta-list">
          <div className="dog-card-meta-item">
            <MapPin size={14} className="meta-icon" />
            <span className="meta-text">{ownerApproximateLocation || 'Nearby Area'}</span>
          </div>
          <div className="dog-card-meta-item">
            <Calendar size={14} className="meta-icon" />
            <span className="meta-text">Lost on {dateLost}</span>
          </div>
        </div>

        {dog.distinguishingMarks && (
          <p className="dog-card-notes">
            {dog.distinguishingMarks.length > 80
              ? `${dog.distinguishingMarks.slice(0, 80)}...`
              : dog.distinguishingMarks}
          </p>
        )}

        <div className="dog-card-footer">
          <div className="dog-card-tags">
            <span className="attribute-pill">{dog.gender}</span>
            <span className="attribute-pill">{dog.age}</span>
            {report.contactMechanism?.safeContactPhone && (
              <span className="attribute-pill" style={{ backgroundColor: '#F1F5F9', color: '#475569', fontWeight: 600 }}>
                🛡️ {maskPhoneNumber(report.contactMechanism.safeContactPhone)} (Protected)
              </span>
            )}
          </div>

          <Link to={`/dog/${id}`} className="btn btn-outline btn-sm dog-view-btn">
            <span>View Pup</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
};
```

### src/components/ErrorBoundary.tsx

| Field | Value |
| --- | --- |
| Bytes | 82 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
export { AppErrorBoundary as ErrorBoundary } from './fallbacks/AppErrorBoundary';
```

### src/components/fallbacks/AppErrorBoundary.tsx

| Field | Value |
| --- | --- |
| Bytes | 1908 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { FallbackShell } from './FallbackShell';

interface Props { children: ReactNode }
interface State { hasError: boolean }

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  /** Switches the boundary into its recovery state after a descendant render error. */
  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  /** Best-effort records a crash timestamp in session storage and logs error details only in development. */
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    try {
      sessionStorage.setItem('findlostpuppy_last_crash', new Date().toISOString());
    } catch {}
    if (import.meta.env.DEV) {
      console.error('[FindLostPuppy] Component error:', error, errorInfo);
    }
  }

  /** Clears the error state and reloads the current page. */
  private retry = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  /** Navigates to the homepage under the configured application base URL. */
  private goHome = () => {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
    window.location.assign(`${base}/homepage`);
  };

  /** Returns children normally, or the recovery shell with retry and home actions after an error. */
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <FallbackShell
        fullScreen
        title="Something went wrong. Please try again."
        message="Your saved information remains on this device. You can retry or return to the dashboard."
      >
        <button type="button" className="fallback-button fallback-button--primary" onClick={this.retry}>Retry</button>
        <button type="button" className="fallback-button" onClick={this.goHome}>Go to Home</button>
      </FallbackShell>
    );
  }
}
```

### src/components/fallbacks/EmptyState.tsx

| Field | Value |
| --- | --- |
| Bytes | 745 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import type { ReactNode } from 'react';
import { PawPrint } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  message?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

/** Renders an accessible empty-state message with optional icon and action content. */
export function EmptyState({ title, message, action, icon, className = '' }: EmptyStateProps) {
  return (
    <div className={`standard-empty-state ${className}`} role="status">
      <div className="standard-empty-state__icon" aria-hidden="true">{icon || <PawPrint size={30} />}</div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action && <div className="standard-empty-state__action">{action}</div>}
    </div>
  );
}
```

### src/components/fallbacks/FallbackShell.tsx

| Field | Value |
| --- | --- |
| Bytes | 1053 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import type { ReactNode } from 'react';
import appLogo from '../../assets/app_logo.png';

interface FallbackShellProps {
  title: string;
  message: string;
  children?: ReactNode;
  icon?: ReactNode;
  fullScreen?: boolean;
  loading?: boolean;
}

/** Renders the shared fallback layout as a loading status or alert, with optional recovery actions. */
export function FallbackShell({
  title,
  message,
  children,
  icon,
  fullScreen = false,
  loading = false,
}: FallbackShellProps) {
  return (
    <section
      className={`fallback-shell ${fullScreen ? 'fallback-shell--fullscreen' : ''}`}
      role={loading ? 'status' : 'alert'}
      aria-live="polite"
      aria-busy={loading}
    >
      <div className="fallback-card">
        <div className={`fallback-visual ${loading ? 'is-loading' : ''}`} aria-hidden="true">
          {icon || <img src={appLogo} alt="" />}
        </div>
        <h1>{title}</h1>
        <p>{message}</p>
        {children && <div className="fallback-actions">{children}</div>}
      </div>
    </section>
  );
}
```

### src/components/fallbacks/LoadingFallback.tsx

| Field | Value |
| --- | --- |
| Bytes | 1225 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { FallbackShell } from './FallbackShell';

interface LoadingFallbackProps {
  message?: string;
  timeoutMs?: number;
  onRetry?: () => void;
}

/** Shows a loading message until the timeout, then offers a retry action that defaults to reloading. */
export function LoadingFallback({
  message = 'Loading your pet information…',
  timeoutMs = 12000,
  onRetry = () => window.location.reload(),
}: LoadingFallbackProps) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), timeoutMs);
    return () => window.clearTimeout(timer);
  }, [timeoutMs]);

  if (timedOut) {
    return (
      <FallbackShell
        title="We could not load the latest data"
        message="Please check your connection and try again. Saved information is still available on this device."
      >
        <button type="button" className="fallback-button fallback-button--primary" onClick={onRetry}>
          <RefreshCw size={17} /> Retry
        </button>
      </FallbackShell>
    );
  }

  return <FallbackShell title="Just a moment" message={message} loading />;
}
```

### src/components/fallbacks/OfflineFallback.tsx

| Field | Value |
| --- | --- |
| Bytes | 752 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import { CloudOff, RefreshCw } from 'lucide-react';
import { FallbackShell } from './FallbackShell';

interface OfflineFallbackProps { onRetry: () => void }

/** Shows a full-screen offline message and invokes the supplied callback when Retry is selected. */
export function OfflineFallback({ onRetry }: OfflineFallbackProps) {
  return (
    <FallbackShell
      fullScreen
      icon={<CloudOff size={44} />}
      title="No internet connection"
      message="Please turn on mobile data or Wi-Fi to continue. Your saved forms and images remain on this device."
    >
      <button type="button" className="fallback-button fallback-button--primary" onClick={onRetry}>
        <RefreshCw size={17} /> Retry
      </button>
    </FallbackShell>
  );
}
```

### src/components/fallbacks/PermissionFallback.tsx

| Field | Value |
| --- | --- |
| Bytes | 1751 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import type { ReactNode } from 'react';
import { Camera, MapPin, RefreshCw, Settings } from 'lucide-react';
import { FallbackShell } from './FallbackShell';

interface PermissionFallbackProps {
  type: 'camera' | 'location';
  onRetry: () => void;
  onAlternative: () => void;
  onOpenSettings?: () => void;
  alternativeLabel?: string;
  compact?: boolean;
  extraAction?: ReactNode;
}

/** Offers retry and alternative actions for camera or location access, with optional settings access. */
export function PermissionFallback({
  type,
  onRetry,
  onAlternative,
  onOpenSettings,
  alternativeLabel,
  compact = false,
  extraAction,
}: PermissionFallbackProps) {
  const camera = type === 'camera';
  return (
    <div className={compact ? 'permission-fallback-compact' : ''}>
      <FallbackShell
        icon={camera ? <Camera size={40} /> : <MapPin size={40} />}
        title={camera ? 'Camera permission needed' : 'Location permission needed'}
        message={camera
          ? 'Camera access is needed to capture your pet photo.'
          : 'Location helps us capture the correct last-seen place for your pet.'}
      >
        <button type="button" className="fallback-button fallback-button--primary" onClick={onRetry}>
          <RefreshCw size={17} /> Try Again
        </button>
        <button type="button" className="fallback-button" onClick={onAlternative}>
          {alternativeLabel || (camera ? 'Upload from Gallery' : 'Enter Location Manually')}
        </button>
        {onOpenSettings && (
          <button type="button" className="fallback-button" onClick={onOpenSettings}>
            <Settings size={17} /> Open Settings
          </button>
        )}
        {extraAction}
      </FallbackShell>
    </div>
  );
}
```

### src/components/fallbacks/ServerFailureNotice.tsx

| Field | Value |
| --- | --- |
| Bytes | 3283 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { RefreshCw, X } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { firebaseSyncService } from '../../services/firebaseSyncService';
import { useAuth } from '../../context/AuthContext';

/** Shows a dismissible cloud-sync failure notice while online and authenticated, with a manual retry action. */
export function ServerFailureNotice() {
  const [visible, setVisible] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    if (typeof sessionStorage !== 'undefined') {
      return sessionStorage.getItem('findlostpuppy_dismissed_sync_notice') === 'true';
    }
    return false;
  });
  const { isAuthenticated, isFirstTimeUser } = useAuth();
  const location = useLocation();

  useEffect(() => {
    /** Shows the notice when cloud synchronization fails. */
    const failed = () => setVisible(true);
    /** Hides the notice when synchronized data becomes available. */
    const recovered = () => {
      setVisible(false);
      setDismissed(false);
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('findlostpuppy_dismissed_sync_notice');
      }
    };
    window.addEventListener('findlostpuppy_cloud_sync_failed', failed);
    window.addEventListener('findlostpuppy_data_synced', recovered);
    return () => {
      window.removeEventListener('findlostpuppy_cloud_sync_failed', failed);
      window.removeEventListener('findlostpuppy_data_synced', recovered);
    };
  }, []);

  /** Retries the Firebase pull and keeps the notice visible if the pull reports failure. */
  const retry = async () => {
    setRetrying(true);
    setDismissed(false);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('findlostpuppy_dismissed_sync_notice');
    }
    try {
      firebaseSyncService.clearSyncError();
      const success = await storageService.pullFromFirebase(true);
      setVisible(!success);
    } catch {
      setVisible(true);
    } finally {
      setRetrying(false);
    }
  };

  const handleDismiss = () => {
    setVisible(false);
    setDismissed(true);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('findlostpuppy_dismissed_sync_notice', 'true');
    }
  };

  // Must NEVER appear on login, consent, privacy, or for unauthenticated/first-time users
  const isExcludedPage = ['/login', '/consent', '/privacy', '/privacy-policy'].includes(location.pathname);

  if (!visible || dismissed || !navigator.onLine || !isAuthenticated || isFirstTimeUser || isExcludedPage) return null;
  return (
    <aside className="server-failure-notice" role="alert" aria-live="polite">
      <span>We could not load the latest data. Please check your connection and try again. Saved data is still shown.</span>
      <button type="button" onClick={retry} disabled={retrying}>
        <RefreshCw size={16} className={retrying ? 'spin' : ''} /> {retrying ? 'Retrying…' : 'Retry'}
      </button>
      <button type="button" className="server-failure-close" onClick={handleDismiss} aria-label="Dismiss">
        <X size={17} />
      </button>
    </aside>
  );
}
```

### src/components/Footer.tsx

| Field | Value |
| --- | --- |
| Bytes | 6207 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PawPrint, Shield, MapPin, Compass, FileText, Sparkles, Lightbulb } from 'lucide-react';
import { SettingsLegalModal } from './SettingsLegalModal';

export const Footer: React.FC = () => {
  const location = useLocation();
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<'legal' | 'consent' | 'blocked' | 'delete'>('legal');

  // STRICT REQUIREMENT: Only show footer on the public Dashboard tab.
  // In tabs like Owner Profile, Location, Pet Profile, Pet Safety, and Admin Portal, footer is removed completely.
  const isDashboard =
    location.pathname === '/' ||
    location.pathname === '/homepage' ||
    location.pathname === '/dashboard' ||
    location.pathname === '/find' ||
    location.pathname === '/feedback' ||
    location.pathname === '/suggest';

  if (!isDashboard) {
    return null;
  }

  const openLegal = (tab: 'legal' | 'consent' | 'blocked' | 'delete' = 'legal') => {
    setLegalModalTab(tab);
    setLegalModalOpen(true);
  };

  return (
    <footer className="app-footer">
      <div className="app-container footer-content">
        <div className="footer-grid">
          {/* Brand & Mission */}
          <div className="footer-col brand-col">
            <div className="footer-logo">
              <div className="footer-paw-icon">
                <PawPrint size={22} />
              </div>
              <span className="footer-title">FindLostPuppy</span>
            </div>
            <p className="footer-mission">
              "Every paw deserves to find its way home."
              A compassionate, community-powered network connecting loving pet owners with watchful neighbors.
            </p>
            <div className="footer-trust-badge">
              <Shield size={16} className="trust-icon" />
              <span>Private addresses & GPS coordinates are never exposed publicly.</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li>
                <Link to="/find">
                  <Compass size={15} />
                  <span>Browse Lost Dogs</span>
                </Link>
              </li>
              <li>
                <Link to="/report">
                  <PawPrint size={15} />
                  <span>Report a Lost Dog</span>
                </Link>
              </li>
              <li>
                <Link to="/find?status=SIGHTED">
                  <MapPin size={15} />
                  <span>Recent Sightings</span>
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-suggestion-modal'))}
                >
                  <Lightbulb size={15} />
                  <span>Feedback & Suggestions</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Safety Policies */}
          <div className="footer-col">
            <h4 className="footer-heading">Safety & Legal</h4>
            <ul className="footer-links">
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => openLegal('legal')}
                >
                  <FileText size={15} />
                  <span>Terms & Conditions</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => openLegal('legal')}
                >
                  <Shield size={15} />
                  <span>Privacy Policy</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => openLegal('legal')}
                >
                  <FileText size={15} />
                  <span>Platform Disclaimer</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => openLegal('consent')}
                >
                  <FileText size={15} />
                  <span>Consent Record (v1.0)</span>
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Compact, Non-intrusive Tribute Link (Opens Full Interactive Modal on Click) */}
        <div className="footer-dedication-compact">
          <button
            type="button"
            className="dedication-compact-btn"
            onClick={() => window.dispatchEvent(new CustomEvent('open-tribute-modal'))}
            title="Read Special Note of Gratitude & View Presentation"
          >
            <span className="dedication-pill-tag">🎨 A Special Note of Gratitude 🐾</span>
            <span className="dedication-link-text">Read Note & View Presentation</span>
            <Sparkles size={14} className="dedication-sparkle-icon" />
          </button>
        </div>

        <div className="footer-bottom">
          <p>© 2026 FindLostPuppy 🐾 Community Initiative. Designed with love for pups everywhere.</p>
          <div className="footer-bottom-links">
            <button
              type="button"
              className="footer-link-inline"
              onClick={() => openLegal('legal')}
            >
              Legal & Disclaimers
            </button>
            <span className="privacy-pill">Zero Liability Platform</span>
            <span>Mobile-First Experience</span>
          </div>
        </div>
      </div>

      <SettingsLegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalModalTab}
      />
    </footer>
  );
};
```

### src/components/GeoBlockPage.tsx

| Field | Value |
| --- | --- |
| Bytes | 6456 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React from 'react';
import { PawPrint, Globe, MapPin, Heart } from 'lucide-react';

interface GeoBlockPageProps {
  countryName?: string;
  countryCode?: string;
}

/**
 * Shown when a visitor's IP is detected outside India.
 * FindLostPuppy is an India-only service — this page explains why
 * and shows a friendly, non-alarming message.
 */
export function GeoBlockPage({ countryName, countryCode }: GeoBlockPageProps) {
  const displayCountry = countryName || countryCode || 'your region';

  return (
    <div style={styles.root}>
      <div style={styles.card}>
        {/* Flag + Paw */}
        <div style={styles.iconRow}>
          <div style={styles.flagBubble}>
            <span style={styles.flagEmoji}>🇮🇳</span>
          </div>
          <div style={styles.pawBubble}>
            <PawPrint size={22} color="#FF7900" />
          </div>
        </div>

        {/* Headline */}
        <h1 style={styles.title}>India-Only Service</h1>
        <p style={styles.subtitle}>FindLostPuppy is available exclusively in India.</p>

        {/* Country notice */}
        <div style={styles.regionBox}>
          <Globe size={16} style={{ color: '#94A3B8', flexShrink: 0 }} />
          <span style={styles.regionText}>
            Your current region appears to be&nbsp;
            <strong style={{ color: '#CBD5E1' }}>{displayCountry}</strong>.
          </span>
        </div>

        {/* Explanation */}
        <p style={styles.body}>
          This platform connects pet owners, community volunteers, and local
          rescue networks across India. Our entire infrastructure — boundaries,
          phone validation, location data, and emergency contacts — is built
          specifically for India.
        </p>

        <div style={styles.divider} />

        {/* Why India only */}
        <div style={styles.reasonList}>
          <ReasonItem icon={<MapPin size={15} />} text="Hyper-local Indian district &amp; mandal boundaries" />
          <ReasonItem icon={<PawPrint size={15} />} text="Community rescue networks across Indian cities" />
          <ReasonItem icon={<Heart size={15} />} text="Emergency contacts tied to Indian phone networks" />
        </div>

        {/* Footer note */}
        <p style={styles.footNote}>
          If you are in India and seeing this message, you may be connected via a
          VPN or proxy. Please disable it and refresh the page.
        </p>

        <button
          style={styles.retryBtn}
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>

      {/* Subtle paw watermark */}
      <div style={styles.watermark} aria-hidden="true">🐾</div>
    </div>
  );
}

function ReasonItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div style={styles.reasonItem}>
      <span style={styles.reasonIcon}>{icon}</span>
      <span style={styles.reasonText} dangerouslySetInnerHTML={{ __html: text }} />
    </div>
  );
}

// ── Inline styles (no external CSS dependency, renders before App CSS loads) ─

const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #05050A 0%, #0D0F14 60%, #111620 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
    fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
    position: 'relative',
    overflow: 'hidden',
  },
  card: {
    background: 'linear-gradient(145deg, #13151A 0%, #0F1115 100%)',
    border: '1px solid rgba(255,121,0,0.18)',
    borderRadius: '24px',
    padding: '40px 36px',
    maxWidth: '440px',
    width: '100%',
    boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)',
    position: 'relative',
    zIndex: 1,
  },
  iconRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '28px',
  },
  flagBubble: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    background: 'rgba(255,121,0,0.10)',
    border: '1px solid rgba(255,121,0,0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '28px',
    lineHeight: 1,
  },
  flagEmoji: {
    fontSize: '28px',
  },
  pawBubble: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'rgba(255,121,0,0.08)',
    border: '1px solid rgba(255,121,0,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: '22px',
    fontWeight: 700,
    color: '#FFFFFF',
    margin: '0 0 6px',
    letterSpacing: '-0.3px',
  },
  subtitle: {
    fontSize: '15px',
    color: '#94A3B8',
    margin: '0 0 20px',
  },
  regionBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: 'rgba(255,121,0,0.07)',
    border: '1px solid rgba(255,121,0,0.15)',
    borderRadius: '12px',
    padding: '12px 16px',
    marginBottom: '20px',
    fontSize: '13.5px',
    color: '#94A3B8',
  },
  regionText: {
    lineHeight: 1.4,
  },
  body: {
    fontSize: '14px',
    color: '#8898AA',
    lineHeight: 1.65,
    margin: '0 0 20px',
  },
  divider: {
    height: '1px',
    background: 'rgba(255,255,255,0.06)',
    margin: '4px 0 18px',
  },
  reasonList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '24px',
  },
  reasonItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
  },
  reasonIcon: {
    color: '#FF7900',
    marginTop: '1px',
    flexShrink: 0,
  },
  reasonText: {
    fontSize: '13.5px',
    color: '#94A3B8',
    lineHeight: 1.45,
  },
  footNote: {
    fontSize: '12.5px',
    color: '#64748B',
    lineHeight: 1.55,
    marginBottom: '24px',
    padding: '12px 14px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.05)',
  },
  retryBtn: {
    width: '100%',
    padding: '14px',
    background: 'linear-gradient(135deg, #FF9432 0%, #FF7900 50%, #E86500 100%)',
    border: 'none',
    borderRadius: '14px',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
    letterSpacing: '0.2px',
    transition: 'opacity 0.2s',
  },
  watermark: {
    position: 'fixed',
    bottom: '-20px',
    right: '-20px',
    fontSize: '160px',
    opacity: 0.03,
    pointerEvents: 'none',
    userSelect: 'none',
    zIndex: 0,
    lineHeight: 1,
  },
};
```

### src/components/ImageUploader.tsx

| Field | Value |
| --- | --- |
| Bytes | 9204 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import { useState, useRef } from 'react';
import { Camera, X, Star, AlertCircle, Image as ImageIcon, Loader2 } from 'lucide-react';
import { compressImage } from '../utils/imageCompressor';
import { storageBucketService } from '../services/storageBucketService';
import { firebaseSyncService } from '../services/firebaseSyncService';

interface ImageUploaderProps {
  primaryPhoto: string;
  additionalPhotos: string[];
  onChange: (primary: string, additional: string[]) => void;
  dogName?: string;
  userId?: string;
  petId?: string;
}

/** Provides photo selection, compression, upload progress, and retry-queue handling for pet images. */
export const ImageUploader: React.FC<ImageUploaderProps> = ({
  primaryPhoto,
  additionalPhotos,
  onChange,
  dogName = 'your pup',
  userId,
  petId,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadProgressText, setUploadProgressText] = useState<string>('');

  /** Validates and compresses selected images, then uploads pet photos or queues unsuccessful uploads. */
  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg('');
    setUploading(true);
    setUploadProgressText('Validating and compressing photos...');

    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Please upload valid image files (JPG, PNG, WebP).');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('Image cannot be uploaded due to size problem: File exceeds 5MB limit.');
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      setUploading(false);
      return;
    }

    try {
      // 1. Compress images down to max 800x800 for crisp, ultra-lightweight persistence
      const readPromises = validFiles.map((file) => compressImage(file, 800, 800, 0.82));
      const compressedImages = await Promise.all(readPromises);
      const nonNullImages = compressedImages.filter(Boolean);

      if (nonNullImages.length === 0) {
        setUploading(false);
        return;
      }

      // 2. Upload to Firebase Storage if user & pet context is provided
      let finalUrls: string[] = [];

      if (userId && petId) {
        setUploadProgressText('Uploading to secure cloud storage...');
        const startingIndex = (primaryPhoto ? 1 : 0) + additionalPhotos.length;

        const uploadPromises = nonNullImages.map(async (compressed, idx): Promise<string | null> => {
          try {
            const publicUrl = await storageBucketService.uploadPetPhoto(
              userId,
              petId,
              compressed,
              startingIndex + idx
            );
            return publicUrl || null;
          } catch (uploadErr) {
            console.warn('[ImageUploader] Upload notice:', uploadErr);
            return null;
          }
        });

        finalUrls = (await Promise.all(uploadPromises)).filter((url): url is string => Boolean(url));
      } else {
        finalUrls = nonNullImages;
      }

      setUploading(false);
      setUploadProgressText('');

      if (!primaryPhoto && finalUrls.length > 0) {
        const first = finalUrls[0];
        const rest = finalUrls.slice(1);
        onChange(first, [...additionalPhotos, ...rest]);
      } else {
        onChange(primaryPhoto, [...additionalPhotos, ...finalUrls]);
      }
    } catch (err) {
      setUploading(false);
      setUploadProgressText('');
      setErrorMsg('Error processing image. Please try another file.');
      console.error(err);
    }
  };

  const handleMakePrimary = (photoUrl: string) => {
    if (photoUrl === primaryPhoto) return;
    const newAdditional = additionalPhotos.filter((p) => p !== photoUrl);
    if (primaryPhoto) {
      newAdditional.push(primaryPhoto);
    }
    onChange(photoUrl, newAdditional);
  };

  const handleRemovePhoto = (photoUrl: string, isPrimary: boolean) => {
    if (photoUrl && (photoUrl.includes('cloudinary.com') || photoUrl.includes('findlostpuppy/'))) {
      storageBucketService.deleteMedia(photoUrl).catch(() => false);
      if (userId && petId) {
        firebaseSyncService.deletePetPhoto(userId, petId, photoUrl).catch(() => false);
      }
    }
    if (isPrimary) {
      if (additionalPhotos.length > 0) {
        const nextPrimary = additionalPhotos[0];
        const nextAdditional = additionalPhotos.slice(1);
        onChange(nextPrimary, nextAdditional);
      } else {
        onChange('', []);
      }
    } else {
      onChange(
        primaryPhoto,
        additionalPhotos.filter((p) => p !== photoUrl)
      );
    }
  };

  return (
    <div className="image-uploader-component">
      <div className="uploader-header">
        <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Camera size={16} style={{ color: 'var(--color-primary, #E05A47)' }} />
            Photos of {dogName} <span className="required-tag">*</span>
          </span>
          <span className="optional-tag">At least 1 clear photo required</span>
        </label>
        <p className="form-hint">
          Upload clear, recent pictures. If your dog has unique patches, collar tags, or markings, add them!
        </p>
      </div>

      {errorMsg && (
        <div className="uploader-error-alert" role="alert">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Drop / Click Trigger Area */}
      <div
        className={`upload-dropzone ${uploading ? 'uploading-active' : ''}`}
        onClick={() => !uploading && fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!uploading) {
            handleFiles(e.dataTransfer.files);
          }
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/webp"
          multiple
          className="sr-only"
          disabled={uploading}
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="dropzone-content">
          <div className="dropzone-icon-circle">
            {uploading ? (
              <Loader2 size={26} className="animate-spin text-terracotta" />
            ) : (
              <Camera size={26} />
            )}
          </div>
          <p className="dropzone-title">
            {uploading
              ? uploadProgressText || 'Uploading to cloud...'
              : 'Click to browse or drag photos here'}
          </p>
          <span className="dropzone-sub">
            PNG, JPG, or WEBP (Max 5MB each)
          </span>
        </div>
      </div>

      {/* Image Gallery & Previews */}
      {(primaryPhoto || additionalPhotos.length > 0) && (
        <div className="uploaded-gallery">
          <h4 className="gallery-title">
            <ImageIcon size={16} />
            <span>Uploaded Photos ({1 + additionalPhotos.length})</span>
          </h4>

          <div className="gallery-grid">
            {/* Primary Photo */}
            {primaryPhoto && (
              <div className="gallery-card primary-card">
                <img src={primaryPhoto} alt="Primary dog photo" className="gallery-img" />
                <div className="primary-pill">
                  <Star size={12} fill="#FFF" />
                  <span>Main Photo</span>
                </div>
                <button
                  type="button"
                  className="gallery-delete-btn"
                  onClick={() => handleRemovePhoto(primaryPhoto, true)}
                  title="Remove photo"
                  aria-label="Remove primary photo"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Additional Photos */}
            {additionalPhotos.map((photo, index) => (
              <div key={index} className="gallery-card">
                <img src={photo} alt={`Additional photo ${index + 1}`} className="gallery-img" />
                <button
                  type="button"
                  className="make-primary-btn"
                  onClick={() => handleMakePrimary(photo)}
                  title="Make this the primary photo"
                >
                  <Star size={12} />
                  <span>Set as Main</span>
                </button>
                <button
                  type="button"
                  className="gallery-delete-btn"
                  onClick={() => handleRemovePhoto(photo, false)}
                  title="Remove photo"
                  aria-label={`Remove photo ${index + 1}`}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
```

### src/components/LegalModal.tsx

| Field | Value |
| --- | --- |
| Bytes | 6911 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, FileText, AlertCircle, BookOpen, CheckCircle, Lock } from 'lucide-react';
import {
  TERMS_AND_CONDITIONS,
  PRIVACY_POLICY,
  DISCLAIMER,
  USER_GUIDELINES,
  type LegalDocument,
} from '../data/legal/legalContent';

interface LegalModalProps {
  documentId: 'terms' | 'privacy' | 'disclaimer' | 'guidelines' | null;
  onClose: () => void;
  isAccepted?: boolean;
  onAccept?: (docId: 'terms' | 'privacy' | 'disclaimer' | 'guidelines') => void;
  readOnly?: boolean;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  documentId,
  onClose,
  isAccepted = false,
  onAccept,
  readOnly = false,
}) => {
  const [localChecked, setLocalChecked] = useState(isAccepted);

  useEffect(() => {
    setLocalChecked(isAccepted);
  }, [isAccepted, documentId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!documentId) return null;

  let doc: LegalDocument = TERMS_AND_CONDITIONS;
  let IconComponent = FileText;
  let formTypeLabel = 'Terms & Conditions Agreement Form';

  if (documentId === 'privacy') {
    doc = PRIVACY_POLICY;
    IconComponent = ShieldCheck;
    formTypeLabel = 'Privacy & Data Protection Form';
  } else if (documentId === 'disclaimer') {
    doc = DISCLAIMER;
    IconComponent = AlertCircle;
    formTypeLabel = 'Platform Disclaimer & Dog Safety Release Form';
  } else if (documentId === 'guidelines') {
    doc = USER_GUIDELINES;
    IconComponent = BookOpen;
    formTypeLabel = 'Community Standards & User Guidelines Form';
  }

  const handleConfirmAccept = () => {
    if (onAccept) {
      onAccept(documentId);
    }
    onClose();
  };

  return (
    <div className="modal-backdrop legal-form-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card legal-form-modal-card card" onClick={(e) => e.stopPropagation()}>
        {/* Header with Official Form Seal */}
        <div className="legal-modal-header">
          <div className="legal-modal-title-wrap">
            <div className="legal-icon-wrap">
              <IconComponent size={24} className="text-terracotta" />
            </div>
            <div className="legal-modal-title-texts">
              <div className="legal-form-badge-row">
                <span className="badge-form-official">OFFICIAL LEGAL FORM</span>
                {isAccepted ? (
                  <span className="badge-consented-pill">
                    <CheckCircle size={12} /> Consented
                  </span>
                ) : (
                  <span className="badge-review-pill">
                    <Lock size={12} /> Signature Required
                  </span>
                )}
              </div>
              <h2 className="legal-modal-title">{formTypeLabel}</h2>
              <span className="legal-modal-version">
                {doc.title} • Version {doc.version} • Effective {doc.lastUpdated}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm close-modal-btn"
            onClick={onClose}
            aria-label="Close legal document form"
          >
            <X size={20} />
          </button>
        </div>

        {/* Instructions banner */}
        <div className="legal-modal-notice-banner">
          <p>
            Please scroll down to review the entire document. You can check the consent box at the bottom to sign and accept this form.
          </p>
        </div>

        {/* Scrollable Document Body */}
        <div className="legal-modal-body" tabIndex={0} aria-label="Legal document content">
          {doc.sections.map((section, idx) => (
            <div key={idx} className="legal-doc-section">
              <h3 className="legal-section-heading">
                <span className="section-number-pill">{idx + 1}</span> {section.heading}
              </h3>
              {Array.isArray(section.content) ? (
                <ul className="legal-bullet-list">
                  {section.content.map((point, pIdx) => (
                    <li key={pIdx}>{point}</li>
                  ))}
                </ul>
              ) : (
                <p className="legal-paragraph">{section.content}</p>
              )}
            </div>
          ))}
        </div>

        {/* Interactive Form Consent Footer */}
        <div className="legal-modal-footer form-action-footer">
          {!readOnly ? (
            <div className="modal-consent-action-group">
              <label className={`modal-form-checkbox-label ${localChecked ? 'is-checked' : ''}`}>
                <input
                  type="checkbox"
                  id={`modal-agree-checkbox-${documentId}`}
                  checked={localChecked}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setLocalChecked(checked);
                    if (checked && onAccept) {
                      onAccept(documentId);
                    }
                  }}
                  className="modal-form-checkbox-input"
                />
                <span className="modal-form-checkbox-custom" aria-hidden="true"></span>
                <span className="modal-form-checkbox-text">
                  <strong>
                    I have read and explicitly agree to the {formTypeLabel}.
                  </strong>
                </span>
              </label>

              <div className="modal-footer-btns">
                <button
                  type="button"
                  className="btn btn-ghost btn-md"
                  onClick={onClose}
                >
                  Close
                </button>
                <button
                  type="button"
                  id={`confirm-accept-form-btn-${documentId}`}
                  className={`btn btn-md ${localChecked ? 'btn-primary' : 'btn-outline'}`}
                  onClick={handleConfirmAccept}
                >
                  {localChecked ? (
                    <>
                      <CheckCircle size={16} />
                      <span>Accept & Save Form</span>
                    </>
                  ) : (
                    <span>Accept Form</span>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="modal-readonly-footer">
              <span className="text-muted-sm">✓ Form verified on record</span>
              <button type="button" className="btn btn-primary btn-md" onClick={onClose}>
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
```

### src/components/NetworkResilience.tsx

| Field | Value |
| --- | --- |
| Bytes | 2346 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { storageBucketService } from '../services/storageBucketService';
import { storageService } from '../services/storageService';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

/** Shows connectivity recovery UI and retries queued media and cloud pulls after reconnection. */
export function NetworkResilience() {
  const online = useOnlineStatus();
  const [reconnected, setReconnected] = useState(false);
  const wasOffline = useRef(!navigator.onLine);

  useEffect(() => {
    let hideTimer: number | undefined;

    /** Marks the connection as lost and hides the reconnection notice. */
    const handleOffline = () => {
      wasOffline.current = true;
      setReconnected(false);
    };

    /** After an offline period, retries queued uploads and cloud synchronization, then schedules notice dismissal. */
    const handleOnline = async () => {
      if (wasOffline.current) {
        setReconnected(true);
        wasOffline.current = false;
        await storageBucketService.flushQueue().catch(() => ({ uploaded: 0, pending: storageBucketService.getQueue().length }));
        await storageService.pullFromFirebase().catch(() => undefined);
        hideTimer = window.setTimeout(() => setReconnected(false), 4500);
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    if (navigator.onLine && storageBucketService.getQueue().length > 0) {
      storageBucketService.flushQueue().catch(() => undefined);
    }

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, []);

  if (!online) {
    return (
      <div className="network-status-banner is-offline" role="status" aria-live="polite">
        <WifiOff size={18} />
        <span>Connection looks unstable. The app will keep trying in the background.</span>
      </div>
    );
  }

  if (!reconnected) return null;

  return (
    <div className="network-status-banner is-online" role="status" aria-live="polite">
      <Wifi size={18} />
      <span>Connection restored. Saved changes and images are being retried.</span>
    </div>
  );
}
```

### src/components/PermissionRationaleModal.tsx

| Field | Value |
| --- | --- |
| Bytes | 4108 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React from 'react';
import { MapPin, Navigation, ShieldCheck, ToggleRight, X } from 'lucide-react';

export type PermissionStateLabel = 'allowed' | 'not-allowed' | 'ask' | 'unknown';

interface PermissionRationaleModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  continueLabel?: string;
  cancelLabel?: string;
  onContinue: () => void;
  onCancel: () => void;
  alternativeLabel?: string;
  onAlternative?: () => void;
  variant?: 'default' | 'location';
  permissionState?: PermissionStateLabel;
}

/** Explains camera or location access and offers consent, cancellation, or the supplied alternative action. */
export const PermissionRationaleModal: React.FC<PermissionRationaleModalProps> = ({
  isOpen,
  title,
  message,
  continueLabel = 'Continue',
  cancelLabel = 'Cancel',
  onContinue,
  onCancel,
  alternativeLabel,
  onAlternative,
  variant = 'default',
  permissionState = 'unknown',
}) => {
  if (!isOpen) return null;

  const isLocationVariant = variant === 'location';
  const locationAllowed = permissionState === 'allowed';
  const permissionText =
    permissionState === 'allowed'
      ? 'Allowed'
      : permissionState === 'not-allowed'
        ? 'Not allowed'
        : permissionState === 'ask'
          ? 'Ready to ask'
          : 'Checking permission...';
  const locationFeatureText =
    permissionState === 'allowed'
      ? 'Location access is already allowed. Tap Use Current Location to detect and fill your location squares automatically.'
      : permissionState === 'not-allowed'
        ? 'Location is blocked right now. Tap Allow Location to ask again; if the browser blocks it, use the Location control in the address bar.'
        : 'After you consent, Android or the browser will show the Location permission prompt. Choose precise location when available.';

  return (
    <div className="permission-rationale-backdrop" role="dialog" aria-modal="true" aria-labelledby="permission-rationale-title">
      <section className={`permission-rationale-card ${isLocationVariant ? 'permission-location-card' : ''}`.trim()}>
        <button type="button" className="permission-rationale-close" onClick={onCancel} aria-label="Cancel permission request">
          <X size={18} />
        </button>
        <div className="permission-rationale-icon">
          {isLocationVariant ? <MapPin size={30} /> : <ShieldCheck size={30} />}
        </div>
        <h2 id="permission-rationale-title">{title}</h2>
        {isLocationVariant ? (
          <div className="permission-location-body">
            <div
              className={`permission-location-switch-row ${locationAllowed ? 'is-allowed' : 'is-blocked'}`}
              onClick={onContinue}
              style={{ cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onContinue();
                }
              }}
              title="Tap to turn on location"
            >
              <div>
                <strong>Location</strong>
                <span>{permissionText}</span>
              </div>
              <ToggleRight size={42} />
            </div>
            <div className="permission-location-feature-row">
              <Navigation size={18} />
              <span>{locationFeatureText}</span>
            </div>
            <p>{message}</p>
          </div>
        ) : (
          <p>{message}</p>
        )}
        <div className="permission-rationale-actions">
          <button type="button" className="capture-rotate-button" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className="capture-main-button" onClick={onContinue}>
            {continueLabel}
          </button>
          {alternativeLabel && onAlternative && (
            <button type="button" className="capture-rotate-button" onClick={onAlternative}>
              {alternativeLabel}
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
```

### src/components/PetProfileSelector.css

| Field | Value |
| --- | --- |
| Bytes | 9549 |
| Score | 30 |
| Why | source |
| Status | Full content |


```css
/* PetProfileSelector Modal & Popover Styles */

.pet-selector-overlay {
  position: fixed;
  inset: 0;
  z-index: 100000;
  background: rgba(8, 9, 12, 0.78);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  animation: petSelectorFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.pet-selector-sheet-handle {
  display: none;
}

@keyframes petSelectorFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.pet-selector-modal {
  position: relative;
  width: 100%;
  max-width: 440px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(165deg, #1C1F24 0%, #14161A 50%, #0F1014 100%);
  border: 1.5px solid rgba(255, 121, 0, 0.45);
  border-radius: 20px;
  box-shadow:
    0 0 35px -5px rgba(255, 121, 0, 0.35),
    0 20px 50px rgba(0, 0, 0, 0.85),
    inset 0 1px 0 rgba(255, 190, 100, 0.4);
  overflow: hidden;
  animation: petSelectorScaleUp 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes petSelectorScaleUp {
  from {
    opacity: 0;
    transform: scale(0.96) translateY(8px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* Modal Header */
.pet-selector-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.15rem 1.35rem 0.85rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.pet-selector-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #F5F3F7;
  letter-spacing: -0.01em;
  margin: 0;
}

.pet-selector-close-btn {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #9CA3AF;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pet-selector-close-btn:hover {
  background: rgba(255, 121, 0, 0.2);
  border-color: rgba(255, 121, 0, 0.5);
  color: #FF7900;
  transform: rotate(90deg);
}

/* Search Bar */
.pet-selector-search-wrap {
  padding: 0.85rem 1.35rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.pet-selector-search-box {
  position: relative;
  display: flex;
  align-items: center;
  background: #0E1013;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  padding: 0 0.85rem;
  transition: all 0.2s ease;
}

.pet-selector-search-box:focus-within {
  border-color: #FF7900;
  box-shadow: 0 0 0 3px rgba(255, 121, 0, 0.2);
  background: #121418;
}

.pet-selector-search-icon {
  color: #717D90;
  margin-right: 0.65rem;
  flex-shrink: 0;
}

.pet-selector-search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #F3F4F6;
  font-size: 0.92rem;
  padding: 0.7rem 0;
}

.pet-selector-search-input::placeholder {
  color: #6B7280;
}

.pet-selector-search-clear {
  background: none;
  border: none;
  color: #9CA3AF;
  font-size: 0.8rem;
  cursor: pointer;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
}

.pet-selector-search-clear:hover {
  color: #FF7900;
}

/* Content Container (List + Scrubber) */
.pet-selector-content {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 240px;
  max-height: calc(85vh - 150px);
  overflow: hidden;
}

/* Options Scrollable List */
.pet-selector-list {
  flex: 1;
  overflow-y: auto;
  padding: 0.6rem 0.85rem 1rem 1.15rem;
  scroll-behavior: smooth;
}

.pet-selector-list::-webkit-scrollbar {
  width: 6px;
}

.pet-selector-list::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
}

.pet-selector-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 3px;
}

.pet-selector-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 121, 0, 0.4);
}

/* Option Item */
.pet-selector-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0.75rem 0.95rem;
  margin-bottom: 0.35rem;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.16s ease;
  text-align: left;
}

.pet-selector-item:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.12);
  transform: translateX(2px);
}

.pet-selector-item.selected {
  background: rgba(255, 121, 0, 0.12);
  border-color: rgba(255, 121, 0, 0.55);
  box-shadow: 0 0 16px -3px rgba(255, 121, 0, 0.3);
}

.pet-selector-item-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid rgba(255, 121, 0, 0.35);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

.pet-selector-item-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFB066;
  flex-shrink: 0;
}

.pet-selector-item-swatch {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
}

.pet-selector-item-text {
  flex: 1;
  margin-left: 0.9rem;
  display: flex;
  flex-direction: column;
}

.pet-selector-item-label {
  font-size: 0.95rem;
  font-weight: 600;
  color: #F3F4F6;
  line-height: 1.3;
}

.pet-selector-item.selected .pet-selector-item-label {
  color: #FFFFFF;
}

.pet-selector-item-sublabel {
  font-size: 0.78rem;
  color: #8B95A5;
  margin-top: 0.15rem;
}

.pet-selector-item-check {
  color: #FF7900;
  margin-left: 0.6rem;
  flex-shrink: 0;
}

/* Alphabet Scrubber Rail */
.pet-selector-scrubber {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 28px;
  padding: 0.5rem 0.2rem;
  background: rgba(0, 0, 0, 0.25);
  border-left: 1px solid rgba(255, 255, 255, 0.05);
  user-select: none;
}

.pet-selector-letter-btn {
  background: none;
  border: none;
  color: #717D90;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1.25;
  padding: 2px 4px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.12s ease;
  width: 20px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pet-selector-letter-btn:hover {
  color: #FF7900;
  background: rgba(255, 121, 0, 0.15);
}

.pet-selector-letter-btn.active {
  background: #FF7900;
  color: #FFFFFF;
  box-shadow: 0 0 8px rgba(255, 121, 0, 0.6);
}

/* Empty State */
.pet-selector-empty {
  padding: 2.5rem 1.5rem;
  text-align: center;
  color: #8B95A5;
}

.pet-selector-empty p {
  margin-bottom: 1rem;
  font-size: 0.92rem;
}

.pet-selector-use-custom-btn {
  background: rgba(255, 121, 0, 0.15);
  border: 1px solid rgba(255, 121, 0, 0.4);
  color: #FF9B40;
  padding: 0.55rem 1.1rem;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pet-selector-use-custom-btn:hover {
  background: #FF7900;
  color: #FFFFFF;
}

/* Responsive adjustments */
@media (max-width: 640px) {
  .pet-selector-overlay {
    align-items: flex-end;
    padding: 0;
    z-index: 100000;
  }

  .pet-selector-modal {
    max-width: 100%;
    width: 100%;
    height: 86dvh;
    height: 86vh;
    max-height: 90dvh;
    max-height: 90vh;
    border-top-left-radius: 24px;
    border-top-right-radius: 24px;
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    border-bottom: none;
    animation: petSelectorSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .pet-selector-sheet-handle {
    display: block;
    width: 44px;
    height: 5px;
    background: rgba(255, 255, 255, 0.28);
    border-radius: 9999px;
    margin: 10px auto 2px;
    flex-shrink: 0;
  }

  .pet-selector-content {
    flex: 1;
    min-height: 0;
    max-height: none;
  }

  @keyframes petSelectorSlideUp {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }

  .pet-selector-list {
    padding: 0.5rem 0.85rem calc(2rem + env(safe-area-inset-bottom, 16px)) 0.85rem;
  }
}

/* Green Alert Badge for Missing Dogs Present */
.pet-selector-alert-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(16, 185, 129, 0.5);
  color: #34d399;
  padding: 0.28rem 0.65rem;
  border-radius: 9999px;
  font-size: 0.74rem;
  font-weight: 700;
  margin-left: auto;
  margin-right: 0.5rem;
  flex-shrink: 0;
  box-shadow: 0 0 12px rgba(16, 185, 129, 0.25);
  white-space: nowrap;
}

.pet-selector-alert-pulse-dot {
  width: 7px;
  height: 7px;
  background-color: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 6px #10b981;
  display: inline-block;
  animation: petAlertPulse 1.4s ease-in-out infinite;
}

@keyframes petAlertPulse {
  0% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 4px #10b981; }
  50% { transform: scale(1.3); opacity: 1; box-shadow: 0 0 10px #10b981; }
  100% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 4px #10b981; }
}

.pet-selector-item.has-pet-alert {
  border-color: rgba(16, 185, 129, 0.7);
  background: rgba(16, 185, 129, 0.12);
  box-shadow: 0 0 18px -5px rgba(16, 185, 129, 0.55);
}

.pet-selector-item.has-pet-alert:hover {
  background: rgba(16, 185, 129, 0.1);
  border-color: rgba(16, 185, 129, 0.6);
}

.pet-selector-item.has-pet-alert .pet-selector-item-icon {
  color: #34d399;
  background: rgba(16, 185, 129, 0.15);
  border-color: rgba(16, 185, 129, 0.4);
}

.pet-selector-item.has-pet-alert.selected {
  border-color: #34d399;
  background: rgba(16, 185, 129, 0.2);
  box-shadow: 0 0 22px -4px rgba(16, 185, 129, 0.7);
}
```

### src/components/PetProfileSelector.tsx

| Field | Value |
| --- | --- |
| Bytes | 10337 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, Check } from 'lucide-react';
import { BreedAvatarFallback } from '../utils/breedAssetHelper';
import './PetProfileSelector.css';

export interface SelectorOption {
  id: string;
  label: string;
  secondaryLabel?: string;
  avatarUrl?: string;
  icon?: React.ReactNode;
  swatchColor?: string;
  swatchBorder?: string;
  letter?: string;
  hasPetAlert?: boolean;
  alertCount?: number;
  badge?: React.ReactNode;
}

export interface PetProfileSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  options: SelectorOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  showAlphabetScrubber?: boolean;
  closeOnSelect?: boolean;
  autoFocusSearch?: boolean;
}

const ALPHABET = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

export const PetProfileSelector: React.FC<PetProfileSelectorProps> = ({
  isOpen,
  onClose,
  title,
  options,
  selectedValue,
  onSelect,
  searchable = false,
  searchPlaceholder = 'Search...',
  showAlphabetScrubber = false,
  closeOnSelect = true,
  autoFocusSearch = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLetter, setActiveLetter] = useState<string>('#');
  const [failedAvatars, setFailedAvatars] = useState<Set<string>>(new Set());

  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Reset search query when opening (do NOT auto-focus unless requested, allowing direct dropdown choice)
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setActiveLetter('#');
      if (autoFocusSearch) {
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 50);
      }
    }
  }, [isOpen, autoFocusSearch]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const q = searchQuery.toLowerCase().trim();
    return options.filter(
      (opt) =>
        (opt.label || '').toLowerCase().includes(q) ||
        (opt.secondaryLabel && opt.secondaryLabel.toLowerCase().includes(q))
    );
  }, [options, searchQuery]);

  // Map of letters to the first option starting with that letter
  const letterTargetMap = useMemo(() => {
    const map = new Map<string, string>();
    filteredOptions.forEach((opt) => {
      const firstChar = opt.letter || (opt.label ? opt.label.charAt(0).toUpperCase() : '#');
      const key = /^[A-Z]$/.test(firstChar) ? firstChar : '#';
      if (!map.has(key)) {
        map.set(key, opt.id);
      }
    });
    return map;
  }, [filteredOptions]);

  // Scroll to first item starting with letter
  const handleLetterClick = (letter: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveLetter(letter);
    const targetId = letterTargetMap.get(letter);
    if (targetId) {
      const targetElement = itemRefs.current.get(targetId);
      if (targetElement && listRef.current) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSelect = (val: string) => {
    onSelect(val);
    if (closeOnSelect) {
      onClose();
    }
  };

  const handleImageError = (id: string) => {
    setFailedAvatars((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="pet-selector-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="pet-selector-modal"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        {/* Mobile drag handle pill for sheet feel */}
        <div className="pet-selector-sheet-handle" aria-hidden="true" />

        {/* Header */}
        <div className="pet-selector-header">
          <h3 className="pet-selector-title">{title}</h3>
          <button
            type="button"
            className="pet-selector-close-btn"
            onClick={onClose}
            aria-label="Close selector"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        {searchable && (
          <div className="pet-selector-search-wrap">
            <div className="pet-selector-search-box">
              <Search size={16} className="pet-selector-search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                className="pet-selector-search-input"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="pet-selector-search-clear"
                  onClick={() => setSearchQuery('')}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Content Body */}
        <div className="pet-selector-content">
          {/* Options List */}
          <div className="pet-selector-list" ref={listRef}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const sel = (selectedValue || '').toLowerCase();
                const isSelected =
                  Boolean(sel) && (
                    sel === (opt.id || '').toLowerCase() ||
                    sel === (opt.label || '').toLowerCase()
                  );

                return (
                  <button
                    key={opt.id}
                    ref={(el) => {
                      if (el) itemRefs.current.set(opt.id, el);
                      else itemRefs.current.delete(opt.id);
                    }}
                    type="button"
                    className={`pet-selector-item ${isSelected ? 'selected' : ''} ${opt.hasPetAlert ? 'has-pet-alert' : ''}`}
                    onClick={() => handleSelect(opt.id)}
                  >
                    {/* Visual: Avatar / Swatch / Icon */}
                    {opt.avatarUrl && !failedAvatars.has(opt.id) ? (
                      <img
                        src={opt.avatarUrl}
                        alt={opt.label}
                        className="pet-selector-item-avatar"
                        onError={() => handleImageError(opt.id)}
                      />
                    ) : opt.avatarUrl || (showAlphabetScrubber && !opt.icon && !opt.swatchColor) ? (
                      <BreedAvatarFallback name={opt.label} size={36} />
                    ) : opt.swatchColor ? (
                      <div
                        className="pet-selector-item-swatch"
                        style={{
                          background: opt.swatchColor,
                          border: opt.swatchBorder || '1px solid rgba(255,255,255,0.15)',
                        }}
                      />
                    ) : opt.icon ? (
                      <div className="pet-selector-item-icon">{opt.icon}</div>
                    ) : null}

                    {/* Text Label & Secondary */}
                    <div className="pet-selector-item-text">
                      <span className="pet-selector-item-label">{opt.label}</span>
                      {opt.secondaryLabel && (
                        <span className="pet-selector-item-sublabel">{opt.secondaryLabel}</span>
                      )}
                    </div>

                    {/* Green Dog Alert Indicator / Pointer */}
                    {opt.hasPetAlert ? (
                      <div className="pet-selector-alert-badge" title={`${opt.alertCount || 1} dog(s) present in this area`}>
                        <span className="pet-selector-alert-pulse-dot" />
                        <span className="pet-selector-alert-text">
                          {opt.alertCount && opt.alertCount > 1 ? `${opt.alertCount} Dogs` : 'Dog Present'}
                        </span>
                      </div>
                    ) : opt.badge ? (
                      opt.badge
                    ) : null}

                    {/* Selection Checkmark */}
                    {isSelected && <Check size={18} className="pet-selector-item-check" />}
                  </button>
                );
              })
            ) : (
              <div className="pet-selector-empty">
                <p>No results found for "{searchQuery}"</p>
                {searchable && searchQuery.trim() && (
                  <button
                    type="button"
                    className="pet-selector-use-custom-btn"
                    onClick={() => handleSelect(searchQuery.trim())}
                  >
                    Use "{searchQuery.trim()}"
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Alphabet Scrubber */}
          {showAlphabetScrubber && (
            <div className="pet-selector-scrubber" aria-label="Alphabet jump rail">
              {ALPHABET.map((letter) => {
                const hasMatches = letterTargetMap.has(letter);
                return (
                  <button
                    key={letter}
                    type="button"
                    className={`pet-selector-letter-btn ${
                      activeLetter === letter ? 'active' : ''
                    } ${!hasMatches ? 'disabled' : ''}`}
                    onClick={(e) => handleLetterClick(letter, e)}
                    disabled={!hasMatches}
                    title={`Jump to ${letter}`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
```

### src/components/ReportModal.tsx

| Field | Value |
| --- | --- |
| Bytes | 7001 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React, { useState } from 'react';
import { storageService } from '../services/storageService';
import type { ListingReportCategory, UserReportCategory } from '../types';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'listing' | 'user';
  targetId: string;
  targetTitle?: string; // e.g. dog name or user name
  targetUserId?: string;
  onSuccess?: () => void;
}

const LISTING_CATEGORIES: { label: string; value: ListingReportCategory }[] = [
  { label: 'Fake or misleading listing', value: 'Fake or misleading listing' },
  { label: 'Incorrect information', value: 'Incorrect information' },
  { label: 'Incorrect location', value: 'Incorrect location' },
  { label: 'Inappropriate photograph', value: 'Inappropriate photograph' },
  { label: 'Privacy concern', value: 'Privacy concern' },
  { label: 'Harassment or abuse', value: 'Harassment or abuse' },
  { label: 'Suspicious activity', value: 'Suspicious activity' },
  { label: 'Other', value: 'Other' },
];

const USER_CATEGORIES: { label: string; value: UserReportCategory }[] = [
  { label: 'Harassment', value: 'Harassment' },
  { label: 'Fraud', value: 'Fraud' },
  { label: 'Impersonation', value: 'Impersonation' },
  { label: 'Abuse', value: 'Abuse' },
  { label: 'Spam', value: 'Spam' },
  { label: 'Suspicious behavior', value: 'Suspicious behavior' },
  { label: 'Other', value: 'Other' },
];

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  type,
  targetId,
  targetTitle,
  targetUserId,
  onSuccess,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [details, setDetails] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory) {
      setError('Please select a report category.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      if (type === 'listing') {
        storageService.submitListingReport(
          targetId,
          targetTitle || 'Listing',
          selectedCategory as ListingReportCategory,
          details.trim(),
          targetUserId
        );
      } else {
        storageService.submitUserReport(
          targetId,
          targetTitle || 'User',
          selectedCategory as UserReportCategory,
          details.trim()
        );
      }

      setSubmitted(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setSubmitted(false);
        setSelectedCategory('');
        setDetails('');
        if (onSuccess) onSuccess();
        onClose();
      }, 1800);
    } catch (err) {
      console.error('Failed to submit report:', err);
      setError('Failed to submit report. Please try again.');
      setIsSubmitting(false);
    }
  };

  const categories = type === 'listing' ? LISTING_CATEGORIES : USER_CATEGORIES;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div
        className="modal-card report-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-header-text">
            <span className="modal-badge-alert">🛡️ Community Safety</span>
            <h2 id="report-modal-title">
              {type === 'listing' ? 'Report Listing' : 'Report User'}
            </h2>
            {targetTitle && (
              <p className="modal-subtitle">
                Target: <strong>{targetTitle}</strong>
              </p>
            )}
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close report dialog"
          >
            ✕
          </button>
        </div>

        {submitted ? (
          <div className="report-success-state">
            <div className="report-success-icon">✓</div>
            <h3>Report Submitted</h3>
            <p>
              Thank you for helping keep Find Lost Puppy safe. Our moderation team
              will inspect this report in accordance with our community guidelines.
            </p>
            <p className="report-success-disclaimer">
              Note: Submitting a report is reviewed by moderators and does not guarantee
              automatic content removal.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="report-form">
            <p className="report-instruction">
              Select the reason why you are reporting this{' '}
              {type === 'listing' ? 'listing' : 'user'}:
            </p>

            {error && <div className="report-error-msg">{error}</div>}

            <div className="report-category-group" role="radiogroup">
              {categories.map((cat) => (
                <label
                  key={cat.value}
                  className={`report-category-item ${
                    selectedCategory === cat.value ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="reportCategory"
                    value={cat.value}
                    checked={selectedCategory === cat.value}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setError('');
                    }}
                  />
                  <span>{cat.label}</span>
                </label>
              ))}
            </div>

            <div className="report-details-group">
              <label htmlFor="report-details-input">
                Additional Details (Optional)
              </label>
              <textarea
                id="report-details-input"
                rows={3}
                placeholder="Provide any relevant context to help our moderation review..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={500}
              />
              <span className="char-count">{details.length}/500</span>
            </div>

            <div className="report-modal-footer">
              <button
                type="button"
                className="btn-cancel"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-submit-report"
                disabled={isSubmitting || !selectedCategory}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
```

### src/components/SearchableSelect.css

| Field | Value |
| --- | --- |
| Bytes | 8067 |
| Score | 30 |
| Why | source |
| Status | Full content |


```css
/* ==========================================================================
   SearchableSelect Component — Obsidian Performance Luxury Styling
   ========================================================================== */

.searchable-select-container {
  position: relative;
  width: 100%;
  box-sizing: border-box;
}

.searchable-select-trigger {
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 0.85rem;
  background-color: var(--titanium-input, #111317);
  border: 1px solid #343941;
  border-radius: var(--radius-md, 14px);
  color: var(--text-primary, #F5F3F7);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.38), 0 1px 0 rgba(255, 255, 255, 0.025);
  font-size: 0.95rem;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.18s ease;
  box-sizing: border-box;
  text-align: left;
}

.searchable-select-trigger:hover:not(:disabled) {
  border-color: #444A52;
  background-color: var(--titanium-surface, #1A1D21);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.38), 0 2px 6px rgba(0, 0, 0, 0.4);
}

.searchable-select-trigger:focus-visible {
  outline: none;
  border-color: #FF7900;
  box-shadow: 0 0 0 3px rgba(255, 121, 0, 0.18), inset 0 1px 3px rgba(0, 0, 0, 0.35);
}

.searchable-select-trigger.is-open {
  border-color: #FF7900;
  box-shadow: 0 0 0 3px rgba(255, 121, 0, 0.18), inset 0 1px 3px rgba(0, 0, 0, 0.35);
  background-color: var(--titanium-input, #111317);
}

.searchable-select-trigger:disabled {
  background-color: #0E1012;
  border-color: #24282C;
  color: var(--text-muted, #747980);
  cursor: not-allowed;
  opacity: 0.6;
}

.searchable-select-trigger-content {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  overflow: hidden;
  flex: 1;
}

.searchable-select-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  color: var(--titanium-highlight, #AEB4BA);
  transition: color 0.18s ease;
}

.searchable-select-trigger.is-open .searchable-select-icon,
.searchable-select-trigger:focus-within .searchable-select-icon {
  color: var(--champagne-light, #E0C78F);
}

.searchable-select-value {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
  color: var(--text-primary, #F5F3F7);
}

.searchable-select-placeholder {
  color: var(--titanium-muted, #747B84);
  font-weight: 400;
}

.searchable-select-actions {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
  margin-left: 0.5rem;
}

.searchable-select-clear-btn {
  background: none;
  border: none;
  padding: 4px;
  border-radius: 50%;
  color: var(--text-muted, #7E7A83);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.searchable-select-clear-btn:hover {
  background-color: #20242A;
  color: var(--text-primary, #F5F3F7);
}

.searchable-select-chevron {
  color: var(--titanium-muted, #747B84);
  transition: transform 0.2s ease, color 0.2s ease;
  display: flex;
  align-items: center;
}

.searchable-select-trigger.is-open .searchable-select-chevron {
  transform: rotate(180deg);
  color: var(--violet-primary, #7C5CFC);
}

/* Dropdown Menu / Popover */
.searchable-select-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 999;
  background: linear-gradient(
      115deg,
      rgba(255, 255, 255, 0.055) 0%,
      rgba(255, 255, 255, 0.015) 18%,
      rgba(255, 255, 255, 0) 40%
    ),
    linear-gradient(
      145deg,
      #24282E 0%,
      #191C20 35%,
      #131518 75%,
      #101215 100%
    );
  border: 1px solid rgba(167, 173, 181, 0.28);
  border-radius: var(--radius-md, 14px);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10),
              0 16px 40px rgba(0, 0, 0, 0.6);
  overflow: hidden;
  animation: selectMenuFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

@keyframes selectMenuFadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.searchable-select-search-wrap {
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid #343941;
  background-color: var(--titanium-deep, #141619);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.searchable-select-search-icon {
  color: var(--titanium-muted, #747B84);
  flex-shrink: 0;
}

.searchable-select-search-input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 0.9rem;
  font-family: inherit;
  color: var(--text-primary, #F5F3F7);
  outline: none;
  padding: 4px 0;
  box-sizing: border-box;
}

.searchable-select-search-input::placeholder {
  color: var(--titanium-muted, #747B84);
}

.searchable-select-list {
  max-height: 240px;
  overflow-y: auto;
  padding: 0.35rem 0;
  margin: 0;
  list-style: none;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.searchable-select-item {
  min-height: 44px;
  padding: 0.6rem 0.85rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  font-size: 0.92rem;
  color: var(--text-primary, #F5F3F7);
  transition: background-color 0.12s ease;
  box-sizing: border-box;
}

.searchable-select-item:hover,
.searchable-select-item.is-focused {
  background-color: var(--titanium-surface, #1A1D21);
  color: #FFFFFF;
}

.searchable-select-item.is-selected {
  background-color: rgba(255, 121, 0, 0.15);
  color: #FF9432;
  font-weight: 700;
}

.searchable-select-item-text {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  gap: 2px;
}

.searchable-select-item-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #FFFFFF;
}

.searchable-select-item-sub {
  font-size: 0.76rem;
  color: #CBD5E1;
  font-weight: 400;
}

.searchable-select-item-check {
  color: #FF7900;
  flex-shrink: 0;
  margin-left: 0.5rem;
}

.searchable-select-empty,
.searchable-select-loading {
  padding: 1.25rem 1rem;
  text-align: center;
  color: var(--text-muted, #70757A);
  font-size: 0.88rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.searchable-select-count-hint {
  padding: 0.35rem 0.85rem;
  font-size: 0.75rem;
  color: var(--text-muted, #70757A);
  background-color: var(--surface-card, #101214);
  border-top: 1px solid var(--border-subtle, #24282C);
  text-align: center;
}

.searchable-select-custom-footer {
  padding: 0.5rem 0.75rem;
  border-top: 1px solid var(--border-subtle, #24282C);
  background-color: var(--surface-card, #101214);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.82rem;
}

.searchable-select-custom-btn {
  background: none;
  border: none;
  color: var(--violet-primary, #7C5CFC);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 6px;
  text-decoration: underline;
  transition: opacity 0.15s ease;
}

.searchable-select-custom-btn:hover {
  opacity: 0.85;
}

/* Mobile Friendly Optimization */
@media (max-width: 640px) {
  .searchable-select-trigger {
    min-height: 50px;
    font-size: 1rem;
    padding: 0.7rem 0.9rem;
  }

  .searchable-select-menu {
    position: fixed;
    top: auto;
    bottom: 0;
    left: 0;
    right: 0;
    max-height: 80vh;
    border-radius: 20px 20px 0 0;
    box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.7);
    z-index: 10000;
    animation: slideUpModal 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .searchable-select-backdrop {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.75);
    z-index: 9999;
    backdrop-filter: blur(4px);
  }

  @keyframes slideUpModal {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }

  .searchable-select-search-wrap {
    padding: 0.85rem 1rem;
  }

  .searchable-select-search-input {
    font-size: 1rem;
    padding: 6px 0;
  }

  .searchable-select-list {
    max-height: 55vh;
  }

  .searchable-select-item {
    min-height: 48px;
    padding: 0.75rem 1rem;
    font-size: 0.98rem;
  }
}
```

### src/components/SearchableSelect.tsx

| Field | Value |
| --- | --- |
| Bytes | 10498 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, X, Check, Loader2 } from 'lucide-react';
import './SearchableSelect.css';

export interface SelectOption {
  value: string;
  label: string;
  subLabel?: string;
  meta?: any;
}

interface SearchableSelectProps {
  id: string;
  value: string;
  onChange: (value: string, option?: SelectOption) => void;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  allowCustom?: boolean;
  onCustomLocation?: (customName: string) => void;
  required?: boolean;
  className?: string;
  autoOpen?: boolean;
  onClose?: () => void;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  searchPlaceholder = 'Search...',
  disabled = false,
  loading = false,
  icon,
  allowCustom = false,
  onCustomLocation,
  required = false,
  className = '',
  autoOpen = false,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState(autoOpen);
  const [search, setSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const closeDropdown = () => {
    setIsOpen(false);
    onClose?.();
  };

  useEffect(() => {
    if (autoOpen) {
      setIsOpen(true);
      setSearch('');
      setHighlightedIndex(0);
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [autoOpen]);

  // Selected Option
  const selectedOption = useMemo(() => {
    return options.find(
      (opt) =>
        opt.value.toLowerCase() === value.toLowerCase() ||
        opt.label.toLowerCase() === value.toLowerCase()
    );
  }, [options, value]);

  // Filtered Options (Display all matching locations without arbitrary truncation)
  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    const query = search.trim().toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        (opt.subLabel && opt.subLabel.toLowerCase().includes(query))
    );
  }, [options, search]);

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen) {
      setSearch('');
      setHighlightedIndex(0);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      setIsOpen(true);
    } else {
      closeDropdown();
    }
  };

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        closeDropdown();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex]);
        } else if (allowCustom && search.trim() && onCustomLocation) {
          onCustomLocation(search.trim());
          closeDropdown();
        }
        break;
      case 'Escape':
        e.preventDefault();
        closeDropdown();
        break;
      default:
        break;
    }
  };

  const handleSelect = (option: SelectOption) => {
    setIsOpen(false);
    onChange(option.value, option);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <div
      className={`searchable-select-container ${className}`}
      ref={containerRef}
      onKeyDown={handleKeyDown}
    >
      {/* Trigger Button */}
      <button
        id={id}
        type="button"
        className={`searchable-select-trigger ${isOpen ? 'is-open' : ''}`}
        onClick={handleToggle}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-required={required}
      >
        <div className="searchable-select-trigger-content">
          {icon && <span className="searchable-select-icon">{icon}</span>}
          {selectedOption ? (
            <span className="searchable-select-value">{selectedOption.label}</span>
          ) : value ? (
            <span className="searchable-select-value">{value}</span>
          ) : (
            <span className="searchable-select-placeholder">{placeholder}</span>
          )}
        </div>

        <div className="searchable-select-actions">
          {loading ? (
            <Loader2 size={16} className="spin text-terracotta" />
          ) : (
            <>
              {value && !disabled && (
                <span
                  role="button"
                  tabIndex={-1}
                  className="searchable-select-clear-btn"
                  onClick={handleClear}
                  title="Clear selection"
                  aria-label="Clear selection"
                >
                  <X size={14} />
                </span>
              )}
              <span className="searchable-select-chevron">
                <ChevronDown size={16} />
              </span>
            </>
          )}
        </div>
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="searchable-select-backdrop"
          onClick={closeDropdown}
        />
      )}

      {/* Popover / Dropdown Menu */}
      {isOpen && (
        <div className="searchable-select-menu" role="listbox">
          {/* Search Input */}
          <div className="searchable-select-search-wrap">
            <Search size={16} className="searchable-select-search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              className="searchable-select-search-input"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setHighlightedIndex(0);
              }}
              aria-label={searchPlaceholder}
            />
            {search && (
              <button
                type="button"
                className="searchable-select-clear-btn"
                onClick={() => setSearch('')}
                title="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Options List */}
          {loading ? (
            <div className="searchable-select-loading">
              <Loader2 size={20} className="spin text-terracotta" />
              <span>Loading locations...</span>
            </div>
          ) : filteredOptions.length > 0 ? (
            <ul className="searchable-select-list" ref={listRef}>
              {filteredOptions.map((opt, idx) => {
                const isSelected =
                  opt.value.toLowerCase() === value.toLowerCase() ||
                  opt.label.toLowerCase() === value.toLowerCase();
                const isHighlighted = idx === highlightedIndex;

                return (
                  <li
                    key={`${opt.value}-${idx}`}
                    className={`searchable-select-item ${
                      isSelected ? 'is-selected' : ''
                    } ${isHighlighted ? 'is-focused' : ''}`}
                    onClick={() => handleSelect(opt)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <div className="searchable-select-item-text">
                      <span className="searchable-select-item-label">
                        {opt.label}
                      </span>
                      {opt.subLabel && (
                        <span className="searchable-select-item-sub">
                          {opt.subLabel}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check size={16} className="searchable-select-item-check" />
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="searchable-select-empty">
              <span>No locations found matching "{search}"</span>
              {allowCustom && search.trim() && onCustomLocation && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    onCustomLocation(search.trim());
                    setIsOpen(false);
                  }}
                  style={{ marginTop: '0.4rem' }}
                >
                  Use "{search.trim()}" as custom location
                </button>
              )}
            </div>
          )}

          {/* Optional separate custom location footer */}
          {allowCustom && onCustomLocation && (
            <div className="searchable-select-custom-footer">
              <span>Can't find your location?</span>
              <button
                type="button"
                className="searchable-select-custom-btn"
                onClick={() => {
                  const custom = prompt('Enter custom location:');
                  if (custom && custom.trim()) {
                    onCustomLocation(custom.trim());
                    setIsOpen(false);
                  }
                }}
              >
                + Add custom
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
```

### src/components/StatusBadge.tsx

| Field | Value |
| --- | --- |
| Bytes | 1551 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import { AlertCircle, Eye, HeartHandshake, CheckCircle2 } from 'lucide-react';
import type { ReportStatus } from '../types';

interface StatusBadgeProps {
  status: ReportStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge = ({ status, size = 'md' }: StatusBadgeProps) => {
  const getBadgeConfig = () => {
    switch (status) {
      case 'LOST':
        return {
          className: 'badge-lost',
          icon: <AlertCircle size={size === 'sm' ? 12 : 14} />,
          text: 'LOST',
          hasPulse: true,
        };
      case 'SIGHTED':
        return {
          className: 'badge-sighted',
          icon: <Eye size={size === 'sm' ? 12 : 14} />,
          text: 'SIGHTED',
          hasPulse: false,
        };
      case 'SAFE':
      case 'REUNITED':
        return {
          className: 'badge-reunited',
          icon: <HeartHandshake size={size === 'sm' ? 12 : 14} />,
          text: 'SAFE AT HOME 🏡',
          hasPulse: false,
        };
      case 'CLOSED':
      default:
        return {
          className: 'badge-closed',
          icon: <CheckCircle2 size={size === 'sm' ? 12 : 14} />,
          text: 'CLOSED',
          hasPulse: false,
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <span className={`status-badge ${config.className}`} style={{ fontSize: size === 'sm' ? '0.75rem' : size === 'lg' ? '0.95rem' : '0.825rem' }}>
      {config.hasPulse && <span className="pulse-dot" aria-hidden="true" />}
      {config.icon}
      <span>{config.text}</span>
    </span>
  );
};
```

### src/components/SuggestionWidget.tsx

| Field | Value |
| --- | --- |
| Bytes | 11933 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  X,
  Send,
  CheckCircle2,
  Star,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { storageService } from '../services/storageService';
import type { SuggestionCategory } from '../types';

export const PLAY_STORE_DETAILS_URL = 'https://play.google.com/store/apps/details?id=om.findlostpuppy.app&hl=en-US&ah=6AkRSsY1key8_VyeUYB02AhzUpg';
export const PLAY_STORE_TESTING_URL = 'https://play.google.com/apps/testing/om.findlostpuppy.app';
export const PLAY_STORE_REVIEW_URL =
  import.meta.env.VITE_PLAY_STORE_URL || PLAY_STORE_DETAILS_URL;
export const PLAY_STORE_MARKET_URL = PLAY_STORE_DETAILS_URL;

export const SuggestionWidget: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const pathname = location.pathname;

  // Auto-open on feedback routes or when query parameter indicates feedback
  useEffect(() => {
    const isFeedbackRoute = pathname === '/feedback' || pathname === '/suggest';
    const searchParams = new URLSearchParams(location.search);
    const hasFeedbackParam =
      searchParams.get('feedback') === 'true' || searchParams.get('openFeedback') === 'true';

    if (isFeedbackRoute || hasFeedbackParam) {
      setIsOpen(true);
      setIsSuccess(false);
    }
  }, [pathname, location.search]);

  // Form states
  const [suggestionText, setSuggestionText] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);

  // Identity states (prefilled silently)
  const [name, setName] = useState(user?.name || '');
  const [contact, setContact] = useState(user?.email || user?.phone || '');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync user info when auth updates
  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '');
      setContact((prev) => prev || user.email || user.phone || '');
    }
  }, [user?.name, user?.email, user?.phone]);

  // Global listener to open suggestion modal from any button in navbar, drawer, or footer
  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setIsSuccess(false);
    };
    window.addEventListener('open-suggestion-modal', handleOpen);
    return () => window.removeEventListener('open-suggestion-modal', handleOpen);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    // Record the timestamp of the last shown popup
    localStorage.setItem('suggestion_last_shown', Date.now().toString());
    // Preserve old flags for backward compatibility
    localStorage.setItem('suggestion_shown', 'true');
    localStorage.setItem('findlostpuppy_suggestion_shown', 'true');
    if (pathname === '/feedback' || pathname === '/suggest') {
      navigate('/homepage');
    }
  };

  const handleRatingClick = (val: number) => {
    setRating(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSubmitting(true);

    try {
      const trimmed = suggestionText.trim();
      const firstLine = trimmed ? trimmed.split('\n')[0].trim() : `App Rating: ${rating} Stars`;
      const derivedTitle = firstLine.length > 70 ? `${firstLine.substring(0, 67)}...` : firstLine;

      const descriptionWithContext = [
        `Rating: ${rating} out of 5 stars`,
        `Feedback: ${trimmed || 'No written suggestion provided.'}`,
      ].join('\n');

      const derivedCategory: SuggestionCategory =
        rating <= 2 ? 'bug' : rating === 3 ? 'improvement' : 'praise';

      storageService.saveSuggestion({
        userId: user?.id,
        userName: name.trim() || user?.name || 'Community Member',
        userEmail: contact.includes('@') ? contact.trim() : user?.email,
        userPhone: !contact.includes('@') && contact.trim() ? contact.trim() : user?.phone,
        category: derivedCategory,
        title: trimmed ? derivedTitle : `App Rating: ${rating} Stars`,
        description: descriptionWithContext,
        rating,
        pageUrl: location.pathname,
      });

      // Record timestamp so popup won't re-appear for 5 days
      localStorage.setItem('suggestion_last_shown', Date.now().toString());
      localStorage.setItem('suggestion_shown', 'true');
      localStorage.setItem('findlostpuppy_suggestion_shown', 'true');

      setIsSuccess(true);
      showToast('🎉 Thank you! Your feedback was recorded.', 'success');

      // Auto close after 2s
      setTimeout(() => {
        setIsSuccess(false);
        setIsOpen(false);
        setSuggestionText('');
        if (pathname === '/feedback' || pathname === '/suggest') {
          navigate('/homepage');
        }
      }, 2000);
    } catch {
      showToast('Could not save rating. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const ratingDescriptions = [
    '',
    'Needs attention 🛠️',
    'Fair, could be better 💡',
    'Good experience 👍',
    'Great experience! 🌟',
    'Loved it! ❤️',
  ];

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* ========================================================================= */}
      {/* APP RATING POPUP MODAL                                                    */}
      {/* ========================================================================= */}
      {isOpen && (
        <div className="suggestion-modal-overlay" onClick={handleClose}>
          <div
            className="suggestion-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="suggestion-modal-title"
          >
            {/* Modal Header: Clean title with Star Badge and Close button */}
            <div className="suggestion-modal-header suggestion-clean-header">
              <div className="suggestion-modal-title-wrap">
                <span className="suggestion-modal-star-badge" aria-hidden="true">
                  <Star size={18} fill="#FFB800" stroke="#FFB800" />
                </span>
                <h3 id="suggestion-modal-title" className="suggestion-modal-title">
                  App Suggestion
                </h3>
              </div>
              <button
                type="button"
                className="suggestion-modal-close"
                onClick={handleClose}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            {isSuccess ? (
              <div className="suggestion-success-view">
                <div className="suggestion-success-icon-wrap">
                  <CheckCircle2 size={54} className="text-success" />
                </div>
                <h4>Thank You for Rating! 🎉</h4>
                <p>
                  Your rating and feedback are saved for admin review.
                </p>
                <div className="suggestion-success-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleClose}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="suggestion-form">
                {/* 1. Rating & Direct Review Link Row */}
                <div className="suggestion-rating-review-card">
                  <div className="rating-review-top">
                    <span className="rating-question-label">Rate your app experience:</span>
                    <span className="suggestion-rating-desc">
                      {ratingDescriptions[hoverRating || rating]}
                    </span>
                  </div>

                  <div className="rating-review-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                    {/* Stars */}
                    <div className="suggestion-stars-row">
                      {[1, 2, 3, 4, 5].map((val) => {
                        const active = (hoverRating || rating) >= val;
                        return (
                          <button
                            key={val}
                            type="button"
                            className={`suggestion-star-btn ${active ? 'star-active' : ''}`}
                            onClick={() => handleRatingClick(val)}
                            onMouseEnter={() => setHoverRating(val)}
                            onMouseLeave={() => setHoverRating(0)}
                            aria-label={`Rate ${val} out of 5 stars`}
                          >
                            <Star
                              size={26}
                              fill={active ? '#FFB800' : 'none'}
                              stroke={active ? '#FFB800' : '#94a3b8'}
                            />
                          </button>
                        );
                      })}
                    </div>

                    <a
                      href={PLAY_STORE_REVIEW_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="suggestion-playstore-link-btn"
                      aria-label="Rate FindLostPuppy on Google Play Store"
                    >
                      <Star size={14} fill="#FFB800" stroke="#FFB800" />
                      <span>Rate on Play Store</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>

                {/* 2. Review Text Input Bar */}
                <div className="suggestion-field-group">
                  <textarea
                    id="suggestion-desc-input"
                    rows={4}
                    className="suggestion-textarea simplified-textarea"
                    value={suggestionText}
                    onChange={(e) => setSuggestionText(e.target.value)}
                    placeholder="Share your feedback or suggestion for admin review (optional)..."
                    maxLength={1500}
                    autoFocus
                  />
                </div>

                {/* 3. Centered Submit Button */}
                <div className="suggestion-modal-footer suggestion-footer-centered">
                  <button
                    type="submit"
                    className="btn btn-primary suggestion-submit-btn"
                    disabled={isSubmitting}
                  >
                    <Send size={15} />
                    <span>{isSubmitting ? 'Sending...' : 'Submit Feedback'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};


export const PlayStoreEarlyAccessButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { showToast } = useToast();

  const handleOpenEarlyAccess = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    showToast('⭐ Opening Google Play Early Access...', 'info');
  };

  return (
    <a
      href={PLAY_STORE_REVIEW_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`playstore-early-access-btn ${className}`.trim()}
      onClick={handleOpenEarlyAccess}
      aria-label="Rate FindLostPuppy on Google Play Early Access"
    >
      <Star size={18} fill="#FFB800" stroke="#FFB800" />
      <span>Rate on Play Store</span>
      <ExternalLink size={15} />
    </a>
  );
};
```

### src/components/ui/align-justify-icon.tsx

| Field | Value |
| --- | --- |
| Bytes | 925 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import type { SVGProps } from "react";

export function AlignJustifyIcon({ size = 24, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props}>
      <g fill="none" stroke="currentColor" strokeDasharray="8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
        <path d="M12 5h6M12 5h-6">
          <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.2s" values="8;0" />
        </path>
        <path strokeDashoffset="8" d="M12 10h6M12 10h-6">
          <animate fill="freeze" attributeName="stroke-dashoffset" begin="0.2s" dur="0.2s" to="0" />
        </path>
        <path strokeDashoffset="8" d="M12 15h6M12 15h-6M12 20h6M12 20h-6">
          <animate fill="freeze" attributeName="stroke-dashoffset" begin="0.4s" dur="0.2s" to="0" />
        </path>
      </g>
    </svg>
  );
}
```

### src/components/ui/animation-showcase.css

| Field | Value |
| --- | --- |
| Bytes | 7644 |
| Score | 30 |
| Why | source |
| Status | Full content |


```css
/* ==========================================================================
   ANIMATION SHOWCASE STUDIO STYLES
   Features live visual demonstrations for:
   Option 1: Directional Spring Panel (21st.dev + Emil Kowalski)
   Option 2: Shimmer Border Beam & Morphing Card (Magic UI / 21st.dev)
   Option 3: Staggered Bento Cascade (Aceternity UI)
   Option 4: Radial Iris Wipe (21st.dev Warped Circle)
   ========================================================================== */

.showcase-studio {
  max-width: 1100px;
  margin: 0 auto;
  padding: 32px 20px;
  color: #E2E8F0;
  font-family: inherit;
}

.showcase-header {
  text-align: center;
  margin-bottom: 28px;
}

.showcase-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 121, 0, 0.14);
  color: #FF9800;
  border: 1px solid rgba(255, 121, 0, 0.35);
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 12px;
}

.showcase-title {
  font-size: 28px;
  font-weight: 800;
  color: #FFFFFF;
  margin: 0 0 8px 0;
}

.showcase-subtitle {
  font-size: 14px;
  color: #94A3B8;
  max-width: 640px;
  margin: 0 auto;
  line-height: 1.5;
}

/* Controller Toolbar */
.showcase-toolbar {
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 16px 20px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
}

.toolbar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-label {
  font-size: 12px;
  font-weight: 700;
  color: #94A3B8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.options-pill-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
  width: 100%;
}

.option-card-btn {
  background: rgba(30, 41, 59, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 12px 14px;
  color: #E2E8F0;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.option-card-btn:hover {
  background: rgba(51, 65, 85, 0.8);
  border-color: rgba(255, 121, 0, 0.4);
  transform: translateY(-2px);
}

.option-card-btn.active {
  background: linear-gradient(135deg, rgba(255, 121, 0, 0.18) 0%, rgba(230, 81, 0, 0.28) 100%);
  border-color: #FF7900;
  box-shadow: 0 0 16px rgba(255, 121, 0, 0.35);
}

.option-title {
  font-size: 13px;
  font-weight: 800;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  gap: 6px;
}

.option-desc {
  font-size: 11px;
  color: #94A3B8;
  line-height: 1.35;
}

/* Step switcher inside playground */
.steps-switcher-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 12px;
  background: rgba(0, 0, 0, 0.35);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.step-pill {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #E2E8F0;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.18s ease;
}

.step-pill:hover {
  background: rgba(51, 65, 85, 0.9);
  border-color: rgba(255, 121, 0, 0.4);
}

.step-pill.active {
  background: linear-gradient(135deg, #FF7900, #E65100);
  border-color: #FF9800;
  color: #FFFFFF;
  box-shadow: 0 4px 12px rgba(255, 121, 0, 0.4);
}

/* ==========================================================================
   THE 4 ANIMATION OPTION IMPLEMENTATIONS
   ========================================================================== */

/* Outer preview stage */
.showcase-stage {
  position: relative;
  min-height: 480px;
  background: radial-gradient(circle at 50% 30%, rgba(30, 41, 59, 0.6) 0%, rgba(8, 9, 10, 0.95) 100%);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  padding: 32px 24px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

/* OPTION 1: 21st.dev Spring Directional Panel */
.anim-opt-1-forward {
  animation: opt1Forward var(--anim-duration, 0.38s) cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.anim-opt-1-backward {
  animation: opt1Backward var(--anim-duration, 0.38s) cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes opt1Forward {
  0% {
    opacity: 0;
    transform: translateX(40px) scale(0.97);
  }
  100% {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes opt1Backward {
  0% {
    opacity: 0;
    transform: translateX(-40px) scale(0.97);
  }
  100% {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

/* OPTION 2: Magic UI Border Beam & Morphing Card */
.anim-opt-2-card {
  position: relative;
  animation: opt2Morph var(--anim-duration, 0.42s) cubic-bezier(0.23, 1, 0.32, 1) forwards;
}

.anim-opt-2-card::before {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: inherit;
  padding: 2px;
  background: conic-gradient(from 0deg, transparent 0 340deg, #FF7900 360deg);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: borderBeamRotate 2.5s linear infinite;
  pointer-events: none;
}

@keyframes opt2Morph {
  0% {
    opacity: 0;
    transform: scale(0.94);
    filter: blur(8px);
  }
  100% {
    opacity: 1;
    transform: scale(1);
    filter: blur(0);
  }
}

@keyframes borderBeamRotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* OPTION 3: Aceternity UI Staggered Bento Cascade */
.anim-opt-3-parent {
  width: 100%;
  max-width: 540px;
}
.anim-opt-3-item {
  opacity: 0;
  transform: translateY(16px) scale(0.97);
  animation: opt3Cascade var(--anim-duration, 0.36s) cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.anim-opt-3-item:nth-child(1) { animation-delay: 0ms; }
.anim-opt-3-item:nth-child(2) { animation-delay: 50ms; }
.anim-opt-3-item:nth-child(3) { animation-delay: 100ms; }
.anim-opt-3-item:nth-child(4) { animation-delay: 150ms; }

@keyframes opt3Cascade {
  0% {
    opacity: 0;
    transform: translateY(16px) scale(0.97);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* OPTION 4: 21st.dev Radial Iris Wipe */
.anim-opt-4-radial {
  animation: opt4RadialWipe var(--anim-duration, 0.44s) cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes opt4RadialWipe {
  0% {
    clip-path: circle(0% at 50% 50%);
    opacity: 0.2;
    transform: scale(0.96);
  }
  100% {
    clip-path: circle(120% at 50% 50%);
    opacity: 1;
    transform: scale(1);
  }
}

/* Mock Card Inside Stage */
.mock-component-card {
  width: 100%;
  max-width: 520px;
  background: #111418;
  border: 1px solid rgba(255, 121, 0, 0.35);
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
  box-sizing: border-box;
}

.mock-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding-bottom: 12px;
}

/* Button Lab */
.button-lab-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-top: 24px;
}

.button-lab-card {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  padding: 18px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
```

### src/components/ui/back-button.css

| Field | Value |
| --- | --- |
| Bytes | 2116 |
| Score | 30 |
| Why | source |
| Status | Full content |


```css
/* Interactive BackButton Styling for FindLostPuppy */
.back-button-root {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  height: 38px;
  min-width: 92px;
  padding: 0 16px 0 12px;
  background: rgba(255, 255, 255, 0.06);
  color: #D3D6D8;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
              box-shadow 0.2s ease,
              border-color 0.2s ease,
              background 0.2s ease;
  user-select: none;
  flex-shrink: 0;
}

.back-button-root:hover {
  transform: translateX(-2px);
  border-color: rgba(255, 121, 0, 0.6);
  box-shadow: 0 4px 14px rgba(255, 121, 0, 0.3);
  color: #ffffff;
}

.back-button-root:active {
  transform: translateX(-1px) scale(0.98);
}

.back-button-text {
  display: inline-block;
  width: 4rem;
  transform: translateX(0.6rem);
  transition: opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1),
              transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  text-align: center;
  white-space: nowrap;
}

.back-button-root:hover .back-button-text,
.group:hover .group-hover\:opacity-0 {
  opacity: 0;
  transform: translateX(-0.4rem);
}

.back-button-icon-strip {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: grid;
  width: 32px;
  place-items: center;
  background: rgba(255, 121, 0, 0.2);
  transition: width 0.45s cubic-bezier(0.16, 1, 0.3, 1),
              background 0.3s ease;
  pointer-events: none;
  border-radius: 999px 0 0 999px;
}

.back-button-root:hover .back-button-icon-strip,
.group:hover .group-hover\:w-full {
  width: 100%;
  border-radius: 999px;
  background: var(--orange-primary, #FF7900);
}

.back-button-icon {
  opacity: 0.9;
  color: #ffffff;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1),
              opacity 0.2s ease;
}

.back-button-root:hover .back-button-icon {
  opacity: 1;
  color: #ffffff;
  transform: translateX(-2px) scale(1.12);
}
```

### src/components/ui/back-button.tsx

| Field | Value |
| --- | --- |
| Bytes | 972 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import "./back-button.css";

export interface BackButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

export function BackButton({ label = "Back", className = "", ...props }: BackButtonProps) {
  return (
    <Button className={`group relative overflow-hidden back-button-root ${className}`.trim()} {...props}>
      <span className="w-20 translate-x-2 transition-opacity duration-500 group-hover:opacity-0 back-button-text">
        {label}
      </span>
      <i className="absolute inset-0 z-10 grid w-1/4 place-items-center bg-primary-foreground/15 transition-all duration-500 group-hover:w-full back-button-icon-strip">
        <ArrowLeft
          className="opacity-60 back-button-icon"
          size={16}
          strokeWidth={2}
          aria-hidden="true"
        />
      </i>
    </Button>
  );
}
```

### src/components/ui/button.tsx

| Field | Value |
| --- | --- |
| Bytes | 1837 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = "Button"

export { Button, buttonVariants }
```

### src/data/location/states.json

| Field | Value |
| --- | --- |
| Bytes | 223 |
| Score | 30 |
| Why | source |
| Status | Full content |


```json
[
  {
    "code": 28,
    "name": "Andhra Pradesh",
    "shortCode": "AP"
  },
  {
    "code": 36,
    "name": "Telangana",
    "shortCode": "TG"
  },
  {
    "code": 29,
    "name": "Karnataka",
    "shortCode": "KA"
  }
]
```

### src/pages/OwnerOnboardingPage.tsx

| Field | Value |
| --- | --- |
| Bytes | 70 |
| Score | 30 |
| Why | source |
| Status | Full content |


```tsx
export { OwnerProfile as OwnerOnboardingPage } from './OwnerProfile';
```

### src/types/geojson.d.ts

| Field | Value |
| --- | --- |
| Bytes | 79 |
| Score | 30 |
| Why | source |
| Status | Full content |


```ts
declare module '*.geojson' {
  const content: any;
  export default content;
}
```