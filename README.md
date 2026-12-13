# Reginald Cheng — Unified Bike Touring, Journal, Flickr & YouTube Hub

An open-source **Astro** static site unifying your Blogger archive (`rscheng.blogspot.com`), YouTube channel (`@reginaldcheng`), Flickr photostream, and a new **Journal** logbook into one fast, dark-first (with Light/Dark toggle) personal hub.

## Features
- **Public Journal (`/journal/`) + Browser Editor (`.pages.yml`):** Chronological timeline for quick coffee notes, training logs, and reflections—editable straight from your browser or phone using [Pages CMS](https://app.pagescms.org).
- **Real Blogger Migration (`src/content/posts/`):** All 46 posts imported cleanly into Markdown, legacy `farm5.static.flickr.com` links upgraded to HTTPS, Google Photos carousels rescued into click-to-zoom grids, and `Unlisted` posts hidden from public feeds.
- **Zero-API-Key Auto-Sync (`sync:youtube` & `sync:photos`):** Pulls your latest `@reginaldcheng` YouTube playlists and Flickr uploads via public feeds daily via GitHub Actions.
- **Zero-Lag Video & 360° VR Gallery (`/videos/`, `/360/`):** Click-to-play `LiteYouTube` embeds load zero YouTube iframes until clicked.

## Local Commands
| Command | What it does |
| --- | --- |
| `npm run dev` | Start local preview server at `http://localhost:4321` |
| `npm run build` | Build production static site into `dist/` |
| `npm run new:journal -- "Title"` | Create a dated starter file in `src/content/journal/` |
| `npm run sync:youtube` | Refresh `src/data/youtube.json` from `@reginaldcheng` RSS & playlists |
| `npm run sync:photos` | Refresh `src/data/photos.json` from Flickr & blog galleries |
| `npm run import:blogger` | Re-import posts and 360° pages from `rscheng.blogspot.com` |

> **Windows TLS note:** If Node reports a local certificate error when running sync scripts locally, prefix with `$env:NODE_OPTIONS='--use-system-ca'`.

## Deploy Free on GitHub Pages (`<username>.github.io`)
1. On GitHub, create a **public** repository named **`<your-github-username>.github.io`** (leave it empty—no README or `.gitignore`).
2. Push this folder to GitHub:
   ```powershell
   git remote add origin https://github.com/<your-github-username>/<your-github-username>.github.io.git
   git push -u origin main
   ```
3. In your GitHub repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds automatically on every push and runs daily at **10:00 AM PHT** (`0 2 * * *`) to auto-sync new YouTube videos and Flickr photos.

## Write Journal Entries & Posts From Your Browser (Pages CMS)
1. Once pushed to GitHub, visit **[app.pagescms.org](https://app.pagescms.org)** and sign in with GitHub.
2. Select your `<your-github-username>.github.io` repository—Pages CMS automatically reads `.pages.yml`.
3. Create or edit **Journal** notes and **Blog Posts** (with photo uploads to `public/images/uploads/`). Saving commits to GitHub and publishes automatically in ~1 minute.

## Redirect `rscheng.blogspot.com` to Your New Site
Once your GitHub Pages site is live and verified, open `scripts/blogger-redirect-snippet.html`, replace `YOUR-USERNAME.github.io` with your live URL, back up your Blogger theme, and paste the snippet right after `<head>` in Blogger **Theme → Edit HTML**. It maps individual post URLs, labels, Photos, 360°, and Academics links straight to their matching pages on your new site.
