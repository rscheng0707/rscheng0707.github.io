import fs from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';

const BLOGGER_POSTS_FEED =
  'https://rscheng.blogspot.com/feeds/posts/default?alt=json&max-results=150';
const BLOGGER_PAGES_FEED =
  'https://rscheng.blogspot.com/feeds/pages/default?alt=json&max-results=50';

const POSTS_DIR = path.resolve('src/content/posts');
const DATA_DIR = path.resolve('src/data');

function extractYouTubeId(url = '') {
  if (!url) return null;
  const patterns = [
    /youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m) return m[1];
  }
  return null;
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function deriveSlug(entry) {
  const altLink = (entry.link || []).find((l) => l.rel === 'alternate')?.href || '';
  const match = altLink.match(/\/([^/]+)\.html$/);
  if (match && match[1]) {
    return slugify(match[1]);
  }
  return slugify(entry.title?.$t || 'untitled-post');
}

function upgradeImageUrl(url = '') {
  if (!url) return '';
  let clean = url.trim();
  if (clean.startsWith('//')) clean = 'https:' + clean;
  if (clean.startsWith('http://')) clean = clean.replace('http://', 'https://');
  // Modernize legacy Flickr farm*.static.flickr.com URLs to live.staticflickr.com (fixes HTTPS cert errors)
  clean = clean.replace(/^https:\/\/farm\d+\.static\.?flickr\.com\//i, 'https://live.staticflickr.com/');
  // Upgrade small Blogger thumbnail sizes to crisp high-res images
  if (clean.includes('bp.blogspot.com') || clean.includes('blogger.googleusercontent.com')) {
    clean = clean.replace(/\/s\d+(-[a-z0-9-]+)?\//i, '/s1400/');
    clean = clean.replace(/\/w\d+-h\d+[^/]*\//i, '/s1400/');
  }
  return clean;
}

function yamlEscape(str = '') {
  return JSON.stringify(String(str));
}

function createTurndown() {
  const td = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
  });

  // Preserve custom responsive embed blocks as clean HTML inside Markdown
  td.addRule('keepCustomEmbeds', {
    filter: (node) =>
      node.nodeName === 'DIV' &&
      (node.getAttribute('class')?.includes('lite-yt') ||
        node.getAttribute('class')?.includes('embed-frame') ||
        node.getAttribute('class')?.includes('photo-strip')),
    replacement: (_content, node) => `\n\n${node.outerHTML}\n\n`,
  });

  td.addRule('cleanImages', {
    filter: 'img',
    replacement: (_content, node) => {
      const src = upgradeImageUrl(node.getAttribute('src') || '');
      if (!src || src.includes('blogger.com/img/b16-rounded')) return '';
      const alt = (node.getAttribute('alt') || '').replace(/[\[\]]/g, '').trim();
      return `\n\n![${alt}](${src})\n\n`;
    },
  });

  return td;
}

function cleanPostHtml(rawHtml, title) {
  const $ = cheerio.load(`<div id="root">${rawHtml || ''}</div>`);
  const root = $('#root');

  const youtubeIds = [];
  const kuulaUrls = [];
  const galleryPhotos = [];

  // Remove scripts and style tags (including broken publicalbum scripts)
  root.find('script, style, noscript').remove();

  // Rescue photos from PublicAlbum embeds before removing the glitchy widget
  root.find('.pa-gallery-player-widget, .pa-carousel-widget').each((_, el) => {
    const widget = $(el);
    const albumLink = widget.attr('data-link');
    const widgetPhotos = [];
    widget.find('object[data]').each((__, obj) => {
      const imgUrl = upgradeImageUrl($(obj).attr('data') || '');
      if (imgUrl) {
        widgetPhotos.push(imgUrl);
        galleryPhotos.push(imgUrl);
      }
    });
    if (widgetPhotos.length > 0) {
      const previewImgs = widgetPhotos.slice(0, 12);
      const imgTags = previewImgs
        .map(
          (src, idx) =>
            `<img src="${src}" alt="${title.replace(/"/g, '')} photo ${idx + 1}" loading="lazy" />`
        )
        .join('');
      const albumNote = albumLink
        ? `<p><a href="${albumLink}" target="_blank" rel="noopener noreferrer">View full Google Photos album (${widgetPhotos.length} photos) &rarr;</a></p>`
        : '';
      widget.replaceWith(`<div class="photo-strip">${imgTags}</div>${albumNote}`);
    } else if (albumLink) {
      widget.replaceWith(
        `<p><a href="${albumLink}" target="_blank" rel="noopener noreferrer">View Google Photos Album &rarr;</a></p>`
      );
    } else {
      widget.remove();
    }
  });

  // Extract and replace YouTube & Kuula iframes
  let primaryYoutubeRemoved = false;
  root.find('iframe').each((_, el) => {
    const iframe = $(el);
    const src = iframe.attr('src') || '';
    const ytId = extractYouTubeId(src);
    if (ytId) {
      if (!youtubeIds.includes(ytId)) youtubeIds.push(ytId);
      if (!primaryYoutubeRemoved) {
        // First YouTube video becomes the top cinema player on the post page
        primaryYoutubeRemoved = true;
        iframe.remove();
      } else {
        iframe.replaceWith(
          `<div class="lite-yt" data-yt-id="${ytId}" data-yt-title="${title.replace(/"/g, '')}"><img src="https://i.ytimg.com/vi/${ytId}/hqdefault.jpg" alt="${title.replace(/"/g, '')}" loading="lazy" /><div class="lite-yt-overlay"><button type="button" class="lite-yt-play" aria-label="Play video">&#9654;</button></div></div>`
        );
      }
      return;
    }

    if (src.includes('kuula.co')) {
      kuulaUrls.push(src);
      iframe.replaceWith(
        `<div class="embed-frame"><iframe src="${src}" loading="lazy" allowfullscreen allow="xr-spatial-tracking; gyroscope; accelerometer" title="Interactive 360 Photo"></iframe></div>`
      );
      return;
    }

    // Wrap any other iframe cleanly
    if (src) {
      iframe.replaceWith(
        `<div class="embed-frame"><iframe src="${src}" loading="lazy" allowfullscreen></iframe></div>`
      );
    } else {
      iframe.remove();
    }
  });

  // Also check links to YouTube if no iframe was embedded
  if (youtubeIds.length === 0) {
    root.find('a[href]').each((_, el) => {
      const id = extractYouTubeId($(el).attr('href') || '');
      if (id && !youtubeIds.includes(id)) youtubeIds.push(id);
    });
  }

  // Upgrade links wrapping Blogger images so we keep clean images without weird margins
  const contentImages = [];
  root.find('img').each((_, el) => {
    const img = $(el);
    const src = upgradeImageUrl(img.attr('src') || '');
    if (!src || src.includes('blogger.com/img/')) {
      img.remove();
      return;
    }
    img.attr('src', src);
    img.removeAttr('style').removeAttr('width').removeAttr('height').removeAttr('border');
    contentImages.push(src);

    // Unwrap redundant anchor pointing directly to the same image file
    const parent = img.parent();
    if (parent.is('a')) {
      const href = parent.attr('href') || '';
      if (
        href.includes('bp.blogspot.com') ||
        href.includes('blogger.googleusercontent.com') ||
        /\.(jpe?g|png|webp|gif)(\?|$)/i.test(href)
      ) {
        parent.replaceWith(img);
      }
    }
  });

  // Strip inline styles/classes that caused Blogger misalignment
  root.find('*').each((_, el) => {
    const node = $(el);
    const cls = node.attr('class') || '';
    if (
      cls.includes('lite-yt') ||
      cls.includes('embed-frame') ||
      cls.includes('photo-strip')
    ) {
      return;
    }
    node.removeAttr('style').removeAttr('class').removeAttr('dir').removeAttr('trbidi');
  });

  // Clean up plain text for description and reading time
  const plainText = root
    .text()
    .replace(/\s+/g, ' ')
    .trim();
  const words = plainText ? plainText.split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.round(words / 210));
  const description =
    plainText.length > 165
      ? plainText.slice(0, 162).replace(/\s+\S*$/, '') + '...'
      : plainText || `${title} — adventure log and media from Reginald Cheng.`;

  const td = createTurndown();
  let markdown = td.turndown(root.html() || '');
  markdown = markdown.replace(/\n{3,}/g, '\n\n').trim();

  const heroImage =
    contentImages[0] ||
    galleryPhotos[0] ||
    (youtubeIds[0] ? `https://i.ytimg.com/vi/${youtubeIds[0]}/hqdefault.jpg` : '');

  return {
    markdown,
    description,
    readingTime,
    heroImage,
    youtubeId: youtubeIds[0] || '',
    youtubeIds,
    kuulaUrls,
    photoCount: contentImages.length + galleryPhotos.length,
  };
}

async function importPages() {
  const res = await fetch(BLOGGER_PAGES_FEED);
  if (!res.ok) return { videos360: [], photos360: [] };
  const data = await res.json();
  const entries = data.feed?.entry || [];

  const videos360 = [];
  const photos360 = [];
  const seenYt = new Set();
  const seenKuula = new Set();

  for (const page of entries) {
    const title = page.title?.$t || '';
    const html = page.content?.$t || '';
    const $ = cheerio.load(html);

    $('iframe').each((idx, el) => {
      const src = $(el).attr('src') || '';
      const ytId = extractYouTubeId(src);
      if (ytId && !seenYt.has(ytId)) {
        seenYt.add(ytId);
        // Try to grab nearest preceding heading/text label
        const prevText = $(el)
          .closest('div, p')
          .prev()
          .text()
          .replace(/\s+/g, ' ')
          .trim();
        videos360.push({
          id: ytId,
          title:
            prevText && prevText.length < 90
              ? prevText
              : `360° VR Ride Clip #${videos360.length + 1}`,
          url: `https://www.youtube.com/watch?v=${ytId}`,
          thumbnail: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
          sourcePage: title,
        });
      }
      if (src.includes('kuula.co') && !seenKuula.has(src)) {
        seenKuula.add(src);
        const prevText = $(el)
          .closest('div, p')
          .prev()
          .text()
          .replace(/\s+/g, ' ')
          .trim();
        photos360.push({
          url: src,
          title:
            prevText && prevText.length < 90
              ? prevText
              : `360° Panorama #${photos360.length + 1}`,
          sourcePage: title,
        });
      }
    });
  }

  return { videos360, photos360 };
}

async function main() {
  console.log('Fetching live Blogger posts from rscheng.blogspot.com...');
  const res = await fetch(BLOGGER_POSTS_FEED);
  if (!res.ok) {
    throw new Error(`Failed to fetch Blogger feed: HTTP ${res.status}`);
  }
  const data = await res.json();
  const entries = data.feed?.entry || [];

  await fs.mkdir(POSTS_DIR, { recursive: true });
  await fs.mkdir(DATA_DIR, { recursive: true });

  // Only wipe existing markdown files when explicitly passed --clean (protects new Astro-native posts)
  if (process.argv.includes('--clean')) {
    const existing = await fs.readdir(POSTS_DIR);
    for (const file of existing) {
      if (file.endsWith('.md')) {
        await fs.unlink(path.join(POSTS_DIR, file));
      }
    }
  }

  const usedSlugs = new Set();
  let importedCount = 0;

  // Sort newest first so we mark the latest major BikeTour post as featured
  entries.sort((a, b) => new Date(b.published.$t) - new Date(a.published.$t));
  let featuredSet = false;

  for (const entry of entries) {
    const title = (entry.title?.$t || 'Untitled Post').trim();
    const pubDate = entry.published?.$t || new Date().toISOString();
    const updatedDate = entry.updated?.$t || pubDate;
    const rawLabels = (entry.category || []).map((c) => c.term).filter(Boolean);
    const unlisted = rawLabels.some((l) => l.toLowerCase() === 'unlisted');
    const labels = rawLabels.filter((l) => l.toLowerCase() !== 'unlisted');
    const originalUrl =
      (entry.link || []).find((l) => l.rel === 'alternate')?.href || '';

    let slug = deriveSlug(entry);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${new Date(pubDate).getFullYear()}`;
    }
    usedSlugs.add(slug);

    const parsed = cleanPostHtml(entry.content?.$t || '', title);
    const isFeatured =
      !featuredSet && !unlisted && labels.includes('BikeTour') && Boolean(parsed.heroImage);
    if (isFeatured) featuredSet = true;

    const frontmatterLines = [
      '---',
      `title: ${yamlEscape(title)}`,
      `slug: ${yamlEscape(slug)}`,
      `pubDate: ${yamlEscape(pubDate)}`,
      `updatedDate: ${yamlEscape(updatedDate)}`,
      `description: ${yamlEscape(parsed.description)}`,
      `labels: ${JSON.stringify(labels)}`,
      `unlisted: ${unlisted}`,
      `featured: ${isFeatured}`,
      parsed.heroImage ? `heroImage: ${yamlEscape(parsed.heroImage)}` : null,
      parsed.youtubeId ? `youtubeId: ${yamlEscape(parsed.youtubeId)}` : null,
      `youtubeIds: ${JSON.stringify(parsed.youtubeIds)}`,
      `kuulaUrls: ${JSON.stringify(parsed.kuulaUrls)}`,
      `photoCount: ${parsed.photoCount}`,
      `readingTime: ${parsed.readingTime}`,
      originalUrl ? `originalUrl: ${yamlEscape(originalUrl)}` : null,
      '---',
    ].filter(Boolean);

    const fileContent = `${frontmatterLines.join('\n')}\n\n${parsed.markdown}\n`;
    await fs.writeFile(path.join(POSTS_DIR, `${slug}.md`), fileContent, 'utf-8');
    importedCount++;
  }

  console.log(`Imported ${importedCount} Blogger posts into src/content/posts/`);

  const media360 = await importPages();
  await fs.writeFile(
    path.join(DATA_DIR, 'media360.json'),
    JSON.stringify(
      {
        syncedAt: new Date().toISOString(),
        ...media360,
      },
      null,
      2
    ),
    'utf-8'
  );
  console.log(
    `Extracted ${media360.videos360.length} 360° videos and ${media360.photos360.length} Kuula panoramas into src/data/media360.json`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
