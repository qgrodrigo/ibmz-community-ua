/** Genera robots.txt y sitemap.xml a partir de data/content.js. */
import { writeFile, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import content from '../data/content.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const site = String(content.siteUrl || '').replace(/\/$/, '');
const isPublicUrl = /^https:\/\/[^\s/]+/.test(site);

if (!isPublicUrl) {
  await writeFile(resolve(root, 'robots.txt'), 'User-agent: *\nAllow: /\n', 'utf8');
  await rm(resolve(root, 'sitemap.xml'), { force: true });
  console.warn('⚠ siteUrl está vacío: no se generó sitemap.xml.');
  process.exit(0);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${site}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;

await writeFile(resolve(root, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(resolve(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`, 'utf8');
console.log(`✔ SEO generado para ${site}`);
