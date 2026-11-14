# NOESIS — Google Play (TWA) Prep

**Date:** 2026-11-13
**App:** NOESIS — Visual Consciousness Exploration Engine (Vite + React 19 + TypeScript SPA; Three.js shaders + WebAudio)
**Working copy:** `~/workspace/noesis-inspect/` (unzipped from the user upload; original zip untouched at `~/workspace/user/files/noesis-_-visual-consciousness-exploration-engine.zip`)
**Goal:** publish on Google Play as a TWA at **$15.99/month** (subscription).

## What was created (2026-11-13)

New `public/` directory with the PWA assets the app was missing:

| File | Size | Notes |
|---|---|---|
| `public/pwa-512x512.png` | 249,641 B | App icon, 512×512 PNG. Luminous eye with a flower-of-life mandala iris, cyan/violet on near-black blue — matches the app palette (`#08090d` bg, `#00f2fe` cyan accent). No text. |
| `public/pwa-192x192.png` | 49,488 B | Same icon resized to 192×192 PNG. |
| `public/pwa-maskable-512x512.png` | 180,411 B | Maskable icon, 512×512 PNG: motif scaled to 80% of the canvas, centered on a solid `#08090d` background so it survives adaptive-icon masking. |
| `public/manifest.webmanifest` | 978 B | Web app manifest (see below). |
| `public/manifest.json` | 978 B | Identical copy — the sibling apps ship both. |

Supporting files (outside `public/`, not shipped in the build):
- `noesis-icon-source.webp` — the generated 1600×1600 icon source.
- `noesis-icon-generation.json` — generation metadata for the icon.

Also edited `index.html`: added `<link rel="manifest" href="/manifest.webmanifest">`, `<meta name="theme-color" content="#08090d">`, and `<link rel="apple-touch-icon" href="/pwa-192x192.png">`.

### Manifest summary

- `name`: "NOESIS — Visual Consciousness Exploration Engine"
- `short_name`: "NOESIS"
- `id`: `com.axiomzetainnovations.noesis` (**PROVISIONAL** — see below)
- `description`: from `metadata.json` (perception / visual attention / relaxation / subjective states through generative mathematics and procedural shaders)
- `start_url` / `scope`: `/`
- `display`: `standalone`
- `theme_color` / `background_color`: `#08090d` (app body background)
- `lang`: `en-US`
- `categories`: `health`, `lifestyle`, `entertainment`
- `icons`: 192×192 (`any`), 512×512 (`any`), 512×512 (`maskable`)

### Build verification

`bun run build` succeeds (1.15s, Vite 8.3.5). All five PWA files are copied into `dist/` by Vite. `dist/` is now 1.4M total (was 924K before the icons).

## Provisional package name

`com.axiomzetainnovations.noesis` — chosen by analogy with the sibling apps
(`com.axiomzetainnovations.convergenceform` for Mind Forge). It is **provisional**:
it is only used as the manifest `id` for now and becomes permanent the moment the
Play Console app is created with it. Confirm with Anthony before creating the
Play listing.

## Still needed before a TWA build

1. **A hosting URL** — the static `dist/` build needs a public HTTPS home (repo +
   host decision pending with Anthony). Same pattern as the sibling apps: a repo
   (e.g. axiomzeta) + a static host (Vercel/Render/GitHub Pages). The TWA wraps
   this URL, so nothing downstream can start until it exists.
2. **`twa-manifest.json`** — needs the host URL (plus the package name, app name,
   colors, and icon URLs). Bubblewrap generates the Android project from it.
3. **A signing keystore** — new app, new keystore. Generate with `keytool`
   (or let Bubblewrap create one) and back the `.jks` + passwords up securely;
   losing it means the app can never be updated under the same package name.
4. **Play Console steps** (Anthony's, in the console):
   - Create the app with the package name above.
   - Upload the signed AAB produced from the TWA build.
   - Create the **$15.99/month subscription** (base plan + offer; note the 7-day
     free trial pattern used by the sibling listings if he wants it here too).
   - Store listing (title, short/full description, screenshots, feature graphic,
     icon — the 512×512 PNG doubles as the Play store icon).
   - Content rating questionnaire (note: the app includes optional strobe/flashing
     visuals — disclose it; the app already gates first use behind a safety modal).
   - Privacy policy URL (needs a published policy page, as with Quadra-Minds).
   - Submit for review.

## Notes

- The app is fully self-contained (no backend, no Gemini calls in code despite
  the AI Studio metadata claiming server-side Gemini) — static hosting is enough.
- No service worker was added: a TWA does not require one, and the app has no
  offline requirement. Add one later only if offline support is wanted.
- `npm install` fails for this project (vite 8.3 wants esbuild ^0.27/0.28, the
  project pins ^0.25); `bun install` works. The build above used bun.

## Status 2026-11-13 ~07:41 CST
- **Hosted + LIVE:** https://noesis-meditation-app.vercel.app (Vercel project noesis-meditation-app, team transcendental-gateways; verified: root 200 + title, manifest 200, icons 200).
- **twa-manifest.json added** (package com.axiomzetainnovations.noesis — provisional, follows the Mind Forge com. convention; host = the Vercel URL above; Play Billing enabled for the $15.99/mo subscription).
- **Still needs:** signing keystore (generate with keytool; update public/.well-known/assetlinks.json with its SHA-256 fingerprint — assetlinks does NOT exist yet), TWA AAB build (Bubblewrap needs the Android SDK, not installed on the VM, or a GitHub Actions CI build like Quadra-Minds), Play Console steps (create app, upload AAB, $15.99/mo subscription, listing, content rating, privacy policy, submit).

## Status 2026-11-13 ~07:54 CST
- **Signing keystore generated** (~/workspace/secrets/noesis/android.keystore, alias android, RSA 2048, validity 10000d; password in keystore-password.txt, mode 600 — never committed). SHA-256 fingerprint: 05:37:87:45:36:6E:36:1A:AC:D9:A2:B1:AA:C5:E6:73:BE:CC:93:B5:D2:91:A2:24:43:03:50:E2:2E:B1:93:E1.
- **assetlinks.json added** (public/.well-known/assetlinks.json) with the keystore fingerprint. android.keystore added to .gitignore.
- **Still needs:** TWA AAB build (Bubblewrap + Android SDK), Play Console steps.

## Status 2026-11-14 ~08:51 CST — AAB BUILT + VERIFIED
- **AAB built in GitHub Actions CI** (run 43606750654, workflow
  `.github/workflows/build-aab.yml`): local Gradle builds are impossible from
  the Muse VM — the runtime's `other_tcp` permission is on Ask, and Ask mode
  holds + drops the Gradle client↔daemon loopback connection even when the
  approval is granted. CI is the build route (pivoted 2026-11-14 ~08:26 on
  Anthony's "Switch to backup").
- **Six CI runs to green.** Fixes along the way (all in the repo now):
  - `bubblewrap update --skipVersionUpgrade` before `bubblewrap build`
    (dodges the interactive regenerate prompt on a fresh checkout).
  - Pre-write `~/.bubblewrap/config.json` (jdkPath + androidSdkPath) before
    any bubblewrap invocation — otherwise the first-run JDK-install prompt
    kills the run (exit 130).
  - Symlink `cmdline-tools/latest` → `$ANDROID_HOME/tools/` — Bubblewrap's
    SDK validation requires a `tools/` (or `bin/`) dir at the SDK root.
  - `splashScreenFadeOutDuration: 300` in twa-manifest.json — Bubblewrap
    1.27 emits the field unconditionally into app/build.gradle; absent, it
    renders `splashScreenFadeOutDuration: ,` (invalid Groovy).
  - `minSdkVersion: 24` in twa-manifest.json — the Play Billing library
    needs 23, androidbrowserhelper 2.7.4 needs 24 (Bubblewrap default is 21).
  - Artifact glob is `app-release*.aab` — Bubblewrap 1.27's signed bundle
    is `app-release-bundle.aab`, NOT `app-release-signed.aab`.
- **AAB verified:** `app-release-bundle.aab`, 3.86 MB; jarsigner "jar
  verified."; signing cert SHA-256 matches the keystore fingerprint
  (05:37:87:45:…:93:E1) and the live assetlinks.json; package
  com.axiomzetainnovations.noesis (1.0.0, code 1). Artifact kept at
  ~/workspace/twa-build/noesis-aab/app-release-bundle.aab.
- **Secrets hygiene:** the fine-grained CI token
  (cami-noesis-ci-2026-11-14, noesis repo only, Secrets+Actions RW) and the
  base64 keystore copy were shredded after the artifact download; the
  GitHub-side token expires Nov 21 2026. The 3 repo secrets
  (KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_PASSWORD) remain in place for
  future rebuilds.
- **Still needs:** Play Console (app ID 4972645042438940649, Draft) — upload
  AAB, create the $15.99/mo subscription product (`noesis_monthly`, 7-day
  free trial introductory offer), fill the store listing
  (~/workspace/play-listings/noesis-listing.md + screenshots + feature
  graphic), content rating (disclose the optional strobe), privacy policy
  URL, submit.
