// Isi URL penuh untuk og:image (preview link) ketika build di Vercel.
import { readFileSync, writeFileSync } from 'node:fs';
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (host) {
  const url = 'https://' + host.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const file = 'public/index.html';
  writeFileSync(file, readFileSync(file, 'utf8').replaceAll('__SITE_URL__', url));
}
