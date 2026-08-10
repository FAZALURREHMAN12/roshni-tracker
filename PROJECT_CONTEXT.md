# Roshni — Load-Shedding Tracker
Shared context file. Update this after every work session so anyone
picking up the project (you, a teammate, or future-you) knows exactly
where things stand. Newest entries at the top.

---

## Project summary
A crowdsourced web app for Pakistan where people report power outages
by area/city, see a live map of what's happening nearby, which areas
are hit hardest, and what times of day outages tend to cluster.
Goal: replace the "hamare ilaqe mein bhi bijli gayi hai?" WhatsApp
message with real, shared data.

**Target users:** anyone in a Pakistani city dealing with load-shedding —
students, families, shopkeepers.
**Core value:** know if it's a local fault or an area-wide outage,
in seconds, without asking around.

## Tech stack (100% free, no paid tier needed)
- Plain HTML / CSS / vanilla JS — no build step, no npm required
- Leaflet.js + OpenStreetMap tiles for the map (free, no API key)
- Data storage: **browser localStorage** for now — works per-device,
  not yet shared between users. See "Next steps" below — this is the
  #1 thing to fix before this is a real multi-user product.
- Fonts: Google Fonts (Space Grotesk, Inter, IBM Plex Mono)
- Hosting plan: GitHub Pages or Netlify (both free, both support
  static sites with zero config)

## File structure
```
loadshedding-tracker/
├── index.html          # page structure, all sections
├── css/style.css        # all styling — dark "grid" theme, amber/teal
├── js/data.js            # city coordinates + localStorage helpers
├── js/app.js             # form handling, map rendering, stats, charts
└── PROJECT_CONTEXT.md   # ← you are here
```

## What's built (Day 1)
- [x] Report form: area, status (out/restored), duration, optional note
- [x] City switcher (8 major Pakistani cities pre-loaded with coordinates)
- [x] Live map with color-coded markers (amber = out, teal = restored)
- [x] Hero stats: active reports, areas affected, avg. outage duration
- [x] "Hit hardest" area leaderboard with bar chart
- [x] Hourly pattern chart (which hours outages get reported most)
- [x] Fully responsive, keyboard-focus visible, reduced-motion respected
- [x] Anonymous — no login, no phone number required

## Known limitations (be upfront about these in interviews — shows maturity)
1. **Firestore rules not yet published.** `firestore.rules` exists in
   this repo but must be manually pasted into the Firebase console
   (Rules tab) — until then the project is still on Firebase's
   default 30-day test rules. Do this before sharing the link widely.
2. **Geocoding can miss very local names.** Nominatim (free, no key)
   handles well-known neighborhoods well but can miss small colonies
   or informal mohallah names — those quietly fall back to an
   approximate placement near the city center instead of failing.
3. **No spam/abuse protection beyond basic validation.** The Firestore
   rules check that fields look valid, but there's no auth or
   rate-limiting, so someone could still script a flood of fake
   reports. Fine for a prototype shared with friends; would need
   Anonymous Auth + rate-limiting before a public launch.
4. **"Active" report logic is simple.** A report counts as active for
   6 hours after being logged, or until someone reports "restored"
   for that area. Works but is naive — real version could weight by
   how many people confirm the same thing.

## Next steps (in priority order for the rest of the week)
1. **Publish the Firestore rules** — paste `firestore.rules` into
   Firebase console → Firestore Database → Rules → Publish. Two
   minutes, and closes the "wide open, expires in 30 days" default.
2. **Deploy it** — push to GitHub, enable GitHub Pages (Settings →
   Pages → deploy from main branch, root folder). Free custom domain
   option later if wanted.
3. **"Confirm" button** — let other users tap "still out" / "it's
   back" on an existing report instead of always creating a new one.
   Reduces duplicate noise and makes the data trustworthy.
4. **Get 10–15 real users** (classmates, friends, family WhatsApp
   groups) to actually use it for a few days — this is what turns
   "I built an app" into "I built and shipped a tool used by X
   people," which is a much stronger CV line.
5. *(Stretch)* Push notifications when an outage is reported in your
   saved area — would need a service worker + free push service
   (e.g. OneSignal free tier).

## How to run it locally
No build tools needed. Just open `index.html` in a browser, or for a
cleaner local server:
```
cd loadshedding-tracker
python3 -m http.server 8000
# then visit http://localhost:8000
```

## How to deploy for free (GitHub Pages)
```
git init
git add .
git commit -m "Initial version of Roshni load-shedding tracker"
git branch -M main
git remote add origin <your-empty-github-repo-url>
git push -u origin main
```
Then on GitHub: **Settings → Pages → Source: main branch, / (root)**.
Live in ~1 minute at `https://<username>.github.io/<repo-name>/`.

## Design system (as of Day 1, revised)
- **Hero image:** real photo of transmission towers at sunset
  (`assets/hero-towers.jpg`), full-bleed with a dark gradient scrim
  so text stays readable — this is the one "signature" visual moment,
  everything else stays quiet and disciplined around it.
- **Palette pulled from the photo itself** (not a generic template):
  dusk-brown background `#17120F`, ember orange `#D9622E` (= power
  out / active report), gold `#E8A24A` (highlights, accents),
  slate-teal `#6B9C93` (= restored). Warm and grounded rather than
  a generic dark-dashboard neon look.
- **Type:** Archivo (bold, condensed-feeling, engineering/signage
  character) for headings, Inter for body text, IBM Plex Mono for
  stats/data, Noto Nastaliq Urdu for the bilingual touches.
- **Bilingual by design, not decoration:** the brand mark shows
  "Roshni / روشنی" together, and the hero has an Urdu line under the
  English headline ("کیا صرف آپ کے گھر کی بجلی گئی ہے، یا پورے علاقے
  کی؟" — "Is it just your house, or the whole area?"). This is aimed
  at feeling native to Pakistani users, not translated as an
  afterthought — worth doing more of this (form labels, footer) in a
  later pass if you want a fully bilingual product.

## Backend (Day 2 — now live)
Reports are now stored in **Firebase Firestore** (free Spark plan)
and sync in real time — a report submitted on one phone shows up on
everyone else's screen within a second or two, no refresh needed.

- Firebase project: `roshni-tracker`
- Firestore collection: `reports`
- Config lives in `js/firebase-config.js` (the API key there is safe
  to be public — Firebase web keys aren't secrets; access control is
  handled by Security Rules, not the key)
- **Important:** `firestore.rules` in this folder must be pasted into
  Firebase console → Firestore Database → Rules tab → Publish. The
  default "test mode" Firebase starts you in is wide open AND expires
  after 30 days — these rules are permanent and add basic validation
  (still no login required, matching the "no account needed" promise
  in the UI).
- `js/data.js` and `js/app.js` are now ES modules (loaded via
  `<script type="module">`) since the Firebase SDK is imported as a
  module from Google's CDN — no npm/build step needed, still 100% free.
- Connection status: the small pulsing dot next to "Roshni" in the
  header turns red if the Firestore connection drops, so you'll know
  if reports aren't syncing.

## Log
### Day 3 — real geocoding
- Areas now geocode to real coordinates via **Nominatim** (OpenStreetMap's
  free geocoder, no API key) when a report is submitted. New reports
  store `lat`/`lon` on the Firestore document; the map uses those
  directly instead of the old jitter placeholder.
- Old reports (submitted before this change) don't have `lat`/`lon`,
  so the map still falls back to the jitter method for those — meaning
  the map will look progressively more accurate as new reports come in.
  Fine for now; could backfill old docs with a one-off script if it
  matters later.
- Results are cached per browser session so typing the same area
  twice doesn't re-hit the geocoding API.
- Known trade-off: Nominatim occasionally can't find very small or
  informally-named localities (some colonies, mohallahs) — in that
  case it silently falls back to the old jitter-near-city-center
  placement rather than failing the whole report.

### Day 2 — shared backend
- Wired the app to Firebase Firestore. Removed localStorage entirely
  — data is now genuinely shared between everyone using the site.
- Added `firestore.rules` — needs to be pasted into the Firebase
  console once (see above) to replace the default 30-day test rules.
- Reports render via a live `onSnapshot` listener, so the UI updates
  automatically as new reports come in from other users — no polling,
  no manual refresh.
- **Not yet done:** actually publishing the rules in the Firebase
  console (do this before sharing the link widely), and deploying the
  site itself (see Next steps — still #2 on the list).

### Day 1, part 2 — visual redesign
- Replaced the initial generic dark-dashboard look with a photo-led,
  editorial identity built around a real image of Pakistani-style
  transmission towers at sunset. Palette, type, and the bilingual
  brand mark all derive from that photo/subject rather than a
  template default.
- Swapped Space Grotesk → Archivo for headings (more engineering/
  signage character, less "generic AI SaaS" feel).
- Added an Urdu line in the hero for authenticity with the target
  audience.

### Day 1, part 1
- Built full working prototype: form, map, stats, area board, hourly
  pattern chart.
- Chose localStorage over a backend for day 1 to get something fully
  working fast — flagged as the #1 next step above.
- Not yet deployed. Not yet tested by anyone besides me.
