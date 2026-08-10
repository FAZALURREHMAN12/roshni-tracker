<div align="center">

<img src="assets/hero-towers.jpg" alt="Electricity transmission towers at sunset" width="100%" />

# Roshni <span dir="rtl" lang="ur">روشنی</span>
### A citizen-reported load-shedding tracker for Pakistan

**Is the power out on your street, or just yours?**

[![Live Demo](https://img.shields.io/badge/live%20demo-visit%20site-D9622E?style=for-the-badge)](https://YOUR-USERNAME.github.io/roshni-tracker/)
[![License: MIT](https://img.shields.io/badge/license-MIT-6B9C93?style=for-the-badge)](LICENSE)
[![Built with Firebase](https://img.shields.io/badge/backend-Firebase-E8A24A?style=for-the-badge)](https://firebase.google.com)

</div>

---

## The problem

In most Pakistani cities, when the power goes out, the first thing people do is open a WhatsApp group and type **"kya hamare ilaqe mein bhi bijli gayi hai?"** — is it just us, or the whole area? That question gets asked, and answered from scratch, thousands of times a day, with no memory and no pattern to learn from.

**Roshni turns that scattered WhatsApp habit into shared, structured data.** Report an outage in seconds. See instantly whether it's a local fault or an area-wide cut. Spot which parts of your city are hit hardest, and when outages tend to happen.

No account. No phone number. No app to install. Just open the link.

## Features

- 📍 **Live map** — outage reports plotted at their real location (via free OpenStreetMap geocoding), color-coded by status
- ⚡ **Real-time sync** — a report submitted on one phone appears on everyone else's screen within seconds, powered by Firebase
- 🏙️ **8 major Pakistani cities** pre-loaded — Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Gujranwala
- 📊 **"Hit hardest" leaderboard** — which neighborhoods report the most outages
- 🕒 **Hourly pattern chart** — spot the times of day outages cluster
- 🌐 **Bilingual touches** — built with a Pakistani audience in mind, not translated as an afterthought
- 🆓 **Genuinely free to run** — no paid APIs, no credit card required, fits comfortably in every service's free tier

## Screenshots

> Add screenshots of your live deployment here once it's running — drop the images into an `assets/screenshots/` folder and reference them below.

```md
![Homepage](assets/screenshots/homepage.png)
![Live map with reports](assets/screenshots/map.png)
![Mobile view](assets/screenshots/mobile.png)
```

## How it works

```
 ┌──────────────┐     1. submit report      ┌───────────────────┐
 │   Browser    │ ─────────────────────────▶ │  Nominatim (OSM)  │
 │  (any user)  │ ◀───────────────────────── │  free geocoding    │
 └──────┬───────┘     2. lat/lon returned    └───────────────────┘
        │
        │ 3. save report (city, area, status, lat/lon, timestamp)
        ▼
 ┌──────────────────┐
 │ Firebase Firestore │  ── real-time listener ──▶  pushed instantly
 │   (free tier)      │                              to every open
 └──────────────────┘                              browser tab
```

1. Someone reports an outage — just an area name and status (out / restored).
2. The area name is geocoded to real coordinates via **Nominatim**, OpenStreetMap's free geocoding API — no key required.
3. The report is saved to **Firebase Firestore**.
4. Every browser with the site open is subscribed to live updates, so the map, stats, and charts refresh automatically — no polling, no manual reload.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Plain HTML / CSS / vanilla JS (ES modules) | No build step, no npm install — clone and open |
| Map | [Leaflet.js](https://leafletjs.com/) + OpenStreetMap tiles | Free, no API key |
| Geocoding | [Nominatim](https://nominatim.org/) | Free, no API key |
| Backend / database | [Firebase Firestore](https://firebase.google.com/) (Spark/free plan) | Real-time sync, generous free tier |
| Hosting | [GitHub Pages](https://pages.github.com/) | Free static hosting over HTTPS |
| Fonts | [Archivo](https://fonts.google.com/specimen/Archivo), [Inter](https://fonts.google.com/specimen/Inter), [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), [Noto Nastaliq Urdu](https://fonts.google.com/noto/specimen/Noto+Nastaliq+Urdu) | Google Fonts, free |

**Total monthly cost: $0.**

## Project structure

```
roshni-tracker/
├── index.html              # page structure
├── css/
│   └── style.css            # all styling
├── js/
│   ├── app.js                # map, form, real-time sync, rendering
│   ├── data.js                # city coordinates + geocoding fallback helper
│   └── firebase-config.js     # Firebase project config (public-safe keys)
├── assets/
│   └── hero-towers.jpg        # hero image
├── firestore.rules          # database security rules (see below)
├── PROJECT_CONTEXT.md       # build log, architecture notes, roadmap
├── LICENSE                  # MIT
└── README.md                # you are here
```

## Getting started locally

No build tools, no npm install. Just needs to be served over `http://`, not opened as a raw file (browsers block ES modules on `file://`).

```bash
git clone https://github.com/YOUR-USERNAME/roshni-tracker.git
cd roshni-tracker
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploying your own copy

1. **Create a Firebase project** (free) at [console.firebase.google.com](https://console.firebase.google.com), enable **Firestore Database** in test mode initially.
2. **Register a web app** in that project, copy the config into `js/firebase-config.js`.
3. **Publish the security rules** — copy the contents of [`firestore.rules`](firestore.rules) into Firebase console → Firestore Database → Rules → Publish. (The default test-mode rules expire after 30 days and are wide open — don't skip this.)
4. **Push this repo to GitHub**, then enable **GitHub Pages** in repo Settings → Pages → Deploy from branch → `main` / root.
5. Your live site will be at `https://YOUR-USERNAME.github.io/roshni-tracker/`.

## Security & data notes

- Reports are anonymous — no login required, matching the low-friction goal of the product.
- Firestore rules validate that submitted data looks like a real report (correct field types, valid status) but don't currently rate-limit or require auth. See `PROJECT_CONTEXT.md` for the planned hardening steps (Anonymous Auth, per-user limits) before a wider public launch.
- The Firebase config in `js/firebase-config.js` is safe to be public — Firebase web API keys aren't secrets; access is controlled entirely by the Security Rules, not the key itself.

## Roadmap

- [x] Working prototype with map, stats, area leaderboard, hourly pattern chart
- [x] Real-time shared backend (Firebase Firestore)
- [x] Real geocoding for accurate map placement (Nominatim)
- [ ] "Still out" / "it's back" confirm button, to reduce duplicate reports
- [ ] Deployed and tested with real users
- [ ] Anonymous auth + rate-limiting for public launch
- [ ] Push notifications for saved/favorite areas

Full build log and design decisions are in [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md).

## Contributing

This started as a one-week personal project — issues and pull requests are welcome if you'd like to help take it further, especially around the roadmap items above.

## Acknowledgments

Built entirely on free, open tooling:
[OpenStreetMap](https://www.openstreetmap.org/copyright) contributors for map tiles and geocoding data, [Leaflet.js](https://leafletjs.com/), and [Firebase](https://firebase.google.com/)'s free tier.

## License

MIT — see [LICENSE](LICENSE). Free to use, modify, and build on.

---

<div align="center">
<sub>Built to save you the "hamare ilaqe mein bhi bijli gayi hai?" WhatsApp message.</sub>
</div>
