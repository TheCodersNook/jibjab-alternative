# Research notes

_Compiled December 20–21, 2026. Chart data moves fast; the figures below are what the cited sources showed on those dates._

## 1. What JibJab is

JibJab is an American digital entertainment and personalized-greetings company, best known for putting people's faces into short, funny animated videos and eCards. Its tagline is "Stick Your Face In It!"

### Timeline

| When | What happened | Source |
|------|---------------|--------|
| 1999 | Brothers **Evan and Gregg Spiridellis** start JibJab in a Brooklyn garage/apartment with a few thousand dollars from friends and family. Early revenue comes from producing eCards for other websites. | JibJab blog, "History" |
| February 2000 | Their first viral video: the Founding Fathers rapping about the Declaration of Independence. | JibJab blog, "History" |
| July 2004 | **"This Land"**, a political parody cartoon about George W. Bush and John Kerry, becomes a breakout viral hit. It puts the brothers on mainstream TV (Tonight Show, Today) and grows their email list from about 130,000 to 500,000 quickly. | JibJab blog, "History"; CNBC (Dec 2016); Cartoon Brew excerpt (2009) |
| August 2007 | **Starring You®** launches, letting people upload photos and put their own faces into JibJab videos and images. It becomes the company's core product. | JibJab blog, "History" |
| October 2007 | **JibJab Sendables** eCards launch with 200+ titles, priced roughly $0.50–$3 each. | JibJab blog press release (Oct 2007) |
| Q4 2007 | The business shifts from advertising support to a direct-to-consumer model: annual subscriptions, digital downloads and personalized merchandise. | JibJab blog (June 2010) |
| Dec 2008 | Holiday season brings 60 million visits and 35 million personalized eCards created with the Starring You platform. | JibJab blog, "JibJab Raises $7.5 Million Series C" |
| June 2010 | JibJab passes **1 million transactions**; 150 million heads uploaded to Starring You and 400 million+ views of personalized videos and images. | JibJab blog (June 28, 2010) |
| Today | JibJab's About page describes personalized digital content and tools — eCards and music-video eCards — built around Starring You, with brand partnerships (Apple, NFL, Nike, AMC, Star Wars, Universal, Sony Pictures, and others). | jibjab.com/about-us |

### Why it works

1. **Faces + music + a deadline.** A birthday, holiday, or group-chat dare gives people a reason to make something now. JibJab's own history shows holiday seasonality (60M visits in Dec 2008) and the pull of personalization: Starring You "would eventually dwarf the size of the audience" attracted by the political satires.
2. **Low effort, high share value.** Upload a head, get a polished animation that already has a beat, a joke and an ending. The creator does none of the hard production work.
3. **A library of occasions.** Birthdays, holidays, anniversaries, flirts and disses keep the catalog useful year-round.

### Where an alternative can beat it

- **Cost and friction.** JibJab's modern catalog is built around paid plans, credits or subscriptions. This project is free, needs no account, and has no export paywall.
- **Speed and ownership.** Everything here runs locally in the browser: photos never leave the device, crop/drag/zoom is instant, and the MP4 is rendered on the user's own machine with no render queue.
- **Copyright-safe trend songs.** Instead of licensing or copying recordings, each template takes the *shape* of a current trend — tempo, mood, structure — and pairs it with original synthesized music and new joke lyrics. Users who own the rights to a track can upload 8–30 seconds of their own audio instead.
- **Built for the group chat.** Vertical, square and wide exports; karaoke lyrics; a personal dedication and P.S.; one-click caption copy and share links.

## 2. December 2026 TikTok trend signals

We looked at several independent TikTok chart trackers during **December 19–21, 2026** and pulled out repeated signals rather than one-off songs. Full URLs are in section 6.

| Signal | What the charts showed | How the app uses it |
|--------|------------------------|---------------------|
| **Festive pop takeover** | Tokchart's worldwide songs chart for Dec 20 had "All I Want for Christmas Is You" (Mariah Carey) at #1 with +36,878 videos/day and "Last Christmas" (Wham!) at #2 with +24,011/day. Rising Trends' Dec 19 TikTok Top 50 list had the same two songs at #1 and #2. | **The Last Slice** — festive pop at 120 BPM with sleigh bells, a holiday room, and a joke about guarding the last dessert. |
| **Dramatic piano** | "Chopin Nocturne No. 2 Piano Mono" by moshimo sound design appears across Endless (7.4M videos, trending in Australia, Chile and Indonesia), YoTrends US (#3, 131 US videos that week) and Virlo (#2). The soft, mournful piano is used as ironic contrast under everyday drama. | **Nocturne for Leftovers** — 80 BPM dramatic piano and strings, two cast members, and the tragedy of eating leftover cake at 3 a.m. |
| **Sax house, sped up** | "Saxophones getting louder – Sped Up" (AntonioVivald) has 2.1M videos on Endless and sits at #4 on Virlo's daily chart, where it powers the "closing the door prank" trend. | **Saxophone Situation** — 120 BPM sax-house horns, five cast members, a rooftop sunset, and a lyric hook about saxophones getting louder. |
| **Slowed funk / phonk** | "IMITADORA FUNK (Slowed)" (wither & zhyar) is #2 on YoTrends' US chart for the week ending Dec 19 (155 US videos). Virlo and Trenmo both show funk-family sounds ("Christmas funk", "Christmas Midnight Champagne") climbing around the same week. | **Funk It Up** — 130 BPM funk phonk with 808 slides, cowbell, and a neon alley. |
| **Disco revival and dance cuts** | "DOD" by JT is #3 on Rising Trends' Dec 19 chart (and in TikTok's Top 50); the sped-up "boom clap" (Charli XCX) carries the quick-cut clap trend with about 3.2M videos on SocialPilot and 3.4M on Endless. | **Disco Fever** — nu-disco at 120 BPM with a mirrorball, flared jumpsuits, and four cast members striking poses. |
| **Evergreen office chaos** | Not a single sound, but a permanent eCard category (birthdays and workplace humor) and the reason people open JibJab-style tools mid-week. | **Breakroom Banger** — office funk at 120 BPM for birthdays, with a printer jam, a cake on the copier, and three coworkers. |

Other signals we noted but did not turn into templates: Postdom's weekly trend scan (Dec 14–20) showed POV videos on "Phantom" (1.6M+ videos), "Day 1 vs later" on "After Hours", and "Unpopular opinion" on "Oga Adviser"; Buffer highlighted the credit-card-swipe "how my life sounds when I leave the house" trend, "Rockin' Around The Christmas Tree", and "Kung Fu Fighting" pet videos. These are useful for future templates or trend-specific captions.

### What "trend-inspired" means here

- We copy **tempo, mood, instrumentation style and structure** — not melodies, lyrics, recordings, or artist names in the songs.
- Every song is composed in code in `src/audio/songs.js` using the project's own synth in `src/audio/studio.js`. No third-party samples, loops or recordings are shipped.
- Song titles, lyrics and scenes are original and written for this app.
- The trend is used for **timing and relevance**, which is how trends work; the copyright stays with nobody but the new work.
- If a user has the rights to a specific track, the studio lets them upload it (audio files are trimmed to 8–30 seconds) and overlays the same video.

## 3. From trend to song

1. **Compose** in code: each template in `src/audio/songs.js` defines tempo, key, instrument patterns and song sections (intro, verse, chorus, outro). `src/audio/studio.js` provides synths (kick, snare, hats, bass, pads, plucks, bells, piano, strings, sax-like leads), filters, delays, reverb and limiting.
2. **Render offline:** an `OfflineAudioContext` renders the exact 24-second stereo mix at 48 kHz.
3. **Bake to MP3:** because live offline rendering took 10–20+ seconds on slower machines (and blocked the first play), the six masters were pre-rendered once through that same synth and encoded to MP3 (`public/audio/*.mp3`). The site loads them instantly; the live synth stays in the codebase as a fallback if a file fails.
4. **Sync:** the player and the renderer share one clock; lyrics start at fixed points (`src/data/templates.js`) and glow karaoke-style as the song progresses. Uploaded audio rescales those lyric timings to its own duration.

## 4. Product decisions

| Area | JibJab (as researched) | JibJab Alternative |
|------|------------------------|--------------------|
| Price | Paid plans/credits or subscriptions | Free, no account, no export paywall |
| Where it runs | Hosted service with server-side/cloud rendering | Static site; all rendering and MP4 encoding in the browser |
| Photos | Uploaded to the service | Stay on-device in memory/localStorage |
| Music | Licensed catalog and originals | Six original synth songs + optional user-owned audio upload |
| Formats | Web eCard/video sharing | MP4 download for 9:16, 1:1 and 16:9; share sheet, caption and messaging links |
| Personalization | Names/photos in templated scenes | Names in badge, lyric line, end card and P.S., plus three lyric timed lines |
| Watermark | Varies by plan | No center watermark; small badge only |

## 5. Limitations and honesty

- Trend charts change daily; the template set reflects the week of December 20, 2026 and is intentionally small and original.
- MP4 export depends on browser WebCodecs support. H.264 + AAC is the most compatible pair. In browsers where AAC encoding fails at runtime, the app falls back to Opus-in-MP4 and says so; that plays in major browsers and players but some older editors prefer AAC.
- Text, Email and WhatsApp links carry the caption only. The video has to be downloaded and attached (or shared with the native share sheet on phones that support file sharing).
- Camera capture needs permission and a camera; when unavailable, the app explains the problem and points users to photo upload.
- There is no backend, analytics, account system or cloud storage by design.

## 6. Sources

Accessed December 20–21, 2026.

**JibJab**

- JibJab blog, "History" — https://blog.jibjab.com/history/
- JibJab, "About Us" — https://www.jibjab.com/about-us
- JibJab blog, "For Immediate Release: JibJab hits 1MM Transactions!" (June 28, 2010) — https://blog.jibjab.com/2010/06/28/for-immediate-release-jibjab-hits-1mm-transactions
- JibJab blog, "JibJab Raises $7.5 Million Series C" — https://blog.jibjab.com/5890-2
- JibJab blog, Sendables launch press release (October 25, 2007) — https://blog.jibjab.com/5924-2
- Cartoon Brew, "An Exclusive Excerpt from Friends, Fans and Followers" (April 20, 2009) — https://www.cartoonbrew.com/books/an-exclusive-excerpt-from-friends-fans-and-followers-12931.html
- CNBC, "How an ex-banker and his artist brother built JibJab" (December 21, 2016) — https://www.cnbc.com/2016/12/21/how-an-ex-banker-and-his-artist-brother-built-jibjab.html

**TikTok trend signals**

- Tokchart, "Trending TikTok Songs This Week (20 December 2026)" — https://tokchart.com/tiktok-trending-songs
- Tokchart, "Trending TikTok Sounds This Week (20 December 2026)" — https://tokchart.com/tiktok-trending-sounds
- Rising Trends, "Trending TikTok Songs" (updated December 19, 2026) — https://www.risingtrends.co/blog/trending-tiktok-songs
- YoTrends, "Trending TikTok Songs and Sounds This Week (US)" (chart of December 19, 2026) — https://yotrends.ai/en/tiktok-sounds/
- Endless, "Trending TikTok sounds worldwide today" — https://endless.app/radar/tiktok/songs
- Virlo, "Trending TikTok Sounds (Updated Daily)" — https://virlo.ai/tools/trending-tiktok-sounds
- Postdom, "TikTok trends this week, 14–20 Dec 2026: what's working" — https://postdom.com/blog/tiktok-trends
- SocialPilot, "Trending TikTok Sounds & Viral Trends in December 2026" (December 15, 2026) — https://www.socialpilot.co/blog/tiktok-trends
- Buffer, "13 Trending Songs on TikTok in December 2026" (December 18, 2026) — https://buffer.com/resources/trending-songs-tiktok/
- Trenmo, "Trending TikTok sounds" — https://trenmo.app/trending-tiktok-sounds
