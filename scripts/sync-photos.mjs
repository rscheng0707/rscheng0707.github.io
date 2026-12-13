import fs from 'node:fs/promises';
import path from 'node:path';

const FLICKR_USER_ID = '102577705@N05';
const FLICKR_PROFILE_URL = `https://www.flickr.com/photos/${FLICKKR_SAFE(FLICKR_USER_ID)}`;
const FLICKR_FEED_URL = `https://www.flickr.com/services/feeds/photos_public.gne?id=${FLICKR_USER_ID}&format=json&nojsoncallback=1`;

function FLICKKR_SAFE(id) {
  return encodeURIComponent(id).replace('%40', '@');
}

const CURATED_COLLECTIONS = [
  {
    id: 'bike-touring',
    title: 'Bike Touring Activities',
    subtitle: 'Moments from the saddle across Luzon highways, coasts, and mountain passes.',
    url: 'https://www.flickr.com/photos/102577705@N05',
    cover: 'https://live.staticflickr.com/65535/53972859924_a6f99a4609_c.jpg',
    tag: 'Photostream',
  },
  {
    id: 'landscapes',
    title: 'Landscapes',
    subtitle: 'Wide-open horizons, skies, coastal sunsets, and road vistas.',
    url: 'https://www.flickr.com/photos/102577705@N05/albums/72177720302602593',
    cover: 'https://live.staticflickr.com/65535/52401496456_37c881bfe5_c.jpg',
    tag: 'Flickr Album',
  },
  {
    id: 'macros',
    title: 'Macro Photography',
    subtitle: 'Up-close textures, flora, and small details along the trail.',
    url: 'https://www.flickr.com/photos/102577705@N05/albums/72177720302580736',
    cover: 'https://live.staticflickr.com/65535/52401469901_f18828389f_c.jpg',
    tag: 'Flickr Album',
  },
  {
    id: 'nueva-ecija',
    title: 'Nueva Ecija — San Antonio',
    subtitle: 'Provincial scenes and snapshots captured in San Antonio, Nueva Ecija.',
    url: 'https://www.flickr.com/photos/102577705@N05/10327410864/in/datetaken/',
    cover: 'https://live.staticflickr.com/7316/10327410864_f0f2c6d0d5_c.jpg',
    tag: 'Featured Series',
  },
];

const POSTS_DIR = path.resolve('src/content/posts');
const DATA_DIR = path.resolve('src/data');

async function fetchFlickrFeed() {
  try {
    const res = await fetch(FLICKR_FEED_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.items || []).map((item) => {
      const thumbM = item.media?.m || '';
      // Upgrade Flickr _m (240px) to _z (640px grid) and _b (1024px lightbox)
      const gridImg = thumbM.replace(/_m\.jpg$/i, '_z.jpg');
      const fullImg = thumbM.replace(/_m\.jpg$/i, '_b.jpg');
      const cleanTitle =
        item.title && !/^(IMG_|vlcsnap|DSC|PXL_|GOPR)/i.test(item.title)
          ? item.title
          : item.title || 'Flickr Photo';
      return {
        title: cleanTitle,
        url: item.link,
        thumb: gridImg || thumbM,
        full: fullImg || thumbM,
        dateTaken: item.date_taken || item.published,
        published: item.published,
        tags: item.tags ? item.tags.split(/\s+/).filter(Boolean) : [],
      };
    });
  } catch (err) {
    console.warn(`Warning: failed to fetch Flickr feed: ${err.message}`);
    return [];
  }
}

async function collectBlogPhotos() {
  const photos = [];
  const seen = new Set();

  try {
    const files = await fs.readdir(POSTS_DIR);
    const posts = [];

    for (const file of files) {
      if (!file.endsWith('.md')) continue;
      const raw = await fs.readFile(path.join(POSTS_DIR, file), 'utf-8');
      const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
      if (!fmMatch) continue;
      const fm = fmMatch[1];
      const body = fmMatch[2];

      const unlisted = /^unlisted:\s*true$/m.test(fm);
      if (unlisted) continue;

      const titleMatch = fm.match(/^title:\s*(.+)$/m);
      const slugMatch = fm.match(/^slug:\s*(.+)$/m);
      const pubDateMatch = fm.match(/^pubDate:\s*(.+)$/m);
      const labelsMatch = fm.match(/^labels:\s*(\[.*\])$/m);
      const heroMatch = fm.match(/^heroImage:\s*(.+)$/m);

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
      const heroImage = heroMatch ? parseVal(heroMatch[1]) : '';

      // Extract non-YouTube photo URLs (both external https:// and Pages CMS /images/uploads/...)
      const urls = [];
      if (heroImage && !heroImage.includes('ytimg.com')) {
        urls.push(heroImage);
      }
      for (const m of body.matchAll(/!\[[^\]]*\]\(((?:https?:\/\/|\/images\/)[^)\s]+)\)/g)) {
        if (!m[1].includes('ytimg.com')) urls.push(m[1]);
      }
      for (const m of body.matchAll(/<img[^>]+src="((?:https?:\/\/|\/images\/)[^"]+)"/g)) {
        if (!m[1].includes('ytimg.com')) urls.push(m[1]);
      }

      // Google Photos shared album link if present
      const albumMatch = body.match(/https:\/\/photos\.app\.goo\.gl\/[a-zA-Z0-9]+/);

      posts.push({
        title,
        slug,
        pubDate,
        labels,
        albumUrl: albumMatch ? albumMatch[0] : null,
        urls: Array.from(new Set(urls)),
      });
    }

    posts.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

    for (const post of posts) {
      // Take up to 6 photos per post so the gallery showcases a wide variety of trips
      const perPostLimit = post.albumUrl ? 8 : 3;
      let added = 0;
      for (const url of post.urls) {
        if (seen.has(url) || url.includes('blogger_img_proxy')) continue;
        seen.add(url);
        photos.push({
          src: url,
          postTitle: post.title,
          postSlug: post.slug,
          pubDate: post.pubDate,
          category: post.labels.includes('BikeTour')
            ? 'biketour'
            : post.labels[0]?.toLowerCase() || 'personal',
          label: post.labels[0] || 'Journal',
          albumUrl: post.albumUrl,
        });
        added++;
        if (added >= perPostLimit) break;
      }
    }
  } catch (err) {
    console.warn(`Warning collecting blog photos: ${err.message}`);
  }

  return photos;
}

async function main() {
  console.log(`Syncing Flickr public uploads for ${FLICKR_USER_ID}...`);
  const flickrPhotos = await fetchFlickrFeed();
  const blogPhotos = await collectBlogPhotos();

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, 'photos.json'),
    JSON.stringify(
      {
        syncedAt: new Date().toISOString(),
        flickr: {
          userId: FLICKR_USER_ID,
          profileUrl: FLICKR_PROFILE_URL,
          collections: CURATED_COLLECTIONS,
          latest: flickrPhotos,
        },
        blogPhotos,
      },
      null,
      2
    ),
    'utf-8'
  );

  console.log(
    `Synced ${flickrPhotos.length} latest Flickr photos, ${CURATED_COLLECTIONS.length} curated albums, and ${blogPhotos.length} blog story photos into src/data/photos.json`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
