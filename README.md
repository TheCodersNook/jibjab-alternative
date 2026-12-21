# CarolCrew

**Stick your face in a Christmas carol.** CarolCrew is a free, no-sign-up, browser-only studio: drop your faces into six classic Christmas carols, sing along with karaoke lyrics, and export a real MP4 you can send to anyone. It started as a clean-room alternative to JibJab; the product is now branded **CarolCrew**. The GitHub repository and Pages path keep the original `jibjab-alternative` name so existing links do not break.

- **Live site:** https://thecodersnook.github.io/jibjab-alternative/
- **Quality checklist:** [docs/QA-CHECKLIST.md](docs/QA-CHECKLIST.md)
- **Research notes:** [docs/RESEARCH.md](docs/RESEARCH.md)

## What it does

- **Six Christmas carols** — each one 24 seconds long, with its own cartoon worlds, choreography, karaoke lyrics, and end card. Every clip is a three-stop field trip: the cast enters one set, conga-snakes into a second, then hits a third for a high-kick finale, with camera pans, a travel-wipe transition, spins, leaps, comic call-outs and confetti. The melodies and traditional lyrics are in the public domain. The backing tracks are real recordings from Wikimedia Commons — four public-domain recordings and two Creative Commons tracks by Kevin MacLeod — clipped to 24 seconds, credited on the site, and listed under [Audio credits and licences](#audio-credits-and-licences).
- **1–5 faces per video** — upload JPG/PNG/WebP photos and frame each face with the drag-and-zoom crop tool, or take a selfie. A demo cast is ready if you just want to play.
- **One group photo, every face found automatically** — upload a single group shot and tap **Find faces**. Face detection runs locally in the browser (MediaPipe Tasks Vision + BlazeFace models, about 4 MB downloaded once with the site), boxes each face it finds, and auto-zooms each crop to fit. You then choose which face plays each role by tapping a face in the photo or using the role menus. If detection finds nobody, you can still crop the photo by hand.
- **Personal dedication** — names for "who's it for" and "who's it from", plus an optional P.S., show up in the starring badge, lyric lines, and end card.
- **Three formats** — vertical 9:16 (720×1280), square 1:1 (1080×1080), and wide 16:9 (1280×720).
- **Real MP4 export, on your device** — Canvas 2D frames are encoded with WebCodecs H.264 at 30 fps and muxed with `mp4-muxer`. Audio is AAC when the browser has an AAC encoder, and automatically falls back to Opus-in-MP4 when it does not.
- **Download, share sheet, caption and links** — download the file, use the native share sheet on supported devices, copy a ready-made caption, or open pre-filled Text / Email / WhatsApp links.
- **Use your own audio (optional)** — upload a track you have the rights to; the studio uses 8–30 seconds and rescales the lyrics timeline to match.
- **Stays on your device** — no account, no uploads, no backend, no third-party requests. Fonts, face-detection models and carol clips are served from this site itself. Photos, face detection and settings stay in the browser; nothing is sent to a server. Photos persist only in browser memory and `localStorage` (under the `carolcrew:v1` key, migrating an older saved setup if present).
- **Ready to share** — the exported file is named `carolcrew_<carol>_<recipient>_<date>.mp4`, the end card reads “Made with CarolCrew”, captions include `#CarolCrew`, and the site ships a social share image, app icons, web manifest, `robots.txt`, sitemap and a friendly 404 page.

## The six carols

| # | Template ID | Carol | Cartoon world | Backing recording | License | Cast |
|---|-------------|-------|---------------|-------------------|---------|------|
| 1 | `disco` | **Deck the Halls** | Carol disco | United States Air Force Band and Singing Sergeants (arr. Peter Knight) | Public domain (U.S. Air Force work) | 4 |
| 2 | `lastSlice` | **Jingle Bells** | Cozy classic | Robotchoir (Festival Speech Synthesis singing mode; TiMidity with freepats piano) | Public domain | 4 |
| 3 | `breakroom` | **We Wish You a Merry Christmas** | Office-party waltz | Kevin MacLeod (incompetech.com) | CC BY 4.0 | 3 |
| 4 | `funk` | **Joy to the World** | Carol funk | United States Army Band | Public domain (U.S. Army work) | 4 |
| 5 | `nocturne` | **O Holy Night** | Dramatic candlelit | United States Air Force Band of the Golden West, Concert Band | Public domain (U.S. Air Force work) | 2 |
| 6 | `sax` | **Angels We Have Heard on High** | Carol house | Kevin MacLeod (incompetech.com) | CC BY 3.0 | 5 |

All six carols are **traditional songs in the public domain** ("Deck the Halls," "Jingle Bells," "We Wish You a Merry Christmas," "Joy to the World," "O Holy Night," "Angels We Have Heard on High"). The recordings bundled here are **not** original to this project. Each was cut to a 24.0-second clip, given short fades, loudness-normalized to about −16 LUFS (true-peak ceiling −2 dB), and encoded as a 192 kbps CBR MP3 at 48 kHz stereo. Four recordings are public domain; two are used under Creative Commons Attribution licences and were modified (excerpted, faded, normalized and re-encoded). Full credits, licence links and edit notes are below.

The internal template IDs (`disco`, `lastSlice`, `breakroom`, `funk`, `nocturne`, `sax`) and MP3 filenames are kept for URL, render-engine and saved-state compatibility. The saved-state key is `carolcrew:v1`; the app reads the older `jibjab-alt:v1` entry once as a fallback.

### Audio credits and licences

| Template | Clip source (Wikimedia Commons) | Clip used and changes |
|----------|---------------------------------|-----------------------|
| `disco` | [File:Deck the Halls (USAFB Concert Band) – abridged.ogg](https://commons.wikimedia.org/wiki/File:Deck_the_Halls_(USAFB_Concert_Band)_-_abridged.ogg) (from [the full file](https://commons.wikimedia.org/wiki/File:Deck_the_Halls_(USAFB_Concert_Band).ogg)) | 24.0 s excerpt from the original opening and closing sections, taken from the Commons abridged edit (abridged file 20.15–44.15 s); fades, normalized, re-encoded. Public domain (U.S. Air Force work). |
| `lastSlice` | [File:Jingle Bells Or The One Horse Open Sleigh Complete.ogg](https://commons.wikimedia.org/wiki/File:Jingle_Bells_Or_The_One_Horse_Open_Sleigh_Complete.ogg) | 24.0 s excerpt: verse 1 plus the first chorus (source 7.98–31.98 s); fades, normalized, re-encoded. Public domain. |
| `breakroom` | [File:We Wish you a Merry Christmas (ISRC USUAN1100369).mp3](https://commons.wikimedia.org/wiki/File:We_Wish_you_a_Merry_Christmas_(ISRC_USUAN1100369).mp3) | 24.0 s excerpt of the final section through the closing cadence (source 105.06–129.06 s); excerpted, faded, normalized, re-encoded. CC BY 4.0. |
| `funk` | [File:Joy To The World.ogg](https://commons.wikimedia.org/wiki/File:Joy_To_The_World.ogg) | 24.0 s excerpt: verse 1 (0.95–21.75 s) spliced to the final sustained chord (64.85–68.05 s); fades, normalized, re-encoded. Public domain (U.S. Army work, 2010). |
| `nocturne` | [File:Cantique de Noël (O Holy Night) - Concert Band - United States Air Force Band of the Golden West.mp3](https://commons.wikimedia.org/wiki/File:Cantique_de_No%C3%ABl_(O_Holy_Night)_-_Concert_Band_-_United_States_Air_Force_Band_of_the_Golden_West.mp3) | 24.0 s excerpt of the build and sustained climax (source 162.0–186.0 s); fades, normalized, re-encoded. Public domain (U.S. Air Force work). |
| `sax` | [File:Angels We Have Heard on High (ISRC USUAN1100329).mp3](https://commons.wikimedia.org/wiki/File:Angels_We_Have_Heard_on_High_(ISRC_USUAN1100329).mp3) | 24.0 s excerpt of the final section with a 1.2 s fade-out (source 117.40–141.40 s); excerpted, faded, normalized, re-encoded. CC BY 3.0. |

Required attribution for the two Creative Commons clips (changes were made: the recordings were excerpted, faded, loudness-normalized and re-encoded):

- **We Wish you a Merry Christmas Kevin MacLeod (incompetech.com)** — Licensed under Creative Commons: By Attribution 4.0 License — http://creativecommons.org/licenses/by/4.0/
- **Angels We Have Heard on High Kevin MacLeod (incompetech.com)** — Licensed under Creative Commons: By Attribution 3.0 License — https://creativecommons.org/licenses/by/3.0/

The clips are also tagged with title, artist, copyright and source metadata. The live site shows these credits in the Carol History section and the footer.

## How it works

- **Rendering:** `src/render/` draws every frame procedurally on Canvas 2D at 1280×720, 720×1280, or 1080×1080 — animated characters with your photo faces, three pannable sets per carol, scene props, karaoke lyric, and end card. `choreo.js` holds the show routes (which sets each carol visits, in order), camera moves, and the per-act dance formations (entrance, conga snake, orbit, kickline, spin-leap finale).
- **Audio:** `src/audio/tracks.js` fetches and decodes the six clips in `public/audio/*.mp3` (48 kHz stereo, 24.0 s, about 577 KB each). If a clip is missing or cannot be decoded, it falls back to the live `OfflineAudioContext` synth in `src/audio/songs.js` and `src/audio/studio.js`, which is kept only as a fallback. `src/audio/audio.js` handles decoding uploads and synchronized preview playback. Vocal clips (`lastSlice`, `funk`) use lyric timings synced to the sung words; the instrumental clips use evenly spaced lines as reading cues.
- **Export:** `src/export/mp4.js` renders the same frame function used by the preview into a `VideoEncoder` (H.264, `avc1.42001f`-style baseline with level chosen by the encoder), encodes the audio to AAC when possible and otherwise to Opus, muxes with `mp4-muxer`, and produces a `Blob` MP4. The studio probes the browser's codecs before enabling export and tells the user which audio codec will be used.
- **Face finder:** `src/face/detect.js` lazy-loads `@mediapipe/tasks-vision` and a local WASM runtime plus two BlazeFace TFLite models from `public/mediapipe/`. Both the short-range and full-range models run on a downscaled copy of the photo; overlapping results are merged, tiny background faces are ignored, and the remaining boxes are sorted left-to-right into rows. `makeFaceCrop` expands each box into a centred square (1.42× the face size), nudges it using eye and mouth keypoints, clamps it to the photo, and writes a 512×512 JPEG for the cast slot. The selected face is mapped to the role chosen in the picker dialog; photos never leave the page.
- **UI:** vanilla JavaScript and CSS, no framework. Vite 8 builds a fully static site with a relative base so it works from any GitHub Pages project path. Bricolage Grotesque and Space Grotesk are self-hosted as Latin-subset variable WOFF2 files in `src/assets/fonts/` (SIL Open Font License 1.1), so the page makes no third-party font requests.
- **Landing previews:** the hero loop and the six template cards render at 1280×720 with `state.preview = true`: full-resolution scene art, cast, bursts and confetti, without in-video badges, scene signs or karaoke. That keeps both previews clean and proportionally correct after CSS downscaling. The hero loop is capped at about 30 fps and pauses when the hero is off-screen or the tab is hidden; reduced-motion visitors see a still poster.

## Run locally

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production build in dist/
npm run preview   # serve dist/ on http://localhost:4173
```

Requires a current Node.js LTS release and a Chromium-based browser or Safari for MP4 export.

## Project structure

```
index.html              Landing page, studio, and dialogs
src/
  main.js               App controller: state, UI wiring, crop/camera, export flow, persistence
  styles.css            Design system and responsive layout
  data/templates.js     Templates, carol lyrics and timings, recording credits, demo cast, formats, carol history
  assets/fonts/         Self-hosted Bricolage Grotesque + Space Grotesk variable fonts (SIL OFL 1.1)
  audio/
    studio.js           Web Audio synth + DSP helpers (fallback only)
    songs.js            Six carol synth arrangements, used only if a clip fails to load
    tracks.js           MP3 clip loader with fallback synth
    audio.js            Audio context, upload decoding, preview Player
  render/
    draw.js, props.js, characters.js, scenes.js, choreo.js, engine.js
                        Procedural Canvas 2D video renderer (routes, camera, dance math, scenes, frame compositor)
  face/detect.js        Local group-photo face detection + auto-fit face crops
  export/mp4.js         WebCodecs H.264/AAC/Opus + mp4-muxer export
public/
  audio/*.mp3           Six 24-second carol clips (48 kHz stereo, 192 kbps)
  demo/*.jpg            Demo cast portraits
  mediapipe/            MediaPipe WASM runtime + BlazeFace models (Apache-2.0, licence included)
  favicon.svg           “CC!” brand favicon
  apple-touch-icon.png, icon-192.png, icon-512.png, manifest.json
                        Home-screen icons and web app manifest
  og-image.png          1200×630 social share card
  robots.txt, sitemap.xml, 404.html
                        Crawler hints and a GitHub Pages not-found fallback
  .nojekyll
docs/
  QA-CHECKLIST.md       Release checklist with status, fixes and verification notes
  RESEARCH.md           JibJab research + carol history + recording credits
```

## Export compatibility notes

- Export uses **WebCodecs** (`VideoEncoder`) and therefore needs a current browser. Chrome, Edge and Safari are the best choices; desktop is faster than mobile.
- Video is always **H.264** at 30 fps. Audio is **AAC** where available. Some browsers (including certain Linux/Chromium builds) expose a broken AAC encoder; the studio detects this at runtime and falls back to **Opus** inside MP4, which plays in Chrome, Edge, Safari, VLC and most modern players. For maximum compatibility with older editors and social apps, export from Chrome, Edge or Safari on a machine with AAC support.
- A 24-second export is roughly 7–9 MB. Rendering takes about 10–40 seconds depending on resolution and device; keep the tab open while it runs.
- The Text / Email / WhatsApp links share the caption, not the video file. Download the MP4 first, then attach it in your messaging app (or use **Share video** on a phone that supports file sharing).

## Research and disclaimer

[docs/RESEARCH.md](docs/RESEARCH.md) covers what JibJab is, how its business and products evolved, the history of each carol, and how the clips and scenes were put together.

CarolCrew is not affiliated with, endorsed by, or connected to JibJab or TikTok. JibJab is a trademark of its owner; the name appears here only for historical and comparative reference. Modern copyrighted Christmas songs are not included. The six carol melodies and traditional lyrics are in the public domain; the backing recordings are credited Wikimedia Commons performances (four public domain, two CC BY) and are not original to this project.

## License

[MIT](LICENSE) covers the project's code and original artwork. The bundled recordings keep their own status: four are public-domain recordings and two are Creative Commons Attribution clips by Kevin MacLeod. If you reuse the clips, keep the attribution above (including the licence links) and note that the recordings were edited.

Group-photo face detection uses [Google MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/face_detector) and its BlazeFace short-range and full-range TFLite models, licensed under Apache-2.0. The runtime and model files are redistributed unmodified in `public/mediapipe/`, with the licence text in `public/mediapipe/LICENSE`.

The interface uses Bricolage Grotesque and Space Grotesk (Latin subsets, variable WOFF2), licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/).
