import fs from 'node:fs/promises';
import path from 'node:path';

const GITHUB_USER = 'rscheng0707';
const DATA_PATH = path.resolve('src/data/github.json');

const headers = {
  'User-Agent': 'rscheng0707-astro-hub',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

async function main() {
  console.log(`Syncing public GitHub repositories for ${GITHUB_USER}...`);
  try {
    const [profile, rawRepos] = await Promise.all([
      fetchJson(`https://api.github.com/users/${GITHUB_USER}`),
      fetchJson(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`),
    ]);

    const repos = (rawRepos || [])
      .filter((r) => !r.private)
      .map((r) => ({
        name: r.name,
        fullName: r.full_name,
        url: r.html_url,
        homepage: r.homepage || '',
        description: r.description || '',
        language: r.language || '',
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        isFork: Boolean(r.fork),
        archived: Boolean(r.archived),
        topics: Array.isArray(r.topics) ? r.topics : [],
        pushedAt: r.pushed_at || r.updated_at,
        createdAt: r.created_at,
      }))
      .sort((a, b) => new Date(b.pushedAt) - new Date(a.pushedAt));

    const payload = {
      syncedAt: new Date().toISOString(),
      profile: {
        login: profile.login,
        name: profile.name || 'Reginald Cheng',
        url: profile.html_url,
        bio: profile.bio || '',
        publicRepos: profile.public_repos ?? repos.length,
        followers: profile.followers ?? 0,
        avatar: profile.avatar_url || '',
      },
      repos,
    };

    await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
    await fs.writeFile(DATA_PATH, JSON.stringify(payload, null, 2), 'utf-8');
    console.log(`Synced ${repos.length} public GitHub repositories into src/data/github.json`);
  } catch (err) {
    console.warn(`Warning: GitHub sync skipped (${err.message}). Keeping existing src/data/github.json if present.`);
    try {
      await fs.access(DATA_PATH);
    } catch {
      await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
      await fs.writeFile(
        DATA_PATH,
        JSON.stringify(
          {
            syncedAt: new Date().toISOString(),
            profile: {
              login: GITHUB_USER,
              name: 'Reginald Cheng',
              url: `https://github.com/${GITHUB_USER}`,
              bio: '',
              publicRepos: 0,
              followers: 0,
              avatar: '',
            },
            repos: [],
          },
          null,
          2
        ),
        'utf-8'
      );
    }
  }
}

main();
