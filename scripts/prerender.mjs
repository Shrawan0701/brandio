import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import { PUBLIC_PAGES, SITEMAP_META, SITE_URL } from '../src/seo/metadata.js';

const template = await readFile('dist/index.html', 'utf8');
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', ssr: { noExternal: ['react-helmet-async'] } });
try {
  const { render } = await server.ssrLoadModule('/src/seo/prerender.jsx');
  for (const path of Object.keys(PUBLIC_PAGES)) {
    const { body, head } = render(path);
    const html = template.replace('</head>', `${head}\n</head>`).replace('<div id="root"></div>', `<div id="root">${body}</div>`);
    const dir = path === '/' ? 'dist' : `dist${path}`;
    await mkdir(dir, { recursive: true });
    await writeFile(`${dir}/index.html`, html);
  }
  // App/auth/dynamic routes keep their own empty React shell and noindex metadata.
  const appHead = '<title>Brandio - Creator Workspace</title><meta name="robots" content="noindex, follow" data-rh="true" />';
  await writeFile('dist/app.html', template.replace('</head>', `${appHead}</head>`));
  const profileHead = '<title>Creator Media Kit & Portfolio | Brandio</title><meta name="robots" content="index, follow" data-rh="true" />';
  await writeFile('dist/profile.html', template.replace('</head>', `${profileHead}</head>`));

  const lastmod = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(PUBLIC_PAGES)
    .map((path) => {
      const meta = SITEMAP_META[path] || { changefreq: 'monthly', priority: '0.5' };
      return `  <url>\n    <loc>${SITE_URL}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${meta.changefreq}</changefreq>\n    <priority>${meta.priority}</priority>\n  </url>`;
    })
    .join('\n')}\n</urlset>\n`;
  await writeFile('dist/sitemap.xml', sitemapXml);
  await writeFile('public/sitemap.xml', sitemapXml);
  console.log(`Prerendered ${Object.keys(PUBLIC_PAGES).length} public pages with content, unique metadata and sitemap.`);
} finally { await server.close(); }
