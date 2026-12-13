# Reginald Cheng — Unified Bike Touring, Photos, Open Source & YouTube Hub

An open-source **Astro** static site unifying your Blogger archive (`rscheng.blogspot.com`), YouTube channel (`@reginaldcheng`), Flickr photostream, and GitHub repositories (`@rscheng0707`) into one fast, dark-first (with Light/Dark toggle) hub.

## How Adding New Content Works
- **New YouTube Videos (`@reginaldcheng`):** Upload to YouTube and add to a playlist (*Bike Touring Adventures*, *360 Video*, *Drone*, etc.). GitHub Actions automatically syncs them daily at **10:00 AM PHT** (or click **Run workflow** in GitHub Actions anytime).
- **New Photos (Flickr):** Upload to Flickr (`102577705@N05`) as usual—the daily sync pulls your latest uploads straight onto `/` and `/photos/`.
- **New GitHub Repos (`@rscheng0707`):** Any new public repository on GitHub syncs automatically to `/about/#projects`.
- **New Bike Tour Post / Ride Report:** Open **[app.pagescms.org](https://app.pagescms.org)** in any browser or phone, sign in with GitHub, select `rscheng0707.github.io`, write your story, upload photos, paste your optional YouTube Video ID & Ride Summary stats, and click **Save**. GitHub Pages republishes automatically in ~1 minute.

## Local Commands
| Command | What it does |
| --- | --- |
| `npm run dev` | Start local preview server at `http://localhost:4321` |
| `npm run build` | Build production static site into `dist/` |
| `npm run sync:youtube` | Refresh `src/data/youtube.json` from `@reginaldcheng` RSS & playlists |
| `npm run sync:photos` | Refresh `src/data/photos.json` from Flickr & blog galleries |
| `npm run sync:github` | Refresh `src/data/github.json` from `@rscheng0707` public repos |
| `npm run import:blogger` | Re-import posts and 360° pages from `rscheng.blogspot.com` |

> **Windows TLS note:** If Node reports a local certificate error when running sync scripts locally, prefix with `$env:NODE_OPTIONS='--use-system-ca'`.

## Deploy Free on GitHub Pages (`https://rscheng0707.github.io`)
1. On GitHub, create an empty **public** repository named **`rscheng0707.github.io`**.
2. Push this folder (the `origin` remote is already pre-configured):
   ```powershell
   git push -u origin main
   ```
3. In GitHub **Settings → Pages → Build and deployment → Source**, choose **GitHub Actions**.

## Optional Extras
- **Analytics:** Fill in `goatcounterCode`, `cloudflareToken`, or `ga4Id` inside `src/data/site.ts`.
- **Redirect `rscheng.blogspot.com`:** `scripts/blogger-redirect-snippet.html` is pre-filled with `https://rscheng0707.github.io`. Back up your Blogger theme, then paste the snippet right after `<head>` in Blogger **Theme → Edit HTML**.
