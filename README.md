# Reginald Cheng — Unified Bike Touring, Photos & YouTube Hub

An open-source **Astro** static site unifying your Blogger archive (`rscheng.blogspot.com`), YouTube channel (`@reginaldcheng`), and Flickr photostream into one fast, dark-first (with Light/Dark toggle) adventure hub.

## How Adding New Content Works
- **New YouTube Videos (`@reginaldcheng`):** Just upload to YouTube and add to a playlist (*Bike Touring Adventures*, *360 Video*, *Drone*, etc.). GitHub Actions automatically syncs them daily at **10:00 AM PHT** (or click **Run workflow** in GitHub Actions anytime).
- **New Photos (Flickr):** Upload to your Flickr account (`102577705@N05`) as usual—the same daily sync pulls your latest uploads onto the Homepage and `/photos/`.
- **New Bike Tour Post / Ride Report:** Open **[app.pagescms.org](https://app.pagescms.org)** in any browser or phone, sign in with GitHub, select your `<username>.github.io` repo, write your story, upload photos, paste your optional YouTube Video ID & Ride Summary stats, and click **Save**. GitHub Pages republishes automatically in ~1 minute.

## Local Commands
| Command | What it does |
| --- | --- |
| `npm run dev` | Start local preview server at `http://localhost:4321` |
| `npm run build` | Build production static site into `dist/` |
| `npm run sync:youtube` | Refresh `src/data/youtube.json` from `@reginaldcheng` RSS & playlists |
| `npm run sync:photos` | Refresh `src/data/photos.json` from Flickr & blog galleries |
| `npm run import:blogger` | Re-import posts and 360° pages from `rscheng.blogspot.com` |

> **Windows TLS note:** If Node reports a local certificate error when running sync scripts locally, prefix with `$env:NODE_OPTIONS='--use-system-ca'`.

## Deploy Free on GitHub Pages (`<username>.github.io`)
1. On GitHub, create an empty **public** repository named **`<your-github-username>.github.io`**.
2. Push this folder:
   ```powershell
   git remote add origin https://github.com/<your-github-username>/<your-github-username>.github.io.git
   git push -u origin main
   ```
3. In GitHub **Settings → Pages → Build and deployment → Source**, choose **GitHub Actions**.

## Optional Extras
- **Analytics:** Fill in `goatcounterCode`, `cloudflareToken`, or `ga4Id` inside `src/data/site.ts`.
- **Redirect `rscheng.blogspot.com`:** Replace `YOUR-USERNAME.github.io` in `scripts/blogger-redirect-snippet.html`, back up your Blogger theme, and paste it right after `<head>` in Blogger **Theme → Edit HTML**.
