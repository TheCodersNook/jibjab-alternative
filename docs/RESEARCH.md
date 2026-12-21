# Research notes

_Updated December 21, 2026._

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
- **Copyright-clean Christmas carols.** Modern Christmas hits are still under copyright. The six carols here are centuries-old songs in the public domain, and every backing track is synthesized from scratch with original arrangements. Users who own the rights to a different track can upload 8–30 seconds of their own audio instead.
- **Built for the group chat.** Vertical, square and wide exports; karaoke lyrics; a personal dedication and P.S.; one-click caption copy and share links.

## 2. The six public-domain Christmas carols

Every song bundled in the app is a traditional carol whose melody and lyrics are in the public domain. Each was arranged and recorded from scratch in code; no commercial recordings or modern copyrighted songs are used.

| Template | Carol | Style in the app | History and public-domain status |
|----------|-------|------------------|----------------------------------|
| `disco` | **Deck the Halls** | Carol disco · 120 BPM · C major · 4 cast | The melody is the 16th-century Welsh tune "Nos Galan." Thomas Oliphant wrote the English lyrics in 1862. |
| `lastSlice` | **Jingle Bells** | Festive pop · 120 BPM · C major · 4 cast | James Lord Pierpont wrote the song in 1857 for Thanksgiving in Medford, Massachusetts. It is a Christmas standard despite never mentioning Christmas. |
| `breakroom` | **We Wish You a Merry Christmas** | Office-party waltz (3/4) · 120 BPM · C major · 3 cast | Traditional English carol from the West Country, linked to the 16th–19th centuries and first published in 1833. The "figgy pudding" custom it references is older still. |
| `funk` | **Joy to the World** | Funk gospel · 130 BPM · D major · 4 cast | Isaac Watts published the words in 1719; Lowell Mason arranged the tune "Antioch" in 1836, with a nod to Handel's Messiah. |
| `nocturne` | **O Holy Night** | Dramatic piano · 80 BPM · C major · 2 cast | French poet Placide Cappeau wrote "Minuit, chrétiens" in 1847; Adolphe Adam composed the music the same year. John Sullivan Dwight's English version followed in 1855. |
| `sax` | **Angels We Have Heard on High** | Sax house · 120 BPM · F major · 5 cast | The tune comes from the 18th-century French carol "Les Anges dans nos campagnes." James Chadwick published an English version in 1860. |

### What "public domain" means here

- The **melodies and traditional lyrics** of these six carols are old enough to be free of copyright restrictions. The app uses only that traditional material.
- **Every arrangement, synthesized performance, MP3 master and cartoon scene** was created for this project from scratch. The recordings themselves are original works owned by this project and released under the MIT license.
- **Modern Christmas songs are excluded.** Hits such as "All I Want for Christmas Is You," "Last Christmas," "Jingle Bell Rock," "Rockin' Around the Christmas Tree" and "Feliz Navidad" are still protected by copyright. A personal-use claim does not make it safe to publish them in a public repository, so they are not bundled.
- If a user has the rights to another recording, the studio lets them upload it (audio files are trimmed to 8–30 seconds) and overlays the same video.

## 3. From carol to song

1. **Compose** in code: each arrangement in `src/audio/songs.js` defines tempo, key, chord progression, carol melody and instrument patterns (intro, verses, refrain, button). `src/audio/studio.js` provides synths for drums, bass, pads, plucks, bells, piano, organ, sax, vocal chops and risers, plus reverb and limiting.
2. **Render offline:** an `OfflineAudioContext` renders the exact 24-second stereo mix at 48 kHz.
3. **Bake to MP3:** because live offline rendering took 15+ seconds and blocked the first play, the six masters were pre-rendered once through that same synth and encoded to MP3 (`public/audio/*.mp3`, 192 kbps stereo, 48 kHz, about 576 KB each). The site loads them instantly; the live synth stays in the codebase as a fallback if a file fails.
4. **Sync:** the player and the renderer share one clock; lyrics start at fixed points (`src/data/templates.js`) and glow karaoke-style as the song progresses. Uploaded audio rescales those lyric timings to its own duration.

## 4. Product decisions

| Area | JibJab (as researched) | JibJab Alternative |
|------|------------------------|--------------------|
| Price | Paid plans/credits or subscriptions | Free, no account, no export paywall |
| Where it runs | Hosted service with server-side/cloud rendering | Static site; all rendering and MP4 encoding in the browser |
| Photos | Uploaded to the service | Stay on-device in memory/localStorage |
| Music | Licensed catalog and originals | Six public-domain carol arrangements synthesized in-house + optional user-owned audio upload |
| Formats | Web eCard/video sharing | MP4 download for 9:16, 1:1 and 16:9; share sheet, caption and messaging links |
| Personalization | Names/photos in templated scenes | Names in badge, lyric line, end card and P.S., plus lyric-timed lines |
| Watermark | Varies by plan | No center watermark; small badge only |

## 5. Limitations and honesty

- The bundled catalog is intentionally small: six 24-second carol arrangements. Modern copyrighted Christmas hits are not included.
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

**Carols and public-domain background**

- Wikipedia, "Deck the Halls" — https://en.wikipedia.org/wiki/Deck_the_Halls
- Wikipedia, "Jingle Bells" — https://en.wikipedia.org/wiki/Jingle_Bells
- Wikipedia, "We Wish You a Merry Christmas" — https://en.wikipedia.org/wiki/We_Wish_You_a_Merry_Christmas
- Wikipedia, "Joy to the World" — https://en.wikipedia.org/wiki/Joy_to_the_World
- Wikipedia, "O Holy Night" — https://en.wikipedia.org/wiki/O_Holy_Night
- Wikipedia, "Angels We Have Heard on High" — https://en.wikipedia.org/wiki/Angels_We_Have_Heard_on_High
- Wikipedia, "Public domain" — https://en.wikipedia.org/wiki/Public_domain
