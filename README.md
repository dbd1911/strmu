# STRMU — Stream Universal

**Free, ad-supported streaming for movies, TV, 24/7 live channels — and creator-submitted content that plays right alongside them.**

STRMU is a Tubi / Pluto TV–style streaming app with one big difference: independent creators can submit their own films, series and videos through the **Creator Studio**. Approved work streams in the same rows, search results and live channels as studio content, and creators earn a share of the ad revenue it generates.

Runs in any modern browser and installs as an app on iOS and Android (PWA).

---

## Features

### For viewers
- **Brand intro** — a custom animated STRMU sting on launch (logo draw-in, signal streaks, dive through the play button into the library). Tap / any key skips; can be turned off in Settings; respects reduced-motion
- **Home** — rotating hero, Top 10, Continue Watching, “Because you watched…”, genre rows that mix studio and creator titles, native sponsored units
- **Live TV** — Pluto-style channel guide with a 3-hour timeline, a “now” line, channel up/down, program progress, reminders, and synchronized “live” playback (every viewer sees the same point in the schedule)
- **Browse & search** — filter by type (Movies / TV / Creators) and genre, sort, instant search across titles, cast, creators and channels (`/` to focus search)
- **Title pages** — full details, seasons & episodes, resume / start over, thumbs up/down, share, more-like-this
- **Player** — custom controls, HLS (hls.js) + MP4 with automatic source fallback, resume position, 10s skip, double-tap to seek on mobile, playback speed, full screen with landscape lock, keyboard shortcuts, “Up next” autoplay
- **My List**, followed creators, settings & privacy controls — no account required

### For creators (Creator Studio)
- Channel onboarding (name, handle, bio, brand color)
- 4-step upload wizard: **file upload or stream link → details → artwork → rights & monetization**
- Auto-reads duration and grabs a poster frame from uploaded video; or upload a thumbnail; or design a procedural cover
- Automated checks → **moderation queue** (approve / reject with reason)
- Dashboard: views, ad impressions, estimated earnings, status of every submission
- Monetization tab with revenue-share math and payout details
- Public creator channel pages with follow

### Monetization (advertising)
- **Pre-roll** before every title, **mid-roll pods** at computed cue points (shown as markers on the seek bar), and **live-channel ad breaks** by watch time
- Seek-past-a-break snap-in (skipping ahead still plays the break)
- Non-skippable ad UI with pod counter, countdown, “Ads keep STRMU free” messaging and CTA
- Native display ads in rows and grids
- Impression tracking per title feeding creator revenue share (configurable eCPM and share in `src/data/ads.ts`)
- “Advertise with STRMU” sales page

---

## Tech stack

- React 19 + TypeScript + Vite
- React Router (code-split routes)
- hls.js for adaptive streaming (lazy-loaded)
- Hand-written CSS design system (no UI framework) — dark cinematic theme, Sora / Inter / Playfair / Bebas / Fredoka type
- PWA: web manifest, icons, service worker (app-shell caching)
- Local persistence: `localStorage` (lists, progress, studio data) + `IndexedDB` (uploaded video & thumbnail blobs)

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

### Deploying

**Vercel / Netlify / Cloudflare Pages (works with private repos, free tiers):** import the GitHub repo and accept the detected defaults — `vercel.json` and `netlify.toml` are included (build `npm run build`, output `dist`, SPA rewrites).

**GitHub Pages:** requires a public repo, or GitHub Pro for a private one. Set **Settings → Pages → Source: GitHub Actions**, and every push to `main` deploys automatically (you can also run the *Deploy to GitHub Pages* workflow manually from the Actions tab).

Live site: **https://dbd1911.github.io/strmu/**

The build honors `BASE_PATH` (e.g. `/strmu/`) so it can be hosted at a domain root or a sub-path. A `404.html` copy of the app is emitted for SPA deep links on static hosts. Works as-is on Netlify, Vercel, Cloudflare Pages, S3/CloudFront, etc.

---

## Project structure

```
src/
  components/         Header, mobile nav, hero, rows, cards, procedural art, ad units
    player/           VideoPlayer (HLS/MP4, ads, controls) + AdBreak overlay
  data/
    catalog.ts        Movies, series (seasons/episodes), creators & creator titles
    channels.ts       Live channel lineups
    media.ts          Stream sources (with fallbacks)
    ads.ts            Ad creatives + ad load / economics config
  lib/
    store.tsx         App state (My List, progress, studio, ad stats) + persistence
    ads.ts            Mock ad decision server + cue point logic
    schedule.ts       Deterministic live schedule engine
    idb.ts            IndexedDB blob store for uploads
    recommend.ts      Similar titles, search, genre mixing
  pages/              Home, Live, Browse, Search, TitleDetail, Watch, MyList,
                      CreatorPage, Info (Advertise/Creators/About/Settings)
    studio/           Studio dashboard, review queue, monetization, Upload wizard
  styles/             base.css (tokens), components.css, pages.css
```

## Demo content & licensing

The catalog ships with original, fictional titles and creators so the app is fully browsable out of the box. Playback uses open-licensed films from the Blender Foundation as stand-in media:
*Big Buck Bunny*, *Sintel*, *Tears of Steel* and *Elephants Dream* — © Blender Foundation, licensed CC BY. These four also appear under their real titles in the **Open Movie Collection** row.

All advertisers in the ad inventory are fictional.

## Going to production

This build is a complete front end with a mock data layer. To launch:

| Area | Replace with |
| --- | --- |
| Catalog & channels (`src/data/*`) | A CMS / catalog API |
| Media (`media.ts`) | Your licensed content on a video CDN (Mux, Cloudflare Stream, AWS MediaConvert + CloudFront…) |
| Ads (`lib/ads.ts → requestAdPod`) | VAST/VMAP via Google IMA SDK, Ad Manager, FreeWheel or SpringServe; SSAI for live channels |
| Creator uploads (`Upload.tsx`, `idb.ts`) | Direct-to-storage uploads + transcoding pipeline + Content ID / moderation service |
| Studio stats & payouts | Analytics pipeline + payments provider (e.g. Stripe Connect) |
| Local state (`store.tsx`) | User accounts & sync (optional — the app works without sign-in) |

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space / K | Play / pause |
| ← / J, → / L | Back / forward 10s |
| M | Mute |
| F | Full screen |
| / | Search |
