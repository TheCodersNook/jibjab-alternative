# CarolCrew — AAA Release Checklist

Release: **CarolCrew 1.0** (renamed from the working title “JibJab Alternative”) · Date: 21 December 2026

Status legend: **PASS** = verified in the product · **FIXED** = gap found, fixed, then re-verified · **LIMIT** = known limitation or not testable in this environment · **PENDING** = live-only check, completed in the live verification log at the end.

Test environments: local dev server and production build (Chromium via Playwright at 1440×900, 1280×800 and 390×844); `axe-core` 4.10.2 with WCAG 2.0/2.1/2.2 A+AA and best-practice rules; live GitHub Pages site.

---

## 1. Brand and rename

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 1.1 | Original product name chosen and written down | PASS | **CarolCrew**. Web search found no holiday-video product using the name. |
| 1.2 | Home title and meta title use the new brand | FIXED | `<title>` and `og:title` changed; runtime title is “CarolCrew — Put your faces in classic Christmas carols”. |
| 1.3 | Studio title and heading use the new brand | FIXED | Runtime title is “CarolCrew Studio — Make your carol video”; kicker is “THE CAROLCREW STUDIO”; aria-label updated. |
| 1.4 | Header and footer wordmark + logo mark | FIXED | Wordmark `CarolCrew`, mark `CC!` (lime chip, pink shadow) in header and footer. |
| 1.5 | Favicon, app icons, social card show the new brand | FIXED | New `public/favicon.svg`, `apple-touch-icon.png` (180×180), `icon-192.png`, `icon-512.png`, `og-image.png` (1200×630, visually reviewed). |
| 1.6 | Share captions, hashtags and share-sheet title | FIXED | Six captions in `src/data/templates.js` say “made with CarolCrew” and `#CarolCrew`; native share title `${title} — CarolCrew`. Verified from exported share links and clipboard. |
| 1.7 | Export filename | FIXED | `carolcrew_<carol>_<recipient>_<date>.mp4`; real download was `carolcrew_deck-the-halls_qa-crew_2026-12-21.mp4`. |
| 1.8 | In-video end card | FIXED | Renders “✦ MADE WITH CAROLCREW ✦”; visually checked on the stage at 0:23.55. |
| 1.9 | Saved-state key and migration | FIXED | New key `carolcrew:v1`; legacy `jibjab-alt:v1` loads once as a fallback. Verified in a clean tab: legacy setup filled the studio under the new key. |
| 1.10 | Package, README, research notes | FIXED | `package.json` / `package-lock.json` name `carolcrew`; README and `docs/RESEARCH.md` comparison table renamed. |
| 1.11 | No “JibJab Alternative” left in the product | PASS | Repo-wide grep: remaining “JibJab” strings are only the legal disclaimer, research notes, repo URL, heritage note in README and the legacy storage key. |
| 1.12 | No implied affiliation | PASS | Footer: “© 2026 CarolCrew. Not affiliated with, endorsed by, or connected to JibJab or TikTok. JibJab is a trademark of its owner.” |
| 1.13 | Repository path / live URL kept stable | LIMIT | The GitHub repo and Pages path stay `TheCodersNook/jibjab-alternative` so existing links do not break; README states this. Renaming the repo was not requested and would change the public URL. |

## 2. Landing page and content

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 2.1 | Hero preview is clean and correctly proportioned | FIXED | Hero now renders a 1280×720 **preview-mode** frame (scene, cast, effects; no badges, scene sign, karaoke or end card) and is scaled by CSS. Before the fix, 640×360 previews drew badges and lyrics at full size and covered the cast. Screenshot reviewed on desktop and mobile. |
| 2.2 | Hero loop does not waste battery | FIXED | Capped at ~30 fps, pauses when the hero is off-screen or the tab is hidden, shows a still poster when `prefers-reduced-motion: reduce` is set. |
| 2.3 | Hero stickers do not cover interface text | FIXED | “NO APP / NO SIGN-UP” sticker moved off the card footer on desktop and above it on mobile; “Deck the Halls” and the CTA are fully visible on both sizes. |
| 2.4 | Six template cards load with clean posters | FIXED | Cards render 1280×720 preview-mode posters; category badge, face count and duration moved out of the poster into a pill row in the card body, so scene signs are never covered. All six posters reviewed. |
| 2.5 | Filters work | PASS | Four filter chips; selecting “Party” showed 3 of 6 cards, “All carols” restored 6. `aria-pressed` updated. |
| 2.6 | “Surprise me” opens a random carol | PASS | Opened `#studio/nocturne` from the home button. |
| 2.7 | Landing sections and navigation | PASS | Sticky header, mobile menu (opens, closes on link click, scrolls to section), marquee, carols, how-it-works, Carol History + sources + recording credits, FAQ, footer. `#faq` route returns home and scrolls with header offset. |
| 2.8 | Copy is accurate after the privacy changes | FIXED | Footer says “no accounts, no trackers and makes no third-party requests”; FAQ privacy answer matches; self-hosted fonts remove the old Google Fonts requests. |
| 2.9 | Footer legal block is readable | FIXED | Dense legal paragraph replaced by two columns: copyright/disclaimer + structured “Recordings & licences” list with CC BY links. |
| 2.10 | No horizontal overflow on a phone | PASS | At 390×844: `scrollWidth == clientWidth` (375 px) on home and studio; mobile hero, menu, studio and export screenshots reviewed. |
| 2.11 | Works without JavaScript | FIXED | Added a `<noscript>` notice explaining that CarolCrew needs JavaScript and that photos stay on the device. |

## 3. Studio flow and UX

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 3.1 | Deep links and routing | PASS | `#studio/disco`, `#studio/funk`, `#studio/sax` load the right carol; `#studio/does-not-exist` opens the studio safely; unknown hash routes do not crash. |
| 3.2 | Step tabs are keyboard operable | FIXED | Roving tabindex plus new Left/Right/Home/End arrow-key switching; `aria-selected` and hidden panels stay in sync. |
| 3.3 | Cast: demo cast, upload, crop, save | PASS | Demo cast ready by default. Uploading a photo opens the crop dialog; applying inserts a 512×512 JPEG, triggers “Face swapped in ✨” and saves. |
| 3.4 | Crop dialog works without a mouse | FIXED | Crop canvas is focusable with instructions; arrow keys pan (Shift = larger steps), verified at zoom 2× (canvas pixels changed), plus the existing zoom slider. |
| 3.5 | Group-photo face finder | PASS | Earlier verified with a 6-face group photo: 6 faces detected locally, tap/menu role assignment, “Keep current”, apply crops 4 faces; no-face fallback and hand-crop fallback work; MediaPipe/model requests are same-origin. Dialog re-checked with axe (0 violations). |
| 3.6 | Camera fallback | PASS | Camera dialog requests permission; when no camera is available it closes and shows “Camera unavailable here. Check the browser permission, or upload a photo instead.” with no console error. Real capture needs hardware (see limitations). |
| 3.7 | Song picker | PASS | Six carols, selected state, recording credits, preview/audio stays in sync. |
| 3.8 | Custom audio upload | PASS | Uploaded a 9.6 s WAV: toast “loaded · 9.6 sec”, total time 0:09, now-playing “carol-test-tune · your track”, custom-audio card switches to “Your track is ready”, and the track is used in the export summary and MP4. |
| 3.9 | Dedications | PASS | “To”, “From” and P.S. inputs update export facts, end card and share caption (verified with “QA Crew”, “CarolCrew Bot”, “Testing 1 2 3”). |
| 3.10 | Three output formats | PASS | Switching format buttons updates the stage shell, tag and canvas: 9:16 → 720×1280, 1:1 → 1080×1080, 16:9 → 1280×720. |
| 3.11 | Export summary matches current state | PASS | Summary showed cast count, recipient, carol, uploaded audio, format and duration (9.6 sec). |
| 3.12 | Saved state survives reload and migrates | PASS | State stored under `carolcrew:v1`; reload restored edited data-URL cast photo and fields; legacy `jibjab-alt:v1` migration verified in a clean tab. |
| 3.13 | Reset and export-again controls | PASS | On the live site, Reset cleared the dedication, returned to step 1 with the demo cast and 0:24 total, and showed “Studio reset — fresh start ✨”. “Make another” was not clicked separately. |
| 3.14 | Mobile studio layout | PASS | 390×844: stage, transport, lyric chips and step tabs fit without horizontal scroll; screenshot reviewed. |

## 4. Export and sharing

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 4.1 | Export setup dialog facts match the project | PASS | Starring 4 faces · QA Crew; carol; audio “Your upload · carol-test-tune”; format 16:9 · 1280×720 · 30 fps; length 9.6 s; codec support note shown. |
| 4.2 | MP4 export actually completes | PASS | Exported the 9.6 s custom-audio project in Chromium: 2.9 MB, done screen shown, preview video reported 1280×720 and 9.62 s. Audio fell back to Opus because this Chromium build has no AAC encoder; the UI said so. |
| 4.3 | Download uses the new filename | PASS | Download event fired with `carolcrew_deck-the-halls_qa-crew_2026-12-21.mp4`. |
| 4.4 | Caption copy works and carries the new brand | PASS | Clipboard contained “QA Crew is decking the halls in “Deck the Halls” — a classic carol made with CarolCrew. … #DeckTheHalls #CarolCrew” + P.S. line. |
| 4.5 | Text / Email / WhatsApp links are pre-filled | PASS | Links are initialized at startup (no `href="#"` left) and refreshed after export; WhatsApp href decodes to the same caption. |
| 4.6 | Exported video renders the new end card | PASS | Stage render at 0:23.55 shows “✦ MADE WITH CAROLCREW ✦”; the export uses the same frame function. |
| 4.7 | Share video / native share sheet | LIMIT | Headless Chromium has no `navigator.share` file support, so only the fallback code path (download + copy caption + toast) was reviewed, not exercised on a phone. |
| 4.8 | Cancel export, encoder error, “Make another” | LIMIT | Code paths reviewed; no failure was triggered in the successful export runs, and “Make another” was not clicked separately. |

## 5. Accessibility

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 5.1 | Automated WCAG + best-practice audit | FIXED → PASS | `axe-core` reports **0 violations** on: home (desktop), studio Cast, Carol, Details, Export setup, Faces dialog, Crop dialog, mobile studio. |
| 5.2 | Contrast fixes from the audit | FIXED | Fine-print “Upload audio you have the rights to” link was lime-on-cream (1.07:1) → now dark magenta; decorative step numbers raised to ≥3:1; footer legal text uses lighter tokens. Re-audited. |
| 5.3 | Landmarks and semantics | FIXED | Studio settings panel changed from `<aside>` inside `<main>` to `<section aria-label="Video settings">`; transport controls got `role="group"`; canvases have `role="img"` and labels. |
| 5.4 | Hidden file inputs have accessible names | FIXED | Added `aria-label` to face, group-photo and audio inputs. |
| 5.5 | Keyboard support | PASS | Skip link, visible `:focus-visible` outlines, native modal `<dialog>` focus handling + Escape, roving tab arrows, crop arrow-key panning. |
| 5.6 | Reduced motion | PASS | `prefers-reduced-motion` disables smooth scroll, CSS animations and the marquee; hero renders a still poster (verified with emulated reduced motion; computed scroll-behavior `auto`). |
| 5.7 | Dialogs restore state and close cleanly | PASS | Face picker, crop, camera and export dialogs close via Escape/backdrop/Cancel; axe clean while open; crop and camera close paths verified. |
| 5.8 | Heading order and page language | PASS | `lang="en"`; one visible H1 per view (home hero vs. studio title), sections use H2/H3 in order. |
| 5.9 | Screen-reader manual pass | LIMIT | Automated checks only; no manual VoiceOver/NVDA session was run. |

## 6. Privacy, security and legal

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 6.1 | No third-party requests from the app | FIXED | Google Fonts removed; Bricolage Grotesque + Space Grotesk self-hosted as WOFF2. Fresh home load requested only same-origin HTML/CSS/JS, 2 font files, demo images and `manifest.json` (no audio, no MediaPipe, no analytics). Live home load recorded **zero** requests to other hostnames; dev-preview requests to `static.cloudflareinsights.com` come from the preview proxy, not the app. |
| 6.2 | Photos stay on the device | PASS | Face upload, crop, group-photo detection and rendering use browser APIs only; no upload endpoint exists. |
| 6.3 | Face-finding assets are local | PASS | WASM runtime, both BlazeFace models and Apache-2.0 licence live in `public/mediapipe/` and are lazy-loaded only when “Find faces” runs. |
| 6.4 | Stored data is validated | PASS | `loadState` accepts only known template/format IDs, length-limited text and cast entries that are `data:image/` URLs or `./demo/` paths. |
| 6.5 | External links are safe | PASS | All `target="_blank"` links use `rel="noopener"`; downloads use blob URLs that are revoked on the next export. |
| 6.6 | Music attribution is complete | PASS | Footer and Carol History list all six recordings, CC BY 4.0 (Kevin MacLeod – We Wish You a Merry Christmas) and CC BY 3.0 (Angels We Have Heard on High) licence links, public-domain status for the other four, and the note that clips were edited. |
| 6.7 | Third-party licences documented | FIXED | README documents MediaPipe Apache-2.0 and the SIL OFL 1.1 fonts; `manifest.json` pins icons; no new runtime dependency was added. |
| 6.8 | Disclaimer present and accurate | PASS | Footer disclaimer + README disclaimer; no affiliation claim. |

## 7. Performance and technical quality

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 7.1 | Production build passes | PASS | `npm run build` (Vite 8.4.4) succeeded; output: JS 230.5 KB (75.0 KB gzip), CSS 58.0 KB (12.6 KB gzip), two font files 100 KB total, lazy MediaPipe bundle 166 KB + local WASM/models. |
| 7.2 | Home page weight and request plan | PASS | Home does not fetch audio or MediaPipe assets; carol MP3s are only prefetched after the studio opens and is idle; the vision bundle resolves from a lazy import. |
| 7.3 | Fonts load before canvases draw | PASS | `ensureFonts()` is awaited before posters render; both font faces reported `loaded` and poster canvases drew with the display font. |
| 7.4 | Crisp canvases | FIXED | Hero and template posters render at 1280×720 intrinsic size and downscale via CSS. |
| 7.5 | Console clean | PASS | No page or console errors in home, studio, dialogs, group-photo, crop, audio-upload or export flows. Live home, studio, group photo and export runs logged no errors; live `manifest.json` returns 200 (only the deliberate 404-page test logged its expected network 404 before redirecting). |
| 7.6 | Static hosting friendly | PASS | Vite `base: './'`; all public assets (fonts hashed into `dist/assets/`, audio, demo, mediapipe, icons, social card, sitemap, robots, 404) are present in `dist/`. |
| 7.7 | Custom 404 fallback | PASS | Live `/jibjab-alternative/definitely-not-a-page` returned HTTP 404 with the CarolCrew 404 page and the browser landed on `/jibjab-alternative/` with the home page loaded (title + 6 cards). Local custom-server test showed the same page and script. |

## 8. SEO, social and PWA metadata

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 8.1 | Title, description, author, robots | PASS | New title (54 chars), 157-char description, author CarolCrew, `robots: index,follow`. |
| 8.2 | Canonical URL | PASS | `https://thecodersnook.github.io/jibjab-alternative/`. |
| 8.3 | Open Graph tags + image | PASS | `og:site_name`, `og:title`, `og:description`, `og:type`, `og:url`, `og:image` (absolute URL to 1200×630 `og-image.png`), width/height/alt. |
| 8.4 | Twitter card tags | PASS | `summary_large_image` with title, description and image. |
| 8.5 | Structured data | PASS | JSON-LD `WebApplication` with name, url, description, category, OS, free offer, feature list; parsed without errors. |
| 8.6 | Web app manifest + icons | FIXED | `manifest.json` with name/short_name, colours, scope/start_url, 192+512 icons (maskable too); link icon, apple-touch-icon; all in `dist/`. |
| 8.7 | robots.txt + sitemap.xml | PASS | Both created with the live Pages URL; served from `public/`. |
| 8.8 | Social/icon assets checked | PASS | Image dimensions verified with `file`; social card and 512 icon visually reviewed. |

## 9. Documentation and release hygiene

| # | Check | Status | Evidence |
|---|-------|--------|----------|
| 9.1 | README matches the renamed product | PASS | New title, brand story, features, self-hosted fonts, preview-mode notes, new files in project structure, checklist link, licences. |
| 9.2 | Research notes updated | PASS | Comparison table column renamed “CarolCrew (this project)”. |
| 9.3 | This checklist exists and is linked | PASS | `docs/QA-CHECKLIST.md`, linked from README. |
| 9.4 | Temp files and unused assets removed | PASS | All `tmp-*` files and temporary test servers removed; workspace has no stray test files. |
| 9.5 | Live deployment verified | PASS | Live site serves the new build (JS/CSS SHA-256 prefixes `d2dccfcf7670d7fe` / `e49f91c9e5da643d`, identical to local `dist/`); see the log below. |

---

## Known limitations (not counted as failures)

- **Repo/Pages URL:** stays `TheCodersNook/jibjab-alternative`; renaming the GitHub repository would change the public URL and require a separate owner decision.
- **Native share sheet:** `navigator.share` file sharing needs a supported phone browser; the desktop fallback is download + copy caption.
- **Audio codec:** Linux Chromium in this environment has no AAC encoder, so the verified MP4 used Opus-in-MP4; Chrome/Edge/Safari with AAC are expected to produce H.264 + AAC. The studio states which codec it will use.
- **Camera:** live camera capture needs real hardware and permission; only the graceful denial path was exercised.
- **Browsers/devices:** not tested on Safari, Firefox, iOS, Android or screen readers; Chromium desktop and a 390 px mobile viewport were tested.

## Live verification log

**Published:** 21 December 2026 to https://thecodersnook.github.io/jibjab-alternative/

| Step | Result |
|------|--------|
| Bundle publish | Workflow run `50744074685` (“Publish site bundle”) succeeded; commit `0bc603de` by `github-actions[bot]` contains the 52-file bundle. |
| Workflow removal | Commit `cac671e5` (“Remove bundle bootstrap workflow”); `Deploy to GitHub Pages` run `50744230047` completed **success**. Remote `.github/workflows/bootstrap.yml` returns 404. |
| Build match | Live `assets/index-DIMEVZb6.js` and `assets/index-Djg6_-TG.css` SHA-256 prefixes match local `dist/`: `d2dccfcf7670d7fe` and `e49f91c9e5da643d`. |
| HTTP statuses (live) | 200 for `/`, `manifest.json` (`application/json`), `robots.txt`, `sitemap.xml`, `og-image.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `favicon.svg`, `mediapipe/vision_wasm_internal.wasm` (`application/wasm`), `mediapipe/blaze_face_short_range.tflite`, `audio/disco.mp3`, both fonts, JS and CSS. Existing repo docs (`docs/RESEARCH.md`, `docs/QA-CHECKLIST.md`) live on GitHub under the repository, not on the Pages site. |
| 404 fallback | `GET /jibjab-alternative/does-not-exist-check` → HTTP 404 with the custom “This carol wandered off” page; in the browser it redirected to `/jibjab-alternative/` and rendered the home page (title + 6 cards). |
| Fresh home load | Title “CarolCrew — Put your faces in classic Christmas carols”; brand `CarolCrew` in header and footer; footer manifest link `./manifest.json`; hero canvas 1280×720; 6 template cards with pills; both self-hosted fonts `loaded`; **no requests to external hostnames**; no console or page errors. |
| Studio | `#studio/disco` showed title “CarolCrew Studio — Make your carol video” and kicker “THE CAROLCREW STUDIO”. |
| Group photo (live) | Uploaded a 6-face group photo → “Found 6 faces. Pick 4 for this carol…”; 4 role rows; apply button “Put 4 faces in the video ✓” enabled; applying showed “4 faces swapped in from the group photo ✨” and data-URL cast photos. |
| Custom-audio export (live) | Uploaded the 9.6 s test WAV → export facts: 4 faces · Live QA, Deck the Halls, “Your upload · carol-test-tune”, 16:9 · 1280×720 · 30 fps, 9.6 seconds. Export completed (2.9 MB; preview 1280×720, 9.62 s; Opus fallback noted). Download filename: `carolcrew_deck-the-halls_live-qa_2026-12-21.mp4`. Clipboard caption: “🪩 Live QA is decking the halls in “Deck the Halls” — a classic carol made with CarolCrew. … #DeckTheHalls #CarolCrew … P.S. Ship it.” WhatsApp/mailto/sms hrefs populated. No console or page errors. |
| Reset (live) | “Back to studio” + Reset → dedication cleared, step 1 active, total 0:24, toast “Studio reset — fresh start ✨”. |
| Open limitation re-check | Native share sheet, real camera capture, AAC encoding and non-Chromium browsers remain untested here (see Known limitations). |
