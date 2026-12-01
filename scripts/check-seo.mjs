import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PUBLIC_PAGES, PRIVATE_PATHS, SITE_URL, getPageSeo } from '../src/seo/metadata.js';

const manifest = JSON.parse(await readFile('dist/site.webmanifest', 'utf8'));
assert.equal(manifest.name, 'Brandio');
for (const icon of manifest.icons) {
  const data = await readFile(`dist${icon.src}`);
  assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(`${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`, icon.sizes);
}
assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
const social = await readFile('dist/og-image.png');
assert.equal(social.readUInt32BE(16), 1200);
assert.equal(social.readUInt32BE(20), 630);
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
assert.equal((sitemap.match(/<loc>/g) || []).length, Object.keys(PUBLIC_PAGES).length);
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
for (const path of Object.keys(PUBLIC_PAGES)) {
  const html = await readFile(path === '/' ? 'dist/index.html' : `dist${path}/index.html`, 'utf8');
  assert.equal((html.match(/<title[\s>]/g) || []).length, 1, `Duplicate title: ${path}`);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, `Duplicate canonical: ${path}`);
  assert.equal((html.match(/name="description"/g) || []).length, 1, `Duplicate description: ${path}`);
  assert.ok(html.includes(`${SITE_URL}${path}`), `Canonical missing: ${path}`);
  assert.ok(html.includes('<h1'), `Public content missing: ${path}`);
  assert.ok(!html.includes('content="noindex'), `Public page marked noindex: ${path}`);
  assert.ok(html.includes('G-3FPC5C9TJ5') && html.includes('GTM-NT5J8CQQ'), `Analytics tag missing: ${path}`);
  const structured = html.match(/<script[^>]*id="page-structured-data"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(JSON.parse(structured)['@graph'].length > 0);
  assert.ok(sitemap.includes(`<loc>${SITE_URL}${path}</loc>`));
  assert.ok(config.rewrites.some(rule => rule.source === path && rule.destination === (path === '/' ? '/index.html' : `${path}/index.html`)));
}
for (const path of PRIVATE_PATHS) {
  assert.match(getPageSeo(path).robots, /noindex/);
  assert.ok(!sitemap.includes(`<loc>${SITE_URL}${path}</loc>`));
  assert.ok(config.rewrites.some(rule => rule.source === path && rule.destination === '/app.html'));
}
assert.match(await readFile('dist/app.html', 'utf8'), /noindex, follow/);
assert.ok(!(await readFile('dist/profile.html', 'utf8')).includes('noindex'));
assert.match(getPageSeo('/creator-handle').robots, /^index/);
assert.match(getPageSeo('/creator-handle/work-with-me').robots, /noindex/);
assert.ok(!sitemap.includes(`${SITE_URL}/pricing`));
console.log('Verified eight prerendered pages, unique metadata, structured data, sitemap, app/profile routing, Analytics preservation and installed-app/social icons.');
