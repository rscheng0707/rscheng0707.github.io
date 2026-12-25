# AGENTS.md — AI Agent Handover & Publishing Guide

This document tells any AI agent (Antigravity, Claude Code, Codex, Cursor, Gemini CLI, etc.) everything needed to help **Reginald Cheng** write, format, sync, and publish posts on **`https://rscheng0707.github.io`** without breaking site conventions.

---

## 1. Site Overview & Connected Ecosystem
- **Framework:** Astro v5 static site (`output: "static"`), deployed free on **GitHub Pages** (`https://rscheng0707.github.io`) via `.github/workflows/deploy.yml`.
- **Browser CMS:** Configured via `.pages.yml` for [Pages CMS](https://app.pagescms.org) (commits directly to GitHub).
- **Theme:** Dark-first warm charcoal (`#0e1217`) with Strava-amber (`#f59e0b`) & coastal-teal (`#2dd4bf`) accents, plus a Light Mode toggle persisted in `localStorage` (`rc-theme`).
- **Owner & Accounts:**
  - **YouTube:** `@reginaldcheng` (Channel ID: `UCgVH3VBFj23twy6sBE1tMMw`) — auto-synced daily via RSS
  - **Flickr:** `102577705@N05` (`https://www.flickr.com/photos/102577705@N05`) — auto-synced daily via public JSON feed
  - **GitHub:** `@rscheng0707` (`https://github.com/rscheng0707`) — public repos auto-synced daily via GitHub API
  - **X:** `@parallaxcore` (`https://x.com/parallaxcore`) — profile links + `twitter:card` share previews
  - **Strava:** `https://www.strava.com/athletes/29679904`
  - **Komoot:** `https://www.komoot.com/user/868315199407`
  - **Analytics:** GoatCounter (`reginaldcheng` → `https://reginaldcheng.goatcounter.com/`), displaying live total views in the Footer and per-post views on `/posts/[slug]/`.
  - **Legacy Blogger Archive:** `https://rscheng.blogspot.com/` (smart redirect snippet in `scripts/blogger-redirect-snippet.html`).

---

## 2. Author Voice & Style Guidelines
When drafting or editing posts for Reginald:
- Keep the tone **authentic, conversational, reflective, first-person storytelling** (never stiff corporate copy or generic SEO fluff).
- Natural Tagalog/Taglish cycling phrases are welcome where they fit organically (e.g., *mga kapadyak*, *lusong-ahon*, *sari-sari*, *tindahan*).
- Use **Title Case** for post titles (never ALL-CAPS).
- Structure long ride reports with clear `##` (`H2`) chapter headings—any post with **2 or more `H2`/`H3` headings** automatically gets a sticky desktop **"On This Page" Table of Contents**.

---

## 3. How to Add a New Blog Post or Bike Tour Report

### File Path & Naming
Create a Markdown file in `src/content/posts/` using a clean lowercase kebab-case filename:
- Example: `src/content/posts/2026-12-infanta-loop.md` (or `src/content/posts/infanta-loop-2026.md`).
- Store any local uploaded images in `public/images/uploads/` and reference them as `/images/uploads/<filename>`.

### Complete Frontmatter Template (Matches `src/content.config.ts`)
```markdown
---
title: "Infanta Loop Bike Tour December 2026"
slug: "infanta-loop-december-2026"
pubDate: "2026-12-20T08:00:00+08:00"
description: "A 1–2 sentence plain-text summary (~120–160 chars) used on homepage cards and X/Open Graph previews."
labels: ["BikeTour"]
unlisted: false
featured: false
heroImage: "/images/uploads/infanta-cover.jpg"
youtubeId: "xWJunfzG2PY"
youtubeIds: ["xWJunfzG2PY"]
kuulaUrls: []
photoCount: 6
readingTime: 4
rideMeta:
  distance: "245 km"
  elevation: "2,800 m"
  duration: "2 days"
  gear: "Touring bike · DJI Neo 2 · 360° cam"
  routeUrl: "https://www.komoot.com/..."
---

## Pre-Dawn Rollout

Write the story in clean Markdown...

![View along Marilaque](/images/uploads/marilaque-view.jpg)
```

### Important Frontmatter & Media Rules
1. **Labels:** Reuse existing labels so topic pages stay consolidated:
   `BikeTour`, `Drone`, `Travel`, `Personal`, `Friends`, `Family`, `Health`, `Work`, `Technical`, `360Photo`, `Pet`, `Aquarium`, `College`.
2. **Homepage Hero (`featured: true`):** Only **one** post should have `featured: true` at a time. When pinning a new flagship BikeTour post as the Homepage Hero, set `featured: false` on the previous featured post (search `featured: true` across `src/content/posts/`).
3. **Unlisted Posts (`unlisted: true`):** Keeps `/posts/<slug>/` reachable by direct URL while hiding it from the Homepage, `/stories/`, `/topics/`, `/photos/`, and `/rss.xml`.
4. **Companion YouTube Video (`youtubeId`):**
   - Put ONLY the 11-character YouTube ID (e.g., `xWJunfzG2PY`, not the full URL).
   - The post template automatically renders a zero-lag click-to-play `LiteYouTube` player at the top of the post—**do NOT paste a duplicate raw YouTube `<iframe>` inside the Markdown body**.
   - Include the ID in `youtubeIds` as well (or leave `youtubeIds` omitted; `sync-youtube.mjs` reads both `youtubeId` and `youtubeIds`) so `/videos/` automatically adds a **"Read ride report →"** badge to that video.
   - If a post needs **extra** inline YouTube videos beyond the primary one, use the zero-lag facade markup instead of raw iframes:
     ```html
     <div class="lite-yt" data-yt-id="VIDEO_ID_11" data-yt-title="Video Title">
       <img src="https://i.ytimg.com/vi/VIDEO_ID_11/hqdefault.jpg" alt="Video Title" loading="lazy" />
       <div class="lite-yt-overlay"><button type="button" class="lite-yt-play" aria-label="Play video">&#9654;</button></div>
     </div>
     ```
5. **Interactive 360° Kuula Panoramas:**
   - Add the URL to `kuulaUrls: ["https://kuula.co/share/..."]` (triggers the `360°` card badge) and embed inline with:
     ```html
     <div class="embed-frame">
       <iframe src="https://kuula.co/share/..." loading="lazy" allowfullscreen allow="xr-spatial-tracking; gyroscope; accelerometer" title="Interactive 360 Photo"></iframe>
     </div>
     ```
6. **Multi-Photo Galleries:**
   - Wrap 3+ gallery photos in `<div class="photo-strip">...</div>` so they display as a clean responsive grid with click-to-zoom lightbox support:
     ```html
     <div class="photo-strip">
       <img src="/images/uploads/shot-1.jpg" alt="Shot 1" loading="lazy" />
       <img src="/images/uploads/shot-2.jpg" alt="Shot 2" loading="lazy" />
     </div>
     ```
   - Never use `publicalbum` script embeds or legacy `farm*.static.flickr.com` URLs (always use `live.staticflickr.com`).
   - **Flickr album slideshow:** paste this (no `<script>` tag needed; the post page loads Flickr's player automatically):
     ```html
     <div class="embed-frame flickr-frame"><a data-flickr-embed="true" href="https://www.flickr.com/photos/102577705@N05/albums/ALBUM_ID" title="Album title"><img src="https://live.staticflickr.com/.../cover_c.jpg" width="1024" height="576" alt="Album title" /></a></div>
     ```
   - Never write a linked image as `[![alt](img)](link)` split across lines; it renders as broken text. Use HTML `<a href><img></a>` instead.
7. **Reading Time & Photo Count:** Estimate `readingTime = Math.max(1, Math.round(wordCount / 210))` and set `photoCount` to the number of photos in the post.

---

## 4. Sync Scripts, Commands & Safety Rules

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local preview at `http://localhost:4321` |
| `npm run build` | Validate Astro content schemas & build static site into `dist/` |
| `npm run sync:youtube` | Refresh `src/data/youtube.json` from `@reginaldcheng` RSS & playlists + link companion blog posts |
| `npm run sync:photos` | Refresh `src/data/photos.json` from Flickr (`102577705@N05`) + blog story photos |
| `npm run sync:github` | Refresh `src/data/github.json` from `@rscheng0707` public repos |

### Guardrails for Agents
- **Do NOT run `npm run import:blogger -- --clean`** unless Reginald explicitly asks to wipe and re-import from Blogger—it deletes `.md` files in `src/content/posts/`. (Without `--clean`, `import:blogger` only overwrites legacy Blogger-imported slugs.)
- **Windows TLS Note:** On Reginald's Windows machine, if Node `fetch()` hits a local certificate verification error during sync scripts, run with `$env:NODE_OPTIONS='--use-system-ca'` (never set `NODE_TLS_REJECT_UNAUTHORIZED=0`).
- **Automated Daily Sync:** `.github/workflows/deploy.yml` runs `sync:youtube`, `sync:photos`, `sync:github`, and `astro build` automatically on every push to `main` and daily at `02:00 UTC` (`10:00 AM PHT`).

---

## 5. Pre-Publish Checklist (Run Before Every Push)
1. If you added a new post with photos or a `youtubeId`, run:
   ```powershell
   $env:NODE_OPTIONS='--use-system-ca'
   npm run sync:youtube
   npm run sync:photos
   ```
   *(So `/videos/` cross-links the ride report and `/photos/` includes the new photos immediately.)*
2. Run `npm run build` and verify **0 errors** (confirms Astro Zod schema validation passed).
3. Stage, commit with a clear message, and push to `origin main` (`https://github.com/rscheng0707/rscheng0707.github.io.git`). GitHub Actions deploys to `https://rscheng0707.github.io` in ~1 minute.

---

## 6. Key Project File Map
- `src/data/site.ts` — Site metadata, navigation links, social URLs, and GoatCounter analytics config.
- `src/content.config.ts` — Astro v5 Content Collection Zod schema for `posts`.
- `src/content/posts/*.md` — All blog posts & BikeTour ride reports.
- `src/data/youtube.json`, `photos.json`, `media360.json`, `github.json` — Auto-synced external data caches.
- `src/layouts/BaseLayout.astro` — Global `<head>`, Dark/Light toggle init, GoatCounter script, X/OG meta tags, global LiteYouTube & Lightbox click handlers.
- `src/styles/global.css` — Full Dark/Light design tokens, layout grids, typography, and prose styles.
- `src/pages/` — `index.astro` (short landing page: latest bike tour, 3 newest videos from the Random Rides playlist, 3 stories per topic group, 4 videos, 6 photos), `stories.astro` (full filterable/searchable story list), `videos.astro`, `photos.astro`, `360.astro`, `about.astro`, `rss.xml.ts`, `posts/[slug].astro`, `topics/[topic].astro`.
- `src/components/` — `Header.astro`, `Footer.astro`, `LiteYouTube.astro`, `PostCard.astro`, `VideoCard.astro`.
- `.pages.yml` — Pages CMS browser/mobile editor schema.
- `.github/workflows/deploy.yml` — GitHub Pages build, deploy, and daily auto-sync workflow.
- `scripts/blogger-redirect-snippet.html` — Smart per-post redirect snippet for `rscheng.blogspot.com`.
