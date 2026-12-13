import fs from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';

const CHANNEL_ID = 'UCgVH3VBFj23twy6sBE1tMMw';
const CHANNEL_HANDLE = '@reginaldcheng';

const PLAYLISTS = [
  {
    id: 'PLCn5sX3pb7U0S9hmcfugyCr94pv20Rj7u',
    slug: 'bike-touring',
    name: 'Bike Touring Adventures',
  },
  {
    id: 'PLCn5sX3pb7U1W3uxBMWhaDO-KUeqs9rrh',
    slug: '360-vr',
    name: '360 Video (VR Headsets)',
  },
  {
    id: 'PLCn5sX3pb7U3LpfzCO3RCqroM7_SXNZlh',
    slug: 'random-rides',
    name: 'Random Rides',
  },
  {
    id: 'PLCn5sX3pb7U3wwBfOdFZ9WUTpdy_PONrZ',
    slug: 'shorts',
    name: 'Shorts',
  },
  {
    id: 'PLCn5sX3pb7U3PuqzGUtS82gVRr7Bi2Ky-',
    slug: 'relive',
    name: 'Relive 3D Routes',
  },
  {
    id: 'PLCn5sX3pb7U1jJbiD_XAhAewLgRpBtelB',
    slug: 'drone',
    name: 'Drone Tests',
  },
  {
    id: 'PLCn5sX3pb7U0HbW3VNjbJR3YNFszDB_rM',
    slug: 'random-videos',
    name: 'Random & Archive',
  },
];

const POSTS_DIR = path.resolve('src/content/posts');
const DATA_DIR = path.resolve('src/data');

async function fetchRss(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });
    const items = [];

    $('entry').each((_, el) => {
      const entry = $(el);
      const id = entry.find('yt\\:videoId').text().trim();
      if (!id) return;
      const title = entry.find('title').first().text().trim();
      const link = entry.find('link[rel="alternate"]').attr('href') || `https://www.youtube.com/watch?v=${id}`;
      const published = entry.find('published').text().trim();
      const updated = entry.find('updated').text().trim();
      const description = entry.find('media\\:description').text().trim();
      const viewsRaw = entry.find('media\\:statistics').attr('views') || '0';
      const views = Number.parseInt(viewsRaw, 10) || 0;
      const isShort = link.includes('/shorts/') || /#shorts?\b/i.test(`${title} ${description}`);

      items.push({
        id,
        title,
        url: link,
        published,
        updated,
        description: description.slice(0, 260),
        views,
        isShort,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      });
    });

    return items;
  } catch (err) {
    console.warn(`Warning: failed to fetch ${url}: ${err.message}`);
    return [];
  }
}

async function indexBlogPostYouTubeLinks() {
  const map = new Map();
  try {
    const files = await fs.readdir(POSTS_DIR);
    for (const file of files) {
      if (!file.endsWith('.md')) continue;
      const raw = await fs.readFile(path.join(POSTS_DIR, file), 'utf-8');
      const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!fmMatch) continue;
      const fm = fmMatch[1];

      const titleMatch = fm.match(/^title:\s*(.+)$/m);
      const slugMatch = fm.match(/^slug:\s*(.+)$/m);
      const pubDateMatch = fm.match(/^pubDate:\s*(.+)$/m);
      const labelsMatch = fm.match(/^labels:\s*(\[.*\])$/m);
      const unlistedMatch = fm.match(/^unlisted:\s*(true|false)$/m);
      const ytSingleMatch = fm.match(/^youtubeId:\s*(.+)$/m);
      const ytIdsMatch = fm.match(/^youtubeIds:\s*(\[.*\])$/m);

      if (unlistedMatch?.[1] === 'true') continue;

      const parseVal = (rawVal) => {
        const trimmed = rawVal.trim();
        try {
          return JSON.parse(trimmed);
        } catch {
          return trimmed.replace(/^['"]|['"]$/g, '');
        }
      };

      const title = titleMatch ? parseVal(titleMatch[1]) : file.replace(/\.md$/, '');
      const slug = slugMatch ? parseVal(slugMatch[1]) : file.replace(/\.md$/, '');
      const pubDate = pubDateMatch ? parseVal(pubDateMatch[1]) : '';
      const labels = labelsMatch ? JSON.parse(labelsMatch[1]) : [];
      const ytIds = ytIdsMatch ? JSON.parse(ytIdsMatch[1]) : [];
      if (ytSingleMatch) {
        const singleId = parseVal(ytSingleMatch[1]);
        if (singleId && !ytIds.includes(singleId)) ytIds.unshift(singleId);
      }

      for (const ytId of ytIds) {
        if (!map.has(ytId)) {
          map.set(ytId, { slug, title, pubDate, labels });
        }
      }
    }
  } catch {
    // Posts directory may not exist yet
  }
  return map;
}

async function main() {
  console.log(`Syncing YouTube feeds for ${CHANNEL_HANDLE} (${CHANNEL_ID})...`);
  const blogMap = await indexBlogPostYouTubeLinks();
  const videoMap = new Map();

  const upsert = (item, playlistSlug = null) => {
    const existing = videoMap.get(item.id);
    if (existing) {
      if (playlistSlug && !existing.playlists.includes(playlistSlug)) {
        existing.playlists.push(playlistSlug);
      }
      if (item.views > existing.views) existing.views = item.views;
      if (item.isShort) existing.isShort = true;
      if (!existing.description && item.description) existing.description = item.description;
      return;
    }

    const playlists = playlistSlug ? [playlistSlug] : [];
    videoMap.set(item.id, {
      ...item,
      playlists,
      is360:
        playlistSlug === '360-vr' ||
        /\[360\]|360°|vr headset/i.test(`${item.title} ${item.description}`),
      companionPost: blogMap.get(item.id) || null,
    });
  };

  // 1. Fetch main channel latest uploads
  const latestUploads = await fetchRss(
    `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`
  );
  for (const v of latestUploads) {
    upsert(v, 'latest');
  }

  // 2. Fetch each public playlist
  const playlistSummaries = [];
  for (const pl of PLAYLISTS) {
    const items = await fetchRss(
      `https://www.youtube.com/feeds/videos.xml?playlist_id=${pl.id}`
    );
    for (const v of items) {
      upsert(v, pl.slug);
    }
    playlistSummaries.push({
      ...pl,
      url: `https://www.youtube.com/playlist?list=${pl.id}`,
      count: items.length,
    });
  }

  // 3. Also ensure flagship blog-linked videos (e.g. DJI Neo 2 drone test) appear in Drone/Blog catalog
  for (const [ytId, post] of blogMap.entries()) {
    if (!videoMap.has(ytId)) {
      const autoPlaylist = post.labels.includes('Drone')
        ? 'drone'
        : post.labels.includes('BikeTour')
          ? 'bike-touring'
          : 'random-videos';
      upsert(
        {
          id: ytId,
          title: post.title,
          url: `https://www.youtube.com/watch?v=${ytId}`,
          published: post.pubDate || '2025-01-01T00:00:00Z',
          updated: post.pubDate || '2025-01-01T00:00:00Z',
          description: `Featured in blog post: ${post.title}`,
          views: 0,
          isShort: false,
          thumbnail: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        },
        autoPlaylist
      );
    }
  }

  // Re-evaluate flags and attach companion posts
  const videos = Array.from(videoMap.values())
    .map((v) => ({
      ...v,
      is360:
        v.is360 ||
        v.playlists.includes('360-vr') ||
        /\[360\]|360°|vr headset/i.test(`${v.title} ${v.description}`),
      isShort: v.isShort || v.playlists.includes('shorts'),
      companionPost: blogMap.get(v.id) || v.companionPost || null,
    }))
    .sort((a, b) => new Date(b.published) - new Date(a.published));

  // Refresh playlist counts based on merged videos
  for (const pl of playlistSummaries) {
    pl.count = videos.filter((v) => v.playlists.includes(pl.slug)).length;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, 'youtube.json'),
    JSON.stringify(
      {
        syncedAt: new Date().toISOString(),
        channel: {
          id: CHANNEL_ID,
          handle: CHANNEL_HANDLE,
          name: 'Reginald Cheng',
          url: `https://www.youtube.com/${CHANNEL_HANDLE}`,
        },
        playlists: playlistSummaries.filter((p) => p.count > 0),
        videos,
      },
      null,
      2
    ),
    'utf-8'
  );

  // Also enrich media360.json titles using real YouTube video titles where matched
  const media360Path = path.join(DATA_DIR, 'media360.json');
  try {
    const raw360 = JSON.parse(await fs.readFile(media360Path, 'utf-8'));
    const ytById = new Map(videos.map((v) => [v.id, v]));
    const seen360 = new Set();
    const enriched = [];

    // Prefer YouTube 360 playlist videos first (they have real titles & dates!)
    for (const v of videos.filter((x) => x.is360)) {
      seen360.add(v.id);
      enriched.push({
        id: v.id,
        title: v.title,
        url: v.url,
        published: v.published,
        thumbnail: v.thumbnail,
        views: v.views,
        companionPost: v.companionPost,
      });
    }

    // Add remaining raw 360 clips from the Blogger page
    for (const v of raw360.videos360 || []) {
      if (seen360.has(v.id)) continue;
      seen360.add(v.id);
      const match = ytById.get(v.id);
      enriched.push({
        id: v.id,
        title: match?.title || v.title,
        url: v.url,
        published: match?.published || null,
        thumbnail: v.thumbnail,
        views: match?.views || 0,
        companionPost: blogMap.get(v.id) || null,
      });
    }

    raw360.videos360 = enriched;
    await fs.writeFile(media360Path, JSON.stringify(raw360, null, 2), 'utf-8');
  } catch {
    // media360.json optional
  }

  const matchedCount = videos.filter((v) => v.companionPost).length;
  console.log(
    `Synced ${videos.length} unique YouTube videos across ${playlistSummaries.filter((p) => p.count > 0).length} playlists (${matchedCount} linked to companion blog posts).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
