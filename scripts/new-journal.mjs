import fs from 'node:fs/promises';
import path from 'node:path';

const JOURNAL_DIR = path.resolve('src/content/journal');
const titleArg = process.argv.slice(2).join(' ').trim();

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const yyyy = now.getFullYear();
const mm = pad(now.getMonth() + 1);
const dd = pad(now.getDate());
const hh = pad(now.getHours());
const min = pad(now.getMinutes());

const slugPart = titleArg
  ? '-' +
    titleArg
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50)
  : '';

const filename = `${yyyy}-${mm}-${dd}${slugPart || '-note'}.md`;
const filePath = path.join(JOURNAL_DIR, filename);

const template = `---
title: ${JSON.stringify(titleArg || '')}
date: "${yyyy}-${mm}-${dd}T${hh}:${min}:00+08:00"
mood: "☕ Coffee & Notes"
location: ""
tags: ["reflection"]
draft: false
---

Write your journal note here...
`;

await fs.mkdir(JOURNAL_DIR, { recursive: true });
await fs.writeFile(filePath, template, 'utf-8');
console.log(`Created new journal entry: src/content/journal/${filename}`);
