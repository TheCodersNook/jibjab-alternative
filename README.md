# JibJab Alternative

**Stick your face in it.** A free, no-sign-up, browser-only alternative to JibJab: drop your faces into absurd original songs, sing along with karaoke lyrics, and export a real MP4 you can send to anyone.

- **Live site:** https://thecodersnook.github.io/jibjab-alternative/
- **Research notes:** [docs/RESEARCH.md](docs/RESEARCH.md)

## What it does

- **Six original 24-second bangers** — each one inspired by a trend shape from TikTok's December 2026 charts, with its own cartoon world, choreography, karaoke lyrics, and joke ending.
- **1–5 faces per video** — upload JPG/PNG/WebP photos and frame each face with the drag-and-zoom crop tool, or take a selfie. A demo cast is ready if you just want to play.
- **Personal dedication** — names for "who's it for" and "who's it from", plus an optional P.S., show up in the starring badge, lyric lines, and end card.
- **Three formats** — vertical 9:16 (720×1280), square 1:1 (1080×1080), and wide 16:9 (1280×720).
- **Real MP4 export, on your device** — Canvas 2D frames are encoded with WebCodecs H.264 at 30 fps and muxed with `mp4-muxer`. Audio is AAC when the browser has an AAC encoder, and automatically falls back to Opus-in-MP4 when it does not.
- **Download, share sheet, caption and links** — download the file, use the native share sheet on supported devices, copy a ready-made caption, or open pre-filled Text / Email / WhatsApp links.
- **Use your own audio (optional)** — upload a track you have the rights to; the studio uses 8–30 seconds and rescales the lyrics timeline to match.
- **Stays on your device** — no account, no uploads, no backend. Photos and settings stay in browser memory and `localStorage`.

## The bangers

| # | Template | Style | Cast | Trend shape it riffs on (Dec 2026) |
|---|----------|-------|------|------------------------------------|
| 1 | **Disco Fever** | Nu-disco · 120 BPM | 4 | Disco revival / dance energy ("DOD" — JT; sped-up "boom clap" cuts) |
| 2 | **The Last Slice** | Festive pop · 120 BPM | 4 | Festive pop takeover ("Last Christmas", "All I Want for Christmas Is You") |
| 3 | **Breakroom Banger** | Office funk · 120 BPM | 3 | Evergreen office birthday chaos |
| 4 | **Funk It Up** | Funk phonk · 130 BPM | 4 | Slowed funk / phonk, cowbell and 808 bounce ("IMITADORA FUNK (Slowed)") |
| 5 | **Nocturne for Leftovers** | Dramatic piano · 80 BPM | 2 | Dramatic piano ("Chopin Nocturne No. 2 Piano Mono", 7.4M videos) |
| 6 | **Saxophone Situation** | Sax house · 120 BPM | 5 | Sped-up sax house ("Saxophones getting louder – Sped Up", 2.1M videos) |

All six songs, melodies, lyrics and backing tracks are **original** and were made from scratch with the project's own Web Audio synth. No copyrighted recordings or lyrics are bundled. You can optionally upload audio you own the rights to.

## How it works

- **Rendering:** `src/render/` draws every frame procedurally on Canvas 2D at 1280×720, 720×1280, or 1080×1080 — animated characters with your photo faces, scene props, karaoke lyric, and end card.
- **Audio:** `src/audio/studio.js` is a small Web Audio synthesis/DSP toolkit; `src/audio/songs.js` composes the six songs with it. Because live offline synthesis is slow on some machines, the six masters were pre-rendered to MP3 (`public/audio/*.mp3`, 48 kHz stereo) and load instantly. `src/audio/tracks.js` fetches and decodes them, with the live `OfflineAudioContext` synth as a fallback. `src/audio/audio.js` handles decoding uploads and synchronized preview playback.
- **Export:** `src/export/mp4.js` renders the same frame function used by the preview into a `VideoEncoder` (H.264, `avc1.42001f`-style baseline with level chosen by the encoder), encodes the audio to AAC when possible and otherwise to Opus, muxes with `mp4-muxer`, and produces a `Blob` MP4. The studio probes the browser's codecs before enabling export and tells the user which audio codec will be used.
- **UI:** vanilla JavaScript and CSS, no framework. Vite 8 builds a fully static site with a relative base so it works from any GitHub Pages project path.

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
  data/templates.js     Templates, lyrics, demo cast, formats, trend signals and sources
  audio/
    studio.js           Web Audio synth + DSP helpers
    songs.js            Six original compositions + live synthesis fallback
    tracks.js           Pre-rendered MP3 loader with fallback
    audio.js            Audio context, upload decoding, preview Player
  render/
    draw.js, props.js, characters.js, scenes.js, engine.js
                        Procedural Canvas 2D video renderer
  export/mp4.js         WebCodecs H.264/AAC/Opus + mp4-muxer export
public/
  audio/*.mp3           Pre-rendered original song masters
  demo/*.jpg            Demo cast portraits
  favicon.svg, .nojekyll
docs/RESEARCH.md        JibJab research + December 2026 TikTok trend notes
```

## Export compatibility notes

- Export uses **WebCodecs** (`VideoEncoder`) and therefore needs a current browser. Chrome, Edge and Safari are the best choices; desktop is faster than mobile.
- Video is always **H.264** at 30 fps. Audio is **AAC** where available. Some browsers (including certain Linux/Chromium builds) expose a broken AAC encoder; the studio detects this at runtime and falls back to **Opus** inside MP4, which plays in Chrome, Edge, Safari, VLC and most modern players. For maximum compatibility with older editors and social apps, export from Chrome, Edge or Safari on a machine with AAC support.
- A 24-second export is roughly 7–9 MB. Rendering takes about 10–40 seconds depending on resolution and device; keep the tab open while it runs.
- The Text / Email / WhatsApp links share the caption, not the video file. Download the MP4 first, then attach it in your messaging app (or use **Share video** on a phone that supports file sharing).

## Research and disclaimer

[docs/RESEARCH.md](docs/RESEARCH.md) covers what JibJab is, how its business and products evolved, the December 20–21, 2026 TikTok trend signals used, and how each trend became an original song.

This project is not affiliated with, endorsed by, or connected to JibJab or TikTok. JibJab is a trademark of its owner; trend and artist names are cited for commentary and research only.

## License

[MIT](LICENSE)
